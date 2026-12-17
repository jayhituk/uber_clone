import useCaptainDashboard from '../hooks/useCaptainDashboard'
import CaptainNavbar from '../components/CaptainNavbar'
import CaptainAvailabilityCard from '../components/captain/CaptainAvailabilityCard'
import CaptainRideBoard from '../components/captain/CaptainRideBoard'

const CaptainLoginHome = () => {
  const {
    firstName,
    status,
    isActive,
    isUpdating,
    error,
    rideNotice,
    dismissRideNotice,
    captainRide,
    availableRides,
    currentRide,
    currentRideId,
    isMapMinimized,
    minimizeMap,
    openMap,
    captainCoords,
    riderCoords,
    isTracking,
    isConnected,
    gpsError,
    rideBoardError,
    rideActionError,
    rideActionErrorId,
    rideActionId,
    updateAvailability,
    performRideAction,
    confirmCancelRide
  } = useCaptainDashboard()

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <CaptainNavbar />

        <section className="pb-8 pt-8 sm:pb-10 sm:pt-12">
          <p className="text-sm font-semibold text-slate-500">Captain dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Manage your availability and get ready for your next trip.
          </p>
        </section>

        {error && (
          <p
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </p>
        )}

        {rideNotice && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
            <p>{rideNotice}</p>
            <button
              type="button"
              onClick={dismissRideNotice}
              className="shrink-0 text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid gap-6 pb-12 lg:grid-cols-[1fr_1fr]">
          <CaptainAvailabilityCard
            isActive={isActive}
            isUpdating={isUpdating}
            status={status}
            hasActiveRide={Boolean(currentRideId)}
            isConnected={isConnected}
            isTracking={isTracking}
            captainCoords={captainCoords}
            gpsError={gpsError}
            onToggleAvailability={updateAvailability}
          />

          <CaptainRideBoard
            captainRide={captainRide}
            currentRide={currentRide}
            availableRides={availableRides}
            rideBoardError={rideBoardError}
            rideActionId={rideActionId}
            rideActionError={rideActionError}
            rideActionErrorId={rideActionErrorId}
            captainCoords={captainCoords}
            riderCoords={riderCoords}
            isTracking={isTracking}
            gpsError={gpsError}
            isMapMinimized={isMapMinimized}
            onGoHome={minimizeMap}
            onOpenMap={openMap}
            onAccept={(rideId) => performRideAction(rideId, 'accept')}
            onCancel={confirmCancelRide}
            onVerifyOtp={(rideId, otp) => performRideAction(rideId, 'verify', otp)}
            onComplete={(rideId) => performRideAction(rideId, 'complete')}
          />
        </div>
      </div>
    </main>
  )
}

export default CaptainLoginHome
