import L from 'leaflet'
import {
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  RotateCw,
  Undo2
} from 'lucide-react'

export const getManeuverIcon = (type = '', modifier = '') => {
  if (type === 'arrive') return Flag
  if (type === 'roundabout' || type === 'rotary') return RotateCw
  if (modifier === 'uturn') return Undo2
  if (modifier.includes('slight left')) return ArrowUpLeft
  if (modifier.includes('slight right')) return ArrowUpRight
  if (modifier.includes('left')) return CornerUpLeft
  if (modifier.includes('right')) return CornerUpRight
  return ArrowUp
}

export const createPinIcon = (bg, label, darkTheme = false) =>
  L.divIcon({
    className: 'custom-map-pin',
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
        <div style="background:${bg};color:#fff;font-size:10px;font-weight:700;padding:3px 8px;border-radius:9999px;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,${darkTheme ? 0.55 : 0.3});border:2px solid #fff;">
          ${label}
        </div>
        <div style="width:11px;height:11px;background:${bg};border:2px solid #fff;border-radius:9999px;margin-top:2px;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0]
  })

export const createLiveDotIcon = (color, label, showLabel = true) =>
  L.divIcon({
    className: 'custom-live-marker',
    html: `
      <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
        <div style="position:absolute;width:34px;height:34px;border-radius:9999px;background:${color};opacity:0.28;"></div>
        <div style="position:relative;width:16px;height:16px;border-radius:9999px;background:${color};border:3px solid #fff;box-shadow:0 0 14px ${color};"></div>
        ${
          showLabel
            ? `<div style="margin-top:4px;background:#0f172a;color:#fff;font-size:10px;font-weight:700;padding:2px 6px;border-radius:6px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.35);">${label}</div>`
            : ''
        }
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0]
  })

export const createNavArrowIcon = (heading = 0) =>
  L.divIcon({
    className: 'custom-nav-cursor',
    html: `
      <div style="position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center;transform:translate(-50%,-50%);">
        <div style="position:absolute;inset:2px;border-radius:9999px;background:rgba(56,189,248,0.25);box-shadow:0 0 18px rgba(56,189,248,0.55);"></div>
        <div style="position:relative;width:28px;height:28px;border-radius:9999px;background:#ffffff;border:3px solid #2563eb;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,0.45);transform:rotate(${heading}deg);transition:transform 0.25s linear;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#2563eb">
            <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/>
          </svg>
        </div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0]
  })
