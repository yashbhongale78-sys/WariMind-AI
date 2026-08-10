export default function LiveVideoPanel({ status }) {
  return (
    <div className="bg-white rounded-xl border border-neutral-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-neutral-900">Live Video</h2>
        <span className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 px-2 py-1 rounded-md">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
          AI COMPUTER VISION ACTIVE
        </span>
      </div>

      {/* The backend can expose an MJPEG endpoint (e.g. GET /api/video/feed)
          for a real annotated stream with boxes/IDs/count/FPS burned in.
          Wire that path in here once implemented; shown as a placeholder
          frame reference in the meantime so the layout is demo-ready. */}
      <div className="relative aspect-video bg-neutral-900 rounded-lg overflow-hidden flex items-center justify-center">
        <img
          src="/api/video/feed"
          alt="Live annotated video feed"
          className="w-full h-full object-contain"
          onError={(e) => { e.target.style.display = 'none' }}
        />
        <p className="absolute text-neutral-400 text-sm">
          Video feed — connect backend /api/video/feed (MJPEG) for the annotated stream
        </p>
      </div>

      <p className="mt-2 text-xs text-neutral-400">
        Recorded Video — Live Feed Simulation. Bounding boxes, tracking IDs, count and FPS
        are burned into the stream by the vision pipeline.
      </p>

      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div className="bg-neutral-50 rounded-lg p-2.5">
          <span className="text-neutral-500">People Detected</span>
          <div className="text-xl font-semibold text-neutral-900">{status?.people_count ?? '—'}</div>
        </div>
        <div className="bg-neutral-50 rounded-lg p-2.5">
          <span className="text-neutral-500">Detector Backend</span>
          <div className="text-xl font-semibold text-neutral-900">{status?.detector_backend ?? '—'}</div>
        </div>
      </div>
    </div>
  )
}
