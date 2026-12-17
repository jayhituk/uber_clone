import autoIcon from '../assets/vehicles/auto.svg'
import bikeIcon from '../assets/vehicles/bike.svg'
import carIcon from '../assets/vehicles/car.svg'
import { Info, UsersRound } from 'lucide-react'

const vehicleIcons = {
  auto: autoIcon,
  bike: bikeIcon,
  car: carIcon
}

const getCaptainName = (captain) =>
  [captain?.fullName?.firstname, captain?.fullName?.lastname]
    .filter(Boolean)
    .join(' ') || 'Unnamed captain'

const FareOptionList = ({ rides, selectedRide, onSelectRide }) => (
  <div className="space-y-2.5">
    {rides.map((ride) => {
      const captains =
        Array.isArray(ride.availableCaptains) && ride.availableCaptains.length > 0
          ? ride.availableCaptains
          : ride.captainPreview
            ? [ride.captainPreview]
            : []
      const onlineCount = captains.length

      return (
        <button
          key={ride.name}
          type="button"
          onClick={() => onSelectRide(ride.name)}
          aria-pressed={selectedRide === ride.name}
          className={`w-full rounded-xl border px-3 py-2.5 text-left transition ${
            selectedRide === ride.name
              ? 'border-neutral-900 bg-white shadow-sm'
              : 'border-neutral-100 bg-neutral-100 hover:bg-neutral-50'
          }`}
        >
          <span className="grid w-full grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-3">
            <img
              src={vehicleIcons[ride.vehicleType] || carIcon}
              alt=""
              aria-hidden="true"
              className="h-12 w-14 object-contain"
            />
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="truncate text-sm font-bold">{ride.name}</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    onlineCount > 0
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-neutral-200/80 text-neutral-600'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      onlineCount > 0 ? 'bg-emerald-500' : 'bg-neutral-400'
                    }`}
                  />
                  {onlineCount === 1
                    ? '1 online'
                    : onlineCount > 1
                      ? `${onlineCount} online`
                      : 'No captain online'}
                </span>
              </span>

              {onlineCount === 0 && (
                <span className="mt-1 block text-xs leading-4 text-neutral-500">
                  {ride.desc}
                </span>
              )}
              {onlineCount === 1 && (
                <span className="mt-1 block truncate text-xs font-medium text-neutral-700">
                  {getCaptainName(captains[0])}
                  {captains[0].vehicle?.color ? ` · ${captains[0].vehicle.color}` : ''}
                  {captains[0].vehicle?.plateNumber
                    ? ` · ${captains[0].vehicle.plateNumber.toUpperCase()}`
                    : ''}
                  {captains[0].distanceFromPickupKm != null
                    ? ` · ${captains[0].distanceFromPickupKm} km away`
                    : ''}
                </span>
              )}
              {onlineCount > 1 && (
                <span className="mt-1 block text-[11px] font-medium text-neutral-600">
                  All {onlineCount} online captains shown below
                </span>
              )}
            </span>

            <span className="flex flex-col items-end gap-1">
              <span className="flex items-center gap-1 text-sm font-bold">
                {ride.price}
                <Info className="h-3.5 w-3.5 text-neutral-500" aria-hidden="true" />
              </span>
              {Number.isFinite(ride.ratePerKilometer) && (
                <span className="text-[10px] text-neutral-500">
                  ₹{ride.ratePerKilometer}/km
                </span>
              )}
              <span className="flex items-center gap-1 text-xs text-amber-600">
                <UsersRound className="h-3.5 w-3.5" aria-hidden="true" />
                {onlineCount === 1
                  ? captains[0].vehicle?.capacity ?? ride.seats
                  : ride.seats}
              </span>
            </span>
          </span>

          {onlineCount > 1 && (
            <span className="mt-2.5 block space-y-1.5 border-t border-neutral-200/80 pt-2">
              {captains.map((cap, index) => (
                <span
                  key={cap.id || `${ride.name}-${index}`}
                  className="flex items-center justify-between gap-2 rounded-lg bg-white/90 px-2.5 py-1.5 text-xs ring-1 ring-neutral-200/70"
                >
                  <span className="min-w-0 truncate font-medium text-neutral-900">
                    {getCaptainName(cap)}
                    <span className="font-normal text-neutral-600">
                      {cap.vehicle?.color ? ` · ${cap.vehicle.color}` : ''}
                      {cap.vehicle?.plateNumber
                        ? ` · ${cap.vehicle.plateNumber.toUpperCase()}`
                        : ''}
                    </span>
                  </span>
                  <span className="shrink-0 text-[11px] text-neutral-500">
                    {cap.distanceFromPickupKm != null
                      ? `${cap.distanceFromPickupKm} km · `
                      : ''}
                    {cap.vehicle?.capacity ?? ride.seats} seats
                  </span>
                </span>
              ))}
            </span>
          )}
        </button>
      )
    })}
  </div>
)

export default FareOptionList
