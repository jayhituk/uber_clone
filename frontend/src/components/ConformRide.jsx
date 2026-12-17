import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import {
  Banknote,
  CheckCircle2,
  Home,
  MapPin,
  Navigation,
  Radio,
  UserRound
} from 'lucide-react'
import autoIcon from '../assets/vehicles/auto.svg'
import bikeIcon from '../assets/vehicles/bike.svg'
import carIcon from '../assets/vehicles/car.svg'
import taxi from '../img/texi.png'
import RideMapPreview from './RideMapPreview'
import RideModal from './RideModal'
import { useSocket } from '../context/SocketContext'
import useLiveLocation from '../hooks/useLiveLocation'

const vehicleIcons = {
  bike: bikeIcon,
  auto: autoIcon,
  car: carIcon
}

const ConformRide = ({
  ride,
  pickupLocation,
  dropoffLocation,
  tripSummary,
  onBack,
  onGoHome,
  onRideUpdate,
  onConfirm,
  confirmation,
  isConfirming,
  error
}) => {
  const { socket, isConnected, joinRide, emitRiderLocation } = useSocket() || {}
  const rideId = confirmation?.ride?.id || null

  const [liveRide, setLiveRide] = useState(null)
  const [captainCoords, setCaptainCoords] = useState(null)
  const [captainInfo, setCaptainInfo] = useState(confirmation?.captainInfo || null)
  const [statusNotice, setStatusNotice] = useState('')
  const [routeInfo, setRouteInfo] = useState(null)
  const [isEndingRide, setIsEndingRide] = useState(false)
  const [endRideError, setEndRideError] = useState('')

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rideId])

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

  useEffect(() => {
    if (!socket || !rideId) return undefined

    if (isConnected && joinRide) {
      joinRide(rideId)
    }

    const handleCaptainLocation = (payload) => {
      if (payload?.rideId === rideId && payload?.location) {
        setCaptainCoords(payload.location)
        if (joinRide) joinRide(rideId)
      }
    }

    const handleRideStatusUpdate = (payload) => {
      if (payload?.rideId !== rideId) return

      if (payload.ride) {
        setLiveRide(payload.ride)
        onRideUpdate?.(payload.ride, payload.captainInfo)
      }

      if (payload.status === 'accepted') {
        if (payload.captainInfo) setCaptainInfo(payload.captainInfo)
        if (payload.captainLocation) setCaptainCoords(payload.captainLocation)
        setStatusNotice('Captain accepted your ride and is on the way!')
        if (joinRide) joinRide(rideId)
      } else if (payload.status === 'requested') {
        setCaptainCoords(null)
        setCaptainInfo(null)
        setStatusNotice(
          payload.reason === 'otp_expired'
            ? 'The start code expired. Your ride is back in the queue for another captain.'
            : 'The previous captain canceled. Waiting for another captain...'
        )
      } else if (payload.status === 'in_progress') {
        setStatusNotice('Ride started! Tracking your route to the dropoff.')
      } else if (payload.status === 'completed') {
        setCaptainCoords(null)
        setStatusNotice(
          payload.completedBy === 'rider'
            ? 'You ended this ride.'
            : 'Your captain ended this ride.'
        )
      }
    }

    socket.on('captain-location-update', handleCaptainLocation)
    socket.on('ride-status-update', handleRideStatusUpdate)

    return () => {
      socket.off('captain-location-update', handleCaptainLocation)
      socket.off('ride-status-update', handleRideStatusUpdate)
    }
  }, [socket, isConnected, rideId, joinRide, onRideUpdate])

  const handleEndRideByRider = async () => {
    if (!rideId) return
    if (!routeInfo?.isNearDestination) {
      const distanceText =
        routeInfo?.distance?.kilometers != null
          ? `You are about ${routeInfo.distance.kilometers} km away from the dropoff.`
          : 'You may not have reached the dropoff yet.'
      if (
        !window.confirm(
          `${distanceText} Are you sure you want to end this ride now?`
        )
      ) {
        return
      }
    }

    setEndRideError('')
    setIsEndingRide(true)
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/rides/${rideId}/complete-by-rider`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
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

  const mapStatus =
    isInProgress
      ? 'in_progress'
      : displayStatus === 'accepted' || (captainCoords && !isCompleted)
        ? 'accepted'
        : null

  const captainName = [
    captainInfo?.fullName?.firstname,
    captainInfo?.fullName?.lastname
  ]
    .filter(Boolean)
    .join(' ')

  const handleCloseAction = confirmation ? onGoHome || onBack : onBack

  return (
    <RideModal
      title="Confirm your ride"
      onClose={handleCloseAction}
      fullScreen
      centeredOnDesktop={!isInProgress}
    >
      <div className="flex h-full min-h-0 flex-col bg-white">
        <RideMapPreview
          pickupLocation={pickupLocation}
          dropoffLocation={dropoffLocation}
          tripSummary={tripSummary}
          riderCoords={isCompleted ? null : riderCoords}
          captainCoords={isCompleted ? null : captainCoords}
          status={mapStatus}
          heightClass={isInProgress ? 'flex-1 min-h-64' : 'h-[34vh] min-h-56'}
          onRouteUpdate={setRouteInfo}
        />

        <section
          className={`-mt-4 flex flex-col rounded-t-2xl bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 shadow-[0_-8px_24px_rgba(0,0,0,0.12)] ${
            isInProgress ? 'shrink-0' : 'min-h-0 flex-1'
          }`}
        >
          <div className="mb-3 shrink-0 pr-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              {confirmation ? 'Live trip status' : 'Final step'}
            </p>
            <h2 className="mt-1 text-lg font-semibold">
              {isCompleted
                ? 'Ride completed'
                : isInProgress
                  ? 'Ride in progress'
                  : displayStatus === 'accepted'
                    ? 'Captain is on the way'
                    : confirmation
                      ? 'Waiting for a captain'
                      : 'Confirm your ride'}
            </h2>
          </div>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto">
            {confirmation ? (
              isCompleted ? (
                <section
                  aria-live="polite"
                  className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center"
                >
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                  <h3 className="mt-3 text-lg font-semibold text-neutral-950">
                    Trip finished!
                  </h3>
                  <p className="mt-1 text-sm text-neutral-600">
                    {statusNotice || 'Hope you enjoyed your ride.'}
                  </p>
                  {activeRide?.completedBy && (
                    <p className="mt-1 text-xs font-medium text-emerald-800">
                      Ended by{' '}
                      {activeRide.completedBy === 'rider' ? 'you' : 'your captain'}
                    </p>
                  )}
                  <div className="mt-4 flex items-center justify-between rounded-xl bg-white px-4 py-3 text-sm">
                    <span className="text-neutral-600">
                      {activeRide?.rideName || ride.name} · Cash fare
                    </span>
                    <span className="text-base font-bold text-neutral-950">
                      ₹{new Intl.NumberFormat('en-IN').format(activeRide?.fare ?? ride.fare)}
                    </span>
                  </div>
                </section>
              ) : (
                <section
                  aria-live="polite"
                  className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center"
                >
                  {routeInfo?.isNearDestination && isInProgress && (
                    <p className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      Destination reached! You can end the ride now.
                    </p>
                  )}

                  {statusNotice && !routeInfo?.isNearDestination && (
                    <p className="rounded-lg bg-white/80 px-3 py-2 text-xs font-medium text-emerald-900">
                      {statusNotice}
                    </p>
                  )}

                  {captainInfo && (
                    <div className="flex items-center gap-3 rounded-xl bg-white p-3 text-left">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-100">
                        <UserRound className="h-5 w-5 text-neutral-700" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-neutral-950">
                          {captainName || 'Your captain'}
                        </p>
                        {captainInfo.vehicle && (
                          <p className="truncate text-xs text-neutral-600">
                            {captainInfo.vehicle.color} {captainInfo.vehicle.vehicleType} ·{' '}
                            <span className="font-mono font-semibold">
                              {captainInfo.vehicle.plateNumber}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {!isInProgress ? (
                    <>
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                        {displayStatus === 'accepted'
                          ? 'Share this code with your captain'
                          : 'Ride request sent'}
                      </p>
                      <p className="text-xs text-neutral-600">
                        The captain needs this code to start your ride.
                      </p>
                      <p className="rounded-xl bg-white py-3 font-mono text-4xl font-bold tracking-[0.35em] text-neutral-950">
                        {confirmation.otp}
                      </p>
                      <p className="text-xs leading-5 text-neutral-600">
                        Expires 15 minutes after a captain accepts your request.
                      </p>
                    </>
                  ) : (
                    <div className="rounded-xl bg-white p-3 text-left text-sm text-neutral-800">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate font-semibold text-emerald-700">
                          To {dropoffLocation}
                        </p>
                        <span className="shrink-0 font-bold text-neutral-950">
                          ₹{new Intl.NumberFormat('en-IN').format(activeRide?.fare ?? ride.fare)}
                        </span>
                      </div>
                      {routeInfo && (
                        <p className="mt-1 text-xs text-neutral-600">
                          {routeInfo.distance.kilometers} km · about {routeInfo.duration.minutes} min left
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex flex-col items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-neutral-700">
                    <div className="flex items-center gap-1.5 font-semibold text-emerald-700">
                      <Radio className="h-3.5 w-3.5 animate-pulse" />
                      {captainCoords
                        ? 'Captain live location connected'
                        : isTracking
                          ? 'Sharing your live GPS · Waiting for captain...'
                          : 'Connecting live GPS...'}
                    </div>
                    {gpsError && <p className="text-red-600">{gpsError}</p>}
                  </div>
                </section>
              )
            ) : (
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
            )}

            {(error || endRideError) && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {endRideError || error}
              </p>
            )}
          </div>

          <div className="mt-3 flex shrink-0 gap-2 border-t border-neutral-200 pt-3">
            <button
              type="button"
              onClick={handleCloseAction}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 py-3 text-sm font-semibold transition hover:bg-neutral-50"
            >
              {confirmation && <Home className="h-4 w-4" aria-hidden="true" />}
              {confirmation ? 'Home' : 'Back to details'}
            </button>

            {!confirmation && (
              <button
                type="button"
                onClick={onConfirm}
                disabled={isConfirming}
                className="flex-1 rounded-lg bg-[#ffad3b] py-3 text-sm font-semibold text-white transition hover:bg-[#f39a22] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isConfirming ? 'Requesting ride...' : 'Confirm your ride'}
              </button>
            )}

            {isInProgress && (
              <button
                type="button"
                onClick={handleEndRideByRider}
                disabled={isEndingRide}
                className="flex-[1.3] rounded-lg bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isEndingRide ? 'Ending ride...' : 'End ride'}
              </button>
            )}
          </div>
        </section>
      </div>
    </RideModal>
  )
}

export default ConformRide
