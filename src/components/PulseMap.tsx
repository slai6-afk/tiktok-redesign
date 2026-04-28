import { motion, AnimatePresence, useDragControls, PanInfo } from 'framer-motion'
import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { PHONE_SHELL_MAX_W_PX } from '../constants/layout'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import type { RSVPEvent } from '../store'
import { FEED_CARDS, MAP_BUBBLES } from '../data'
import PulseCard from './PulseCard'

function haversineMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371000
  const t1 = (a.lat * Math.PI) / 180
  const t2 = (b.lat * Math.PI) / 180
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(t1) * Math.cos(t2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(Math.min(1, x)))
}

type FeedEvent = {
  id: string
  title: string
  date: string
  time: string
  location: string
  friendCount: number
  accent: string
}

function feedEventForBubbleId(bubbleId: string): FeedEvent | null {
  if (bubbleId === 'coffee') {
    const c = FEED_CARDS.find(x => x.id === 'boba-selfie') as { event?: FeedEvent } | undefined
    return c?.event ?? null
  }
  const c = FEED_CARDS.find(x => x.id === bubbleId) as { event?: FeedEvent } | undefined
  return c?.event ?? null
}

function toRSVP(ev: FeedEvent): RSVPEvent {
  return {
    id: ev.id,
    title: ev.title,
    date: ev.date,
    time: ev.time,
    location: ev.location,
    friendCount: ev.friendCount,
    confirmed: true,
  }
}

const FALLBACK_USER = { lat: 40.7231, lng: -73.9981 }

// SF-style SVG paths per category
const CATEGORY_ICONS: Record<string, string> = {
  beauty: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="rgba(255,255,255,0.25)"/></svg>`,
  food: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"><line x1="8" y1="3" x2="8" y2="21"/><path d="M5 3a16 16 0 0 1 0 8h6a16 16 0 0 0 0-8"/><line x1="18" y1="3" x2="18" y2="21"/><path d="M16 9a2 2 0 0 1 4 0v2h-4V9z"/></svg>`,
  fashion: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/></svg>`,
  art: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"><circle cx="13.5" cy="6.5" r="2"/><circle cx="17.5" cy="10.5" r="2"/><circle cx="8.5" cy="7.5" r="2"/><circle cx="6.5" cy="12.5" r="2"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125 0-.92.746-1.648 1.648-1.648H16c2.5 0 4-1.672 4-4 0-4.87-3.87-9-8-9z"/></svg>`,
  fitness: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="5" r="2"/><path d="m3 12 3-3 3 3 3-3 3 3"/><path d="M9 12v5l3 3 3-3v-5"/></svg>`,
  cafe: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
  vintage: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"><path d="m20.59 13.41-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`,
  bar: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"><path d="M8 22H5l3-11H4l6-9h4l-3 9h5l-8 11z"/></svg>`,
}

function getIcon(cat: string) {
  return CATEGORY_ICONS[cat] ?? CATEGORY_ICONS['food']
}

function createPinIcon(b: (typeof MAP_BUBBLES)[number], selected: boolean) {
  const glow = selected ? `box-shadow:0 0 0 3px ${b.accent}55,0 4px 20px rgba(0,0,0,0.8);` : `box-shadow:0 2px 14px rgba(0,0,0,0.65);`
  const border = selected ? `border:2.5px solid ${b.accent};` : `border:2px solid ${b.accent}aa;`
  const bgColor = selected ? b.accent : `rgba(14,16,24,0.95)`

  return L.divIcon({
    className: '',
    iconSize: [48, 60],
    iconAnchor: [24, 60],
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer">
        <div style="width:44px;height:44px;border-radius:14px;background:${bgColor};${border}${glow}display:flex;align-items:center;justify-content:center;transition:all 0.2s;position:relative">
          ${getIcon(b.category)}
          ${selected ? `<div style="position:absolute;inset:-5px;border-radius:18px;border:1.5px solid ${b.accent}44;animation:pulse-ring 2.2s ease-out infinite;pointer-events:none"></div>` : ''}
        </div>
        <div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid ${selected ? b.accent : `rgba(14,16,24,0.95)`};margin-top:-1px"></div>
        <div style="margin-top:2px;padding:2px 7px;border-radius:999px;background:${b.accent};font-size:9px;font-weight:800;color:#fff;white-space:nowrap;letter-spacing:0.02em">
          ${b.liveCount} live
        </div>
      </div>`,
  })
}

function createUserIcon() {
  return L.divIcon({
    className: 'pm-user-dot',
    iconSize: [32, 40],
    iconAnchor: [16, 38],
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;pointer-events:none">
        <div style="width:18px;height:18px;border-radius:50%;background:#25F4EE;border:3px solid #fff;box-shadow:0 0 0 2px rgba(37,244,238,0.45),0 4px 14px rgba(0,0,0,0.5)"></div>
        <div style="margin-top:3px;padding:2px 7px;border-radius:8px;background:rgba(0,0,0,0.55);backdrop-filter:blur(6px);font-size:8px;font-weight:800;color:#fff;letter-spacing:0.12em">YOU</div>
      </div>`,
  })
}

