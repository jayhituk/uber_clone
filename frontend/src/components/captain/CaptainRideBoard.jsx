import CaptainRide from '../CaptainRide'

const CaptainRideBoard = ({
  captainRide,
  currentRide,
  availableRides,
  rideBoardError,
  rideActionId,
  rideActionError,
  rideActionErrorId,
  captainCoords,
  riderCoords,
  isTracking,
  gpsError,
  isMapMinimized,
  onGoHome,
  onOpenMap,
  onAccept,
  onCancel,
  onVerifyOtp,
  onComplete
}) => (
  <div className="space-y-5">
    {rideBoardError && captainRide && (
      <p
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
      >
        {rideBoardError}
      </p>
    )}

    {currentRide ? (
      <CaptainRide
        key={currentRide.id}
        ride={currentRide}
        isActionPending={rideActionId === currentRide.id}
        error={rideActionErrorId === currentRide.id ? rideActionError : ''}
        captainCoords={captainCoords}
        riderCoords={riderCoords}
        isTracking={isTracking}
        gpsError={gpsError}
        isMapMinimized={isMapMinimized}
        onGoHome={onGoHome}
        onOpenMap={onOpenMap}
        onAccept={onAccept}
        onCancel={onCancel}
        onVerifyOtp={onVerifyOtp}
        onComplete={onComplete}
      />
    ) : captainRide && availableRides.length > 0 ? (
      availableRides.map((ride) => (
        <CaptainRide
          key={ride.id}
          ride={ride}
          isActionPending={rideActionId === ride.id}
          error={rideActionErrorId === ride.id ? rideActionError : ''}
          onAccept={onAccept}
          onCancel={onCancel}
          onVerifyOtp={onVerifyOtp}
          onComplete={onComplete}
        />
      ))
    ) : (
      <section className="rounded-3xl bg-neutral-950 p-6 text-white shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55">
          Rides
        </p>
        <h2 className="mt-3 text-2xl font-semibold">
          {captainRide ? 'Waiting for ride requests' : 'Ready for your next trip?'}
        </h2>
        <p className="mt-3 text-sm leading-6 text-white/70">
          {captainRide
            ? 'New ride requests will appear here automatically.'
            : 'Go active when you are ready to receive ride requests.'}
        </p>
      </section>
    )}
  </div>
)

export default CaptainRideBoard
