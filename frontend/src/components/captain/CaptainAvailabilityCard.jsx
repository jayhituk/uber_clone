const CaptainAvailabilityCard = ({
  isActive,
  isUpdating,
  status,
  hasActiveRide,
  isConnected,
  isTracking,
  captainCoords,
  gpsError,
  onToggleAvailability
}) => (
  <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-9">
    <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
          Your availability
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-slate-950">
          {isActive ? "You're online" : "You're offline"}
        </h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
          {isActive
            ? 'Your active status is saved to your captain account.'
            : 'Go active when you’re ready to drive.'}
        </p>
      </div>
      <button
        type="button"
        onClick={onToggleAvailability}
        disabled={isUpdating}
        aria-pressed={isActive}
        className={`inline-flex h-12 shrink-0 items-center justify-center rounded-xl px-6 text-sm font-semibold text-white transition focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${
          isActive
            ? 'bg-slate-700 hover:bg-slate-800 focus:ring-slate-900/20'
            : 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-700/20'
        }`}
      >
        {isUpdating ? 'Updating...' : isActive ? 'Go offline' : 'Go active'}
      </button>
    </div>

    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-6">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={`h-3 w-3 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-300'}`}
        />
        <p className="text-sm text-slate-600">
          Status:{' '}
          <span className="font-semibold capitalize text-slate-900">
            {status}
          </span>
        </p>
      </div>

      {(isActive || hasActiveRide) && (
        <p className="text-xs font-medium text-slate-500">
          {isConnected ? 'Socket live' : 'Socket connecting...'} ·{' '}
          {isTracking && captainCoords ? 'GPS sharing' : 'Waiting for GPS'}
        </p>
      )}
    </div>

    {gpsError && (isActive || hasActiveRide) && (
      <p
        role="alert"
        className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800"
      >
        {gpsError}
      </p>
    )}
  </section>
)

export default CaptainAvailabilityCard