export default function PulseMap() {
  const navigate = useNavigate()
  const { pulseMapOpen, setPulseMapOpen, selectedPOI, setSelectedPOI, addRSVP, rsvpEvents, showToast, celebrate } = useStore()
  const [pingTarget, setPingTarget] = useState<string | null>(null)
  const [pingDone, setPingDone] = useState<string | null>(null)
  const [userPos, setUserPos] = useState<{ lat: number; lng: number; accuracy?: number } | null>(null)
  const [locStatus, setLocStatus] = useState<'pending' | 'live' | 'approx'>('pending')
  const [joinBusy, setJoinBusy] = useState(false)
  const dragControls = useDragControls()
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<Map<string, L.Marker>>(new Map())
  const selectedPOIRef = useRef<string | null>(null)
  const userMarkerRef = useRef<L.Marker | null>(null)
  const userAccuracyRef = useRef<L.Circle | null>(null)
  const userPosRef = useRef(userPos)
  userPosRef.current = userPos
  const locStatusRef = useRef(locStatus)
  locStatusRef.current = locStatus

  const clearUserLayers = useCallback((map: L.Map) => {
    if (userMarkerRef.current) {
      map.removeLayer(userMarkerRef.current)
      userMarkerRef.current = null
    }
    if (userAccuracyRef.current) {
      map.removeLayer(userAccuracyRef.current)
      userAccuracyRef.current = null
    }
  }, [])

  const placeUserOnMap = useCallback(
    (map: L.Map) => {
      const up = userPosRef.current
      if (!up) return
      clearUserLayers(map)
      const m = L.marker([up.lat, up.lng], { icon: createUserIcon(), zIndexOffset: 3000, interactive: false })
      m.addTo(map)
      userMarkerRef.current = m
      if (locStatusRef.current === 'live' && up.accuracy != null && up.accuracy < 500) {
        const r = Math.min(Math.max(up.accuracy, 10), 95)
        const c = L.circle([up.lat, up.lng], {
          radius: r,
          color: '#25F4EE',
          weight: 1,
          opacity: 0.4,
          fillColor: '#25F4EE',
          fillOpacity: 0.09,
          interactive: false,
        })
        c.addTo(map)
        userAccuracyRef.current = c
      }
    },
    [clearUserLayers]
  )

  const initMap = useCallback(() => {
    if (!mapContainerRef.current || mapRef.current) return
    const map = L.map(mapContainerRef.current, {
      center: [40.7230, -73.9980],
      zoom: 15,
      zoomControl: false,
      attributionControl: true,
    })
    map.attributionControl.setPrefix('')

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://carto.com">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map)

    // ── Heat zones (Snapchat-style) ──────────────────────────────────────
    MAP_BUBBLES.forEach(b => {
      // Outer glow
      L.circle([b.lat, b.lng], {
        radius: b.liveCount * 3.2,
        color: 'transparent',
        fillColor: b.accent,
        fillOpacity: 0.07,
        weight: 0,
        interactive: false,
      }).addTo(map)
      // Mid ring
      L.circle([b.lat, b.lng], {
        radius: b.liveCount * 1.6,
        color: b.accent,
        fillColor: b.accent,
        fillOpacity: 0.14,
        weight: 0.5,
        opacity: 0.18,
        interactive: false,
      }).addTo(map)
    })

    // ── Markers ──────────────────────────────────────────────────────────
    MAP_BUBBLES.forEach(b => {
      const marker = L.marker([b.lat, b.lng], {
        icon: createPinIcon(b, false),
      })
      marker.addTo(map)
      marker.on('click', () => {
        const next = selectedPOIRef.current === b.id ? null : b.id
        setSelectedPOI(next)
      })
      markersRef.current.set(b.id, marker)
    })

    mapRef.current = map
    setTimeout(() => {
      map.invalidateSize()
      placeUserOnMap(map)
    }, 50)
  }, [setSelectedPOI, placeUserOnMap])

  useEffect(() => {
    if (pulseMapOpen) {
      const t = setTimeout(initMap, 80)
      return () => clearTimeout(t)
    } else {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        markersRef.current.clear()
        userMarkerRef.current = null
        userAccuracyRef.current = null
      }
    }
  }, [pulseMapOpen, initMap])

  useEffect(() => {
    if (!pulseMapOpen) return
    if (!navigator.geolocation) {
      setUserPos(FALLBACK_USER)
      setLocStatus('approx')
      return
    }
    setLocStatus('pending')
    let resolved = false
    const quickFallback = setTimeout(() => {
      if (resolved) return
      setUserPos(FALLBACK_USER)
      setLocStatus('approx')
    }, 500)
    navigator.geolocation.getCurrentPosition(
      p => {
        resolved = true
        clearTimeout(quickFallback)
        setUserPos({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy })
        setLocStatus('live')
      },
      () => {
        resolved = true
        clearTimeout(quickFallback)
        setUserPos(FALLBACK_USER)
        setLocStatus('approx')
      },
      { enableHighAccuracy: true, timeout: 14_000, maximumAge: 0 }
    )
    return () => clearTimeout(quickFallback)
  }, [pulseMapOpen])

  useEffect(() => {
    if (!mapRef.current || !userPos) return
    placeUserOnMap(mapRef.current)
  }, [userPos, locStatus, placeUserOnMap])

  useEffect(() => {
    selectedPOIRef.current = selectedPOI
    markersRef.current.forEach((marker, id) => {
      const b = MAP_BUBBLES.find(x => x.id === id)!
      marker.setIcon(createPinIcon(b, selectedPOI === id))
    })
  }, [selectedPOI])

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.velocity.y < -400 || info.offset.y < -100) {
      setPulseMapOpen(false)
      setSelectedPOI(null)
    }
  }

  const handlePing = (id: string) => {
    setPingTarget(id)
    setTimeout(() => { setPingTarget(null); setPingDone(id) }, 1200)
    setTimeout(() => setPingDone(null), 3000)
  }

  const selectedBubble = MAP_BUBBLES.find(b => b.id === selectedPOI)
  const totalLive = MAP_BUBBLES.reduce((s, b) => s + b.liveCount, 0)

  const nearestEvent = useMemo(() => {
    if (!userPos) return null
    const rows: { b: (typeof MAP_BUBBLES)[number]; ev: FeedEvent; m: number }[] = []
    for (const b of MAP_BUBBLES) {
      const ev = feedEventForBubbleId(b.id)
      if (!ev) continue
      rows.push({ b, ev, m: haversineMeters(userPos, b) })
    }
    if (rows.length === 0) return null
    rows.sort((a, c) => a.m - c.m)
    return rows[0]!
  }, [userPos])

  const walkLabel = (m: number) => (m < 1000 ? `${Math.max(1, Math.round(m))}m` : `${(m / 1000).toFixed(1)} km`)

  const openCreateWithNearest = () => {
    if (!nearestEvent) return
    const { ev, b, m: dist } = nearestEvent
    const tags = [ev.title, b.label, `${walkLabel(dist)} out`].filter(Boolean)
    navigate('/create', { state: { nearbyTags: tags } })
    setPulseMapOpen(false)
    setSelectedPOI(null)
  }

  const joinNearestEvent = () => {
    if (joinBusy) return
    if (locStatus === 'pending' && !userPos) {
      showToast('Getting your position…')
      return
    }
    if (!nearestEvent) {
      showToast('No posted events in this heatmap right now.')
      return
    }
    const { ev, m: dist } = nearestEvent
    if (rsvpEvents.some(e => e.id === ev.id)) {
      openCreateWithNearest()
      return
    }
    setJoinBusy(true)
    addRSVP(toRSVP(ev))
    celebrate()
    setTimeout(() => {
      setJoinBusy(false)
      openCreateWithNearest()
    }, 420)
  }

  return (
    <>
      <style>{`
        @keyframes pulse-ring {
          0%  { transform:scale(1);   opacity:0.6; }
          100%{ transform:scale(1.9); opacity:0;   }
        }
        .leaflet-container { background:#080c14 !important; }
        .leaflet-tile-pane { filter:brightness(0.9) saturate(1.3) contrast(1.05); }
        .leaflet-attribution-flag { display:none !important; }
        .leaflet-control-attribution {
          background:rgba(0,0,0,0.5)!important;
          color:rgba(255,255,255,0.22)!important;
          font-size:7px!important;
          padding:1px 4px!important;
          border-radius:0!important;
        }
        .leaflet-control-attribution a { color:rgba(255,255,255,0.32)!important; }
        .pm-pills::-webkit-scrollbar { display:none; }
        .pm-pills { -ms-overflow-style:none; scrollbar-width:none; }
        .leaflet-marker-icon.pm-user-dot { border: none !important; background: transparent !important; }
      `}</style>

      <AnimatePresence>
        {pulseMapOpen && (
          <motion.div
            key="pulse-map"
            className="fixed inset-0 z-50 flex flex-col mx-auto"
            style={{ maxWidth: PHONE_SHELL_MAX_W_PX }}
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 32 }}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.25, bottom: 0.04 }}
            onDragEnd={handleDragEnd}
          >
            {/* MAP */}
            <div className="relative overflow-hidden" style={{ flex: 1, minHeight: 0 }}>
              <div ref={mapContainerRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />

              {/* Top overlay */}
              <div
                className="absolute top-0 left-0 right-0 z-[1000] pointer-events-none"
                style={{ paddingTop: 62, paddingBottom: 52, background: 'linear-gradient(to bottom,rgba(0,0,0,0.88) 0%,rgba(0,0,0,0.25) 70%,transparent 100%)' }}
              >
                <div className="flex items-center justify-between px-4 pointer-events-auto">
                  <div className="flex flex-col gap-[4px]">
                    <div className="flex items-center gap-2">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#25F4EE" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                      </svg>
                      <span className="text-white font-black text-[20px] tracking-tight leading-none">SoHo Pulse</span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="w-[5px] h-[5px] rounded-full bg-[#FE2C55] animate-pulse" />
                      <span className="text-white/50 text-[12px]">{totalLive} people out · Live heatmap</span>
                      {locStatus === 'live' && userPos && (
                        <span className="text-[9px] font-bold text-[#25F4EE] tracking-wide ml-0.5">· You on map</span>
                      )}
                      {locStatus === 'approx' && userPos && (
                        <span className="text-[9px] text-white/30 ml-0.5">· Approx. area</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-[5px] px-3 py-[5px] rounded-full" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.09)' }}>
                      <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'linear-gradient(135deg,#ff6b35,#a78bfa)' }} />
                      <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)', fontWeight: 700, letterSpacing: '0.08em' }}>HEAT</span>
                    </div>
                    <button
                      className="w-8 h-8 rounded-full flex items-center justify-center active:scale-90 transition-transform"
                      style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}
                      onClick={() => { setPulseMapOpen(false); setSelectedPOI(null) }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom: Local-style pills + single TikTok-like CTA (full width) */}
              <div
                className="absolute bottom-0 left-0 right-0 z-[1000] pointer-events-auto flex flex-col"
                style={{
                  paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
                  background: 'linear-gradient(to top, rgba(0,0,0,0.94) 0%, rgba(0,0,0,0.5) 45%, transparent 100%)',
                }}
              >
                <div className="pt-8 px-3 flex gap-2 overflow-x-auto pm-pills pb-2.5">
                  {MAP_BUBBLES.map(b => {
                    const active = selectedPOI === b.id
                    return (
                      <button
                        key={b.id}
                        onClick={() => setSelectedPOI(active ? null : b.id)}
                        className="flex-shrink-0 flex items-center gap-[5px] px-3 py-[6px] rounded-full text-[11px] font-bold text-white active:scale-95 transition-all"
                        style={{
                          background: active ? b.accent : 'rgba(8,10,18,0.78)',
                          border: `1.5px solid ${active ? b.accent : 'rgba(255,255,255,0.15)'}`,
                          backdropFilter: 'blur(10px)',
                          boxShadow: active ? `0 0 16px ${b.accent}55` : 'none',
                        }}
                      >
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: active ? 'white' : b.accent, flexShrink: 0, display: 'inline-block' }} />
                        <span>{b.label.split(' ').slice(0, 2).join(' ')}</span>
                        <span style={{ opacity: 0.4 }}>·</span>
                        <span style={{ opacity: 0.7 }}>{b.liveCount}</span>
                      </button>
                    )
                  })}
                </div>

                <div className="px-3 pt-0.5 pb-1">
                  {nearestEvent && userPos && locStatus !== 'pending' && (
                    <p className="text-center text-[11px] text-white/40 mb-2.5 line-clamp-1 px-1">
                      {nearestEvent.ev.title}
                      <span className="text-white/25"> · </span>
                      <span className="tabular-nums">{walkLabel(nearestEvent.m)} out</span>
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={joinNearestEvent}
                    disabled={joinBusy || !userPos}
                    className="w-full rounded-full min-h-[46px] px-4 flex items-center justify-center active:scale-[0.99] transition-all disabled:opacity-50"
                    style={(() => {
                      if (!userPos || locStatus === 'pending') {
                        return { background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }
                      }
                      if (!nearestEvent) {
                        return { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }
                      }
                      return {
                        background: 'linear-gradient(92deg, #fe2c55 0%, #ff4d7d 50%, #fe2c55 100%)',
                        backgroundSize: '200% 100%',
                        boxShadow: '0 4px 24px rgba(254,44,85,0.45), inset 0 1px 0 rgba(255,255,255,0.18)',
                        border: '1px solid rgba(255,255,255,0.2)',
                      }
                    })()}
                  >
                    <span
                      className="text-[15px] font-extrabold leading-tight tracking-tight"
                      style={{
                        textShadow: !userPos || locStatus === 'pending' || !nearestEvent ? 'none' : '0 1px 2px rgba(0,0,0,0.2)',
                        color: !userPos || locStatus === 'pending' || !nearestEvent ? 'rgba(255,255,255,0.45)' : '#fff',
                      }}
                    >
                      {locStatus === 'pending' || !userPos
                        ? 'Locating…'
                        : !nearestEvent
                          ? 'Nothing nearby'
                          : 'Spotlight me'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Drag handle */}
            <div
              className="flex flex-col items-center gap-[4px] py-[9px] select-none cursor-grab active:cursor-grabbing"
              style={{ background: '#06080f', borderTop: '1px solid rgba(255,255,255,0.05)' }}
              onPointerDown={(e) => dragControls.start(e)}
            >
              <div className="w-8 h-[3px] rounded-full" style={{ background: 'rgba(255,255,255,0.18)' }} />
              <span className="text-[9px] tracking-[0.15em] font-medium uppercase" style={{ color: 'rgba(255,255,255,0.15)' }}>swipe up to close</span>
            </div>

            {/* Pulse Card */}
            <AnimatePresence>
              {selectedBubble && (
                <PulseCard
                  key={selectedBubble.id}
                  bubble={selectedBubble}
                  pingTarget={pingTarget}
                  pingDone={pingDone}
                  onPing={() => handlePing(selectedBubble.id)}
                  onClose={() => setSelectedPOI(null)}
                />
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
