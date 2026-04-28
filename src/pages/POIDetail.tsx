import { useNavigate, useParams } from 'react-router-dom'
import { motion, useMotionValue, useTransform, animate, AnimatePresence } from 'framer-motion'
import { useState, useRef, useEffect, useCallback } from 'react'
import { POI_DETAILS, FEED_CARDS } from '../data'
import { useStore } from '../store'
import { IPHONE_16_APP_HEIGHT_PX } from '../constants/layout'
import { InlineEventAnchor } from '../components/InlineEventAnchor'

const POI_KEYS = Object.keys(POI_DETAILS)
const AUTO_ADVANCE_MS = 10000

const POI_COMMENTS: Record<string, { user: string; text: string; time: string; likes: number }[]> = {
  glossier: [
    { user: 'sophianyc', text: 'Line is moving fast today! Move fast 🏃‍♀️', time: '2m', likes: 34 },
    { user: 'nycbeauty', text: 'The Cloud Paint testers are 😭✨ obsessed', time: '8m', likes: 21 },
    { user: 'soho.girl', text: "Who's here? Let's grab coffee after ☕", time: '15m', likes: 17 },
    { user: 'makeup.moves', text: 'Free samples at the back right now!!', time: '20m', likes: 45 },
  ],
  princest: [
    { user: 'foodie.soho', text: 'Wait is only 15 mins right now! Move fast 🏃‍♂️', time: '5m', likes: 89 },
    { user: 'pizza.nyc', text: 'The spicy spring slice is LIFE changing', time: '11m', likes: 62 },
    { user: 'nolita.eats', text: "Who's here? I'm at the corner 👀", time: '18m', likes: 28 },
  ],
  sandro: [
    { user: 'streetstyle.nyc', text: 'The leather jackets are going FAST grab one now', time: '3m', likes: 41 },
    { user: 'fashionrun', text: 'Send to a friend to RSVP the sample sale together 🧥', time: '9m', likes: 33 },
  ],
  balthazar: [
    { user: 'brunchnyc', text: 'Eggs benedict is a 12/10 today. No notes.', time: '7m', likes: 156 },
    { user: 'sundaymood', text: 'The Bloody Mary here changed my life 🍹', time: '22m', likes: 94 },
    { user: 'morningrun', text: 'Worth every minute of the wait 💯', time: '31m', likes: 67 },
  ],
  museum: [
    { user: 'art.wanderer', text: 'Opening night energy is INSANE tonight 🎨', time: '1m', likes: 203 },
    { user: 'gallery.hop', text: 'Artist talk starts at 8PM — grab a wine and stay!', time: '14m', likes: 88 },
    { user: 'soho.culture', text: 'The Basquiat tribute made me cry a little ngl', time: '26m', likes: 71 },
  ],
  crosby: [
    { user: 'runclubnj', text: "Great turnout today! See y'all at the coffee spot 🏃☕", time: '4m', likes: 47 },
    { user: 'morningpace', text: 'Cobblestones at 7am hit DIFFERENT. Best city run.', time: '19m', likes: 39 },
  ],
}

function BgCard({ id }: { id: string }) {
  const poi = POI_DETAILS[id]
  const card = FEED_CARDS.find(c => c.id === id) ?? FEED_CARDS[0]
  return (
    <div className="absolute inset-0 bg-black">
      <img
        src={(card as any).imageUrl || poi.heroImg}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(to bottom,rgba(0,0,0,0.5) 0%,rgba(0,0,0,0.03) 30%,rgba(0,0,0,0.03) 55%,rgba(0,0,0,0.88) 100%)' }}
      />
    </div>
  )
}

