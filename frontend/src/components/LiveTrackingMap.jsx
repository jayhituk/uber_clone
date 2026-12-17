import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import L from 'leaflet'

const DEFAULT_CENTER = [23.2599, 77.4126]
const ARRIVAL_THRESHOLD_METERS = 150
const geocodeCache = new Map()

const createPinIcon = (bg, label) =>
  L.divIcon({
    className: 'custom-map-pin',
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
        <div style="background:${bg};color:#fff;font-size:10px;font-weight:700;padding:3px 7px;border-radius:9999px;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,0.35);border:2px solid #fff;">
          ${label}
        </div>
        <div style="width:10px;height:10px;background:${bg};border:2px solid #fff;border-radius:9999px;margin-top:2px;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0]
  })

const createLiveDotIcon = (color, label) =>
  L.divIcon({
    className: 'custom-live-marker',
    html: `
      <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
        <div style="position:absolute;width:30px;height:30px;border-radius:9999px;background:${color};opacity:0.25;"></div>
        <div style="position:relative;width:16px;height:16px;border-radius:9999px;background:${color};border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.4);"></div>
        <div style="margin-top:4px;background:#111827;color:#fff;font-size:10px;font-weight:700;padding:2px 6px;border-radius:6px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.25);">
          ${label}
        </div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0]
  })

const geocodeAddress = async (address) => {
  const key = address?.trim().toLowerCase()
  if (!key || key.length < 3) return null
  if (geocodeCache.has(key)) return geocodeCache.get(key)

  try {
    const response = await axios.get(
      `${import.meta.env.VITE_BASE_URL}/maps/get-coordinates`,
      { params: { address: address.trim() } }
    )
    const coords = response.data
    if (Number.isFinite(coords?.lat) && Number.isFinite(coords?.lng)) {
      geocodeCache.set(key, coords)
      return coords
    }
  } catch {
    return null
  }
  return null
}

const LiveTrackingMap = ({
  pickupLocation = '',
  dropoffLocation = '',
  riderCoords = null,
  captainCoords = null,
  status = null,
  tripSummary = null,
  heightClass = 'h-[34vh] min-h-56',
  onRouteUpdate = null
}) => {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const onRouteUpdateRef = useRef(onRouteUpdate)
  const layersRef = useRef({
    pickupMarker: null,
    dropoffMarker: null,
    riderMarker: null,
    captainMarker: null,
    routeLine: null
  })
  const hasFitBoundsRef = useRef(false)

  const [pickupCoords, setPickupCoords] = useState(null)
  const [dropoffCoords, setDropoffCoords] = useState(null)
  const [liveRouteInfo, setLiveRouteInfo] = useState(null)

  useEffect(() => {
    onRouteUpdateRef.current = onRouteUpdate
  }, [onRouteUpdate])

  // 1. Initialize Leaflet Map once + watch container resizes
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined

    const map = L.map(containerRef.current, {
      center: DEFAULT_CENTER,
      zoom: 13,
      zoomControl: true
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map)

    mapRef.current = map

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize()
    }, 250)

    let resizeObserver = null
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        map.invalidateSize()
      })
      resizeObserver.observe(containerRef.current)
    }

    return () => {
      window.clearTimeout(resizeTimer)
      resizeObserver?.disconnect()
      map.remove()
      mapRef.current = null
      layersRef.current = {
        pickupMarker: null,
        dropoffMarker: null,
        riderMarker: null,
        captainMarker: null,
        routeLine: null
      }
      hasFitBoundsRef.current = false
    }
  }, [])

  // Refit map when ride phase changes (e.g., accepted -> in_progress)
  useEffect(() => {
    hasFitBoundsRef.current = false
  }, [status])

  // 2. Geocode Pickup & Dropoff addresses
  useEffect(() => {
    let active = true
    const loadCoords = async () => {
      const [pCoords, dCoords] = await Promise.all([
        pickupLocation ? geocodeAddress(pickupLocation) : null,
        dropoffLocation ? geocodeAddress(dropoffLocation) : null
      ])
      if (active) {
        setPickupCoords(pCoords)
        setDropoffCoords(dCoords)
        hasFitBoundsRef.current = false
      }
    }
    loadCoords()
    return () => {
      active = false
    }
  }, [pickupLocation, dropoffLocation])

  // 3. Update markers on the map
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    const upsertMarker = (key, coords, icon) => {
      if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng)) {
        if (layersRef.current[key]) {
          layersRef.current[key].setLatLng([coords.lat, coords.lng])
        } else {
          layersRef.current[key] = L.marker([coords.lat, coords.lng], { icon }).addTo(map)
        }
      } else if (layersRef.current[key]) {
        map.removeLayer(layersRef.current[key])
        layersRef.current[key] = null
      }
    }

    upsertMarker('pickupMarker', pickupCoords, createPinIcon('#111827', 'Pickup'))
    upsertMarker('dropoffMarker', dropoffCoords, createPinIcon('#f97316', 'Dropoff'))
    upsertMarker('riderMarker', riderCoords, createLiveDotIcon('#2563eb', 'Rider (Live)'))
    upsertMarker('captainMarker', captainCoords, createLiveDotIcon('#10b981', 'Captain (Live)'))

    const points =
      status === 'in_progress'
        ? [captainCoords, riderCoords, dropoffCoords]
        : [pickupCoords, dropoffCoords, riderCoords, captainCoords]

    const validPoints = points
      .filter((c) => c && Number.isFinite(c.lat) && Number.isFinite(c.lng))
      .map((c) => [c.lat, c.lng])

    if (validPoints.length >= 2 && !hasFitBoundsRef.current) {
      map.fitBounds(L.latLngBounds(validPoints), { padding: [45, 45], maxZoom: 16 })
      hasFitBoundsRef.current = true
    } else if (validPoints.length === 1 && !hasFitBoundsRef.current) {
      map.setView(validPoints[0], 15)
      hasFitBoundsRef.current = true
    }
  }, [pickupCoords, dropoffCoords, riderCoords, captainCoords, status])

  // 4. Fetch & draw real road route from backend GET /maps/get-route
  useEffect(() => {
    const map = mapRef.current
    if (!map) return undefined

    let origin = pickupCoords
    let destination = dropoffCoords
    let lineColor = '#2563eb'

    if (status === 'accepted' && captainCoords && (riderCoords || pickupCoords)) {
      origin = captainCoords
      destination = riderCoords || pickupCoords
      lineColor = '#10b981'
    } else if (status === 'in_progress' && (captainCoords || riderCoords) && dropoffCoords) {
      origin = captainCoords || riderCoords
      destination = dropoffCoords
      lineColor = '#2563eb'
    }

    if (!origin || !destination) {
      if (layersRef.current.routeLine) {
        map.removeLayer(layersRef.current.routeLine)
        layersRef.current.routeLine = null
      }
      setLiveRouteInfo(null)
      onRouteUpdateRef.current?.(null)
      return undefined
    }

    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BASE_URL}/maps/get-route`,
          {
            params: {
              originLat: origin.lat,
              originLng: origin.lng,
              destLat: destination.lat,
              destLng: destination.lng
            },
            signal: controller.signal
          }
        )

        if (controller.signal.aborted || !mapRef.current) return

        const { polyline, distance, duration } = response.data
        const info = {
          distance,
          duration,
          isNearDestination:
            status === 'in_progress' &&
            Number.isFinite(distance?.meters) &&
            distance.meters <= ARRIVAL_THRESHOLD_METERS
        }
        setLiveRouteInfo(info)
        onRouteUpdateRef.current?.(info)

        if (layersRef.current.routeLine) {
          mapRef.current.removeLayer(layersRef.current.routeLine)
        }

        if (Array.isArray(polyline) && polyline.length > 1) {
          layersRef.current.routeLine = L.polyline(polyline, {
            color: lineColor,
            weight: 5,
            opacity: 0.9
          }).addTo(mapRef.current)
        }
      } catch {
        // Keep existing route if temporary network error occurs
      }
    }, 350)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [pickupCoords, dropoffCoords, riderCoords, captainCoords, status])

  const handleRecenter = () => {
    const map = mapRef.current
    if (!map) return
    const points = [pickupCoords, dropoffCoords, riderCoords, captainCoords]
      .filter((c) => c && Number.isFinite(c.lat) && Number.isFinite(c.lng))
      .map((c) => [c.lat, c.lng])

    if (points.length >= 2) {
      map.fitBounds(L.latLngBounds(points), { padding: [45, 45], maxZoom: 16 })
    } else if (points.length === 1) {
      map.setView(points[0], 15)
    }
  }

  const etaLabel = liveRouteInfo
    ? `${liveRouteInfo.distance.kilometers} km · ~${liveRouteInfo.duration.minutes} min`
    : tripSummary?.label || null

  return (
    <section
      aria-label="Live tracking map"
      className={`relative w-full shrink-0 overflow-hidden bg-slate-200 ${heightClass}`}
    >
      <div ref={containerRef} className="z-0 h-full w-full" />

      <div className="pointer-events-none absolute right-3 top-3 z-[400] flex flex-col items-end gap-1.5">
        <div className="rounded-lg bg-white/95 px-3 py-1.5 text-right text-[11px] font-semibold text-neutral-800 shadow-md">
          <p className="flex items-center justify-end gap-1.5 text-[10px] uppercase tracking-wider text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Live Map
          </p>
          {etaLabel && <p className="mt-0.5 text-neutral-700">{etaLabel}</p>}
        </div>

        <button
          type="button"
          onClick={handleRecenter}
          className="pointer-events-auto rounded-lg bg-neutral-950/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow transition hover:bg-neutral-800"
        >
          Recenter
        </button>
      </div>
    </section>
  )
}

export default LiveTrackingMap
