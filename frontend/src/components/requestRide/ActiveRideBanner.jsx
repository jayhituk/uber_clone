import { Radio } from 'lucide-react'

const ActiveRideBanner = ({ status, dropoffLocation, onOpenMap }) => (
  <div className="flex items-center justify-between gap-3 rounded-2xl bg-neutral-950 px-4 py-3 text-white shadow-sm">
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
        <Radio className="h-3.5 w-3.5 animate-pulse" />
        {status?.replace('_', ' ') || 'Active ride'}
      </p>
      <p className="mt-0.5 truncate text-xs text-white/80">
        To {dropoffLocation}
      </p>
    </div>
    <button
      type="button"
      onClick={onOpenMap}
      className="shrink-0 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-neutral-950 transition hover:bg-emerald-400"
    >
      Open live map
    </button>
  </div>
)

export default ActiveRideBanner
