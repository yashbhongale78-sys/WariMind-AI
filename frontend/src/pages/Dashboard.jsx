import { useEffect, useState } from 'react'
import { startPolling, api } from '../services/api'
import StatusBar from '../components/StatusBar'
import LiveVideoPanel from '../components/LiveVideoPanel'
import DigitalTwin from '../components/DigitalTwin'
import AnalyticsPanel from '../components/AnalyticsPanel'
import DecisionPanel from '../components/DecisionPanel'
import EventLog from '../components/EventLog'
import VolunteerAlert from '../components/VolunteerAlert'

export default function Dashboard() {
  const [data, setData] = useState({})

  useEffect(() => {
    const stop = startPolling(setData, 1000)
    return stop
  }, [])

  return (
    <div className="min-h-screen bg-neutral-50">
      <StatusBar status={data.status} />

      <div className="p-6 max-w-7xl mx-auto space-y-4">
        <div className="flex gap-2">
          <button onClick={() => api.startDemo()} className="px-3 py-1.5 text-sm font-medium rounded-md bg-neutral-900 text-white hover:bg-neutral-800">
            Start Demo Mode
          </button>
          <button onClick={() => api.startNormal()} className="px-3 py-1.5 text-sm font-medium rounded-md bg-white border border-neutral-300 hover:bg-neutral-100">
            Start Normal Mode
          </button>
          <button onClick={() => api.stopDemo()} className="px-3 py-1.5 text-sm font-medium rounded-md bg-white border border-neutral-300 hover:bg-neutral-100">
            Stop
          </button>
        </div>

        <AnalyticsPanel analytics={data.analytics} risk={data.risk} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <LiveVideoPanel status={{ ...data.status, people_count: data.analytics?.people_count }} />
          <DigitalTwin zoneDensity={data.analytics?.zone_density} recommendation={data.recommendations?.recommendation} />
        </div>

        <DecisionPanel recommendation={data.recommendations?.recommendation} />

        <EventLog events={data.events} />

        {data.error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
            {data.error}
          </div>
        )}
      </div>

      <VolunteerAlert alert={data.recommendations?.volunteer_alert} />
    </div>
  )
}
