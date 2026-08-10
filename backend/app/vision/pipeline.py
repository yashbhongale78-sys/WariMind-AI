"""
Pipeline orchestrator.

Implements the full chain from the project brief:

  video -> frame extraction -> person detection -> tracking -> count
  -> density -> heatmap -> flow -> risk -> decision -> shared state (-> API -> dashboard)

Runs in its own thread so the FastAPI server stays responsive while a video
is being processed. Designed to degrade gracefully: missing video, missing
model, or GPU-unavailable all result in clear logged errors / CPU fallback,
never a silent crash.
"""
import logging
import os
import threading
import time

import cv2
import numpy as np

from app.analytics import density, flow as flow_mod, risk as risk_mod
from app.config import settings
from app.decision import decision_engine
from app.prediction.trend import TrendPredictor
from app.state import state
from app.vision.detector import PersonDetector
from app.vision.tracker import CentroidTracker

logger = logging.getLogger("warimind.pipeline")


class VideoPipeline:
    def __init__(self, video_path: str = None):
        self.video_path = video_path or settings.DEMO_VIDEO_PATH
        self._stop_flag = threading.Event()
        self._thread = None
        self.detector = None
        self.tracker = CentroidTracker()
        self.flow_estimator = flow_mod.FlowEstimator()
        self.trend_predictor = TrendPredictor()
        self.last_heatmap = None  # normalized float32 array, read by /api/heatmap-ish consumers
        self.last_annotated_jpeg = None  # bytes, read by the MJPEG stream endpoint
        self._frame_lock = threading.Lock()

    def get_latest_jpeg(self):
        with self._frame_lock:
            return self.last_annotated_jpeg

    def _annotate(self, frame, tracked, fps, risk_level):
        out = frame.copy()
        for d in tracked:
            x1, y1, x2, y2 = [int(v) for v in d["bbox"]]
            cv2.rectangle(out, (x1, y1), (x2, y2), (0, 200, 0), 2)
            label = f"ID {d['track_id']}" if d.get("track_id") is not None else "person"
            cv2.putText(out, label, (x1, max(0, y1 - 6)), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 200, 0), 1, cv2.LINE_AA)

        overlay_lines = [
            f"COUNT: {len(tracked)}",
            f"FPS: {fps:.1f}",
            f"RISK: {risk_level}",
            "RECORDED VIDEO - LIVE FEED SIMULATION",
        ]
        y = 24
        for line in overlay_lines:
            cv2.putText(out, line, (10, y), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 3, cv2.LINE_AA)
            cv2.putText(out, line, (10, y), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (20, 20, 20), 1, cv2.LINE_AA)
            y += 24
        return out

    def start(self, mode: str = "NORMAL"):
        if self._thread and self._thread.is_alive():
            logger.info("Pipeline already running.")
            return
        self._stop_flag.clear()
        state.update(mode=mode, status="RUNNING", error=None)
        state.log_event(f"Detection started ({mode} mode)")
        self._thread = threading.Thread(target=self._run, daemon=True)
        self._thread.start()

    def stop(self):
        self._stop_flag.set()
        state.update(status="STOPPED")
        state.log_event("Detection stopped")

    def _run(self):
        try:
            if not os.path.exists(self.video_path):
                raise FileNotFoundError(
                    f"Demo video not found at {self.video_path}. "
                    f"Place a video there or run scripts/generate_demo_video.py."
                )

            self.detector = PersonDetector(
                settings.YOLO_MODEL_PATH,
                confidence_threshold=settings.CONFIDENCE_THRESHOLD,
                force_cpu=settings.FORCE_CPU,
            )
            state.update(
                compute_device="GPU" if self.detector.is_gpu() else "CPU FALLBACK",
                detector_backend=self.detector.backend,
            )
            state.log_event(f"Detector backend: {self.detector.backend} ({state.compute_device})")

            cap = cv2.VideoCapture(self.video_path)
            if not cap.isOpened():
                raise IOError(f"Could not open video file: {self.video_path}")

            frame_idx = 0
            last_time = time.time()

            while not self._stop_flag.is_set():
                ok, frame = cap.read()
                if not ok:
                    cap.set(cv2.CAP_PROP_POS_FRAMES, 0)  # loop for continuous demo
                    continue

                frame_idx += 1
                if frame_idx % settings.PROCESS_EVERY_N_FRAMES != 0:
                    continue

                h, w = frame.shape[:2]
                detections = self.detector.detect(frame)
                tracked = self.tracker.update(detections)

                zone_density = density.compute_zone_density(tracked, w, h)
                density_score = density.overall_density_score(zone_density)
                self.last_heatmap = density.generate_heatmap(tracked, w, h)

                flow_state = self.flow_estimator.update(tracked)
                self.trend_predictor.add_sample(density_score)
                growth_pct = self.trend_predictor.growth_rate()

                busiest_count = max((z["count"] for z in zone_density.values()), default=0)
                risk = risk_mod.compute_risk_score(
                    density_score, growth_pct, flow_state["concentration"], busiest_count
                )
                trend_snapshot = self.trend_predictor.snapshot(risk["level"])

                prev_level = state.risk.get("level")
                recommendation = decision_engine.generate_recommendations(risk, zone_density, flow_state)
                v_alert = decision_engine.volunteer_alert(recommendation)

                now = time.time()
                fps = 1.0 / max(now - last_time, 1e-6)
                last_time = now

                state.update(
                    frame_count=frame_idx,
                    fps=fps,
                    people_count=len(tracked),
                    zone_density=zone_density,
                    density_score=density_score,
                    flow=flow_state,
                    trend=trend_snapshot,
                    risk=risk,
                    recommendation=recommendation,
                    volunteer_alert=v_alert,
                )

                if prev_level != risk["level"]:
                    state.log_event(f"Risk level changed: {prev_level} -> {risk['level']}")
                if recommendation.get("triggered"):
                    state.log_event(f"Recommendation generated for {recommendation['zone']}")

                annotated = self._annotate(frame, tracked, fps, risk["level"])
                ok_jpg, buf = cv2.imencode(".jpg", annotated, [cv2.IMWRITE_JPEG_QUALITY, 80])
                if ok_jpg:
                    with self._frame_lock:
                        self.last_annotated_jpeg = buf.tobytes()

            cap.release()
        except Exception as e:  # noqa: BLE001 - POC must surface errors, never crash silently
            logger.exception("Pipeline error")
            state.update(status="ERROR", error=str(e))
            state.log_event(f"ERROR: {e}")
