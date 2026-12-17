import { useState } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  Navigation
} from 'lucide-react'
import AddressAutocomplete from '../AddressAutocomplete'
import { CITIES } from '../../utils/rideBookingHelpers'

const RideBookingForm = ({
  city,
  onCityChange,
  pickupTime,
  onPickupTimeChange,
  pickupTimeLabel,
  pickupLocation,
  onPickupChange,
  dropoffLocation,
  onDropoffChange,
  isLoadingFareEstimate,
  fareEstimateError,
  onLocateMe,
  onSubmit
}) => {
  const [isEditingCity, setIsEditingCity] = useState(false)
  const [showTimeDropdown, setShowTimeDropdown] = useState(false)

  return (
    <>
      {/* City Selector */}
      <div className="flex items-center gap-1.5 text-sm font-medium">
        <MapPin className="h-4 w-4 fill-black text-white" />
        {isEditingCity ? (
          <select
            value={city}
            onChange={(e) => {
              onCityChange(e.target.value)
              setIsEditingCity(false)
            }}
            className="rounded border border-gray-300 px-2 py-0.5 text-sm hover:text-black focus:outline-none"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        ) : (
          <>
            <span>{city}</span>
            <button
              type="button"
              onClick={() => setIsEditingCity(true)}
              className="ml-1 text-neutral-700 underline hover:text-black"
            >
              Change city
            </button>
          </>
        )}
      </div>

      <h1 className="text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl">
        Request a ride
      </h1>

      {/* Pickup Time Pill */}
      <div className="relative inline-block">
        <button
          type="button"
          onClick={() => setShowTimeDropdown((prev) => !prev)}
          className="flex items-center gap-2 rounded-full bg-neutral-100 px-3.5 py-2 text-sm font-medium transition hover:bg-neutral-200"
        >
          <Clock className="h-4 w-4 fill-black text-white" />
          <span className="max-w-48 truncate">{pickupTimeLabel}</span>
          <ChevronDown className="h-4 w-4" />
        </button>

        {showTimeDropdown && (
          <div className="absolute left-0 z-20 mt-2 w-48 rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
            {['Pickup now', 'Schedule for later'].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => {
                  onPickupTimeChange(option)
                  setShowTimeDropdown(false)
                }}
                className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-neutral-100"
              >
                {option}
                {pickupTime === option && <CheckCircle2 className="h-4 w-4" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Location Inputs with Vertical Connector */}
      <form onSubmit={onSubmit} className="relative space-y-3">
        <div className="pointer-events-none absolute bottom-[84px] left-[22px] top-[26px] z-10 w-[1.5px] bg-black" />

        <div className="relative flex items-center">
          <div className="absolute left-4 z-20 h-3 w-3 rounded-full border-[3.5px] border-black bg-white" />
          <AddressAutocomplete
            id="pickup-location"
            placeholder="Pickup location"
            value={pickupLocation}
            onChange={onPickupChange}
            className="w-full rounded-lg bg-neutral-100 py-3.5 pl-11 pr-11 text-sm outline-none transition hover:text-black focus:bg-white focus:ring-2 focus:ring-black"
          />
          <button
            type="button"
            onClick={onLocateMe}
            title="Use current location"
            className="absolute right-3.5 p-1 text-neutral-700 hover:text-black"
          >
            <Navigation className="h-4 w-4 fill-black" />
          </button>
        </div>

        <div className="relative flex items-center">
          <div className="absolute left-4 z-20 h-3 w-3 border-[3.5px] border-black bg-white" />
          <AddressAutocomplete
            id="dropoff-location"
            placeholder="Dropoff location"
            value={dropoffLocation}
            onChange={onDropoffChange}
            className="w-full rounded-lg bg-neutral-100 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:bg-white focus:ring-2 focus:ring-black"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoadingFareEstimate}
            className="rounded-lg bg-black px-6 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoadingFareEstimate ? 'Calculating fares...' : 'See prices'}
          </button>
        </div>
        {fareEstimateError && (
          <p role="alert" className="text-sm text-red-700">
            {fareEstimateError}
          </p>
        )}
      </form>
    </>
  )
}

export default RideBookingForm
