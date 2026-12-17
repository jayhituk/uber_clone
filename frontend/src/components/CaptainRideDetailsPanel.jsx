import { Star, UserRound } from 'lucide-react'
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

const demoVehicles = {
  bike: {
    name: 'Honda Activa',
    color: 'Black',
    registration: 'DEMO-BIKE',
    plateNumber: 'MP 19 ZF 2525'

  },
  auto: {
    name: 'Bajaj RE',
    color: 'Green and yellow',
    registration: 'DEMO-AUTO',
    plateNumber: 'MP 19 ZF 2525'
  },
  car: {
    name: 'Maruti Suzuki Dzire',
    color: 'White',
    registration: 'DEMO-CAR',
    plateNumber: 'MP 19 ZF 2525'
  }
}

const CaptainRideDetailsPanel = ({
  ride,
  pickupLocation,
  dropoffLocation,
  tripSummary,
  onBack,
  onContinueToConfirm
}) => {
  const vehicle = demoVehicles[ride.vehicleType] || demoVehicles.car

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
                Demo preview
              </p>
              <h2 className="mt-1 text-lg font-semibold">Captain and vehicle</h2>
            </div>
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-sm font-semibold">
              {ride.price}
            </span>
          </div>

          <p className="mb-3 shrink-0 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
            Example details only. No captain has been assigned to this ride.
          </p>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto">
            <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-neutral-100">
                <UserRound className="h-6 w-6 text-neutral-600" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold">Sample captain</h3>
                <p className="mt-1 text-xs text-neutral-600">
                  Demo profile · Not assigned
                </p>
              </div>
              <span className="flex items-center gap-1 text-sm font-semibold">
                4.9
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
              </span>
            </div>

            <div className="rounded-xl border border-gray-200 p-3">
              <div className="flex items-center gap-3">
                <img
                  src={vehicleIcons[ride.vehicleType] || carIcon}
                  alt=""
                  aria-hidden="true"
                  className="h-14 w-16 shrink-0 object-contain"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold">{ride.name}</h3>
                  <p className="mt-1 truncate text-sm text-neutral-600">
                    {vehicle.name}
                  </p>
                </div>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-gray-200 pt-3 text-sm">
                <dt className="text-neutral-500">Color</dt>
                <dd className="text-right font-medium">{vehicle.color}</dd>
                <dt className="text-neutral-500">Demo registration</dt>
                <dd className="text-right font-medium">{vehicle.registration}</dd>
                <dt className="text-neutral-500">Seats</dt>
                <dd className="text-right font-medium">{ride.seats}</dd>
                <dt className="text-neutral-500">Plate number</dt>
                <dd className="text-right font-medium">{vehicle.plateNumber}</dd>
              </dl>
            </div>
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
