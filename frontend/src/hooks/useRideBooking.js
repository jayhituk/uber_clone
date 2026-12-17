import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { useSocket } from '../context/SocketContext'
import {
  RIDE_DETAILS,
  createTripSummary,
  getFareEstimateErrorMessage
} from '../utils/rideBookingHelpers'

const useRideBooking = ({ pickupTime, scheduledPickup = null }) => {
  const navigate = useNavigate()
  const { socket, isConnected, joinRide } = useSocket() || {}

  const [city, setCity] = useState('Bangalore, IN')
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
          ...RIDE_DETAILS[ride.name],
          ...ride,
          time: nextTripSummary.label,
          price: `₹${new Intl.NumberFormat('en-IN').format(ride.fare)}`
        }))
      )

      const firstAvailable = estimates.find(
        (ride) => (ride.availableCaptainsCount ?? 0) > 0
      )
      setSelectedRide(firstAvailable ? firstAvailable.name : estimates[0].name)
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

  const handleClosePrices = () => {
    setFareEstimate(null)
    setTripSummary(null)
    setActivePanel(null)
  }

  const handleBookRide = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/Login')
      return
    }

    setRideRequestError('')
    setIsConfirmingRide(true)
    const bookingPickupTime = scheduledPickup
      ? `${scheduledPickup.date} at ${scheduledPickup.time}`
      : pickupTime

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/rides/create`,
        {
          pickup: pickupLocation.trim(),
          dropoff: dropoffLocation.trim(),
          rideName: selectedRide,
          pickupTime: bookingPickupTime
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

  return {
    city,
    setCity,
    pickupLocation,
    setPickupLocation,
    dropoffLocation,
    setDropoffLocation,
    fareEstimate,
    tripSummary,
    selectedRide,
    activePanel,
    setActivePanel,
    rideConfirmation,
    activeRideStatus,
    isConfirmingRide,
    rideRequestError,
    isLoadingFareEstimate,
    fareEstimateError,
    pickupTimeLabel,
    handleRideUpdate,
    handleGoHomeFromRide,
    handleLocateMe,
    handleSeePrices,
    handleSelectRide,
    handleClosePrices,
    handleBookRide
  }
}

export default useRideBooking
