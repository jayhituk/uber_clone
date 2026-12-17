import axios from 'axios'

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search'
const PHOTON_URL = 'https://photon.komoot.io/api/'
const OSRM_URL = 'https://router.project-osrm.org/route/v1/driving'
const NOMINATIM_INTERVAL_MS = 1100
const NOMINATIM_CACHE_TTL_MS = 24 * 60 * 60 * 1000
const NOMINATIM_USER_AGENT =
    'UberClone/1.0 (+https://github.com/jayhituk/uber_clone)'

const createError = (message, statusCode) => {
    const error = new Error(message)
    error.statusCode = statusCode
    return error
}

const nominatimCache = new Map()
let nominatimQueue = Promise.resolve()
let lastNominatimRequestAt = 0

const getCachedCoordinates = (key) => {
    const cached = nominatimCache.get(key)
    if (!cached) return null

    if (cached.expiresAt <= Date.now()) {
        nominatimCache.delete(key)
        return null
    }

    return cached.coordinates
}

const saveCachedCoordinates = (key, coordinates) => {
    if (nominatimCache.size >= 1000) {
        const oldestKey = nominatimCache.keys().next().value
        if (oldestKey) nominatimCache.delete(oldestKey)
    }

    nominatimCache.set(key, {
        coordinates,
        expiresAt: Date.now() + NOMINATIM_CACHE_TTL_MS
    })
}

const getCoordinatesFromPhoton = async (address) => {
    const response = await axios.get(PHOTON_URL, {
        params: {
            q: address,
            limit: 1,
            lang: 'en'
        },
        headers: { 'User-Agent': NOMINATIM_USER_AGENT },
        timeout: 8000
    })

    // Photon returns GeoJSON [lng, lat]
    const coords = response.data?.features?.[0]?.geometry?.coordinates
    if (!Array.isArray(coords) || coords.length < 2) {
        return null
    }

    const lng = Number(coords[0])
    const lat = Number(coords[1])
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return null
    }

    return { lat, lng }
}

export const getAddressCoordinate = async (address) => {
    if (typeof address !== 'string' || !address.trim()) {
        throw createError('A non-empty address is required.', 400)
    }

    const normalizedAddress = address.trim()
    const cacheKey = normalizedAddress.toLowerCase()
    const cachedCoordinates = getCachedCoordinates(cacheKey)
    if (cachedCoordinates) return cachedCoordinates

    const request = nominatimQueue.then(async () => {
        const queuedCacheHit = getCachedCoordinates(cacheKey)
        if (queuedCacheHit) return queuedCacheHit

        const waitMs =
            NOMINATIM_INTERVAL_MS - (Date.now() - lastNominatimRequestAt)
        if (waitMs > 0) {
            await new Promise((resolve) => setTimeout(resolve, waitMs))
        }

        lastNominatimRequestAt = Date.now()

        let results = null
        let nominatimError = null
        try {
            const response = await axios.get(NOMINATIM_URL, {
                params: {
                    q: normalizedAddress,
                    format: 'jsonv2',
                    limit: 1,
                    countrycodes: 'in'
                },
                headers: {
                    'User-Agent': NOMINATIM_USER_AGENT,
                    'Accept-Language': 'en'
                },
                timeout: 8000
            })
            results = response.data
        } catch (cause) {
            nominatimError = cause
            console.error('Nominatim request failed:', {
                address: normalizedAddress,
                status: cause.response?.status,
                code: cause.code,
                message: cause.message
            })
        }

        if (Array.isArray(results) && results.length > 0) {
            const lat = Number(results[0].lat)
            const lng = Number(results[0].lon)
            if (Number.isFinite(lat) && Number.isFinite(lng)) {
                const coordinates = { lat, lng }
                saveCachedCoordinates(cacheKey, coordinates)
                return coordinates
            }
        }

        // Fallback to Photon if Nominatim fails, returns empty, or sends invalid data
        try {
            const photonCoordinates = await getCoordinatesFromPhoton(normalizedAddress)
            if (photonCoordinates) {
                saveCachedCoordinates(cacheKey, photonCoordinates)
                return photonCoordinates
            }
        } catch (photonCause) {
            console.error('Photon fallback geocoding failed:', {
                address: normalizedAddress,
                status: photonCause.response?.status,
                code: photonCause.code,
                message: photonCause.message
            })
        }

        if (nominatimError || !Array.isArray(results)) {
            throw createError('Nominatim geocoding request failed.', 502)
        }

        throw createError('No coordinates were found for that address.', 404)
    })

    nominatimQueue = request.then(
        () => undefined,
        () => undefined
    )

    return request
}


