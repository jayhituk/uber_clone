import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import useMapRoutes from '../hooks/useMapRoutes'
import {
  DEFAULT_CENTER,
  ON_ROUTE_THRESHOLD_METERS,
  getBearingDeg,
  getTileLayerConfig,
  haversineMeters
} from '../utils/mapHelpers'
import {
  createLiveDotIcon,
  createNavArrowIcon,
  createPinIcon
} from './map/mapMarkers'
import NavigationBanner from './map/NavigationBanner'
import MapControls from './map/MapControls'
import NavigationBottomSheet from './map/NavigationBottomSheet'
import CompactMapOverlay from './map/CompactMapOverlay'

const LiveTrackingMap = ({
  pickupLocation = '',
  dropoffLocation = '',
  riderCoords = null,
  captainCoords = null,
  status = null,
  tripSummary = null,
  ride = null,
  heightClass = 'h-[34vh] min-h-56',
  navigationMode = false,
  onRouteUpdate = null,
  sheetDetails = null,
  sheetActions = null,
  sheetAlert = null
}) => {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const tileLayerRef = useRef(null)
  const hasFitBoundsRef = useRef(false)
  const layersRef = useRef({
    pickupMarker: null,
    dropoffMarker: null,
    riderMarker: null,
    captainMarker: null,
    navCursorMarker: null,
    routeCasing: null,
    routeLine: null,
    passedLine: null,
    approachLine: null
  })

  const [isDark, setIsDark] = useState(navigationMode)
  const [isMuted, setIsMuted] = useState(true)
  const [activeStepIndex, setActiveStepIndex] = useState(0)
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false)
  const [previewIdx, setPreviewIdx] = useState(0)

  const liveGpsPoint = captainCoords || riderCoords || null

  const {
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
  } = useMapRoutes({
    pickupLocation,
    dropoffLocation,
    liveGpsPoint,
    status,
    tripSummary,
    ride,
    onRouteUpdate
  })

  const currentStep =
    steps[Math.min(activeStepIndex, Math.max(0, steps.length - 1))] || null

  useEffect(() => {
    setIsDark(navigationMode)
  }, [navigationMode])

  useEffect(() => {
    setActiveStepIndex(0)
    setPreviewIdx(0)
    setIsPreviewPlaying(false)
    hasFitBoundsRef.current = false
  }, [pickupCoords, dropoffCoords])

  useEffect(() => {
    setActiveStepIndex(0)
    setPreviewIdx(0)
  }, [tripRoute])

  // 1. Initialize Leaflet map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined

    const map = L.map(containerRef.current, {
      center: DEFAULT_CENTER,
      zoom: 13,
      zoomControl: !navigationMode
    })

    const cfg = getTileLayerConfig(navigationMode)
    tileLayerRef.current = L.tileLayer(cfg.url, cfg.options).addTo(map)
    mapRef.current = map

    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 250)
    let resizeObserver = null
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => map.invalidateSize())
      resizeObserver.observe(containerRef.current)
    }

    return () => {
      window.clearTimeout(resizeTimer)
      resizeObserver?.disconnect()
      window.speechSynthesis?.cancel()
      map.remove()
      mapRef.current = null
      tileLayerRef.current = null
      layersRef.current = {
        pickupMarker: null,
        dropoffMarker: null,
        riderMarker: null,
        captainMarker: null,
        navCursorMarker: null,
        routeCasing: null,
        routeLine: null,
        passedLine: null,
        approachLine: null
      }
      hasFitBoundsRef.current = false
    }
  }, [navigationMode])

  // 2. Switch Dark / Light tile layer
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (tileLayerRef.current) map.removeLayer(tileLayerRef.current)
    const cfg = getTileLayerConfig(isDark)
    tileLayerRef.current = L.tileLayer(cfg.url, cfg.options).addTo(map)
  }, [isDark])

  // 3. Optional voice guidance
  useEffect(() => {
    if (!navigationMode || isMuted || !currentStep || typeof window === 'undefined') return
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(
      `${currentStep.title} ${currentStep.target ? `towards ${currentStep.target}` : ''}`
    )
    utterance.rate = 1
    window.speechSynthesis.speak(utterance)
  }, [navigationMode, isMuted, activeStepIndex, currentStep])

  // 4. Optional route preview playback
  useEffect(() => {
    const line = displayedRoute?.polyline
    if (!isPreviewPlaying || !Array.isArray(line) || line.length < 2) return undefined

    const stepSize = Math.max(1, Math.floor(line.length / 75))
    const intervalId = window.setInterval(() => {
      setPreviewIdx((prev) => {
        const next = prev + stepSize
        if (next >= line.length - 1) {
          setIsPreviewPlaying(false)
          return line.length - 1
        }
        return next
      })
    }, 350)

    return () => window.clearInterval(intervalId)
  }, [isPreviewPlaying, displayedRoute])

  useEffect(() => {
    const line = displayedRoute?.polyline
    if (!isPreviewPlaying || !line?.length || !steps.length) return
    const pt = line[Math.min(previewIdx, line.length - 1)]
    const cursor = { lat: pt[0], lng: pt[1] }
    let nextStep = activeStepIndex
    for (let i = 0; i < steps.length; i += 1) {
      if (steps[i].location && haversineMeters(cursor, steps[i].location) < 600) {
        nextStep = Math.min(i + 1, steps.length - 1)
      }
    }
    if (nextStep !== activeStepIndex) setActiveStepIndex(nextStep)
  }, [previewIdx, isPreviewPlaying, displayedRoute, steps, activeStepIndex])

  // 5. Render polylines, markers, and initial bounds
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    const removeLayer = (key) => {
      if (layersRef.current[key]) {
        map.removeLayer(layersRef.current[key])
        layersRef.current[key] = null
      }
    }

    const upsertMarker = (key, coords, icon) => {
      if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng)) {
        if (layersRef.current[key]) {
          layersRef.current[key].setLatLng([coords.lat, coords.lng])
          layersRef.current[key].setIcon(icon)
        } else {
          layersRef.current[key] = L.marker([coords.lat, coords.lng], { icon }).addTo(map)
        }
      } else {
        removeLayer(key)
      }
    }

    upsertMarker(
      'pickupMarker',
      pickupCoords,
      createPinIcon(navigationMode ? '#10b981' : '#111827', 'Pickup', isDark)
    )
    upsertMarker(
      'dropoffMarker',
      dropoffCoords,
      createPinIcon('#f97316', 'Dropoff', isDark)
    )

    const activePolyline = displayedRoute?.polyline || []
    removeLayer('routeCasing')
    removeLayer('routeLine')
    removeLayer('passedLine')
    removeLayer('approachLine')

    if (activePolyline.length > 1) {
      let splitIdx = 0
      if (isPreviewPlaying || previewIdx > 0) {
        splitIdx = Math.min(previewIdx, activePolyline.length - 1)
      } else if (useGpsRoute && gpsRouteMatch.isOnRoute && gpsRouteMatch.index > 0) {
        splitIdx = gpsRouteMatch.index
      }

      if (splitIdx > 0 && tripRoute?.polyline === activePolyline) {
        layersRef.current.passedLine = L.polyline(
          activePolyline.slice(0, splitIdx + 1),
          {
            color: isDark ? '#475569' : '#94a3b8',
            weight: 6,
            opacity: 0.75
          }
        ).addTo(map)
      }

      const remainingCoords =
        splitIdx > 0 && splitIdx < activePolyline.length - 1 && !useGpsRoute
          ? activePolyline.slice(splitIdx)
          : activePolyline

      layersRef.current.routeCasing = L.polyline(remainingCoords, {
        color: isDark ? '#0369a1' : '#1d4ed8',
        weight: 9,
        opacity: 0.85,
        lineJoin: 'round',
        lineCap: 'round'
      }).addTo(map)

      layersRef.current.routeLine = L.polyline(remainingCoords, {
        color: isDark ? '#22d3ee' : '#3b82f6',
        weight: 5,
        opacity: 1,
        lineJoin: 'round',
        lineCap: 'round'
      }).addTo(map)
    }

    if (status === 'accepted' && captainCoords && pickupCoords) {
      if (haversineMeters(captainCoords, pickupCoords) <= ON_ROUTE_THRESHOLD_METERS) {
        layersRef.current.approachLine = L.polyline(
          [
            [captainCoords.lat, captainCoords.lng],
            [pickupCoords.lat, pickupCoords.lng]
          ],
          { color: '#10b981', weight: 4, dashArray: '8 8', opacity: 0.9 }
        ).addTo(map)
      }
    }

    if (navigationMode) {
      removeLayer('riderMarker')
      removeLayer('captainMarker')

      let cursorCoords = null
      let heading = 0

      if ((isPreviewPlaying || previewIdx > 0) && activePolyline.length > 1) {
        const idx = Math.min(previewIdx, activePolyline.length - 1)
        const nextIdx = Math.min(idx + 1, activePolyline.length - 1)
        cursorCoords = { lat: activePolyline[idx][0], lng: activePolyline[idx][1] }
        heading = getBearingDeg(cursorCoords, {
          lat: activePolyline[nextIdx][0],
          lng: activePolyline[nextIdx][1]
        })
      } else if (useGpsRoute && liveGpsPoint) {
        cursorCoords = liveGpsPoint
        if (currentStep?.bearingAfter != null) {
          heading = currentStep.bearingAfter
        } else if (dropoffCoords) {
          heading = getBearingDeg(liveGpsPoint, dropoffCoords)
        }
      } else if (activePolyline.length > 1) {
        cursorCoords = { lat: activePolyline[0][0], lng: activePolyline[0][1] }
        heading = getBearingDeg(cursorCoords, {
          lat: activePolyline[1][0],
          lng: activePolyline[1][1]
        })
      } else if (pickupCoords) {
        cursorCoords = pickupCoords
      }

      upsertMarker('navCursorMarker', cursorCoords, createNavArrowIcon(heading))

      if (isPreviewPlaying && cursorCoords) {
        map.panTo([cursorCoords.lat, cursorCoords.lng], { animate: true, duration: 0.3 })
      }
    } else {
      removeLayer('navCursorMarker')
      const showRider =
        riderCoords &&
        (!pickupCoords || haversineMeters(riderCoords, pickupCoords) <= ON_ROUTE_THRESHOLD_METERS)
      const showCaptain =
        captainCoords &&
        (!pickupCoords || haversineMeters(captainCoords, pickupCoords) <= ON_ROUTE_THRESHOLD_METERS)

      upsertMarker(
        'riderMarker',
        showRider ? riderCoords : null,
        createLiveDotIcon('#2563eb', 'Rider (Live)')
      )
      upsertMarker(
        'captainMarker',
        showCaptain ? captainCoords : null,
        createLiveDotIcon('#10b981', 'Captain (Live)')
      )
    }

    if (!hasFitBoundsRef.current) {
      if (activePolyline.length > 1) {
        map.fitBounds(L.latLngBounds(activePolyline), {
          paddingTopLeft: navigationMode ? [30, 120] : [40, 40],
          paddingBottomRight: navigationMode ? [65, 65] : [40, 40],
          maxZoom: 16
        })
        hasFitBoundsRef.current = true
      } else {
        const pts = [pickupCoords, dropoffCoords]
          .filter((c) => c && Number.isFinite(c.lat) && Number.isFinite(c.lng))
          .map((c) => [c.lat, c.lng])
        if (pts.length >= 2) {
          map.fitBounds(L.latLngBounds(pts), {
            paddingTopLeft: navigationMode ? [30, 120] : [40, 40],
            paddingBottomRight: navigationMode ? [65, 65] : [40, 40],
            maxZoom: 16
          })
          hasFitBoundsRef.current = true
        } else if (pts.length === 1) {
          map.setView(pts[0], 15)
          hasFitBoundsRef.current = true
        }
      }
    }
  }, [
    pickupCoords,
    dropoffCoords,
    displayedRoute,
    tripRoute,
    riderCoords,
    captainCoords,
    liveGpsPoint,
    status,
    navigationMode,
    isDark,
    useGpsRoute,
    gpsRouteMatch,
    isPreviewPlaying,
    previewIdx,
    currentStep
  ])

  const handleRecenter = () => {
    const map = mapRef.current
    if (!map) return
    const activePolyline = displayedRoute?.polyline || []
    if (isPreviewPlaying && activePolyline.length > 1) {
      const pt = activePolyline[Math.min(previewIdx, activePolyline.length - 1)]
      map.setView(pt, 15, { animate: true })
      return
    }
    if (activePolyline.length > 1) {
      map.fitBounds(L.latLngBounds(activePolyline), {
        paddingTopLeft: navigationMode ? [30, 120] : [40, 40],
        paddingBottomRight: navigationMode ? [65, 65] : [40, 40],
        maxZoom: 16
      })
      return
    }
    const pts = [pickupCoords, dropoffCoords]
      .filter((c) => c && Number.isFinite(c.lat) && Number.isFinite(c.lng))
      .map((c) => [c.lat, c.lng])
    if (pts.length >= 2) {
      map.fitBounds(L.latLngBounds(pts), { padding: [45, 45], maxZoom: 16 })
    } else if (pts.length === 1) {
      map.setView(pts[0], 15)
    }
  }

  const handleStepChange = (delta) => {
    if (!steps.length) return
    setIsPreviewPlaying(false)
    setActiveStepIndex((prev) => {
      const next = Math.max(0, Math.min(steps.length - 1, prev + delta))
      const stepLoc = steps[next]?.location
      if (stepLoc && mapRef.current) {
        mapRef.current.setView([stepLoc.lat, stepLoc.lng], 15, { animate: true })
      }
      return next
    })
  }

  const handleTogglePreview = () => {
    const line = displayedRoute?.polyline || []
    if (line.length < 2) return
    if (previewIdx >= line.length - 1) {
      setPreviewIdx(0)
      setActiveStepIndex(0)
    }
    setIsPreviewPlaying((p) => {
      const next = !p
      if (next && mapRef.current) {
        const pt = line[Math.min(previewIdx, line.length - 1)]
        mapRef.current.setView(pt, 13, { animate: true })
      }
      return next
    })
  }

  const handleSwitchRouteSource = () => {
    setIsPreviewPlaying(false)
    setPreviewIdx(0)
    hasFitBoundsRef.current = false
    setRouteSource((prev) => (prev === 'trip' ? 'gps' : 'trip'))
  }

  const handleToggleMute = () => {
    if (!isMuted) window.speechSynthesis?.cancel()
    setIsMuted((m) => !m)
  }

  const showGpsToggle =
    status === 'in_progress' && Boolean(liveGpsPoint) && !gpsRouteMatch.isOnRoute
  const mapClasses = `relative h-full w-full ${
    isDark ? 'nav-dark-tiles bg-[#0b1622]' : 'bg-slate-200'
  }`

  if (navigationMode) {
    return (
      <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#0b1622]">
        <div className="relative min-h-0 flex-1">
          <div ref={containerRef} className={`${mapClasses} z-0`} />

          <NavigationBanner
            currentStep={currentStep}
            stepsCount={steps.length}
            activeStepIndex={activeStepIndex}
            dropoffLocation={dropoffLocation}
            showGpsToggle={showGpsToggle}
            routeSource={routeSource}
            gpsDistanceMeters={gpsRouteMatch.distanceMeters}
            onStepChange={handleStepChange}
            onSwitchRouteSource={handleSwitchRouteSource}
          />

          <MapControls
            isMuted={isMuted}
            isPreviewPlaying={isPreviewPlaying}
            onRecenter={handleRecenter}
            onToggleDark={() => setIsDark((d) => !d)}
            onToggleMute={handleToggleMute}
            onTogglePreview={handleTogglePreview}
          />
        </div>

        <NavigationBottomSheet
          effectiveDistance={effectiveDistance}
          effectiveDuration={effectiveDuration}
          sheetAlert={sheetAlert}
          sheetDetails={sheetDetails}
          sheetActions={sheetActions}
        />
      </div>
    )
  }

  const etaLabel =
    effectiveDistance?.kilometers && effectiveDuration?.minutes
      ? `${effectiveDistance.kilometers} km · ~${effectiveDuration.minutes} min`
      : tripSummary?.label || null

  return (
    <section
      aria-label="Live tracking map"
      className={`relative w-full shrink-0 overflow-hidden bg-slate-200 ${heightClass}`}
    >
      <div ref={containerRef} className={`${mapClasses} z-0`} />
      <CompactMapOverlay etaLabel={etaLabel} onRecenter={handleRecenter} />
    </section>
  )
}

export default LiveTrackingMap
