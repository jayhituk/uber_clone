import { useEffect, useMemo, useRef, useState } from 'react'
import axios from 'axios'
import {
  ARRIVAL_THRESHOLD_METERS,
  ON_ROUTE_THRESHOLD_METERS,
  findNearestPointOnPolyline,
  geocodeAddress,
  haversineMeters
} from '../utils/mapHelpers'

const useMapRoutes = ({
  pickupLocation,
  dropoffLocation,
  liveGpsPoint,
  status,
  tripSummary,
  ride,
  onRouteUpdate
}) => {
  const onRouteUpdateRef = useRef(onRouteUpdate)
  const [routeSource, setRouteSource] = useState('trip') // 'trip' | 'gps'
  const [pickupCoords, setPickupCoords] = useState(null)
  const [dropoffCoords, setDropoffCoords] = useState(null)
  const [tripRoute, setTripRoute] = useState(null)
  const [gpsRoute, setGpsRoute] = useState(null)

  useEffect(() => {
    onRouteUpdateRef.current = onRouteUpdate
  }, [onRouteUpdate])

  const gpsRouteMatch = useMemo(() => {
    if (!liveGpsPoint) return { isOnRoute: false, distanceMeters: Infinity, index: -1 }
    if (tripRoute?.polyline?.length > 1) {
      const nearest = findNearestPointOnPolyline(liveGpsPoint, tripRoute.polyline)
      return {
        isOnRoute: nearest.distance <= ON_ROUTE_THRESHOLD_METERS,
        distanceMeters: nearest.distance,
        index: nearest.index
      }
    }
    const distPickup = pickupCoords ? haversineMeters(liveGpsPoint, pickupCoords) : Infinity
    const distDropoff = dropoffCoords ? haversineMeters(liveGpsPoint, dropoffCoords) : Infinity
    const minDist = Math.min(distPickup, distDropoff)
    return {
      isOnRoute: minDist <= ON_ROUTE_THRESHOLD_METERS,
      distanceMeters: minDist,
      index: -1
    }
  }, [liveGpsPoint, tripRoute, pickupCoords, dropoffCoords])

  const realDistanceToDropoff = useMemo(() => {
    if (gpsRoute?.distance?.meters != null) return gpsRoute.distance.meters
    if (liveGpsPoint && dropoffCoords) return haversineMeters(liveGpsPoint, dropoffCoords)
    return null
  }, [gpsRoute, liveGpsPoint, dropoffCoords])

  const useGpsRoute =
    status === 'in_progress' &&
    Boolean(liveGpsPoint) &&
    (routeSource === 'gps' || gpsRouteMatch.isOnRoute)

  const displayedRoute = useGpsRoute && gpsRoute ? gpsRoute : tripRoute
  const effectiveDistance =
    displayedRoute?.distance || ride?.distance || tripSummary?.distance || null
  const effectiveDuration =
    displayedRoute?.duration || ride?.duration || tripSummary?.duration || null
  const steps = displayedRoute?.steps || []

  // Geocode Pickup & Dropoff
  useEffect(() => {
    let active = true
    const load = async () => {
      const [pCoords, dCoords] = await Promise.all([
        pickupLocation ? geocodeAddress(pickupLocation) : null,
        dropoffLocation ? geocodeAddress(dropoffLocation) : null
      ])
      if (active) {
        setPickupCoords(pCoords)
        setDropoffCoords(dCoords)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [pickupLocation, dropoffLocation])

  // Primary Pickup -> Dropoff route
  useEffect(() => {
    if (!pickupCoords || !dropoffCoords) {
      setTripRoute(null)
      return undefined
    }

    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BASE_URL}/maps/get-route`,
          {
            params: {
              originLat: pickupCoords.lat,
              originLng: pickupCoords.lng,
              destLat: dropoffCoords.lat,
              destLng: dropoffCoords.lng
            },
            signal: controller.signal
          }
        )
        if (!controller.signal.aborted) {
          setTripRoute(response.data)
        }
      } catch {
        // Retain fallback distance/duration from ride record
      }
    }, 150)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [pickupCoords, dropoffCoords])

  // Live GPS -> Dropoff route (when on-route or user switches manually)
  useEffect(() => {
    const shouldFetch =
      Boolean(liveGpsPoint && dropoffCoords) &&
      status === 'in_progress' &&
      (routeSource === 'gps' || gpsRouteMatch.isOnRoute)

    if (!shouldFetch) {
      setGpsRoute(null)
      return undefined
    }

    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BASE_URL}/maps/get-route`,
          {
            params: {
              originLat: liveGpsPoint.lat,
              originLng: liveGpsPoint.lng,
              destLat: dropoffCoords.lat,
              destLng: dropoffCoords.lng
            },
            signal: controller.signal
          }
        )
        if (!controller.signal.aborted) {
          setGpsRoute(response.data)
        }
      } catch {
        // Ignore temporary error
      }
    }, 600)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [liveGpsPoint, dropoffCoords, status, routeSource, gpsRouteMatch.isOnRoute])

  // Report route info & real arrival threshold check to parent
  useEffect(() => {
    if (!effectiveDistance && !effectiveDuration) {
      onRouteUpdateRef.current?.(null)
      return
    }
    const isNearDestination =
      status === 'in_progress' &&
      Number.isFinite(realDistanceToDropoff) &&
      realDistanceToDropoff <= ARRIVAL_THRESHOLD_METERS

    onRouteUpdateRef.current?.({
      distance: effectiveDistance,
      duration: effectiveDuration,
      isNearDestination,
      isGpsOnRoute: gpsRouteMatch.isOnRoute,
      gpsDistanceAwayKm: Number.isFinite(gpsRouteMatch.distanceMeters)
        ? Math.round(gpsRouteMatch.distanceMeters / 1000)
        : null
    })
  }, [
    effectiveDistance,
    effectiveDuration,
    status,
    realDistanceToDropoff,
    gpsRouteMatch
  ])

  return {
    routeSource,
    setRouteSource,
    pickupCoords,
    dropoffCoords,
    tripRoute,
    displayedRoute,
    useGpsRoute,
    gpsRouteMatch,
    effectiveDistance,
    effectiveDuration,
    steps
  }
}

export default useMapRoutes
