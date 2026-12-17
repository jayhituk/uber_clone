import { useEffect, useRef, useState } from 'react'

const useLiveLocation = ({ enabled = false, onLocationUpdate, throttleMs = 3000 } = {}) => {
  const [location, setLocation] = useState(null)
  const [error, setError] = useState('')
  const [isTracking, setIsTracking] = useState(false)
  const lastEmitAtRef = useRef(0)
  const callbackRef = useRef(onLocationUpdate)

  useEffect(() => {
    callbackRef.current = onLocationUpdate
  }, [onLocationUpdate])

  useEffect(() => {
    if (!enabled) {
      setIsTracking(false)
      return undefined
    }

    if (!('geolocation' in navigator)) {
      setError('Geolocation is not supported by your browser.')
      setIsTracking(false)
      return undefined
    }

    setError('')
    setIsTracking(true)

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const nextLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        }

        setLocation(nextLocation)
        setError('')

        const now = Date.now()
        if (now - lastEmitAtRef.current >= throttleMs) {
          lastEmitAtRef.current = now
          callbackRef.current?.(nextLocation)
        }
      },
      (geoError) => {
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setError('Location permission denied. Please allow GPS access.')
        } else if (geoError.code === geoError.POSITION_UNAVAILABLE) {
          setError('Live GPS position is currently unavailable.')
        } else if (geoError.code === geoError.TIMEOUT) {
          setError('Location request timed out. Retrying...')
        } else {
          setError('Unable to read your live location.')
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000
      }
    )

    return () => {
      navigator.geolocation.clearWatch(watchId)
      setIsTracking(false)
    }
  }, [enabled, throttleMs])

  return { location, error, isTracking }
}

export default useLiveLocation
