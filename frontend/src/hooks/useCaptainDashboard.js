import { useCallback, useContext, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { CaptainDataContext } from '../context/CaptainContext'
import { useSocket } from '../context/SocketContext'
import useLiveLocation from './useLiveLocation'

const useCaptainDashboard = () => {
  const { captain, setCaptain } = useContext(CaptainDataContext)
  const { socket, isConnected, joinRide, emitCaptainLocation } = useSocket() || {}

  const [isUpdating, setIsUpdating] = useState(false)
  const [error, setError] = useState('')
  const isActive = captain?.status === 'active'
  const [captainRide, setCaptainRide] = useState(isActive)
  const [availableRides, setAvailableRides] = useState([])
  const [currentRide, setCurrentRide] = useState(null)
  const [isMapMinimized, setIsMapMinimized] = useState(false)
  const [rideNotice, setRideNotice] = useState('')
  const [riderLocationState, setRiderLocationState] = useState({
    rideId: null,
    coords: null
  })
  const [rideBoardError, setRideBoardError] = useState('')
  const [rideActionError, setRideActionError] = useState('')
  const [rideActionErrorId, setRideActionErrorId] = useState(null)
  const [rideActionId, setRideActionId] = useState(null)

  const captainCoordsRef = useRef(null)
  const currentRideId = currentRide?.id || null
  const riderCoords =
    currentRideId && riderLocationState.rideId === currentRideId
      ? riderLocationState.coords
      : null

  const handleCaptainLocationUpdate = useCallback(
    (coords) => {
      captainCoordsRef.current = coords
      if (emitCaptainLocation) {
        emitCaptainLocation(coords, currentRideId)
      }
    },
    [emitCaptainLocation, currentRideId]
  )

  const {
    location: captainCoords,
    error: gpsError,
    isTracking
  } = useLiveLocation({
    enabled: Boolean(isActive || currentRideId),
    onLocationUpdate: handleCaptainLocationUpdate
  })

  // Join active ride room, push latest captain GPS, listen for rider GPS & status updates
  useEffect(() => {
    if (!socket || !currentRideId) return undefined

    if (isConnected && joinRide) {
      joinRide(currentRideId)
    }
    if (isConnected && captainCoordsRef.current && emitCaptainLocation) {
      emitCaptainLocation(captainCoordsRef.current, currentRideId)
    }

    const handleRiderLocation = (payload) => {
      if (payload?.rideId === currentRideId && payload?.location) {
        setRiderLocationState({
          rideId: currentRideId,
          coords: payload.location
        })
      }
    }

    const handleRideStatusUpdate = (payload) => {
      if (payload?.rideId !== currentRideId) return

      if (payload.status === 'completed') {
        const fareAmount = payload.ride?.fare
        setCurrentRide(null)
        setIsMapMinimized(false)
        setRiderLocationState({ rideId: null, coords: null })
        setRideNotice(
          payload.completedBy === 'rider'
            ? `Ride ended by rider.${Number.isFinite(fareAmount) ? ` Collect ₹${fareAmount} cash.` : ''}`
            : `Ride completed.${Number.isFinite(fareAmount) ? ` Fare: ₹${fareAmount}.` : ''}`
        )
      } else if (payload.ride) {
        setCurrentRide(payload.ride)
      }
    }

    socket.on('rider-location-update', handleRiderLocation)
    socket.on('ride-status-update', handleRideStatusUpdate)
    return () => {
      socket.off('rider-location-update', handleRiderLocation)
      socket.off('ride-status-update', handleRideStatusUpdate)
    }
  }, [socket, isConnected, currentRideId, joinRide, emitCaptainLocation])

  // Poll available & active rides every 5s
  useEffect(() => {
    if (!captainRide || rideActionId) {
      return undefined
    }

    let isCurrent = true
    const loadRideBoard = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BASE_URL}/rides/available`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`
            }
          }
        )
        if (isCurrent) {
          setAvailableRides(response.data.availableRides)
          setCurrentRide(response.data.currentRide)
          setRideBoardError('')
        }
      } catch (requestError) {
        if (isCurrent) {
          setRideBoardError(
            requestError.response?.data?.message ||
              'Unable to load ride requests. Please try again.'
          )
        }
      }
    }

    loadRideBoard()
    const intervalId = window.setInterval(loadRideBoard, 5000)
    return () => {
      isCurrent = false
      window.clearInterval(intervalId)
    }
  }, [captainRide, rideActionId])

  const updateAvailability = async () => {
    setError('')
    setIsUpdating(true)

    try {
      const response = await axios.patch(
        `${import.meta.env.VITE_BASE_URL}/captains/status`,
        { status: isActive ? 'inactive' : 'active' },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      )
      const updatedCaptain = response.data.captain
      setCaptain(updatedCaptain)
      setCaptainRide(updatedCaptain?.status === 'active')
      if (updatedCaptain?.status !== 'active') {
        setAvailableRides([])
        setCurrentRide(null)
        setIsMapMinimized(false)
        setRiderLocationState({ rideId: null, coords: null })
      }
    } catch (requestError) {
      const responseMessage =
        requestError.response?.data?.message ||
        requestError.response?.data?.errors?.[0]?.msg

      if (responseMessage) {
        setError(responseMessage)
      } else {
        setError(
          `Unable to update your availability${requestError.response?.status ? ` (HTTP ${requestError.response.status})` : ''}. Please try again.`
        )
      }
    } finally {
      setIsUpdating(false)
    }
  }

  const performRideAction = async (rideId, action, otp) => {
    setRideActionError('')
    setRideActionErrorId(rideId)
    setRideActionId(rideId)

    const endpoints = {
      accept: `/rides/${rideId}/accept`,
      cancel: `/rides/${rideId}/cancel`,
      verify: `/rides/${rideId}/verify-otp`,
      complete: `/rides/${rideId}/complete`
    }

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}${endpoints[action]}`,
        action === 'verify' ? { otp } : {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      )

      setRideActionError('')
      setRideActionErrorId(null)
      if (action === 'complete' || action === 'cancel') {
        if (action === 'complete') {
          const fareAmount = response.data.ride?.fare
          setRideNotice(
            `Ride completed.${Number.isFinite(fareAmount) ? ` Collect ₹${fareAmount} cash.` : ''}`
          )
        }
        setCurrentRide(null)
        setIsMapMinimized(false)
        setRiderLocationState({ rideId: null, coords: null })
      } else {
        setRideNotice('')
        setCurrentRide(response.data.ride)
        if (action === 'accept') {
          setIsMapMinimized(false)
          setRiderLocationState({ rideId: null, coords: null })
          setAvailableRides((rides) =>
            rides.filter((ride) => ride.id !== rideId)
          )
        } else if (action === 'verify') {
          setIsMapMinimized(false)
        }
      }
    } catch (requestError) {
      if (action === 'complete' && requestError.response?.status === 409) {
        setCurrentRide(null)
        setIsMapMinimized(false)
        setRiderLocationState({ rideId: null, coords: null })
        setRideNotice('This ride was already ended.')
        return
      }
      setRideActionError(
        requestError.response?.data?.message ||
          requestError.response?.data?.errors?.[0]?.msg ||
          'Unable to update this ride. Please try again.'
      )
    } finally {
      setRideActionId(null)
    }
  }

  const confirmCancelRide = (rideId) => {
    if (
      window.confirm(
        'Cancel this accepted ride? It will return to the queue for other captains.'
      )
    ) {
      performRideAction(rideId, 'cancel')
    }
  }

  return {
    firstName: captain?.fullName?.firstname || 'Captain',
    status: captain?.status || 'inactive',
    isActive,
    isUpdating,
    error,
    rideNotice,
    dismissRideNotice: () => setRideNotice(''),
    captainRide,
    availableRides,
    currentRide,
    currentRideId,
    isMapMinimized,
    minimizeMap: () => setIsMapMinimized(true),
    openMap: () => setIsMapMinimized(false),
    captainCoords,
    riderCoords,
    isTracking,
    isConnected,
    gpsError,
    rideBoardError,
    rideActionError,
    rideActionErrorId,
    rideActionId,
    updateAvailability,
    performRideAction,
    confirmCancelRide
  }
}

export default useCaptainDashboard
