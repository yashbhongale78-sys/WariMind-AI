export default function DecisionPanel({ recommendation }) {
  const triggered = recommendation?.triggered

  return (
    <div className={`rounded-xl border p-4 ${triggered ? 'bg-red-50 border-red-200' : 'bg-white border-neutral-200'}`}>
      <div className="flex items-center justify-between mb-2">
        <h2 className="font-semibold text-neutral-900">AI Decision Engine</h2>
        {triggered && (
          <span className="text-xs font-bold text-red-700 bg-red-100 px-2 py-1 rounded-md animate-pulse">
            {recommendation.risk_level} CROWD RISK — {recommendation.zone}
          </span>
        )}
      </div>

      {!triggered ? (
        <p className="text-sm text-neutral-500">
          No intervention needed. {recommendation?.reason || 'Monitoring all zones.'}
        </p>
      ) : (
        <div>
          <p className="text-sm text-neutral-700 mb-2">{recommendation.reason}</p>
          <p className="text-xs font-semibold text-neutral-500 uppercase mb-1">Recommended Actions</p>
          <ul className="space-y-1">
            {recommendation.actions.map((a, i) => (
              <li key={i} className="text-sm text-neutral-800 flex gap-2">
                <span className="text-red-500">•</span>{a}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-3 text-[11px] text-neutral-400">Prototype Risk Estimation — heuristic, not scientifically validated.</p>
    </div>
  )
}
