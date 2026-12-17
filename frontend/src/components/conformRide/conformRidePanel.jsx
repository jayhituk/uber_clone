import { Banknote, MapPin, Navigation } from 'lucide-react'
import autoIcon from '../../assets/vehicles/auto.svg'
import bikeIcon from '../../assets/vehicles/bike.svg'
import carIcon from '../../assets/vehicles/car.svg'
import taxi from '../../img/texi.png'

const vehicleIcons = {
  bike: bikeIcon,
  auto: autoIcon,
  car: carIcon
}

const ConfirmRidePanel = ({ ride, pickupLocation, dropoffLocation }) => (
  <>
    <div className="flex items-center justify-center gap-2">
      <img
        className="h-28 w-full object-contain p-2"
        src={taxi || vehicleIcons[ride.vehicleType] || carIcon}
        alt={`${ride.name} vehicle`}
      />
    </div>

    <div className="space-y-3 rounded-xl border border-gray-200 p-3">
      <div className="flex items-start gap-3">
        <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-neutral-600" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-xs text-neutral-500">Pickup</p>
          <p className="break-words text-sm font-medium">{pickupLocation}</p>
        </div>
      </div>
      <div className="ml-2.5 h-4 border-l border-dashed border-neutral-300" />
      <div className="flex items-start gap-3">
        <Navigation className="mt-0.5 h-5 w-5 shrink-0 text-neutral-600" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-xs text-neutral-500">Dropoff</p>
          <p className="break-words text-sm font-medium">{dropoffLocation}</p>
        </div>
      </div>
    </div>

    <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-3">
      <Banknote className="h-5 w-5 shrink-0 text-neutral-600" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold">Cash payment</h3>
        <p className="mt-1 text-xs text-neutral-500">Pay the captain in cash</p>
      </div>
      <span className="text-base font-bold">{ride.price}</span>
    </div>
  </>
)

export default ConfirmRidePanel
