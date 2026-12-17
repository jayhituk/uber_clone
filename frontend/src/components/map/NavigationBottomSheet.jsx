import {
  formatArrivalClock,
  formatDistanceShort,
  formatDurationLabel
} from '../../utils/mapHelpers'

const NavigationBottomSheet = ({
  effectiveDistance,
  effectiveDuration,
  sheetAlert,
  sheetDetails,
  sheetActions
}) => {
  const durationLabel = formatDurationLabel(effectiveDuration?.minutes)
  const distanceLabel = effectiveDistance?.meters
    ? formatDistanceShort(effectiveDistance.meters)
    : Number.isFinite(effectiveDistance?.kilometers)
      ? `${effectiveDistance.kilometers} km`
      : '—'
  const arrivalClock = formatArrivalClock(effectiveDuration?.minutes)

  return (
    <section className="relative z-[460] shrink-0 rounded-t-3xl border-t border-white/10 bg-[#111518] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2.5 text-white shadow-[0_-10px_30px_rgba(0,0,0,0.45)]">
      <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/25" />

      {sheetAlert && <div className="mx-auto mb-2.5 max-w-2xl">{sheetAlert}</div>}
      {sheetDetails && <div className="mx-auto mb-3 max-w-2xl">{sheetDetails}</div>}

      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
        <div className="shrink-0">{sheetActions?.left}</div>

        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-2xl font-semibold leading-tight text-[#34d399] sm:text-3xl">
            {durationLabel}
          </p>
          <p className="mt-0.5 truncate text-sm text-slate-300 tabular-nums">
            {distanceLabel}
            {arrivalClock ? ` · ${arrivalClock}` : ''}
          </p>
        </div>

        <div className="shrink-0">{sheetActions?.right}</div>
      </div>
    </section>
  )
}

export default NavigationBottomSheet
