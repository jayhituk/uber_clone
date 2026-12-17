import { Radio, UserRound } from 'lucide-react'

const RideStatusPanel = ({
  otp,
  displayStatus,
  statusNotice,
  captainInfo,
  captainCoords,
  isTracking,
  isConnected,
  gpsError
}) => {
  const captainName = [
    captainInfo?.fullName?.firstname,
    captainInfo?.fullName?.lastname
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <section
      aria-live="polite"
      className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center"
    >
      {statusNotice && (
        <p className="rounded-lg bg-white/80 px-3 py-2 text-xs font-medium text-emerald-900">
          {statusNotice}
        </p>
      )}

      {captainInfo && (
        <div className="flex items-center gap-3 rounded-xl bg-white p-3 text-left">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-100">
            <UserRound className="h-5 w-5 text-neutral-700" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-neutral-950">
              {captainName || 'Your captain'}
            </p>
            {captainInfo.vehicle && (
              <p className="truncate text-xs text-neutral-600">
                {captainInfo.vehicle.color} {captainInfo.vehicle.vehicleType} ·{' '}
                <span className="font-mono font-semibold">
                  {captainInfo.vehicle.plateNumber}
                </span>
              </p>
            )}
          </div>
        </div>
      )}

      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
        {displayStatus === 'accepted'
          ? 'Share this code with your captain'
          : 'Ride request sent'}
      </p>
      <p className="text-xs text-neutral-600">
        The captain needs this code to start your ride.
      </p>
      <p className="rounded-xl bg-white py-3 font-mono text-4xl font-bold tracking-[0.35em] text-neutral-950">
        {otp}
      </p>
      <p className="text-xs leading-5 text-neutral-600">
        Expires 15 minutes after a captain accepts your request.
      </p>

      <div className="flex flex-col items-center gap-1 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-neutral-700">
        <div className="flex items-center gap-1.5 font-semibold text-emerald-700">
          <Radio className="h-3.5 w-3.5 animate-pulse" />
          {captainCoords
            ? 'Captain live location connected'
            : isTracking
              ? 'Sharing your live GPS · Waiting for captain...'
              : 'Connecting live GPS...'}
        </div>
        <p
          className={`text-[11px] font-medium ${
            isConnected ? 'text-emerald-600' : 'text-amber-700'
          }`}
        >
          {isConnected ? 'Socket live' : 'Socket offline · auto-syncing every 3s'}
        </p>
        {gpsError && <p className="text-red-600">{gpsError}</p>}
      </div>
    </section>
  )
}

export default RideStatusPanel