const getSuggestionDescription = (properties) => {
    const streetAddress = [properties.housenumber, properties.street]
        .filter(Boolean)
        .join(' ')
    const primary = properties.name || streetAddress
    const parts = [
        primary,
        streetAddress,
        properties.locality,
        properties.city,
        properties.district,
        properties.postcode,
        properties.state,
        properties.country
    ].filter(Boolean)

    return [...new Set(parts)].join(', ')
}

export const getAddressSuggestions = async (input) => {
    if (typeof input !== 'string' || input.trim().length < 3) {
        throw createError('Enter at least three characters to search.', 400)
    }

    let features
    try {
        const response = await axios.get(PHOTON_URL, {
            params: {
                q: input.trim(),
                limit: 5,
                lang: 'en'
            },
            headers: { 'User-Agent': NOMINATIM_USER_AGENT },
            timeout: 10000
        })
        features = response.data?.features
    } catch {
        throw createError('Photon address suggestions request failed.', 502)
    }

    if (!Array.isArray(features)) {
        throw createError('Photon returned an invalid response.', 502)
    }

    return features.flatMap((feature, index) => {
        const properties = feature?.properties
        if (!properties) return []

        const description = getSuggestionDescription(properties)
        if (!description) return []

        const placeId = properties.osm_id
            ? `${properties.osm_type || 'osm'}-${properties.osm_id}`
            : `photon-${index}-${description}`

        return [{ placeId, description }]
    })
}

export const getDistanceTime = async (origin, destination) => {
    if (
        typeof origin !== 'string' ||
        !origin.trim() ||
        typeof destination !== 'string' ||
        !destination.trim()
    ) {
        throw createError('Origin and destination are required.', 400)
    }

    const [originCoordinates, destinationCoordinates] = await Promise.all([
        getAddressCoordinate(origin),
        getAddressCoordinate(destination)
    ])
    const routeUrl =
        `${OSRM_URL}/` +
        `${originCoordinates.lng},${originCoordinates.lat};` +
        `${destinationCoordinates.lng},${destinationCoordinates.lat}`

    let data
    try {
        const response = await axios.get(routeUrl, {
            params: {
                overview: 'false',
                steps: false,
                alternatives: false
            },
            headers: { 'User-Agent': NOMINATIM_USER_AGENT },
            timeout: 10000
        })
        data = response.data
    } catch {
        throw createError('OSRM route request failed.', 502)
    }

    if (!data || typeof data !== 'object') {
        throw createError('OSRM returned an invalid response.', 502)
    }

    if (data.code === 'NoRoute') {
        throw createError('No driving route was found between these addresses.', 404)
    }

    if (data.code !== 'Ok') {
        throw createError(
            `OSRM returned an invalid route response (${data?.code || 'UNKNOWN'}).`,
            502
        )
    }

    if (!Array.isArray(data.routes) || data.routes.length === 0) {
        throw createError('No driving route was found between these addresses.', 404)
    }

    const { distance, duration } = data.routes[0]
    if (!Number.isFinite(distance) || !Number.isFinite(duration)) {
        throw createError('OSRM returned invalid distance or duration.', 502)
    }

    return {
        distance: {
            meters: distance,
            kilometers: Number((distance / 1000).toFixed(2))
        },
        duration: {
            seconds: duration,
            minutes: Math.ceil(duration / 60)
        }
    }
}

// export const getLiveRouteByCoordinates = async (
//   originLat,
//   originLng,
//   destLat,
//   destLng
// ) => {
//   const coords = [originLat, originLng, destLat, destLng].map(Number)
//   if (coords.some((val) => !Number.isFinite(val))) {
//     throw createError('Valid numeric origin and destination coordinates are required.', 400)
//   }

//   const [oLat, oLng, dLat, dLng] = coords
//   const routeUrl = `${OSRM_URL}/${oLng},${oLat};${dLng},${dLat}`

//   let data
//   try {
//     const response = await axios.get(routeUrl, {
//       params: {
//         overview: 'full',
//         geometries: 'geojson',
//         steps: false,
//         alternatives: false
//       },
//       headers: { 'User-Agent': NOMINATIM_USER_AGENT },
//       timeout: 10000
//     })
//     data = response.data
//   } catch {
//     throw createError('OSRM live route request failed.', 502)
//   }

//   if (!data || data.code !== 'Ok' || !Array.isArray(data.routes) || !data.routes.length) {
//     throw createError('No driving route was found between these coordinates.', 404)
//   }

//   const route = data.routes[0]
//   // Convert GeoJSON [lng, lat] to Leaflet [lat, lng]
//   const coordinates = Array.isArray(route.geometry?.coordinates)
//     ? route.geometry.coordinates.map(([lng, lat]) => [lat, lng])
//     : []

