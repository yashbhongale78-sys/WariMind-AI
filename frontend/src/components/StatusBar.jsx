export default function StatusBar({ status }) {
  const isActive = status?.status === 'RUNNING'
  return (
    <div className="flex items-center justify-between bg-white border-b border-neutral-200 px-6 py-3">
      <div>
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${isActive ? 'bg-green-500' : 'bg-neutral-300'}`} />
          <h1 className="text-lg font-semibold text-neutral-900">
            WariMind AI <span className="text-neutral-400 font-normal">● {status?.status || 'IDLE'}</span>
          </h1>
        </div>
        <p className="text-sm text-neutral-500">AI-Powered Wari Intelligence — Prototype</p>
      </div>
      <div className="flex items-center gap-4 text-sm">
        <span className="px-2.5 py-1 rounded-md bg-neutral-100 text-neutral-700 font-medium">
          {status?.mode || 'NORMAL'} MODE
        </span>
        <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-medium">
          COMPUTE: {status?.compute_device || '—'}
        </span>
        <span className="px-2.5 py-1 rounded-md bg-neutral-100 text-neutral-700 font-medium">
          {status?.fps ? `${status.fps} FPS` : '— FPS'}
        </span>
      </div>
    </div>
  )
}
