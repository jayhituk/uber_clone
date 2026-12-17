
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { useCallback, useEffect, useState } from 'react'
import {
  MapPin,
  Clock,
  ChevronDown,
  Navigation,
  CheckCircle2,
  Radio
} from 'lucide-react'
import { useSocket } from '../context/SocketContext'

import AddressAutocomplete from './AddressAutocomplete'
import LocationSearchPanal from './LocationSearchPanal'
import CaptainRideDetailsPanel from './CaptainRideDetailsPanel'
import ConformRide from './ConformRide'

const cities = [
  'Bangalore, IN',
  'Mumbai, IN',
  'Delhi NCR, IN',
  'Hyderabad, IN',
  'Bhopal, IN'
]

const rideDetails = {
  'Uber Moto': {
    desc: 'Quick, affordable bike rides',
    seats: 1
  },
  Auto: {
    desc: 'Convenient auto rides around the city',
    seats: 3
  },
  'Uber Go': {
    desc: 'Affordable, compact rides',
    seats: 4
  },
  Premier: {
    desc: 'Comfortable sedans, top-rated drivers',
    seats: 4
  },
  'Uber XL': {
    desc: 'Comfortable SUVs for groups up to 6',
    seats: 6
  }
}

const createTripSummary = ({ distance, duration }) => {
  if (
    !Number.isFinite(distance?.kilometers) ||
    !Number.isFinite(duration?.minutes)
  ) {
    return null
  }

  const distanceLabel = `${new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 1
  }).format(distance.kilometers)} km`
  const durationLabel = `about ${duration.minutes} min`

  return {
    distance,
    duration,
    distanceLabel,
    durationLabel,
    label: `${distanceLabel} · ${durationLabel} by road`
  }
}

const getFareEstimateErrorMessage = (error) => {
  const response = error.response
  const responseData = response?.data
  const responseMessage =
    responseData && typeof responseData === 'object'
      ? responseData.message || responseData.errors?.[0]?.msg
      : null

  if (responseMessage) return responseMessage
  if (response?.status === 404) {
    return 'The running backend does not have GET /rides/estimate. Restart the backend to load the current ride routes.'
  }
  if (!response) {
    return error.request
      ? 'Cannot reach the backend. Check that the server is running.'
      : error.message || 'Unable to calculate fares.'
  }

  return `Fare estimation failed (HTTP ${response.status}). Please try again.`
}

