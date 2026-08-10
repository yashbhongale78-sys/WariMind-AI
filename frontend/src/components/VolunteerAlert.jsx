import { useState, useEffect } from 'react'

export default function VolunteerAlert({ alert }) {
  const [acknowledged, setAcknowledged] = useState(false)
  const [lastZone, setLastZone] = useState(null)

  useEffect(() => {
    if (alert && alert.zone !== lastZone) {
      setAcknowledged(false)
      setLastZone(alert.zone)
    }
  }, [alert, lastZone])

  if (!alert || acknowledged) return null

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 border-t-4 border-red-500">
        <p className="text-red-600 font-bold text-sm tracking-wide">VOLUNTEER ALERT</p>
        <h2 className="text-xl font-bold text-neutral-900 mt-1">{alert.title}</h2>
        <p className="text-neutral-500 text-sm">{alert.zone}</p>

        <div className="mt-4 space-y-2 text-sm">
          <div>
            <span className="font-semibold text-neutral-700">Task: </span>
            <span className="text-neutral-800">{alert.task}</span>
          </div>
          <div>
            <span className="font-semibold text-neutral-700">Reason: </span>
            <span className="text-neutral-800">{alert.reason}</span>
          </div>
        </div>

        <button
          onClick={() => setAcknowledged(true)}
          className="mt-5 w-full bg-neutral-900 text-white rounded-lg py-2.5 font-medium hover:bg-neutral-800 transition"
        >
          ACKNOWLEDGE
        </button>
      </div>
    </div>
  )
}
