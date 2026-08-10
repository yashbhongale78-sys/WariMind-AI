import { useState } from 'react'

const AMENITIES = [
  { icon: '💧', label: 'Water Point', distance: '120 m' },
  { icon: '🏥', label: 'Medical Camp', distance: '350 m' },
  { icon: '🚻', label: 'Toilet', distance: '80 m' },
]

export default function PilgrimView() {
  const [sosSent, setSosSent] = useState(false)

  return (
    <div className="min-h-screen bg-neutral-50 p-4 max-w-md mx-auto">
      <h1 className="text-lg font-semibold text-neutral-900 mt-4">WariMind — Pilgrim View</h1>
      <p className="text-sm text-neutral-500 mb-4">Prototype Simulation</p>

      <div className="bg-white rounded-xl border border-neutral-200 p-4 mb-4">
        <p className="text-xs font-medium text-neutral-500 uppercase mb-1">Current Route</p>
        <p className="text-neutral-800 text-sm">Wari route — Zone B approaching</p>
        <div className="mt-2 aspect-[3/1] bg-neutral-100 rounded-lg flex items-center justify-center text-neutral-400 text-xs">
          Route map (prototype)
        </div>
      </div>

      <div className="bg-white rounded-xl border border-neutral-200 p-4 mb-4">
        <p className="text-xs font-medium text-neutral-500 uppercase mb-2">Nearby</p>
        <div className="space-y-2">
          {AMENITIES.map((a) => (
            <div key={a.label} className="flex items-center justify-between text-sm">
              <span>{a.icon} {a.label}</span>
              <span className="text-neutral-400">{a.distance}</span>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={() => setSosSent(true)}
        className="w-full bg-red-600 text-white font-semibold rounded-xl py-4 text-lg shadow-sm hover:bg-red-700 transition"
      >
        {sosSent ? 'SOS SENT (Prototype)' : 'EMERGENCY SOS'}
      </button>
      <p className="text-center text-xs text-neutral-400 mt-2">Prototype SOS — not connected to real dispatch</p>
    </div>
  )
}
