import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { useSocket } from '../context/SocketContext'
import useLiveLocation from './useLiveLocation'

const useRideSync = ({ confirmation, onRideUpdate }) => {
  const { socket, isConnected, joinRide, emitRiderLocation } = useSocket() || {}
  const rideId = confirmation?.ride?.id || null

  const [liveRide, setLiveRide] = useState(null)
  const [captainCoords, setCaptainCoords] = useState(null)
  const [captainInfo, setCaptainInfo] = useState(confirmation?.captainInfo || null)
  const [statusNotice, setStatusNotice] = useState('')
  const [routeInfo, setRouteInfo] = useState(null)
  const [isEndingRide, setIsEndingRide] = useState(false)
  const [endRideError, setEndRideError] = useState('')

  const lastSyncedKeyRef = useRef('')

  const activeRide = liveRide?.id === rideId ? liveRide : confirmation?.ride || null
  const displayStatus = activeRide?.status || null
  const isInProgress = displayStatus === 'in_progress'
  const isCompleted = displayStatus === 'completed'

  useEffect(() => {
    setLiveRide(null)
    setCaptainCoords(null)
    setCaptainInfo(confirmation?.captainInfo || null)
    setStatusNotice('')
    setRouteInfo(null)
    setEndRideError('')
    lastSyncedKeyRef.current = ''
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rideId])

  const applyRideState = useCallback(
    (nextRide, nextCaptainInfo, nextCaptainLocation, extra = {}) => {
      if (!nextRide || nextRide.id !== rideId) return

      setLiveRide(nextRide)

      if (nextRide.status === 'accepted') {
        if (nextCaptainInfo) setCaptainInfo(nextCaptainInfo)
        if (nextCaptainLocation) {
          setCaptainCoords((prev) =>
            extra.forceLocation ? nextCaptainLocation : prev || nextCaptainLocation
          )
        }
        setStatusNotice('Captain accepted your ride and is on the way!')
        if (isConnected && joinRide) joinRide(rideId)
      } else if (nextRide.status === 'requested') {
        setCaptainCoords(null)
        setCaptainInfo(null)
        if (extra.reason === 'otp_expired') {
          setStatusNotice(
            'The start code expired. Your ride is back in the queue for another captain.'
          )
        } else if (extra.reason === 'captain_cancelled') {
          setStatusNotice('The previous captain canceled. Waiting for another captain...')
        }
      } else if (nextRide.status === 'in_progress') {
        if (nextCaptainInfo) setCaptainInfo(nextCaptainInfo)
        if (nextCaptainLocation) {
          setCaptainCoords((prev) =>
            extra.forceLocation ? nextCaptainLocation : prev || nextCaptainLocation
          )
        }
        setStatusNotice('Ride started! Tracking your route to the dropoff.')
        if (isConnected && joinRide) joinRide(rideId)
      } else if (nextRide.status === 'completed') {
        setCaptainCoords(null)
        const ender = extra.completedBy || nextRide.completedBy
        setStatusNotice(
          ender === 'rider' ? 'You ended this ride.' : 'Your captain ended this ride.'
        )
      }

      const syncKey = `${nextRide.status}|${nextRide.completedBy || ''}|${nextCaptainInfo?.id || ''}`
      if (syncKey !== lastSyncedKeyRef.current) {
        lastSyncedKeyRef.current = syncKey
        onRideUpdate?.(
          nextRide,
          nextCaptainInfo !== undefined ? nextCaptainInfo : undefined
        )
      }
    },
    [rideId, isConnected, joinRide, onRideUpdate]
  )

  const handleRiderLocationUpdate = useCallback(
    (coords) => {
      if (rideId && !isCompleted && emitRiderLocation) {
        emitRiderLocation(coords, rideId)
      }
    },
    [rideId, isCompleted, emitRiderLocation]
  )

  const {
    location: riderCoords,
    error: gpsError,
    isTracking
  } = useLiveLocation({
    enabled: Boolean(rideId && !isCompleted),
    onLocationUpdate: handleRiderLocationUpdate
  })

  // Real-time Socket.io listeners
  useEffect(() => {
    if (!socket || !rideId) return undefined

    if (
      isConnected &&
      joinRide &&
      (displayStatus === 'accepted' || displayStatus === 'in_progress')
    ) {
      joinRide(rideId)
    }

    const handleCaptainLocation = (payload) => {
      if (payload?.rideId === rideId && payload?.location) {
        setCaptainCoords(payload.location)
        if (joinRide) joinRide(rideId)
      }
    }

    const handleRideStatusUpdate = (payload) => {
      if (payload?.rideId !== rideId || !payload.ride) return
      applyRideState(payload.ride, payload.captainInfo, payload.captainLocation, {
        reason: payload.reason,
        completedBy: payload.completedBy,
        forceLocation: Boolean(payload.captainLocation)
      })
    }

    socket.on('captain-location-update', handleCaptainLocation)
    socket.on('ride-status-update', handleRideStatusUpdate)

    return () => {
      socket.off('captain-location-update', handleCaptainLocation)
      socket.off('ride-status-update', handleRideStatusUpdate)
    }
  }, [socket, isConnected, rideId, displayStatus, joinRide, applyRideState])

  // HTTP fallback polling (keeps Rider synced if a Socket.io event drops)
  useEffect(() => {
    if (!rideId || isCompleted) return undefined

    let isActive = true
    const syncRide = async () => {
      const token = localStorage.getItem('token')
      if (!token) return
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BASE_URL}/rides/${rideId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        if (!isActive || !response.data?.ride) return
        applyRideState(
          response.data.ride,
          response.data.captainInfo,
          response.data.captainLocation
        )
      } catch {
        // Ignore transient poll errors; next interval retries
      }
    }

    syncRide()
    const intervalId = window.setInterval(syncRide, 3000)

    return () => {
      isActive = false
      window.clearInterval(intervalId)
    }
  }, [rideId, isCompleted, applyRideState])

  const handleEndRideByRider = async () => {
    if (!rideId) return
    if (!routeInfo?.isNearDestination) {
      const distanceText =
        routeInfo?.gpsDistanceAwayKm != null && !routeInfo?.isGpsOnRoute
          ? `Your live GPS is about ${routeInfo.gpsDistanceAwayKm} km from the route.`
          : 'You may not have reached the dropoff yet.'
      if (!window.confirm(`${distanceText} Are you sure you want to end this ride now?`)) {
        return
      }
    }

    setEndRideError('')
    setIsEndingRide(true)
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/rides/${rideId}/complete-by-rider`,
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      )
      setLiveRide(response.data.ride)
      setCaptainCoords(null)
      setStatusNotice('You ended this ride.')
      onRideUpdate?.(response.data.ride)
    } catch (requestError) {
      if (requestError.response?.status === 409) {
        const completedRide = { ...activeRide, status: 'completed' }
        setLiveRide(completedRide)
        setCaptainCoords(null)
        setStatusNotice('This ride has already been completed.')
        onRideUpdate?.(completedRide)
      } else {
        setEndRideError(
          requestError.response?.data?.message ||
            'Unable to end the ride. Please try again.'
        )
      }
    } finally {
      setIsEndingRide(false)
    }
  }

  return {
    activeRide,
    displayStatus,
    isInProgress,
    isCompleted,
    captainCoords,
    captainInfo,
    riderCoords,
    statusNotice,
    routeInfo,
    setRouteInfo,
    isEndingRide,
    endRideError,
    gpsError,
    isTracking,
    isConnected,
    handleEndRideByRider
  }
}

export default useRideSync
