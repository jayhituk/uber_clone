import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatDistanceShort } from '../../utils/mapHelpers'
import { getManeuverIcon } from './mapMarkers'

const NavigationBanner = ({
  currentStep,
  stepsCount,
  activeStepIndex,
  dropoffLocation,
  showGpsToggle,
  routeSource,
  gpsDistanceMeters,
  onStepChange,
  onSwitchRouteSource
}) => {
  const ManeuverIcon = getManeuverIcon(currentStep?.type, currentStep?.modifier)

  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-[450] mx-auto max-w-xl">
      <div className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-[#0b6b57] px-4 py-3 text-white shadow-xl ring-1 ring-white/10">
        <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center">
          <ManeuverIcon className="h-8 w-8 stroke-[2.5]" aria-hidden="true" />
          {currentStep?.distance > 0 && currentStep.type !== 'arrive' && (
            <span className="mt-0.5 text-[10px] font-bold leading-none text-emerald-100">
              {formatDistanceShort(currentStep.distance)}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-emerald-100/90">
            {currentStep ? currentStep.title : 'Head toward dropoff'}
          </p>
          <p className="truncate text-lg font-semibold leading-tight tracking-tight sm:text-xl">
            {currentStep?.target || dropoffLocation || 'Destination'}
          </p>
        </div>

        {stepsCount > 1 && (
          <div className="flex shrink-0 items-center gap-0.5 rounded-full bg-black/20 p-1">
            <button
              type="button"
              onClick={() => onStepChange(-1)}
              disabled={activeStepIndex === 0}
              aria-label="Previous turn"
              className="rounded-full p-1 transition hover:bg-white/15 disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[2.4rem] text-center text-[10px] font-semibold tabular-nums">
              {activeStepIndex + 1}/{stepsCount}
            </span>
            <button
              type="button"
              onClick={() => onStepChange(1)}
              disabled={activeStepIndex >= stepsCount - 1}
              aria-label="Next turn"
              className="rounded-full p-1 transition hover:bg-white/15 disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {showGpsToggle && (
        <div className="mt-2 flex justify-center">
          <button
            type="button"
            onClick={onSwitchRouteSource}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#121820]/90 px-3 py-1 text-[11px] font-medium text-slate-100 shadow-lg ring-1 ring-white/15 backdrop-blur-sm transition hover:bg-[#1e293b]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            {routeSource === 'trip'
              ? `Showing Pickup → Dropoff (GPS ~${Math.round(gpsDistanceMeters / 1000)} km away) · Switch to My GPS`
              : 'Showing My GPS → Dropoff · Switch to Pickup → Dropoff'}
          </button>
        </div>
      )}
    </div>
  )
}

export default NavigationBanner
