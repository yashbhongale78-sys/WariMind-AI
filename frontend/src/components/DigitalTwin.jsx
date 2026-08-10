const LEVEL_COLOR = {
  LOW: '#dcfce7',
  MEDIUM: '#fef3c7',
  HIGH: '#fed7aa',
  CRITICAL: '#fecaca',
}
const LEVEL_BORDER = {
  LOW: '#16a34a',
  MEDIUM: '#d97706',
  HIGH: '#ea580c',
  CRITICAL: '#dc2626',
}

// Fixed prototype layout: static markers for route / medical / volunteers,
// zone grid colored live from backend zone_density.
const STATIC_MARKERS = [
  { type: 'medical', x: 20, y: 80, label: 'Medical Point' },
  { type: 'volunteer', x: 75, y: 15, label: 'Volunteer' },
  { type: 'volunteer', x: 30, y: 30, label: 'Volunteer' },
]

export default function DigitalTwin({ zoneDensity, recommendation }) {
  const zones = Object.entries(zoneDensity || {})
  const cols = 2

  return (
    <div className="bg-white rounded-xl border border-neutral-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-neutral-900">Digital Twin</h2>
        <span className="text-xs text-neutral-400">WariMind Digital Twin — Prototype</span>
      </div>

      <div className="relative aspect-video bg-neutral-50 rounded-lg overflow-hidden border border-neutral-200">
        {/* Route line */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M 5 90 Q 40 60 50 50 T 95 10" stroke="#93c5fd" strokeWidth="1.5" fill="none" strokeDasharray="3,2" />
        </svg>

        {/* Zone grid */}
        <div
          className="absolute inset-0 grid gap-0.5 p-1"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        >
          {zones.map(([name, info]) => (
            <div
              key={name}
              className="rounded-md flex flex-col items-center justify-center border-2 transition-colors"
              style={{
                backgroundColor: LEVEL_COLOR[info.level] || LEVEL_COLOR.LOW,
                borderColor:
                  recommendation?.zone === name
                    ? LEVEL_BORDER.CRITICAL
                    : (LEVEL_BORDER[info.level] || LEVEL_BORDER.LOW),
              }}
            >
              <span className="text-xs font-semibold text-neutral-700">{name}</span>
              <span className="text-[11px] text-neutral-600">{info.count} people</span>
              <span className="text-[10px] text-neutral-500">{info.level}</span>
              {recommendation?.zone === name && (
                <span className="text-[10px] font-bold text-red-600 mt-0.5">⚠ FLAGGED</span>
              )}
            </div>
          ))}
        </div>

        {/* Static markers */}
        {STATIC_MARKERS.map((m, i) => (
          <div
            key={i}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-[10px] font-medium bg-white/90 rounded px-1.5 py-0.5 border border-neutral-300 shadow-sm"
            style={{ left: `${m.x}%`, top: `${m.y}%` }}
          >
            {m.type === 'medical' ? '🏥' : '🧍'} {m.label}
          </div>
        ))}
      </div>

      <p className="mt-2 text-xs text-neutral-400">
        Route, medical points, and volunteer positions are prototype fixed markers; zone
        density updates live from the vision pipeline.
      </p>
    </div>
  )
}