//   return {
//     distance: {
//       meters: route.distance,
//       kilometers: Number((route.distance / 1000).toFixed(2))
//     },
//     duration: {
//       seconds: route.duration,
//       minutes: Math.ceil(route.duration / 60)
//     },
//     polyline: coordinates
//   }
// }

const buildStepInstruction = (step) => {
    const type = step?.maneuver?.type || 'continue'
    const modifier = (step?.maneuver?.modifier || '').replace(/-/g, ' ')
    const target = (step?.name || step?.destinations || '').trim()

    if (type === 'depart') {
        return {
            title: modifier ? `Head ${modifier}` : 'Start trip',
            target: target || 'start road'
        }
    }
    if (type === 'arrive') {
        return {
            title: 'Arrive at destination',
            target: target || 'dropoff'
        }
    }
    if (type === 'roundabout' || type === 'rotary') {
        const exitNum = step?.maneuver?.exit
        return {
            title: exitNum
                ? `Take exit ${exitNum} at roundabout`
                : 'Enter roundabout',
            target: target || 'next road'
        }
    }
    if (type === 'merge') {
        return {
            title: modifier ? `Merge ${modifier}` : 'Merge',
            target: target || 'main road'
        }
    }
    if (type === 'on ramp' || type === 'off ramp') {
        return {
            title: type === 'on ramp' ? 'Take the ramp' : 'Take the exit ramp',
            target: target || 'ahead'
        }
    }
    if (type === 'fork') {
        return {
            title: modifier ? `Keep ${modifier} at fork` : 'Keep straight',
            target: target || 'ahead'
        }
    }
    if (type === 'new name' || type === 'continue') {
        return {
            title:
                modifier && modifier !== 'straight'
                    ? `Continue ${modifier}`
                    : 'Continue straight',
            target: target || 'ahead'
        }
    }
    if (modifier === 'uturn') {
        return { title: 'Make a U-turn', target: target || 'ahead' }
    }
    return {
        title: modifier ? `Turn ${modifier}` : 'Continue',
        target: target || 'ahead'
    }
}

export const getLiveRouteByCoordinates = async (
    originLat,
    originLng,
    destLat,
    destLng
) => {
    const coords = [originLat, originLng, destLat, destLng].map(Number)
    if (coords.some((val) => !Number.isFinite(val))) {
        throw createError(
            'Valid numeric origin and destination coordinates are required.',
            400
        )
    }

    const [oLat, oLng, dLat, dLng] = coords
    const routeUrl = `${OSRM_URL}/${oLng},${oLat};${dLng},${dLat}`

    let data
    try {
        const response = await axios.get(routeUrl, {
            params: {
                overview: 'full',
                geometries: 'geojson',
                steps: true,
                alternatives: false
            },
            headers: { 'User-Agent': NOMINATIM_USER_AGENT },
            timeout: 12000
        })
        data = response.data
    } catch {
        throw createError('OSRM live route request failed.', 502)
    }

    if (
        !data ||
        data.code !== 'Ok' ||
        !Array.isArray(data.routes) ||
        !data.routes.length
    ) {
        throw createError(
            'No driving route was found between these coordinates.',
            404
        )
    }

    const route = data.routes[0]
    const coordinates = Array.isArray(route.geometry?.coordinates)
        ? route.geometry.coordinates.map(([lng, lat]) => [lat, lng])
        : []

    const rawSteps = route.legs?.[0]?.steps || []
    const steps = rawSteps
        .filter(
            (step, idx) =>
                idx === 0 ||
                step?.maneuver?.type === 'arrive' ||
                (Number.isFinite(step?.distance) && step.distance > 0)
        )
        .map((step) => {
            const loc = step?.maneuver?.location
            const { title, target } = buildStepInstruction(step)
            return {
                type: step?.maneuver?.type || 'continue',
                modifier: step?.maneuver?.modifier || '',
                name: (step?.name || '').trim(),
                title,
                target,
                distance: Number.isFinite(step?.distance) ? step.distance : 0,
                duration: Number.isFinite(step?.duration) ? step.duration : 0,
                bearingAfter: step?.maneuver?.bearing_after ?? null,
                location:
                    Array.isArray(loc) && loc.length === 2
                        ? { lat: loc[1], lng: loc[0] }
                        : null
            }
        })

    return {
        distance: {
            meters: route.distance,
            kilometers: Number((route.distance / 1000).toFixed(2))
        },
        duration: {
            seconds: route.duration,
            minutes: Math.ceil(route.duration / 60)
        },
        polyline: coordinates,
        steps
    }
}



export default {
    getAddressCoordinate,
    getAddressSuggestions,
    getDistanceTime,
    getLiveRouteByCoordinates
}