const RequestRideHero = ({
  pickupTime,
  setPickupTime,
  scheduledPickup = null
}) => {
  const navigate = useNavigate()

  const [city, setCity] = useState('Bangalore, IN')
  const [isEditingCity, setIsEditingCity] = useState(false)
  const [showTimeDropdown, setShowTimeDropdown] = useState(false)
  const [pickupLocation, setPickupLocation] = useState('')
  const [dropoffLocation, setDropoffLocation] = useState('')
  const [fareEstimate, setFareEstimate] = useState(null)
  const [tripSummary, setTripSummary] = useState(null)
  const [selectedRide, setSelectedRide] = useState('Uber Go')
  const [activePanel, setActivePanel] = useState(null)
  const [rideConfirmation, setRideConfirmation] = useState(null)
  const [isConfirmingRide, setIsConfirmingRide] = useState(false)
  const [rideRequestError, setRideRequestError] = useState('')
  const [isLoadingFareEstimate, setIsLoadingFareEstimate] = useState(false)
  const [fareEstimateError, setFareEstimateError] = useState('')
  const { socket, isConnected, joinRide } = useSocket() || {}
  const activeRideId = rideConfirmation?.ride?.id || null
  const activeRideStatus = rideConfirmation?.ride?.status || null

  const handleRideUpdate = useCallback((updatedRide, nextCaptainInfo) => {
    setRideConfirmation((current) => {
      if (!current || current.ride?.id !== updatedRide?.id) return current
      return {
        ...current,
        ride: updatedRide,
        captainInfo:
          nextCaptainInfo !== undefined
            ? nextCaptainInfo
            : current.captainInfo || null
      }
    })
  }, [])

  // Keep rider status synced even when the user taps Home to minimize the live map
  useEffect(() => {
    if (!socket || !activeRideId || activePanel === 'confirm') return undefined

    if (isConnected && joinRide) {
      joinRide(activeRideId)
    }

    const handleBackgroundStatus = (payload) => {
      if (payload?.rideId !== activeRideId || !payload.ride) return
      handleRideUpdate(payload.ride, payload.captainInfo)
    }

    socket.on('ride-status-update', handleBackgroundStatus)
    return () => {
      socket.off('ride-status-update', handleBackgroundStatus)
    }
  }, [socket, isConnected, activeRideId, activePanel, joinRide, handleRideUpdate])

  const handleGoHomeFromRide = () => {
    if (activeRideStatus === 'completed') {
      setRideConfirmation(null)
      setFareEstimate(null)
      setTripSummary(null)
    }
    setActivePanel(null)
  }



  const handleLocateMe = () => {
    setPickupLocation(`Current Location, ${city}`)
  }

  const handleSeePrices = async (event) => {
    event.preventDefault()

    const pickup = pickupLocation.trim()
    const dropoff = dropoffLocation.trim()
    if (!pickup || !dropoff) {
      setFareEstimateError('Enter both pickup and dropoff locations.')
      return
    }

    setRideConfirmation(null)
    setRideRequestError('')
    setFareEstimate(null)
    setFareEstimateError('')
    setActivePanel(null)
    setIsLoadingFareEstimate(true)

    try {
      const response = await axios.get(
        `${import.meta.env.VITE_BASE_URL}/rides/estimate`,
        { params: { pickup, dropoff } }
      )
      const estimates = response.data.rides
      const nextTripSummary = createTripSummary(response.data)
      if (
        !Array.isArray(estimates) ||
        estimates.length === 0 ||
        !nextTripSummary
      ) {
        throw new Error('The backend returned incomplete route or fare data.')
      }

      setTripSummary(nextTripSummary)
      setFareEstimate(
        estimates.map((ride) => ({
          ...rideDetails[ride.name],
          ...ride,
          time: nextTripSummary.label,
          price: `₹${new Intl.NumberFormat('en-IN').format(ride.fare)}`
        }))
      )
      setActivePanel('prices')
    } catch (requestError) {
      setTripSummary(null)
      setFareEstimateError(getFareEstimateErrorMessage(requestError))
    } finally {
      setIsLoadingFareEstimate(false)
    }
  }

  const handleSelectRide = (rideName) => {
    setSelectedRide(rideName)
    setActivePanel('captain')
  }

  const handleBookRide = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/Login')
      return
    }

    setRideRequestError('')
    setIsConfirmingRide(true)
    const pickupTimeLabel = scheduledPickup
      ? `${scheduledPickup.date} at ${scheduledPickup.time}`
      : pickupTime

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/rides/create`,
        {
          pickup: pickupLocation.trim(),
          dropoff: dropoffLocation.trim(),
          rideName: selectedRide,
          pickupTime: pickupTimeLabel
        },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      const actualFare = response.data.ride.fare
      const actualTripSummary = createTripSummary(response.data.ride)
      if (actualTripSummary) setTripSummary(actualTripSummary)
      setFareEstimate((currentEstimate) =>
        currentEstimate?.map((ride) =>
          ride.name === selectedRide
            ? {
              ...ride,
              fare: actualFare,
              price: `₹${new Intl.NumberFormat('en-IN').format(actualFare)}`
            }
            : ride
        )
      )
      setRideConfirmation(response.data)
    } catch (requestError) {
      const responseMessage =
        requestError.response?.data?.message ||
        requestError.response?.data?.errors?.[0]?.msg
      setRideRequestError(
        responseMessage || 'Unable to request this ride. Please try again.'
      )
    } finally {
      setIsConfirmingRide(false)
    }
  }

  const pickupTimeLabel = scheduledPickup
    ? `${new Date(`${scheduledPickup.date}T${scheduledPickup.time}`).toLocaleDateString('en-IN')} · ${scheduledPickup.time}`
    : pickupTime

  return (
    <section
      id="request-ride"
      className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12"
    >
      {/* Left Column: Booking Form */}
      <div className="space-y-5 lg:col-span-5">
        {rideConfirmation && activeRideStatus !== 'completed' && activePanel !== 'confirm' && (
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-neutral-950 px-4 py-3 text-white shadow-sm">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                {activeRideStatus?.replace('_', ' ') || 'Active ride'}
              </p>
              <p className="mt-0.5 truncate text-xs text-white/80">
                To {dropoffLocation}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePanel('confirm')}
              className="shrink-0 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-neutral-950 transition hover:bg-emerald-400"
            >
              Open live map
            </button>
          </div>
        )}

        {/* City Selector */}
        <div className="flex items-center gap-1.5 text-sm font-medium">
          <MapPin className="h-4 w-4 fill-black text-white" />
          {isEditingCity ? (
            <select
              value={city}
              onChange={(e) => {
                setCity(e.target.value)
                setIsEditingCity(false)
              }}
              className="rounded border border-gray-300 px-2 py-0.5 text-sm focus:outline-none hover:text-black"
            >
              {cities.map((c) => (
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
            onClick={() => setShowTimeDropdown(!showTimeDropdown)}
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
                    setPickupTime(option)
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
        <form onSubmit={handleSeePrices} className="relative space-y-3">
          <div className="pointer-events-none absolute bottom-[84px] left-[22px] top-[26px] z-10 w-[1.5px] bg-black" />

          {/* Pickup */}
          <div className="relative flex items-center">
            <div className="absolute left-4 z-20 h-3 w-3 rounded-full border-[3.5px] border-black bg-white" />
            <AddressAutocomplete
              id="pickup-location"
              placeholder="Pickup location"
              value={pickupLocation}
              onChange={setPickupLocation}
              className="w-full rounded-lg bg-neutral-100 py-3.5 pl-11 pr-11 text-sm outline-none transition focus:bg-white focus:ring-2 focus:ring-black hover:text-black"
            />
            <button
              type="button"
              onClick={handleLocateMe}
              title="Use current location"
              className="absolute right-3.5 p-1 text-neutral-700 hover:text-black"
            >
              <Navigation className="h-4 w-4 fill-black" />
            </button>
          </div>

          {/* Dropoff */}
          <div className="relative flex items-center">
            <div className="absolute left-4 z-20 h-3 w-3 border-[3.5px] border-black bg-white" />
            <AddressAutocomplete
              id="dropoff-location"
              placeholder="Dropoff location"
              value={dropoffLocation}
              onChange={setDropoffLocation}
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

        {activePanel === 'prices' && fareEstimate && (
          <LocationSearchPanal
            rides={fareEstimate}
            selectedRide={selectedRide}
            onSelectRide={handleSelectRide}
            onContinue={() => handleSelectRide(selectedRide)}
            pickupLocation={pickupLocation}
            dropoffLocation={dropoffLocation}
            tripSummary={tripSummary}
            onClose={() => {
              setFareEstimate(null)
              setTripSummary(null)
              setActivePanel(null)
            }}
          />
        )}

        {activePanel === 'captain' && fareEstimate && (
          <CaptainRideDetailsPanel
            ride={fareEstimate.find((ride) => ride.name === selectedRide)}
            pickupLocation={pickupLocation}
            dropoffLocation={dropoffLocation}
            tripSummary={tripSummary}
            onBack={() => setActivePanel('prices')}
            onContinueToConfirm={() => setActivePanel('confirm')}
          />
        )}

        {activePanel === 'confirm' && fareEstimate && (
          <ConformRide
            ride={fareEstimate.find((ride) => ride.name === selectedRide)}
            pickupLocation={pickupLocation}
            dropoffLocation={dropoffLocation}
            tripSummary={tripSummary}
            onBack={() => setActivePanel('captain')}
            onGoHome={handleGoHomeFromRide}
            onRideUpdate={handleRideUpdate}
            onConfirm={handleBookRide}
            confirmation={rideConfirmation}
            isConfirming={isConfirmingRide}
            error={rideRequestError}
          />
        )}

      </div>

      {/* Right Column: Hero Artwork */}
      <div className="lg:col-span-7">
        <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-[#d88c70] shadow-sm">
          <img
            src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
            alt="Traveler heading to a waiting car"
            className="h-full w-full object-cover opacity-85 mix-blend-multiply"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#2d1e2f]/70 via-[#e87a5d]/30 to-transparent" />
        </div>
      </div>
    </section>
  )
}

export default RequestRideHero