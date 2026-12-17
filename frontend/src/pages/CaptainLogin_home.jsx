import { useCallback, useContext, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { CaptainDataContext } from '../context/CaptainContext'
import { useSocket } from '../context/SocketContext'
import useLiveLocation from '../hooks/useLiveLocation'
import CaptainRide from '../components/CaptainRide'
import CaptainNavbar from '../components/CaptainNavbar'

const CaptainLoginHome = () => {
  const { captain, setCaptain } = useContext(CaptainDataContext)
  const { socket, isConnected, joinRide, emitCaptainLocation } = useSocket() || {}

  const [isUpdating, setIsUpdating] = useState(false)
  const [error, setError] = useState('')
  const isActive = captain?.status === 'active'
  const [captainRide, setCaptainRide] = useState(
    captain?.status === 'active'
  )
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

  const firstName = captain?.fullName?.firstname || 'Captain'

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <CaptainNavbar />

        <section className="pb-8 pt-8 sm:pb-10 sm:pt-12">
          <p className="text-sm font-semibold text-slate-500">Captain dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Manage your availability and get ready for your next trip.
          </p>
        </section>

        {error && (
          <p
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </p>
        )}

        {rideNotice && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
            <p>{rideNotice}</p>
            <button
              type="button"
              onClick={() => setRideNotice('')}
              className="shrink-0 text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid gap-6 pb-12 lg:grid-cols-[1fr_1fr]">
          <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-9">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Your availability
                </p>
                <h2 className="mt-3 text-2xl font-semibold text-slate-950">
                  {isActive ? "You're online" : "You're offline"}
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
                  {isActive
                    ? 'Your active status is saved to your captain account.'
                    : 'Go active when you’re ready to drive.'}
                </p>
              </div>
              <button
                type="button"
                onClick={updateAvailability}
                disabled={isUpdating}
                aria-pressed={isActive}
                className={`inline-flex h-12 shrink-0 items-center justify-center rounded-xl px-6 text-sm font-semibold text-white transition focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${
                  isActive
                    ? 'bg-slate-700 hover:bg-slate-800 focus:ring-slate-900/20'
                    : 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-700/20'
                }`}
              >
                {isUpdating
                  ? 'Updating...'
                  : isActive
                    ? 'Go offline'
                    : 'Go active'}
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-6">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className={`h-3 w-3 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-300'}`}
                />
                <p className="text-sm text-slate-600">
                  Status:{' '}
                  <span className="font-semibold capitalize text-slate-900">
                    {captain?.status || 'inactive'}
                  </span>
                </p>
              </div>

              {(isActive || currentRideId) && (
                <p className="text-xs font-medium text-slate-500">
                  {isConnected ? 'Socket live' : 'Socket connecting...'} ·{' '}
                  {isTracking && captainCoords ? 'GPS sharing' : 'Waiting for GPS'}
                </p>
              )}
            </div>

            {gpsError && (isActive || currentRideId) && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800"
              >
                {gpsError}
              </p>
            )}
          </section>

          <div className="space-y-5">
            {rideBoardError && captainRide && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {rideBoardError}
              </p>
            )}

            {currentRide ? (
              <CaptainRide
                key={currentRide.id}
                ride={currentRide}
                isActionPending={rideActionId === currentRide.id}
                error={rideActionErrorId === currentRide.id ? rideActionError : ''}
                captainCoords={captainCoords}
                riderCoords={riderCoords}
                isTracking={isTracking}
                gpsError={gpsError}
                isMapMinimized={isMapMinimized}
                onGoHome={() => setIsMapMinimized(true)}
                onOpenMap={() => setIsMapMinimized(false)}
                onAccept={(rideId) => performRideAction(rideId, 'accept')}
                onCancel={confirmCancelRide}
                onVerifyOtp={(rideId, otp) => performRideAction(rideId, 'verify', otp)}
                onComplete={(rideId) => performRideAction(rideId, 'complete')}
              />
            ) : captainRide && availableRides.length > 0 ? (
              availableRides.map((ride) => (
                <CaptainRide
                  key={ride.id}
                  ride={ride}
                  isActionPending={rideActionId === ride.id}
                  error={rideActionErrorId === ride.id ? rideActionError : ''}
                  onAccept={(rideId) => performRideAction(rideId, 'accept')}
                  onCancel={confirmCancelRide}
                  onVerifyOtp={(rideId, otp) => performRideAction(rideId, 'verify', otp)}
                  onComplete={(rideId) => performRideAction(rideId, 'complete')}
                />
              ))
            ) : (
              <section className="rounded-3xl bg-neutral-950 p-6 text-white shadow-sm sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55">
                  Rides
                </p>
                <h2 className="mt-3 text-2xl font-semibold">
                  {captainRide ? 'Waiting for ride requests' : 'Ready for your next trip?'}
                </h2>
                <p className="mt-3 text-sm leading-6 text-white/70">
                  {captainRide
                    ? 'New ride requests will appear here automatically.'
                    : 'Go active when you are ready to receive ride requests.'}
                </p>
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

export default CaptainLoginHome
