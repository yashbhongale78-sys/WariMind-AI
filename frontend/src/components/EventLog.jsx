export default function EventLog({ events }) {
  return (
    <div className="bg-white rounded-xl border border-neutral-200 p-4">
      <h2 className="font-semibold text-neutral-900 mb-2">Event Log</h2>
      <div className="space-y-1 max-h-40 overflow-y-auto font-mono text-xs">
        {(!events || events.length === 0) && <p className="text-neutral-400">No events yet.</p>}
        {events?.slice().reverse().map((e, i) => (
          <div key={i} className="text-neutral-600">
            <span className="text-neutral-400">{e.time}</span> {e.message}
          </div>
        ))}
      </div>
    </div>
  )
}
