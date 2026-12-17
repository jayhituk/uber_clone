import { CheckCircle2, Radio, UserRound, X } from 'lucide-react'
import RideMapPreview from '../RideMapPreview'
import RideModal from '../RideModal'

const RiderNavigationView = ({
  pickupLocation,
  dropoffLocation,
  tripSummary,
  activeRide,
  ride,
  riderCoords,
  captainCoords,
  captainInfo,
  mapStatus,
  routeInfo,
  isTracking,
  isConnected,
  gpsError,
  endRideError,
  isEndingRide,
  onRouteUpdate,
  onGoHome,
  onEndRide
}) => {
  const captainName = [
    captainInfo?.fullName?.firstname,
    captainInfo?.fullName?.lastname
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <RideModal
      title="Live trip navigation"
      onClose={onGoHome}
      fullScreen
      centeredOnDesktop={false}
      hideCloseButton
    >
      <RideMapPreview
        pickupLocation={pickupLocation}
        dropoffLocation={dropoffLocation}
        tripSummary={tripSummary}
        ride={activeRide}
        riderCoords={riderCoords}
        captainCoords={captainCoords}
        status={mapStatus}
        navigationMode
        onRouteUpdate={onRouteUpdate}
        sheetAlert={
          <>
            {routeInfo?.isNearDestination && (
              <p className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500/20 px-3 py-2 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Destination reached! You can end the ride now.
              </p>
            )}
            {(gpsError || endRideError) && (
              <p role="alert" className="rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-200">
                {endRideError || gpsError}
              </p>
            )}
          </>
        }
        sheetDetails={
          <div className="flex items-center gap-3 rounded-2xl bg-white/5 px-3.5 py-2.5 text-xs ring-1 ring-white/10">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10">
              <UserRound className="h-4 w-4 text-slate-200" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-white">
                {captainName || 'Your captain'}
                {captainInfo?.vehicle && (
                  <span className="ml-1.5 font-normal text-slate-400">
                    · {captainInfo.vehicle.color} {captainInfo.vehicle.vehicleType} ·{' '}
                    <span className="font-mono font-semibold text-slate-200">
                      {captainInfo.vehicle.plateNumber}
                    </span>
                  </span>
                )}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-slate-400">
                <Radio className="h-3 w-3 animate-pulse text-emerald-400" />
                {captainCoords
                  ? 'Captain live location connected'
                  : isTracking
                    ? isConnected
                      ? 'Sharing your live GPS'
                      : 'Auto-syncing · Socket offline'
                    : 'Connecting live GPS...'}
              </p>
            </div>
            <span className="shrink-0 text-sm font-bold text-white">
              ₹{new Intl.NumberFormat('en-IN').format(activeRide?.fare ?? ride.fare)}
            </span>
          </div>
        }
        sheetActions={{
          left: (
            <button
              type="button"
              onClick={onGoHome}
              title="Home (keep ride active)"
              aria-label="Go to Home"
              className="grid h-12 w-12 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          ),
          right: (
            <button
              type="button"
              onClick={onEndRide}
              disabled={isEndingRide}
              className="rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isEndingRide ? 'Ending...' : 'End ride'}
            </button>
          )
        }}
      />
    </RideModal>
  )
}

export default RiderNavigationView
