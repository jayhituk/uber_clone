import { useEffect, useState } from 'react'
import { CheckCircle2, Map, Radio, X } from 'lucide-react'
import LiveTrackingMap from './LiveTrackingMap'

const CaptainRide = ({
  ride,
  isActionPending,
  error,
  captainCoords = null,
  riderCoords = null,
  isTracking = false,
  gpsError = '',
  isMapMinimized = false,
  onGoHome,
  onOpenMap,
  onAccept,
  onCancel,
  onVerifyOtp,
  onComplete
}) => {
  const [otp, setOtp] = useState('')
  const [routeInfo, setRouteInfo] = useState(null)

  const showLiveMap =
    ride.status === 'accepted' || ride.status === 'in_progress'
  const showFullScreenMap =
    ride.status === 'in_progress' && !isMapMinimized

  useEffect(() => {
    if (!showFullScreenMap) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [showFullScreenMap])

  const handleVerify = (event) => {
    event.preventDefault()
    if (/^\d{6}$/.test(otp)) {
      onVerifyOtp(ride.id, otp)
    }
  }

  const handleEndRide = () => {
    if (!routeInfo?.isNearDestination) {
      const distanceText =
        routeInfo?.gpsDistanceAwayKm != null && !routeInfo?.isGpsOnRoute
          ? `Your live GPS is about ${routeInfo.gpsDistanceAwayKm} km from the route.`
          : 'You may not have reached the dropoff yet.'
      if (
        !window.confirm(
          `${distanceText} Are you sure you want to end this ride now?`
        )
      ) {
        return
      }
    }
    onComplete(ride.id)
  }

  if (showFullScreenMap) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-[#0b1622] text-white">
        <LiveTrackingMap
          pickupLocation={ride.pickup}
          dropoffLocation={ride.dropoff}
          riderCoords={riderCoords}
          captainCoords={captainCoords}
          status={ride.status}
          ride={ride}
          navigationMode
          onRouteUpdate={setRouteInfo}
          sheetAlert={
            <>
              {routeInfo?.isNearDestination && (
                <p className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500/20 px-3 py-2 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Destination reached! Tap End ride to complete this trip.
                </p>
              )}
              {gpsError && (
                <p role="alert" className="rounded-lg bg-amber-500/15 px-3 py-2 text-xs text-amber-200">
                  {gpsError}
                </p>
              )}
              {error && (
                <p role="alert" className="rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-200">
                  {error}
                </p>
              )}
            </>
          }
          sheetDetails={
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 px-3.5 py-2.5 text-xs ring-1 ring-white/10">
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">
                  {ride.dropoff}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-slate-400">
                  <Radio className="h-3 w-3 animate-pulse text-emerald-400" />
                  {riderCoords
                    ? 'Rider live location connected'
                    : isTracking
                      ? 'Sharing captain GPS'
                      : 'Connecting GPS...'}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[11px] text-slate-400">{ride.rideName}</p>
                <p className="text-sm font-bold text-white">₹{ride.fare}</p>
              </div>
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
                onClick={handleEndRide}
                disabled={isActionPending}
                className="rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isActionPending ? 'Ending...' : 'End ride'}
              </button>
            )
          }}
        />
      </div>
    )
  }

  return (
    <section className="rounded-3xl bg-neutral-950 p-6 text-white shadow-sm sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55">
        {ride.status === 'requested' ? 'Ride request' : 'Your current ride'}
      </p>
      <h2 className="mt-3 text-2xl font-semibold">
        {ride.status === 'requested'
          ? 'New ride request'
          : ride.status === 'accepted'
            ? 'Ride accepted'
            : 'Ride in progress'}
      </h2>

      {showLiveMap && ride.status === 'accepted' && (
        <div className="mt-4 space-y-2">
          <div className="overflow-hidden rounded-2xl border border-white/10">
            <LiveTrackingMap
              pickupLocation={ride.pickup}
              dropoffLocation={ride.dropoff}
              riderCoords={riderCoords}
              captainCoords={captainCoords}
              status={ride.status}
              ride={ride}
              heightClass="h-64"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
            <span className="flex items-center gap-1.5 font-medium text-emerald-300">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              {riderCoords
                ? 'Rider live location connected'
                : isTracking
                  ? 'Sharing your GPS · Waiting for rider...'
                  : 'Starting live GPS...'}
            </span>
            <span className="text-white/60">Pickup → Dropoff</span>
          </div>

          {gpsError && (
            <p role="alert" className="rounded-lg bg-amber-500/15 px-3 py-2 text-xs text-amber-200">
              {gpsError}
            </p>
          )}
        </div>
      )}

      <div className="mt-4 space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
        <div>
          <p className="text-xs text-white/55">Pickup</p>
          <p className="mt-1 text-sm font-medium">{ride.pickup}</p>
        </div>
        <div className="border-t border-white/10 pt-3">
          <p className="text-xs text-white/55">Dropoff</p>
          <p className="mt-1 text-sm font-medium">{ride.dropoff}</p>
        </div>
        <div className="flex items-center justify-between border-t border-white/10 pt-3 text-sm">
          <span className="text-white/65">
            {ride.rideName}
            {Number.isFinite(ride.ratePerKilometer) &&
              ` · ₹${ride.ratePerKilometer}/km`}
          </span>
          <span className="font-semibold">₹{ride.fare}</span>
        </div>
        {ride.distance && ride.duration && (
          <p className="border-t border-white/10 pt-3 text-xs text-white/65">
            Trip distance:{' '}
            {new Intl.NumberFormat('en-IN', {
              maximumFractionDigits: 1
            }).format(ride.distance.kilometers)}{' '}
            km · about {ride.duration.minutes} min by road
          </p>
        )}
      </div>

      {ride.status === 'requested' && (
        <button
          type="button"
          onClick={() => onAccept(ride.id)}
          disabled={isActionPending}
          className="mt-5 w-full rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isActionPending ? 'Accepting...' : 'Accept ride'}
        </button>
      )}

      {ride.status === 'accepted' && (
        <>
          <form onSubmit={handleVerify} className="mt-5">
            <label htmlFor={`ride-otp-${ride.id}`} className="text-sm font-medium">
              Enter the rider&apos;s 6-digit start code
            </label>
            <input
              id={`ride-otp-${ride.id}`}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={otp}
              onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))}
              required
              className="mt-2 w-full rounded-xl border border-white/15 bg-white px-4 py-3 text-center font-mono text-xl tracking-[0.4em] text-neutral-950 outline-none focus:ring-2 focus:ring-emerald-400"
            />
            <button
              type="submit"
              disabled={isActionPending || otp.length !== 6}
              className="mt-3 w-full rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isActionPending ? 'Verifying...' : 'Verify code and start ride'}
            </button>
          </form>
          <button
            type="button"
            onClick={() => onCancel(ride.id)}
            disabled={isActionPending}
            className="mt-3 w-full rounded-xl border border-red-300/40 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isActionPending ? 'Updating ride...' : 'Cancel ride'}
          </button>
          <p className="mt-2 text-center text-xs text-white/55">
            The request will return to the queue for other captains.
          </p>
        </>
      )}

      {ride.status === 'in_progress' && (
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onOpenMap}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            Open live map
          </button>
          <button
            type="button"
            onClick={handleEndRide}
            disabled={isActionPending}
            className="inline-flex flex-1 items-center justify-center rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isActionPending ? 'Ending...' : 'End ride'}
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-500/15 p-3 text-sm text-red-200">
          {error}
        </p>
      )}
    </section>
  )
}

export default CaptainRide
