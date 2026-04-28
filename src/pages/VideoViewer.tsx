import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, useMotionValue, useTransform, animate } from 'framer-motion'
import { useParams, useNavigate } from 'react-router-dom'
import { FEED_CARDS } from '../data'
import { IPHONE_16_MAIN_H_PX } from '../constants/layout'
import { useStore } from '../store'
import { InlineEventAnchor } from '../components/InlineEventAnchor'

const CARDS = FEED_CARDS.filter(c => !(c as any).isEvent && c.imageUrl)
const AUTO_MS = 8000

function fmtNum(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return String(n)
}

function CardMedia({ card, active }: { card: typeof CARDS[number]; active: boolean }) {
  const [failed, setFailed] = useState(false)
  const hasVideo = !!(card as any).videoUrl && !failed
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (!ref.current) return
    if (active) ref.current.play().catch(() => {})
    else { ref.current.pause(); ref.current.currentTime = 0 }
  }, [active])

  return (
    <div className="absolute inset-0 bg-black">
      {hasVideo ? (
        <video
          key={card.id}
          ref={ref}
          src={(card as any).videoUrl}
          poster={card.imageUrl}
          muted loop playsInline
          className="absolute inset-0 w-full h-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <img src={card.imageUrl} className="absolute inset-0 w-full h-full object-cover" decoding="async" />
      )}
    </div>
  )
}

function BgCard({ card }: { card: typeof CARDS[number] }) {
  return (
    <div className="absolute inset-0 bg-black">
      <img src={card.imageUrl} className="absolute inset-0 w-full h-full object-cover" decoding="async" />
    </div>
  )
}

