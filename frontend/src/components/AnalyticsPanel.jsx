const RISK_COLORS = {
  LOW: 'text-risk-low bg-green-50',
  MEDIUM: 'text-risk-medium bg-amber-50',
  HIGH: 'text-risk-high bg-orange-50',
  CRITICAL: 'text-risk-critical bg-red-50',
}

const ARROWS = { INCREASING: '↑', DECREASING: '↓', STABLE: '→' }
const COMPASS_ARROWS = {
  N: '↑', NE: '↗', E: '→', SE: '↘', S: '↓', SW: '↙', W: '←', NW: '↖', STATIONARY: '•',
}

function Card({ label, children, className = '' }) {
  return (
    <div className={`bg-white rounded-xl border border-neutral-200 p-4 ${className}`}>
      <div className="text-xs font-medium text-neutral-500 uppercase tracking-wide mb-1">{label}</div>
      {children}
    </div>
  )
}

export default function AnalyticsPanel({ analytics, risk }) {
  const density = analytics?.density_score ?? 0
  const flow = analytics?.flow
  const trend = analytics?.trend
  const riskLevel = risk?.level || 'LOW'
  const riskColor = RISK_COLORS[riskLevel] || RISK_COLORS.LOW

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <Card label="People Detected">
        <div className="text-2xl font-semibold text-neutral-900">{analytics?.people_count ?? '—'}</div>
      </Card>

      <Card label="Density">
        <div className="text-2xl font-semibold text-neutral-900">{density.toFixed?.(0) ?? density}/100</div>
        <div className="text-xs text-neutral-400 mt-0.5">busiest zone</div>
      </Card>

      <Card label="Flow">
        <div className="text-2xl font-semibold text-neutral-900">
          {COMPASS_ARROWS[flow?.direction] || '•'} {flow?.direction || 'STATIONARY'}
        </div>
        <div className="text-xs text-neutral-400 mt-0.5">
          {trend ? `${ARROWS[trend.trend] || '→'} ${trend.trend} (${trend.growth_pct}%)` : '—'}
        </div>
      </Card>

      <Card label="Risk" className={riskColor}>
        <div className="text-2xl font-semibold">{risk?.score ?? 0} / 100</div>
        <div className="text-xs font-medium mt-0.5">{riskLevel}</div>
      </Card>
    </div>
  )
}