export default function POIDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addRSVP, rsvpEvents, celebrate } = useStore()

  const [idx, setIdx] = useState(() => {
    const i = POI_KEYS.indexOf(id ?? POI_KEYS[0])
    return i >= 0 ? i : 0
  })

  const [showDetails, setShowDetails] = useState(false)
  const [showComments, setShowComments] = useState(false)
  const [liked, setLiked] = useState(false)
  const [likeOffset, setLikeOffset] = useState(0)
  const [saved, setSaved] = useState(false)
  const [rsvpState, setRsvpState] = useState<'idle' | 'confirming' | 'done'>('idle')
  const [reviewDone, setReviewDone] = useState(false)
  const [progress, setProgress] = useState(0)
  const [paused, setPaused] = useState(false)

  const height = IPHONE_16_APP_HEIGHT_PX
  const y = useMotionValue(0)
  const prevY = useTransform(y, v => v - height)
  const nextY = useTransform(y, v => v + height)

  const touchStartYRef = useRef(0)
  const touchStartTimeRef = useRef(0)
  const isDragging = useRef(false)
  const isMouseDown = useRef(false)
  const isAnimating = useRef(false)
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const progressValue = useRef(0)

  const currentId = POI_KEYS[idx]
  const prevId = POI_KEYS[(idx - 1 + POI_KEYS.length) % POI_KEYS.length]
  const nextId = POI_KEYS[(idx + 1) % POI_KEYS.length]
  const poi = POI_DETAILS[currentId]
  const card = FEED_CARDS.find(c => c.id === currentId) ?? FEED_CARDS[0]
  const cardEvent = (card as any).event as { id: string; title: string; subtitle: string; date: string; time: string; location: string; friendCount: number; cta: string; accent: string } | undefined
  const alreadyGoing = cardEvent ? rsvpEvents.some(e => e.id === cardEvent.id) : false
  const comments = POI_COMMENTS[currentId] ?? []

  const resetState = () => {
    setShowDetails(false)
    setShowComments(false)
    setLiked(false)
    setLikeOffset(0)
    setSaved(false)
    setRsvpState('idle')
    setReviewDone(false)
  }

  const goNext = useCallback(() => {
    if (isAnimating.current) return
    isAnimating.current = true
    if (progressRef.current) clearInterval(progressRef.current)
    animate(y, -height, { type: 'tween', duration: 0.26, ease: [0.25, 0.46, 0.45, 0.94] }).then(() => {
      setIdx(i => (i + 1) % POI_KEYS.length)
      y.set(0)
      progressValue.current = 0
      setProgress(0)
      setPaused(false)
      isAnimating.current = false
      resetState()
    })
  }, [y, height])

  const goPrev = useCallback(() => {
    if (isAnimating.current) return
    isAnimating.current = true
    if (progressRef.current) clearInterval(progressRef.current)
    animate(y, height, { type: 'tween', duration: 0.26, ease: [0.25, 0.46, 0.45, 0.94] }).then(() => {
      setIdx(i => (i - 1 + POI_KEYS.length) % POI_KEYS.length)
      y.set(0)
      progressValue.current = 0
      setProgress(0)
      setPaused(false)
      isAnimating.current = false
      resetState()
    })
  }, [y, height])

  // Auto-advance progress bar
  useEffect(() => {
    progressValue.current = 0
    setProgress(0)
    const tick = 80
    progressRef.current = setInterval(() => {
      if (paused || showDetails || showComments || isAnimating.current) return
      progressValue.current += (tick / AUTO_ADVANCE_MS) * 100
      setProgress(Math.min(progressValue.current, 100))
      if (progressValue.current >= 100) {
        clearInterval(progressRef.current!)
        goNext()
      }
    }, tick)
    return () => { if (progressRef.current) clearInterval(progressRef.current) }
  }, [idx, paused, showDetails, showComments, goNext])

  const onTouchStart = (e: React.TouchEvent) => {
    if (showDetails || showComments || isAnimating.current) return
    touchStartYRef.current = e.touches[0].clientY
    touchStartTimeRef.current = Date.now()
    isDragging.current = true
    setPaused(true)
  }

  const onTouchMove = (e: React.TouchEvent) => {
    if (!isDragging.current || showDetails || showComments) return
    const dy = e.touches[0].clientY - touchStartYRef.current
    y.set(dy)
  }

  const onTouchEnd = (e: React.TouchEvent) => {
    if (!isDragging.current) return
    isDragging.current = false
    const dy = e.changedTouches[0].clientY - touchStartYRef.current
    const dt = Date.now() - touchStartTimeRef.current
    const velocity = dt > 0 ? Math.abs(dy) / dt : 0

    if (dy < -50 || (dy < -20 && velocity > 0.5)) {
      goNext()
    } else if (dy > 50 || (dy > 20 && velocity > 0.5)) {
      goPrev()
    } else {
      animate(y, 0, { type: 'spring', stiffness: 500, damping: 45 })
      setPaused(false)
    }
  }

  // ── Mouse drag (desktop) ─────────────────────────────────────────────────
  const onMouseDown = (e: React.MouseEvent) => {
    if (showDetails || showComments || isAnimating.current) return
    touchStartYRef.current = e.clientY
    touchStartTimeRef.current = Date.now()
    isDragging.current = true
    isMouseDown.current = true
    setPaused(true)
  }

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !isMouseDown.current || showDetails || showComments) return
    const dy = e.clientY - touchStartYRef.current
    y.set(dy)
  }

  const onMouseUp = (e: React.MouseEvent) => {
    if (!isMouseDown.current) return
    isMouseDown.current = false
    isDragging.current = false
    const dy = e.clientY - touchStartYRef.current
    const dt = Date.now() - touchStartTimeRef.current
    const velocity = dt > 0 ? Math.abs(dy) / dt : 0
    if (dy < -50 || (dy < -20 && velocity > 0.5)) {
      goNext()
    } else if (dy > 50 || (dy > 20 && velocity > 0.5)) {
      goPrev()
    } else {
      animate(y, 0, { type: 'spring', stiffness: 500, damping: 45 })
      setPaused(false)
    }
  }

  const onMouseLeave = () => {
    if (!isMouseDown.current) return
    isMouseDown.current = false
    isDragging.current = false
    animate(y, 0, { type: 'spring', stiffness: 500, damping: 45 })
    setPaused(false)
  }

  const spotlightFromEvent = () => {
    if (!cardEvent) return
    const tags = [cardEvent.title, poi?.name || cardEvent.location.split(',')[0], 'spotlight'].filter(Boolean)
    navigate('/create', { state: { nearbyTags: tags } })
  }

  const handleRSVP = () => {
    if (!cardEvent) return
    if (alreadyGoing) {
      spotlightFromEvent()
      return
    }
    setRsvpState('confirming')
    setTimeout(() => {
      addRSVP({ id: cardEvent.id, title: cardEvent.title, date: cardEvent.date, time: cardEvent.time, location: cardEvent.location, friendCount: cardEvent.friendCount, confirmed: true })
      setRsvpState('done')
      celebrate()
      spotlightFromEvent()
    }, 600)
  }

  return (
    <div
      className="relative bg-black overflow-hidden"
      style={{ height: IPHONE_16_APP_HEIGHT_PX, width: '100%', touchAction: 'none', cursor: isMouseDown.current ? 'grabbing' : 'grab', userSelect: 'none' }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
    >
      <style>{`
        @keyframes disc-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
      `}</style>

      {/* PREV CARD (above viewport) */}
      <motion.div style={{ position: 'absolute', inset: 0, y: prevY }}>
        <BgCard id={prevId} />
      </motion.div>

      {/* CURRENT CARD */}
      <motion.div style={{ position: 'absolute', inset: 0, y }}>
        {/* Background */}
        <div className="absolute inset-0 bg-black">
          <img
            src={(card as any).imageUrl || poi.heroImg}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to bottom,rgba(0,0,0,0.5) 0%,rgba(0,0,0,0.03) 30%,rgba(0,0,0,0.03) 55%,rgba(0,0,0,0.88) 100%)' }}
          />
        </div>

        {/* RIGHT SIDE ACTIONS — same vertical anchor as main TikTok feed; event lives in the left column */}
        <div
          className="absolute right-3 z-20 flex flex-col items-center gap-[20px]"
          style={{ bottom: 'max(56px, calc(52px + env(safe-area-inset-bottom, 0px)))' }}
        >
          <div className="relative">
            <img
              src={(card as any).avatar || 'https://images.unsplash.com/photo-1618333453296-9e35280fd6b1?w=48&h=48&fit=crop&q=80'}
              className="w-[46px] h-[46px] rounded-full border-[2px] border-white object-cover"
            />
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#FE2C55] flex items-center justify-center">
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </div>
          </div>

          <ActionIcon
            icon={<svg width="30" height="30" viewBox="0 0 24 24" fill={liked ? '#FE2C55' : 'white'}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>}
            label={fmtNum(((card as any).likes || 512) + likeOffset)}
            onTap={() => { setLiked(v => !v); setLikeOffset(o => liked ? o - 1 : o + 1) }}
          />
          <ActionIcon
            icon={<svg width="28" height="28" viewBox="0 0 24 24" fill="white"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>}
            label={fmtNum((card as any).comments || 42)}
            onTap={() => { setShowComments(true); setPaused(true) }}
          />
          <ActionIcon
            icon={<svg width="26" height="26" viewBox="0 0 24 24" fill={saved ? '#25F4EE' : 'white'}><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>}
            label={fmtNum((card as any).saves || poi.liveCount)}
            onTap={() => setSaved(v => !v)}
          />
          <ActionIcon
            icon={
              <svg width="26" height="26" viewBox="0 0 24 24" fill="white">
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                <polyline points="16 6 12 2 8 6" stroke="white" strokeWidth="2" fill="none" />
                <line x1="12" y1="2" x2="12" y2="15" stroke="white" strokeWidth="2" />
              </svg>
            }
            label="Share"
            onTap={() => {}}
          />
          {/* Spinning vinyl disc */}
          <div style={{ animation: 'disc-spin 4s linear infinite', width: 38, height: 38 }}>
            <svg viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="19" cy="19" r="18" fill="#111" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
              <circle cx="19" cy="19" r="15" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
              <circle cx="19" cy="19" r="12" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              <circle cx="19" cy="19" r="9" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
              <circle cx="19" cy="19" r="5.5" fill="#FE2C55" opacity="0.9" />
              <circle cx="19" cy="19" r="1.8" fill="white" />
            </svg>
          </div>
        </div>

        {/* BOTTOM INFO */}
        <div
          className="absolute bottom-0 left-0 right-0 z-20 px-4"
          style={{ paddingBottom: 'max(20px, calc(12px + env(safe-area-inset-bottom, 0px)))' }}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <div className="flex items-center gap-1.5 px-2.5 py-[4px] rounded-full" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.12)' }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="#25F4EE" stroke="none"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" fill="white" /></svg>
              <span className="text-white text-[12px] font-semibold">{poi.name}</span>
              <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11 }}>· {poi.distance}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 mb-1">
            <span className="text-white font-bold text-[15px]">{(card as any).user || 'soho.explorer'}</span>
            <span className="px-[6px] py-[1px] rounded text-[10px] font-semibold" style={{ background: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.8)' }}>📷 Photo</span>
            <span style={{ color: 'rgba(255,255,255,0.38)', fontSize: 12 }}>· just now</span>
          </div>

          <p className="text-white leading-relaxed mb-2 line-clamp-2" style={{ fontSize: 13, textShadow: '0 1px 6px rgba(0,0,0,0.7)' }}>
            {(card as any).caption || poi.reviewPrompt}
          </p>

          <button onClick={() => { setShowDetails(true); setPaused(true) }} className="flex items-center gap-1.5 mb-3 active:opacity-75">
            {poi.highlights.slice(0, 2).map(h => (
              <span key={h.label} className="text-[11px] px-2 py-[3px] rounded-full" style={{ background: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.75)' }}>
                {h.emoji} {h.label}
              </span>
            ))}
            <span style={{ color: 'rgba(255,255,255,0.38)', fontSize: 11, marginLeft: 2 }}>+ details →</span>
          </button>

          <div className="flex items-center gap-1.5 mb-3 overflow-hidden">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="rgba(255,255,255,0.5)" style={{ flexShrink: 0 }}><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, display: 'inline-block', animation: (card as any).song?.length > 30 ? 'ticker 8s linear infinite' : 'none', whiteSpace: 'nowrap' }}>
                {(card as any).song || 'Espresso · Sabrina Carpenter'}
              </span>
            </div>
          </div>

          {cardEvent ? (
            <div className="max-w-[min(100%,17rem)] pt-1">
              <InlineEventAnchor
                event={cardEvent}
                alreadyGoing={alreadyGoing}
                rsvpState={rsvpState}
                onRsvp={handleRSVP}
              />
            </div>
          ) : (
            <div className="flex items-center gap-2.5 px-4 py-[9px] rounded-full" style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.14)' }}>
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, flex: 1 }}>Add comment...</span>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" fill="rgba(255,255,255,0.4)" stroke="none" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.8"><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><line x1="9" y1="9" x2="9.01" y2="9" /><line x1="15" y1="9" x2="15.01" y2="9" /></svg>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.8"><path d="M15 7h3a5 5 0 0 1 5 5 5 5 0 0 1-5 5h-3m-6 0H6a5 5 0 0 1-5-5 5 5 0 0 1 5-5h3" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.8"><polyline points="20 12 20 22 4 22 4 12" /><rect x="2" y="7" width="20" height="5" /><path d="M12 22V7" /><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" /></svg>
            </div>
          )}
        </div>

        {/* COMMENTS PANEL */}
        <AnimatePresence>
          {showComments && (
            <>
              <motion.div className="absolute inset-0 z-30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ background: 'rgba(0,0,0,0.45)' }} onClick={() => { setShowComments(false); setPaused(false) }} />
              <motion.div
                className="absolute inset-x-0 bottom-0 z-40 rounded-t-3xl overflow-hidden"
                style={{ maxHeight: '65vh', background: 'rgba(10,10,16,0.96)', backdropFilter: 'blur(24px)' }}
                initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 340, damping: 34 }}
              >
                <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base" style={{ background: `${poi.accent || '#25F4EE'}22`, border: `1px solid ${poi.accent || '#25F4EE'}44` }}>
                    {poi.highlights[0]?.emoji || '📍'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-semibold text-[13px] truncate">{poi.name}</div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11 }}>{poi.distance} · {poi.liveCount} people here</div>
                  </div>
                  <button onClick={() => { setShowComments(false); setPaused(false) }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                  </button>
                </div>

                <div className="flex items-center justify-between px-4 py-2.5">
                  <span className="text-white font-bold text-[14px]">{comments.length} comments</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="15" y2="12" /><line x1="3" y1="18" x2="18" y2="18" /></svg>
                </div>

                <div className="overflow-y-auto" style={{ maxHeight: 'calc(65vh - 170px)' }}>
                  {comments.map((c, i) => (
                    <div key={i} className="flex gap-3 px-4 py-3">
                      <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-[16px] flex-shrink-0">
                        {['😊', '🤩', '😎', '🌟', '🔥'][i % 5]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-white font-semibold text-[13px] mr-2">{c.user}</span>
                        <span className="text-white text-[13px] leading-relaxed">{c.text}</span>
                        <div className="flex items-center gap-4 mt-1.5">
                          <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11 }}>{c.time}</span>
                          <button style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11 }}>Reply</button>
                          <div className="ml-auto flex items-center gap-1">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="rgba(255,255,255,0.4)" stroke="none"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
                            <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11 }}>{c.likes}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-3 px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                  <div className="w-8 h-8 rounded-full bg-white/10 flex-shrink-0" />
                  <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-full" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
                    <span style={{ color: 'rgba(255,255,255,0.38)', fontSize: 13, flex: 1 }}>Add comment...</span>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* DETAILS BOTTOM SHEET */}
        <AnimatePresence>
          {showDetails && (
            <>
              <motion.div className="absolute inset-0 z-30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ background: 'rgba(0,0,0,0.5)' }} onClick={() => { setShowDetails(false); setPaused(false) }} />
              <motion.div
                className="absolute inset-x-0 bottom-0 z-40 rounded-t-3xl overflow-y-auto"
                style={{ maxHeight: '86vh', background: 'rgba(8,8,14,0.97)', backdropFilter: 'blur(24px)', borderTop: `2px solid ${poi.accent || '#25F4EE'}44` }}
                initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              >
                <div className="flex items-center justify-between px-4 pt-3 pb-2 relative">
                  <div className="absolute left-1/2 -translate-x-1/2 w-10 h-[3px] rounded-full bg-white/25" />
                  <button onClick={() => { setShowDetails(false); setPaused(false) }} className="ml-auto">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                  </button>
                </div>

                <div className="pb-10">
                  <div className="relative h-44 overflow-hidden">
                    <img src={poi.heroImg} className="w-full h-full object-cover" />
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(to top,rgba(8,8,14,1) 0%,transparent 55%)' }} />
                    <div className="absolute bottom-3 left-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: 'rgba(0,0,0,0.55)' }}>
                      <span className="w-[6px] h-[6px] rounded-full bg-[#FE2C55] animate-pulse" />
                      <span className="text-white text-[12px] font-semibold">🔥 {poi.liveCount} people vibing here</span>
                    </div>
                  </div>

                  <div className="px-4 pt-3 pb-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                    <h1 className="text-white font-bold text-[20px] mb-1">{poi.name}</h1>
                    <div className="flex items-center gap-1.5 mb-3">
                      <span className="text-yellow-400 text-[13px]">⭐</span>
                      <span className="text-white font-semibold text-[13px]">{poi.rating}</span>
                      <span style={{ color: 'rgba(255,255,255,0.38)', fontSize: 12 }}>({poi.reviewCount}) · {poi.favorites} Saves</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {poi.vibe.map((v, i) => (
                        <span key={i} className="text-[12px] px-2.5 py-1 rounded-full" style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.68)', border: '1px solid rgba(255,255,255,0.1)' }}>{v}</span>
                      ))}
                    </div>
                    <div className="space-y-2">
                      <Row icon="🕐" text={`${poi.hours} · ${poi.priceRange}`} />
                      <Row icon="📍" text={`${poi.distance} · ${poi.address}`} />
                      <Row icon="🏷️" text={poi.category} />
                    </div>
                  </div>

                  <div className="px-4 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-white font-bold text-[15px]">Highlights</h2>
                      <span style={{ color: poi.accent || '#25F4EE', fontSize: 13, fontWeight: 600 }}>View all →</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {poi.highlights.map(h => (
                        <div key={h.label} className="flex items-center gap-2.5 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                          <span className="text-[22px]">{h.emoji}</span>
                          <div>
                            <div className="text-white text-[12px] font-semibold leading-tight">{h.label}</div>
                            <div style={{ color: 'rgba(255,255,255,0.32)', fontSize: 11 }}>{h.mentions} mentions</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {cardEvent && (
                    <div className="px-4 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                      <h2 className="text-white font-bold text-[15px] mb-2">Event</h2>
                      <InlineEventAnchor
                        event={cardEvent}
                        alreadyGoing={alreadyGoing}
                        rsvpState={rsvpState}
                        onRsvp={handleRSVP}
                        className="w-full"
                      />
                    </div>
                  )}

                  <div className="px-4 py-4">
                    <div className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                      <div className="text-white font-semibold text-[14px] mb-1">Post your POV to join the SoHo Pulse Chain</div>
                      <div style={{ color: 'rgba(255,255,255,0.38)', fontSize: 12, marginBottom: 12 }}>{poi.reviewSub}</div>
                      {!reviewDone ? (
                        <button onClick={() => setReviewDone(true)} className="w-full py-2.5 rounded-xl text-[14px] font-bold text-white active:scale-95 transition-transform" style={{ background: 'linear-gradient(135deg,#FE2C55,#ff6b9d)' }}>
                          📹 Add your clip to the Chain
                        </button>
                      ) : (
                        <div className="text-center text-[14px] font-semibold" style={{ color: '#25F4EE' }}>✨ Added to the SoHo Pulse!</div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </motion.div>

      {/* NEXT CARD (below viewport) */}
      <motion.div style={{ position: 'absolute', inset: 0, y: nextY }}>
        <BgCard id={nextId} />
      </motion.div>

      {/* PROGRESS BAR — always on top of everything */}
      <div className="absolute left-0 right-0 z-50 px-3" style={{ top: 58, pointerEvents: 'none' }}>
        <div className="h-[2px] w-full rounded-full bg-white/20 overflow-hidden">
          <div className="h-full rounded-full transition-none" style={{ width: `${progress}%`, background: 'white' }} />
        </div>
      </div>

      {/* TOP BAR — always on top */}
      <div className="absolute left-0 right-0 z-50 px-3 flex items-center gap-2" style={{ top: 64 }}>
        <button onClick={() => navigate(-1)} className="p-1">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div className="flex-1 flex items-center gap-2 px-3 py-[7px] rounded-full" style={{ background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.2)' }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <span className="text-white/80 text-[14px] flex-1 truncate">{poi.name}</span>
        </div>
        <button className="text-white font-semibold text-[14px]">Search</button>
        <div className="px-2 py-1 rounded-full" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}>
          <span className="text-white text-[11px] font-semibold">{idx + 1}/{POI_KEYS.length}</span>
        </div>
      </div>
    </div>
  )
}

function ActionIcon({ icon, label, onTap }: { icon: React.ReactNode; label: string; onTap: () => void }) {
  return (
    <button onClick={onTap} className="flex flex-col items-center gap-[3px] active:scale-90 transition-transform" style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.7))' }}>
      {icon}
      <span className="text-white text-[12px] font-semibold" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}>{label}</span>
    </button>
  )
}

function Row({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="flex items-start gap-2">
      <span style={{ fontSize: 14, marginTop: 1 }}>{icon}</span>
      <span style={{ color: 'rgba(255,255,255,0.48)', fontSize: 12, lineHeight: 1.6 }}>{text}</span>
    </div>
  )
}

function fmtNum(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n)
}
