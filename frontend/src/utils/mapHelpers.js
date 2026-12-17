import axios from 'axios'

export const DEFAULT_CENTER = [23.2599, 77.4126]
export const ARRIVAL_THRESHOLD_METERS = 150
export const ON_ROUTE_THRESHOLD_METERS = 20000 // 20 km corridor check

const CARTO_API_KEY = import.meta.env.VITE_CARTO_API_KEY || ''
const geocodeCache = new Map()

const toRad = (deg) => (deg * Math.PI) / 180
const toDeg = (rad) => (rad * 180) / Math.PI

export const haversineMeters = (a, b) => {
  if (!a || !b) return Infinity
  const R = 6371000
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

export const getBearingDeg = (from, to) => {
  if (!from || !to) return 0
  const lat1 = toRad(from.lat)
  const lat2 = toRad(to.lat)
  const dLng = toRad(to.lng - from.lng)
  const y = Math.sin(dLng) * Math.cos(lat2)
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng)
  return (toDeg(Math.atan2(y, x)) + 360) % 360
}

export const findNearestPointOnPolyline = (point, polyline) => {
  if (!point || !Array.isArray(polyline) || !polyline.length) {
    return { index: -1, distance: Infinity }
  }
  const stride = Math.max(1, Math.floor(polyline.length / 80))
  let bestIndex = 0
  let bestDist = Infinity
  for (let i = 0; i < polyline.length; i += stride) {
    const d = haversineMeters(point, { lat: polyline[i][0], lng: polyline[i][1] })
    if (d < bestDist) {
      bestDist = d
      bestIndex = i
    }
  }
  const start = Math.max(0, bestIndex - stride)
  const end = Math.min(polyline.length - 1, bestIndex + stride)
  for (let i = start; i <= end; i += 1) {
    const d = haversineMeters(point, { lat: polyline[i][0], lng: polyline[i][1] })
    if (d < bestDist) {
      bestDist = d
      bestIndex = i
    }
  }
  return { index: bestIndex, distance: bestDist }
}

export const formatDurationLabel = (totalMinutes) => {
  if (!Number.isFinite(totalMinutes) || totalMinutes < 0) return '—'
  const rounded = Math.max(1, Math.round(totalMinutes))
  if (rounded < 60) return `${rounded} min`
  const days = Math.floor(rounded / 1440)
  const hours = Math.floor((rounded % 1440) / 60)
  const mins = rounded % 60
  if (days > 0) return hours > 0 ? `${days} d ${hours} hr` : `${days} d`
  return mins > 0 ? `${hours} hr ${mins} min` : `${hours} hr`
}

export const formatDistanceShort = (meters) => {
  if (!Number.isFinite(meters)) return ''
  if (meters < 1000) return `${Math.max(10, Math.round(meters / 10) * 10)} m`
  const km = meters / 1000
  return km >= 100
    ? `${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(km)} km`
    : `${km.toFixed(1)} km`
}

export const formatArrivalClock = (durationMinutes) => {
  if (!Number.isFinite(durationMinutes)) return ''
  const arrival = new Date(Date.now() + Math.max(0, durationMinutes) * 60000)
  return arrival.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
}

export const geocodeAddress = async (address) => {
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

export const getTileLayerConfig = (isDark) => {
  if (isDark && CARTO_API_KEY) {
    return {
      url: `https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png?key=${CARTO_API_KEY}`,
      options: {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 20
      }
    }
  }
  return {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    options: {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }
  }
}
