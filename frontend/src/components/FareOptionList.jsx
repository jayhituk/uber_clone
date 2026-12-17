
import autoIcon from '../assets/vehicles/auto.svg'
import bikeIcon from '../assets/vehicles/bike.svg'
import carIcon from '../assets/vehicles/car.svg'
import { Info, UsersRound } from 'lucide-react'

const vehicleIcons = {
  auto: autoIcon,
  bike: bikeIcon,
  car: carIcon
}

const FareOptionList = ({ rides, selectedRide, onSelectRide }) => (
  <div className="space-y-2">
    {rides.map((ride) => (
      <button
        key={ride.name}
        type="button"
        onClick={() => onSelectRide(ride.name)}
        aria-pressed={selectedRide === ride.name}
        className={`grid w-full grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border px-3 py-2 text-left transition ${
          selectedRide === ride.name
            ? 'border-neutral-900 bg-white shadow-sm'
            : 'border-neutral-100 bg-neutral-100 hover:bg-neutral-50'
        }`}
      >
        <img
          src={vehicleIcons[ride.vehicleType] || carIcon}
          alt=""
          aria-hidden="true"
          className="h-12 w-14 object-contain"
        />
        <span className="min-w-0">
          <span className="block truncate text-sm font-bold">{ride.name}</span>
          <span className="mt-1 block max-w-[11rem] text-xs leading-4 text-neutral-500">
            {ride.desc} · {ride.time}
          </span>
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
            {ride.seats}
          </span>
        </span>
      </button>
    ))}
  </div>
)

export default FareOptionList
