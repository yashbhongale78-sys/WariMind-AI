# WariMind AI
**AI-Powered Digital Twin & Predictive Decision Support Platform for Wari**
Varithon 2026 — Stage 2 Proof-of-Concept

> SEE → PREDICT → RECOMMEND → ACT

This is a real, working POC: recorded crowd video → person detection →
tracking → crowd count → density analysis → heatmap → risk estimation →
AI recommendation → organizer dashboard. Where something is simulated
(no real government/medical/dispatch integration), it is clearly labeled
as such in the UI and in this document — see [Honesty & Labeling](#honesty--labeling).

---

## 1. Project structure

```
warimind-ai/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI app entrypoint
│   │   ├── state.py           # in-memory shared state + event log
│   │   ├── api/routes.py      # all REST endpoints + MJPEG video feed
│   │   ├── vision/
│   │   │   ├── detector.py    # YOLO (primary) / OpenCV HOG (fallback)
│   │   │   ├── tracker.py     # centroid tracker fallback
│   │   │   └── pipeline.py    # orchestrates the full chain
│   │   ├── analytics/
│   │   │   ├── density.py     # zone division, density levels, heatmap
│   │   │   ├── flow.py        # movement direction/concentration
│   │   │   └── risk.py        # Prototype Risk Estimation
│   │   ├── prediction/trend.py # trend-based congestion prediction
│   │   ├── decision/decision_engine.py  # rule-based recommendations
│   │   └── config/settings.py # ALL thresholds/weights, one place
│   ├── run_demo.py            # CLI pipeline test, no server needed
│   ├── requirements.txt
│   └── tests/
├── frontend/                  # React + Vite + Tailwind dashboard
│   └── src/{components,pages,services}
├── data/demo/                 # put your demo video here (demo_crowd.mp4)
├── models/                    # optional YOLO weights (yolo11n.pt) go here
├── scripts/
│   ├── check_environment.py   # run this first
│   └── generate_demo_video.py # synthetic placeholder video generator
└── README.md                  # this file
```

---

## 2. Installation

### Requirements
- Python 3.10+ (developed on 3.12)
- Node.js 18+ / npm (developed on Node 22)
- No GPU required — CPU fallback is automatic. If you have an NVIDIA GPU
  with CUDA, YOLO will use it automatically when installed.

### Step 0 — check your environment
```bash
python scripts/check_environment.py
```
This tells you what's installed and which detector backend will be used.

### Step 1 — backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux/WSL/macOS: source .venv/bin/activate
pip install -r requirements.txt
```

`torch` + `ultralytics` are in `requirements.txt` for best accuracy, but
are **optional** — if you skip them or the install fails, the app
automatically uses OpenCV's built-in HOG person detector instead. Nothing
else changes.

### Step 2 — frontend
```bash
cd frontend
npm install
```

### Step 3 — demo video
Put a real crowd video (a few minutes of footage with visible people —
drone shot, CCTV angle, or handheld) at:
```
data/demo/demo_crowd.mp4
```
Don't have one yet? Generate a synthetic placeholder to sanity-check the
pipeline mechanics (**this will NOT trigger real person detections** —
see the honesty note in the script):
```bash
python scripts/generate_demo_video.py
```

### Step 4 — YOLO model (optional, recommended for the real pitch demo)
Download `yolo11n.pt` from Ultralytics and place it at `models/yolo11n.pt`.
Without it, the app runs on the OpenCV HOG fallback automatically.

---

## 3. Running the project

**Terminal 1 — backend:**
```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — frontend:**
```bash
cd frontend
npm run dev
```

Open `http://localhost:5173`. Click **Start Demo Mode** to begin processing.

### Quick pipeline test (no frontend/server needed)
```bash
cd backend
python run_demo.py ../data/demo/demo_crowd.mp4 --seconds 15
```

---

## 4. Verified Demo Flow

This exact sequence was run and confirmed working during development:

```bash
# 1. Environment check
python scripts/check_environment.py

# 2. Generate a placeholder video (or supply a real one)
python scripts/generate_demo_video.py

# 3. Run core logic tests (pure Python, no server)
cd backend
python -m unittest tests.test_core_logic -v
#  → 16 tests, all passing

# 4. Run the full pipeline end-to-end (detector -> tracker -> density ->
#    flow -> risk -> decision -> event log)
python run_demo.py ../data/demo/demo_crowd.mp4 --seconds 15
#  → confirms detector backend selection, frame processing, risk
#    transitions, and event logging all work without crashing

# 5. (On a machine with fastapi/httpx installed) API tests
pytest tests/test_api.py
```

---

## 5. Architecture explanation

```
Recorded Video
   │  cv2.VideoCapture reads frames
   ▼
Person Detection      YOLO11n (if installed) → falls back to
                       OpenCV HOGDescriptor (built-in, offline, CPU)
   ▼
Tracking               YOLO's native tracker if using YOLO,
                        otherwise a simple centroid tracker
   ▼
Crowd Count             len(tracked detections) this frame
   ▼
Density Analysis        frame divided into a configurable zone grid;
                         people-per-zone counted and classified
                         LOW/MEDIUM/HIGH/CRITICAL
   ▼
Heatmap                 real Gaussian density map from detection
                         centroids (OpenCV), recomputed every frame
   ▼
Risk Estimation         transparent weighted formula over density,
                         density growth, flow concentration, and
                         capacity utilization → 0-100 score
   ▼
AI Decision Engine      rule-based recommendations generated from the
                         actual risk state (not randomized, not hardcoded)
   ▼
Organizer Dashboard     React frontend polls the FastAPI backend every
                         second and renders live video, digital twin,
                         analytics, decisions, and event log
```

All thresholds and weights live in one file: `backend/app/config/settings.py`.

---

## 6. What is genuinely functional

- Real person detection (YOLO when installed; OpenCV HOG detector as a
  genuine, tested, offline CPU fallback — not a stub)
- Real frame-by-frame tracking with persistent IDs
- Real zone-based density computation from actual detection positions
- Real Gaussian heatmap computed from actual detections each frame
- Transparent, configurable risk formula (see `analytics/risk.py`) —
  the exact weights and math are visible in code and documented above
- Rule-based decision engine that reacts to the actual risk state
- Live REST API + MJPEG annotated video stream + polling dashboard
- 16 passing unit tests covering density classification, risk scoring,
  and decision-engine trigger logic

## 7. What is simulated (clearly labeled in the UI)

| Feature | Status |
|---|---|
| Live video | **Recorded Video — Live Feed Simulation** (per project brief, not a live camera) |
| Risk score | **Prototype Risk Estimation** — heuristic formula, not a scientifically validated model |
| Congestion prediction | **Prototype estimate** — simple trend extrapolation, not validated forecasting |
| Digital Twin route/medical/volunteer markers | **Prototype** fixed layout, not GPS-sourced |
| Pilgrim SOS button | **Prototype SOS** — not wired to real emergency dispatch |
| Volunteer alert | Conceptually connected to the decision engine; no real push notification infrastructure |

Nothing in this project claims real Wari deployment, real government
integration, a live drone feed, real medical dispatch, or validated
prediction accuracy.

## 8. Known limitations

- OpenCV's HOG fallback detector is noticeably less accurate than YOLO,
  especially on aerial/drone angles or dense crowds — install
  `torch`+`ultralytics` and a YOLO weight file for the real pitch demo.
- The centroid tracker (used only when YOLO's native tracker isn't
  active) can lose IDs under heavy occlusion; it's a fallback, not a
  ByteTrack replacement.
- Zone grid is a simple rectangular split of the frame, not calibrated
  to real-world Wari route geometry — a real deployment would need a
  proper camera-to-map calibration step.
- State is in-memory only (no database) — restarting the backend clears
  history, by design for a Stage 2 POC (see project brief §3).
- The synthetic placeholder video (`generate_demo_video.py`) will **not**
  reliably trigger detections — it exists only to smoke-test the pipeline
  plumbing before you have real footage.

---

## 9. Suggested 60–90 second demo sequence

1. **(0–10s)** Show the dashboard idle, then click **Start Demo Mode** —
   point out "AI COMPUTER VISION ACTIVE" and the live annotated video feed.
2. **(10–30s)** As people enter frame, narrate: bounding boxes + tracking
   IDs appear, People Detected count climbs, Digital Twin zone tiles
   start shifting color (LOW → MEDIUM).
3. **(30–50s)** Density concentrates into one zone — narrate the Flow
   indicator and Risk score climbing, zone tile turns orange/red, the
   "CROWD RISK DETECTED — ZONE B" badge appears.
4. **(50–70s)** Cut to the AI Decision Engine panel — read out the
   generated recommendations, then show the Volunteer Alert modal with
   "ACKNOWLEDGE".
5. **(70–90s)** Quick pan to the Event Log showing the full timestamped
   sequence, close on the dashboard's "Prototype Risk Estimation" label
   to reinforce honesty/credibility.

---

## 10. Troubleshooting

| Symptom | Fix |
|---|---|
| `ModuleNotFoundError: fastapi` | `pip install -r backend/requirements.txt` |
| Backend starts but `detector_backend` shows `opencv_hog` unexpectedly | Expected if `torch`/`ultralytics` aren't installed or `models/yolo11n.pt` is missing — not an error, just the fallback path. Check `python scripts/check_environment.py`. |
| `FileNotFoundError: Demo video not found` | Place a video at `data/demo/demo_crowd.mp4`, or run `python scripts/generate_demo_video.py` for a placeholder. |
| CUDA not detected / GPU not used | Expected on machines without an NVIDIA GPU or CUDA-enabled torch build — the app automatically uses CPU. This is intentional per the "GPU optional" requirement. |
| Dashboard shows all "—" values | Backend isn't running or isn't reachable at `localhost:8000` — start it first, check the terminal for errors. |
| `npm error 403` / registry errors | Corporate proxy or firewall blocking npm — configure your npm registry/proxy settings, or use a machine with normal internet access. |
| Video feed panel is blank | The pipeline hasn't started yet (click Start Demo Mode) or the backend hasn't produced a frame yet — wait a few seconds after starting. |
| GPU out-of-memory (rare, only if using YOLO on GPU) | Set `WARIMIND_FORCE_CPU=1` environment variable before starting the backend to force CPU mode. |

---

## 11. Main technologies used

**Backend:** Python, FastAPI, OpenCV, NumPy, (optional) Ultralytics YOLO + PyTorch
**Frontend:** React, Vite, Tailwind CSS
**Storage:** in-memory state (POC scope — no database)

---

*Built for Varithon 2026 Stage 2. Honesty requirement: nothing here is
presented as a validated, deployed, or government-integrated system —
this is a feasibility demonstration.*
