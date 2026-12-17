const CompactMapOverlay = ({ etaLabel, onRecenter }) => (
  <div className="pointer-events-none absolute right-3 top-3 z-[400] flex flex-col items-end gap-1.5">
    <div className="rounded-lg bg-white/95 px-3 py-1.5 text-right text-[11px] font-semibold text-neutral-800 shadow-md">
      <p className="flex items-center justify-end gap-1.5 text-[10px] uppercase tracking-wider text-emerald-700">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        Pickup → Dropoff
      </p>
      {etaLabel && <p className="mt-0.5 text-neutral-700">{etaLabel}</p>}
    </div>

    <button
      type="button"
      onClick={onRecenter}
      className="pointer-events-auto rounded-lg bg-neutral-950/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow transition hover:bg-neutral-800"
    >
      Recenter
    </button>
  </div>
)

export default CompactMapOverlay