export default function VideoViewer() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addRSVP, rsvpEvents, celebrate } = useStore()

  const startIdx = Math.max(0, CARDS.findIndex(c => c.id === id))
  const [idx, setIdx] = useState(startIdx)
  const [liked, setLiked] = useState(false)
  const [likeOffset, setLikeOffset] = useState(0)
  const [progress, setProgress] = useState(0)
  const [paused, setPaused] = useState(false)
  const [rsvpState, setRsvpState] = useState<'idle' | 'confirming' | 'done'>('idle')

  const height = IPHONE_16_MAIN_H_PX
  const y = useMotionValue(0)
  const prevY = useTransform(y, v => v - height)
  const nextY = useTransform(y, v => v + height)

  const touchStartX = useRef(0)
  const touchStartY = useRef(0)
  const touchStartTime = useRef(0)
  const isDragging = useRef(false)
  const isMouseDown = useRef(false)
  const isAnimating = useRef(false)
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const progressVal = useRef(0)
  const wheelGestureActiveRef = useRef(false)
  const wheelResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const card = CARDS[idx]
  const prevCard = CARDS[(idx - 1 + CARDS.length) % CARDS.length]
  const nextCard = CARDS[(idx + 1) % CARDS.length]
  const cardEvent = (card as any).event as { id: string; title: string; subtitle: string; date: string; time: string; location: string; friendCount: number; cta: string; accent: string } | undefined
  const hasEvent = !!cardEvent
  const alreadyGoing = cardEvent ? rsvpEvents.some(e => e.id === cardEvent.id) : false

  const resetCard = () => { setLiked(false); setLikeOffset(0); setRsvpState('idle') }

  const spotlightFromEvent = () => {
    if (!cardEvent) return
    const tags = [cardEvent.title, card.poi || cardEvent.location.split(',')[0], 'spotlight'].filter(Boolean)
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

  const goNext = useCallback(() => {
    if (isAnimating.current) return
    isAnimating.current = true
    if (progressRef.current) clearInterval(progressRef.current)
    animate(y, -height, { type: 'tween', duration: 0.26, ease: [0.25, 0.46, 0.45, 0.94] }).then(() => {
      setIdx(i => (i + 1) % CARDS.length)
      y.set(0); progressVal.current = 0; setProgress(0); setPaused(false)
      isAnimating.current = false; resetCard()
    })
  }, [y, height])

  const goPrev = useCallback(() => {
    if (isAnimating.current) return
    isAnimating.current = true
    if (progressRef.current) clearInterval(progressRef.current)
    animate(y, height, { type: 'tween', duration: 0.26, ease: [0.25, 0.46, 0.45, 0.94] }).then(() => {
      setIdx(i => (i - 1 + CARDS.length) % CARDS.length)
      y.set(0); progressVal.current = 0; setProgress(0); setPaused(false)
      isAnimating.current = false; resetCard()
    })
  }, [y, height])

  useEffect(() => {
    progressVal.current = 0; setProgress(0)
    const tick = 80
    progressRef.current = setInterval(() => {
      if (paused || isAnimating.current) return
      progressVal.current += (tick / AUTO_MS) * 100
      setProgress(Math.min(progressVal.current, 100))
      if (progressVal.current >= 100) { clearInterval(progressRef.current!); goNext() }
    }, tick)
    return () => { if (progressRef.current) clearInterval(progressRef.current) }
  }, [idx, paused, goNext])

  const startDrag = (clientX: number, clientY: number) => {
    if (isAnimating.current) return
    touchStartX.current = clientX; touchStartY.current = clientY
    touchStartTime.current = Date.now()
    isDragging.current = true; setPaused(true)
  }
  const moveDrag = (clientY: number) => {
    if (!isDragging.current) return
    y.set(clientY - touchStartY.current)
  }
  const endDrag = (clientX: number, clientY: number) => {
    if (!isDragging.current) return
    isDragging.current = false; isMouseDown.current = false
    const dx = clientX - touchStartX.current
    const dy = clientY - touchStartY.current
    if (Math.abs(dx) > Math.abs(dy) * 1.5 && Math.abs(dx) > 60) {
      animate(y, 0, { type: 'spring', stiffness: 500, damping: 45 }); setPaused(false)
      if (dx > 0) navigate(-1)
      return
    }
    const dt = Date.now() - touchStartTime.current
    const vel = dt > 0 ? Math.abs(dy) / dt : 0
    if (dy < -50 || (dy < -20 && vel > 0.5)) goNext()
    else if (dy > 50 || (dy > 20 && vel > 0.5)) goPrev()
    else { animate(y, 0, { type: 'spring', stiffness: 500, damping: 45 }); setPaused(false) }
  }

  const onTouchStart = (e: React.TouchEvent) => startDrag(e.touches[0].clientX, e.touches[0].clientY)
  const onTouchMove  = (e: React.TouchEvent) => moveDrag(e.touches[0].clientY)
  const onTouchEnd   = (e: React.TouchEvent) => endDrag(e.changedTouches[0].clientX, e.changedTouches[0].clientY)
  const onMouseDown  = (e: React.MouseEvent) => { isMouseDown.current = true; startDrag(e.clientX, e.clientY) }
  const onMouseMove  = (e: React.MouseEvent) => { if (isMouseDown.current) moveDrag(e.clientY) }
  const onMouseUp    = (e: React.MouseEvent) => endDrag(e.clientX, e.clientY)
  const onMouseLeave = () => {
    if (!isMouseDown.current) return
    isMouseDown.current = false; isDragging.current = false
    animate(y, 0, { type: 'spring', stiffness: 500, damping: 45 }); setPaused(false)
  }

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    if (isAnimating.current) return
    if (Math.abs(e.deltaY) < 8) return
    if (wheelResetTimerRef.current) clearTimeout(wheelResetTimerRef.current)
    wheelResetTimerRef.current = setTimeout(() => {
      wheelGestureActiveRef.current = false
    }, 260)
    if (wheelGestureActiveRef.current) return
    wheelGestureActiveRef.current = true
    const isNext = e.deltaY > 0
    if (isNext) goNext()
    else goPrev()
  }

  useEffect(() => {
    return () => {
      if (wheelResetTimerRef.current) clearTimeout(wheelResetTimerRef.current)
    }
  }, [])

  /* Video ends above global BottomNav — keep overlays off the bottom inset of the player only */
  const actionsBottom = 'max(18px, calc(12px + env(safe-area-inset-bottom, 0px)))'
  const leftStackBottom = 'max(16px, calc(12px + env(safe-area-inset-bottom, 0px)))'

  return (
    <div
      className="relative bg-black overflow-hidden"
      style={{ height: IPHONE_16_MAIN_H_PX, width: '100%', touchAction: 'none', userSelect: 'none', cursor: 'grab' }}
      onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseLeave}
      onWheel={onWheel}
    >
      <style>{`
        @keyframes vv-spin { from { transform:rotate(0deg) } to { transform:rotate(360deg) } }
        @keyframes vv-tick { 0% { transform:translateX(0) } 100% { transform:translateX(-50%) } }
      `}</style>

      {/* PREV */}
      <motion.div style={{ position: 'absolute', inset: 0, y: prevY }}>
        <BgCard card={prevCard} />
      </motion.div>

      {/* CURRENT */}
      <motion.div style={{ position: 'absolute', inset: 0, y }}>
        <CardMedia key={card.id} card={card} active={!isAnimating.current} />

        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.08) 18%, transparent 35%, transparent 48%, rgba(0,0,0,0.65) 78%, rgba(0,0,0,0.9) 100%)',
        }} />

        {/* RIGHT ACTIONS */}
        <div className="absolute right-3 z-20 flex flex-col items-center gap-[18px]" style={{ bottom: actionsBottom }}>
          <div className="relative mb-1">
            <img src={card.avatar} className="w-[46px] h-[46px] rounded-full border-[2px] border-white object-cover" />
            <div className="absolute -bottom-[9px] left-1/2 -translate-x-1/2 w-[18px] h-[18px] rounded-full bg-[#FE2C55] flex items-center justify-center">
              <svg width="8" height="8" viewBox="0 0 24 24" stroke="white" strokeWidth="3.5" strokeLinecap="round" fill="none">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </div>
          </div>

          {/* Like */}
          <button
            className="flex flex-col items-center gap-[3px] active:scale-90 transition-transform"
            style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.9))' }}
            onClick={() => { setLiked(v => !v); setLikeOffset(o => liked ? o - 1 : o + 1) }}
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill={liked ? '#FE2C55' : 'white'}>
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            <span className="text-white font-semibold" style={{ fontSize: 12, textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}>{fmtNum((card.likes || 0) + likeOffset)}</span>
          </button>

          {/* Comment */}
          <button className="flex flex-col items-center gap-[3px] active:scale-90 transition-transform" style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.9))' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="white"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            <span className="text-white font-semibold" style={{ fontSize: 12, textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}>{fmtNum(card.comments || 0)}</span>
          </button>

          {/* Bookmark */}
          <button className="flex flex-col items-center gap-[3px] active:scale-90 transition-transform" style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.9))' }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="white"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
            <span className="text-white font-semibold" style={{ fontSize: 12, textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}>{fmtNum(card.saves || 0)}</span>
          </button>

          {/* Share */}
          <button className="flex flex-col items-center gap-[3px] active:scale-90 transition-transform" style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.9))' }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="white"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6" stroke="white" strokeWidth="2" fill="none"/><line x1="12" y1="2" x2="12" y2="15" stroke="white" strokeWidth="2"/></svg>
            <span className="text-white font-semibold" style={{ fontSize: 12, textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}>Share</span>
          </button>

          {/* Spinning disc */}
          <div style={{ animation: 'vv-spin 5s linear infinite', width: 36, height: 36, marginTop: 2 }}>
            <svg viewBox="0 0 38 38" fill="none">
              <circle cx="19" cy="19" r="18" fill="#111" stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
              <circle cx="19" cy="19" r="10" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1"/>
              <circle cx="19" cy="19" r="5.5" fill={(card as any).accent || cardEvent?.accent || '#FE2C55'} opacity="0.9"/>
              <circle cx="19" cy="19" r="1.8" fill="white"/>
            </svg>
          </div>
        </div>

        {/* BOTTOM INFO */}
        <div className="absolute left-0 z-20 px-3" style={{ bottom: leftStackBottom, right: 76 }}>
          {/* username + poi pill */}
          <div className="flex items-center gap-2 flex-wrap mb-[5px]">
            <span className="text-white font-bold" style={{ fontSize: 16, textShadow: '0 1px 8px rgba(0,0,0,0.9)' }}>@{card.user}</span>
            {card.poi && (
              <div className="flex items-center gap-[4px] px-[7px] py-[2px] rounded-full" style={{ background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(4px)' }}>
                <span style={{ width: 4, height: 4, borderRadius: '50%', background: (card as any).accent || '#25F4EE', display: 'inline-block' }} />
                <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}>{card.poi}</span>
              </div>
            )}
          </div>

          {/* Caption */}
          <p className="text-white leading-[1.38] mb-[8px] line-clamp-2" style={{ fontSize: 14, textShadow: '0 1px 6px rgba(0,0,0,0.8)' }}>
            {card.caption}
          </p>

          {/* Song ticker */}
          <div className="flex items-center gap-[6px] overflow-hidden mb-[10px]">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="rgba(255,255,255,0.75)" style={{ flexShrink: 0 }}>
              <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
            </svg>
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <span style={{
                color: 'rgba(255,255,255,0.85)', fontSize: 13, display: 'inline-block', whiteSpace: 'nowrap',
                animation: ((card as any).song?.length || 0) > 28 ? 'vv-tick 8s linear infinite' : 'none'
              }}>
                {(card as any).song || 'Original Sound'}
              </span>
            </div>
          </div>

          {hasEvent && cardEvent && (
            <div className="mt-2.5 max-w-[min(100%,16rem)]">
              <InlineEventAnchor
                event={cardEvent}
                alreadyGoing={alreadyGoing}
                rsvpState={rsvpState}
                onRsvp={handleRSVP}
              />
            </div>
          )}
        </div>
      </motion.div>

      {/* NEXT */}
      <motion.div style={{ position: 'absolute', inset: 0, y: nextY }}>
        <BgCard card={nextCard} />
      </motion.div>

      {/* TOP gradient scrim */}
      <div className="absolute left-0 right-0 z-40 pointer-events-none" style={{ top: 0, height: 110, background: 'linear-gradient(to bottom, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.2) 65%, transparent 100%)' }} />

      {/* Progress bar */}
      <div className="absolute left-0 right-0 z-50 px-3" style={{ top: 58, pointerEvents: 'none' }}>
        <div className="h-[2px] w-full rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.22)' }}>
          <div className="h-full rounded-full transition-none" style={{ width: `${progress}%`, background: 'white' }} />
        </div>
      </div>

      {/* Back button + title */}
      <div className="absolute left-0 right-0 z-50 flex items-center gap-3 px-3" style={{ top: 64, height: 40 }}>
        <button
          className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-transform pointer-events-auto"
          style={{ background: 'rgba(0,0,0,0.38)', backdropFilter: 'blur(8px)' }}
          onClick={() => navigate(-1)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <span className="text-white font-semibold text-[15px] flex-1 truncate" style={{ textShadow: '0 1px 6px rgba(0,0,0,0.8)' }}>
          @{card.user}
        </span>
      </div>
    </div>
  )
}
