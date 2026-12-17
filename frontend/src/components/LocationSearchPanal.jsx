import { useMemo, useState } from 'react'
import { Banknote } from 'lucide-react'
import FareOptionList from './FareOptionList'
import RideMapPreview from './RideMapPreview'
import RideModal from './RideModal'

export const LocationSuggestionsPanel = ({
  id,
  suggestions,
  activeIndex,
  isLoading,
  onSelectSuggestion
}) => (
  <div
    id={id}
    role="listbox"
    className="absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-y-auto rounded-xl border border-neutral-200 bg-white py-1 shadow-xl"
  >
    {isLoading && (
      <p className="px-4 py-3 text-sm text-neutral-500" role="status">
        Searching addresses...
      </p>
    )}
    {suggestions.map((suggestion, index) => (
      <button
        key={suggestion.placeId}
        id={`${id}-suggestion-${index}`}
        type="button"
        role="option"
        aria-selected={index === activeIndex}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => onSelectSuggestion(suggestion)}
        className={`block w-full px-4 py-3 text-left text-sm text-neutral-800 ${
          index === activeIndex ? 'bg-neutral-100' : 'hover:bg-neutral-50'
        }`}
      >
        {suggestion.description}
      </button>
    ))}
    <p className="border-t border-neutral-100 px-4 py-2 text-right text-xs text-neutral-500">
      © OpenStreetMap contributors · Photon
    </p>
  </div>
)

const LocationSearchPanal = ({
  rides,
  selectedRide,
  onSelectRide,
  onClose,
  onContinue,
  pickupLocation,
  dropoffLocation,
  tripSummary
}) => {
  const [showOfflineTypes, setShowOfflineTypes] = useState(false)

  const uniqueOnlineCount = useMemo(() => {
    const ids = new Set()
    for (const ride of rides) {
      const list = Array.isArray(ride.availableCaptains)
        ? ride.availableCaptains
        : ride.captainPreview
          ? [ride.captainPreview]
          : []
      for (const cap of list) {
        if (cap?.id) ids.add(cap.id)
      }
    }
    return ids.size
  }, [rides])

  const onlineRides = useMemo(
    () => rides.filter((ride) => (ride.availableCaptainsCount ?? 0) > 0),
    [rides]
  )

  const hasAnyOnline = uniqueOnlineCount > 0
  const visibleRides =
    hasAnyOnline && !showOfflineTypes ? onlineRides : rides
  const hasOfflineOptions = hasAnyOnline && onlineRides.length < rides.length

  const handleContinueClick = () => {
    const currentIsVisible = visibleRides.some((r) => r.name === selectedRide)
    if (!currentIsVisible && visibleRides[0]) {
      onSelectRide(visibleRides[0].name)
      return
    }
    onContinue()
  }

  return (
    <RideModal
      title="Choose a vehicle"
      onClose={onClose}
      fullScreen
      centeredOnDesktop
    >
      <div className="flex h-full min-h-0 flex-col bg-white">
        <RideMapPreview
          pickupLocation={pickupLocation}
          dropoffLocation={dropoffLocation}
          tripSummary={tripSummary}
        />
        <section className="-mt-5 flex min-h-0 flex-1 flex-col rounded-t-2xl bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 shadow-[0_-8px_24px_rgba(0,0,0,0.12)]">
          <div className="mb-3 shrink-0 text-center">
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-neutral-300" />
            <h2 className="text-lg font-semibold">Choose a trip</h2>
            <p className="mt-0.5 text-xs font-medium text-emerald-700">
              {uniqueOnlineCount === 0
                ? 'No captains are online right now'
                : uniqueOnlineCount === 1
                  ? '1 captain online · showing actual data'
                  : `${uniqueOnlineCount} captains online · showing all online`}
            </p>
            {tripSummary && (
              <p className="mt-1 text-xs font-medium text-neutral-700">
                {tripSummary.label}
              </p>
            )}
            <p className="mt-1 text-[10px] text-neutral-500">
              Fare = road distance × rate, rounded up. Tolls and waiting fees are excluded.
            </p>
          </div>

          {!hasAnyOnline && (
            <p className="mb-2.5 shrink-0 rounded-lg bg-amber-50 px-3 py-2 text-center text-xs text-amber-900">
              No verified captain is active right now. Showing estimated fares only.
            </p>
          )}

          {hasOfflineOptions && (
            <div className="mb-2 flex shrink-0 justify-end">
              <button
                type="button"
                onClick={() => setShowOfflineTypes((prev) => !prev)}
                className="text-xs font-semibold text-neutral-700 underline underline-offset-2 hover:text-black"
              >
                {showOfflineTypes
                  ? 'Show only online captains'
                  : 'Show all fare options'}
              </button>
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto">
            <FareOptionList
              rides={visibleRides}
              selectedRide={selectedRide}
              onSelectRide={onSelectRide}
            />
          </div>

          <div className="mt-3 flex shrink-0 items-center gap-3 border-t border-neutral-200 py-3">
            <div className="flex h-9 w-11 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700">
              <Banknote className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] text-neutral-500">Payment</p>
              <p className="truncate text-sm font-semibold">Cash payment</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleContinueClick}
            className="shrink-0 rounded-lg bg-[#ffad3b] py-3 text-sm font-semibold text-white transition hover:bg-[#f39a22]"
          >
            {hasAnyOnline ? 'View captain & continue' : 'Continue to request'}
          </button>
        </section>
      </div>
    </RideModal>
  )
}

export default LocationSearchPanal
