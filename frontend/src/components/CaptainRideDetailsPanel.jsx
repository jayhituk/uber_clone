import { UserRound } from 'lucide-react'
import autoIcon from '../assets/vehicles/auto.svg'
import bikeIcon from '../assets/vehicles/bike.svg'
import carIcon from '../assets/vehicles/car.svg'
import RideModal from './RideModal'
import RideMapPreview from './RideMapPreview'

const vehicleIcons = {
  bike: bikeIcon,
  auto: autoIcon,
  car: carIcon
}

const getCaptainName = (captain) =>
  [captain?.fullName?.firstname, captain?.fullName?.lastname]
    .filter(Boolean)
    .join(' ') || 'Unnamed captain'

const CaptainRideDetailsPanel = ({
  ride,
  pickupLocation,
  dropoffLocation,
  tripSummary,
  onBack,
  onContinueToConfirm
}) => {
  const captains =
    Array.isArray(ride.availableCaptains) && ride.availableCaptains.length > 0
      ? ride.availableCaptains
      : ride.captainPreview
        ? [ride.captainPreview]
        : []

  const totalOnline = captains.length

  return (
    <RideModal
      title="Captain and vehicle"
      onClose={onBack}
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
          <div className="mb-3 flex shrink-0 items-start justify-between gap-3 pr-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                {totalOnline === 1
                  ? '1 captain online'
                  : totalOnline > 1
                    ? `All ${totalOnline} online captains`
                    : 'No captain online'}
              </p>
              <h2 className="mt-1 text-lg font-semibold">
                {totalOnline > 1 ? 'Online captains & vehicles' : 'Captain and vehicle'}
              </h2>
            </div>
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-sm font-semibold">
              {ride.price}
            </span>
          </div>

          <p
            className={`mb-3 shrink-0 rounded-lg px-3 py-2 text-xs ${
              totalOnline > 0
                ? 'bg-emerald-50 text-emerald-900'
                : 'bg-amber-50 text-amber-900'
            }`}
          >
            {totalOnline === 1
              ? 'Only 1 matching captain is online right now. Showing their actual account and vehicle details.'
              : totalOnline > 1
                ? `Showing all ${totalOnline} currently online matching captains. The first one to accept your request will be assigned.`
                : `No verified ${ride.vehicleType} captain is active right now. You can still send the request and wait for a captain to accept.`}
          </p>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pb-1">
            {totalOnline > 0 ? (
              captains.map((captain, index) => (
                <article
                  key={captain.id || index}
                  className="rounded-xl border border-gray-200 p-3 shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-sm font-semibold text-white">
                      {getCaptainName(captain).charAt(0).toUpperCase() || (
                        <UserRound className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold">
                        {getCaptainName(captain)}
                      </h3>
                      <p className="mt-0.5 text-xs text-neutral-600">
                        {captain.distanceFromPickupKm != null
                          ? `${captain.distanceFromPickupKm} km from pickup`
                          : 'Live GPS not shared yet'}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Online
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-3 border-t border-gray-100 pt-3">
                    <img
                      src={
                        vehicleIcons[captain.vehicle?.vehicleType] ||
                        vehicleIcons[ride.vehicleType] ||
                        carIcon
                      }
                      alt=""
                      aria-hidden="true"
                      className="h-12 w-14 shrink-0 object-contain"
                    />
                    <dl className="grid flex-1 grid-cols-2 gap-x-3 gap-y-1.5 text-xs sm:text-sm">
                      <dt className="text-neutral-500">Color</dt>
                      <dd className="text-right font-medium capitalize">
                        {captain.vehicle?.color || '—'}
                      </dd>
                      <dt className="text-neutral-500">Plate number</dt>
                      <dd className="text-right font-mono font-semibold uppercase">
                        {captain.vehicle?.plateNumber || '—'}
                      </dd>
                      <dt className="text-neutral-500">Seats</dt>
                      <dd className="text-right font-medium">
                        {captain.vehicle?.capacity ?? ride.seats}
                      </dd>
                      <dt className="text-neutral-500">Vehicle type</dt>
                      <dd className="text-right font-medium capitalize">
                        {captain.vehicle?.vehicleType || ride.vehicleType}
                      </dd>
                    </dl>
                  </div>
                </article>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 p-6 text-center">
                <img
                  src={vehicleIcons[ride.vehicleType] || carIcon}
                  alt=""
                  aria-hidden="true"
                  className="h-14 w-16 object-contain opacity-60"
                />
                <h3 className="mt-3 text-sm font-semibold text-neutral-900">
                  No {ride.vehicleType} captain online
                </h3>
                <p className="mt-1 max-w-xs text-xs leading-5 text-neutral-500">
                  Go active from the Captain dashboard with a verified{' '}
                  {ride.vehicleType} account to appear here immediately.
                </p>
              </div>
            )}
          </div>

          <div className="mt-3 flex shrink-0 gap-2 border-t border-neutral-200 pt-3">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 rounded-lg border border-gray-300 py-3 text-sm font-semibold transition hover:bg-neutral-50"
            >
              Change ride
            </button>
            <button
              type="button"
              onClick={onContinueToConfirm}
              className="flex-1 rounded-lg bg-[#ffad3b] py-3 text-sm font-semibold text-white transition hover:bg-[#f39a22]"
            >
              Continue to confirm
            </button>
          </div>
        </section>
      </div>
    </RideModal>
  )
}

export default CaptainRideDetailsPanel
