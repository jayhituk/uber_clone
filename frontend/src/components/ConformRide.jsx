import { Home } from 'lucide-react'
import RideMapPreview from './RideMapPreview'
import RideModal from './RideModal'
import useRideSync from '../hooks/useRideSync'
import ConfirmRidePanel from './conformRide/conformRidePanel'
import RideStatusPanel from './conformRide/RideStatusPanel'
import RideCompletedPanel from './conformRide/RideCompletedPanel'
import RiderNavigationView from './conformRide/RiderNavigationView'

const ConformRide = ({
  ride,
  pickupLocation,
  dropoffLocation,
  tripSummary,
  onBack,
  onGoHome,
  onRideUpdate,
  onConfirm,
  confirmation,
  isConfirming,
  error
}) => {
  const {
    activeRide,
    displayStatus,
    isInProgress,
    isCompleted,
    captainCoords,
    captainInfo,
    riderCoords,
    statusNotice,
    routeInfo,
    setRouteInfo,
    isEndingRide,
    endRideError,
    gpsError,
    isTracking,
    isConnected,
    handleEndRideByRider
  } = useRideSync({ confirmation, onRideUpdate })

  const mapStatus = isInProgress
    ? 'in_progress'
    : displayStatus === 'accepted' || (captainCoords && !isCompleted)
      ? 'accepted'
      : null

  const handleCloseAction = confirmation ? onGoHome || onBack : onBack

  if (confirmation && isInProgress) {
    return (
      <RiderNavigationView
        pickupLocation={pickupLocation}
        dropoffLocation={dropoffLocation}
        tripSummary={tripSummary}
        activeRide={activeRide}
        ride={ride}
        riderCoords={riderCoords}
        captainCoords={captainCoords}
        captainInfo={captainInfo}
        mapStatus={mapStatus}
        routeInfo={routeInfo}
        isTracking={isTracking}
        isConnected={isConnected}
        gpsError={gpsError}
        endRideError={endRideError}
        isEndingRide={isEndingRide}
        onRouteUpdate={setRouteInfo}
        onGoHome={handleCloseAction}
        onEndRide={handleEndRideByRider}
      />
    )
  }

  return (
    <RideModal
      title="Confirm your ride"
      onClose={handleCloseAction}
      fullScreen
      centeredOnDesktop
    >
      <div className="flex h-full min-h-0 flex-col bg-white">
        <RideMapPreview
          pickupLocation={pickupLocation}
          dropoffLocation={dropoffLocation}
          tripSummary={tripSummary}
          ride={activeRide}
          riderCoords={isCompleted ? null : riderCoords}
          captainCoords={isCompleted ? null : captainCoords}
          status={mapStatus}
          onRouteUpdate={setRouteInfo}
        />

        <section className="-mt-4 flex min-h-0 flex-1 flex-col rounded-t-2xl bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 shadow-[0_-8px_24px_rgba(0,0,0,0.12)]">
          <div className="mb-3 shrink-0 pr-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              {confirmation ? 'Live trip status' : 'Final step'}
            </p>
            <h2 className="mt-1 text-lg font-semibold">
              {isCompleted
                ? 'Ride completed'
                : displayStatus === 'accepted'
                  ? 'Captain is on the way'
                  : confirmation
                    ? 'Waiting for a captain'
                    : 'Confirm your ride'}
            </h2>
          </div>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto">
            {confirmation ? (
              isCompleted ? (
                <RideCompletedPanel
                  statusNotice={statusNotice}
                  activeRide={activeRide}
                  ride={ride}
                />
              ) : (
                <RideStatusPanel
                  otp={confirmation.otp}
                  displayStatus={displayStatus}
                  statusNotice={statusNotice}
                  captainInfo={captainInfo}
                  captainCoords={captainCoords}
                  isTracking={isTracking}
                  isConnected={isConnected}
                  gpsError={gpsError}
                />
              )
            ) : (
              <ConfirmRidePanel
                ride={ride}
                pickupLocation={pickupLocation}
                dropoffLocation={dropoffLocation}
              />
            )}

            {(error || endRideError) && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {endRideError || error}
              </p>
            )}
          </div>

          <div className="mt-3 flex shrink-0 gap-2 border-t border-neutral-200 pt-3">
            <button
              type="button"
              onClick={handleCloseAction}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 py-3 text-sm font-semibold transition hover:bg-neutral-50"
            >
              {confirmation && <Home className="h-4 w-4" aria-hidden="true" />}
              {confirmation ? 'Home' : 'Back to details'}
            </button>

            {!confirmation && (
              <button
                type="button"
                onClick={onConfirm}
                disabled={isConfirming}
                className="flex-1 rounded-lg bg-[#ffad3b] py-3 text-sm font-semibold text-white transition hover:bg-[#f39a22] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isConfirming ? 'Requesting ride...' : 'Confirm your ride'}
              </button>
            )}
          </div>
        </section>
      </div>
    </RideModal>
  )
}

export default ConformRide
