import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, useMotionValue, useTransform, animate } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { FEED_CARDS } from '../data'
import { useStore } from '../store'

const CARDS = FEED_CARDS.filter(c => !(c as any).isEvent)
const AUTO_MS = 7000
const TABS_ORDER = ['STEM', 'Explore', 'Local', 'Following', 'Shop', 'For You']

function fmtNum(n: number) {
  if (n >= 1000000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return String(n)
}

function CardMedia({ card }: { card: (typeof CARDS)[number] }) {
  const [videoFailed, setVideoFailed] = useState(false)
  const hasVideo = !!(card as any).videoUrl && !videoFailed

  return (
    <div className="absolute inset-0 bg-black">
      {hasVideo ? (
        <video
          src={(card as any).videoUrl}
          poster={card.imageUrl}
          autoPlay muted loop playsInline
          className="absolute inset-0 w-full h-full object-cover"
          onError={() => setVideoFailed(true)}
        />
      ) : (
        <img src={card.imageUrl} className="absolute inset-0 w-full h-full object-cover" decoding="async" />
      )}
    </div>
  )
}

function BgCard({ card }: { card: (typeof CARDS)[number] }) {
  return (
    <div className="absolute inset-0 bg-black">
      <img src={card.imageUrl} className="absolute inset-0 w-full h-full object-cover" decoding="async" />
    </div>
  )
}

function ActionBtn({ icon, label, onTap }: { icon: React.ReactNode; label: string; onTap: () => void }) {
  return (
    <button type="button" onClick={onTap} className="flex flex-col items-center gap-[3px] active:scale-90 transition-transform" style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.9))' }}>
      {icon}
      <span className="text-white font-semibold" style={{ fontSize: 12, textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}>{label}</span>
    </button>
  )
}

/** Fullscreen vertical swipe — shared by For You + Local (same cards, same UI). */
export default function SwipeVideoFeed() {
  const { activeTab, setActiveTab } = useStore()
  const navigate = useNavigate()
  const [idx, setIdx] = useState(0)
  const [liked, setLiked] = useState(false)
  const [likeOffset, setLikeOffset] = useState(0)
  const [progress, setProgress] = useState(0)
  const [paused, setPaused] = useState(false)

  const height = typeof window !== 'undefined' ? window.innerHeight : 844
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

  const resetCard = () => { setLiked(false); setLikeOffset(0) }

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
    touchStartX.current = clientX
    touchStartY.current = clientY
    touchStartTime.current = Date.now()
    isDragging.current = true
    setPaused(true)
  }

  const moveDrag = (clientY: number) => {
    if (!isDragging.current) return
    y.set(clientY - touchStartY.current)
  }

  const endDrag = (clientX: number, clientY: number) => {
    if (!isDragging.current) return
    isDragging.current = false
    isMouseDown.current = false
    const dx = clientX - touchStartX.current
    const dy = clientY - touchStartY.current
    const curIdx = TABS_ORDER.indexOf(activeTab)
    if (Math.abs(dx) > Math.abs(dy) * 1.5 && Math.abs(dx) > 60) {
      animate(y, 0, { type: 'spring', stiffness: 500, damping: 45 })
      setPaused(false)
      if (curIdx >= 0) {
        if (dx < 0) setActiveTab(TABS_ORDER[Math.min(curIdx + 1, TABS_ORDER.length - 1)])
        else setActiveTab(TABS_ORDER[Math.max(curIdx - 1, 0)])
      }
      return
    }
    const dt = Date.now() - touchStartTime.current
    const vel = dt > 0 ? Math.abs(dy) / dt : 0
    if (dy < -50 || (dy < -20 && vel > 0.5)) goNext()
    else if (dy > 50 || (dy > 20 && vel > 0.5)) goPrev()
    else { animate(y, 0, { type: 'spring', stiffness: 500, damping: 45 }); setPaused(false) }
  }

  const onTouchStart = (e: React.TouchEvent) => startDrag(e.touches[0].clientX, e.touches[0].clientY)
  const onTouchMove = (e: React.TouchEvent) => moveDrag(e.touches[0].clientY)
  const onTouchEnd = (e: React.TouchEvent) => endDrag(e.changedTouches[0].clientX, e.changedTouches[0].clientY)

  const onMouseDown = (e: React.MouseEvent) => { isMouseDown.current = true; startDrag(e.clientX, e.clientY) }
  const onMouseMove = (e: React.MouseEvent) => { if (isMouseDown.current) moveDrag(e.clientY) }
  const onMouseUp = (e: React.MouseEvent) => endDrag(e.clientX, e.clientY)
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

    // Keep direction consistent with "natural" desktop expectation:
    // mouse wheel down => next, two-finger up (natural scroll) => next.
    const isNext = e.deltaY > 0
    if (isNext) goNext()
    else goPrev()
  }

  useEffect(() => {
    return () => {
      if (wheelResetTimerRef.current) clearTimeout(wheelResetTimerRef.current)
    }
  }, [])

  return (
    <div
      className="relative bg-black overflow-hidden h-full w-full"
      style={{ touchAction: 'none', userSelect: 'none', cursor: 'grab' }}
      onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseLeave}
      onWheel={onWheel}
    >
      <style>{`
        @keyframes fyd-spin { from { transform:rotate(0deg) } to { transform:rotate(360deg) } }
        @keyframes fyd-tick { 0% { transform:translateX(0) } 100% { transform:translateX(-50%) } }
      `}</style>

      <motion.div style={{ position: 'absolute', inset: 0, y: prevY }}>
        <BgCard card={prevCard} />
      </motion.div>

      <motion.div style={{ position: 'absolute', inset: 0, y }}>
        <CardMedia key={card.id} card={card} />

        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.1) 18%, transparent 35%, transparent 50%, rgba(0,0,0,0.72) 80%, rgba(0,0,0,0.92) 100%)',
        }} />

        <div
          className="absolute right-2 z-20 flex flex-col items-center gap-[18px]"
          style={{ bottom: 'max(56px, calc(52px + env(safe-area-inset-bottom, 0px)))' }}
        >
          <div className="relative mb-1">
            <img src={card.avatar} className="w-[48px] h-[48px] rounded-full border-[2px] border-white object-cover" alt="" />
            <div className="absolute -bottom-[10px] left-1/2 -translate-x-1/2 w-[20px] h-[20px] rounded-full bg-[#FE2C55] flex items-center justify-center">
              <svg width="9" height="9" viewBox="0 0 24 24" stroke="white" strokeWidth="3" strokeLinecap="round" fill="none">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </div>
          </div>

          <ActionBtn
            icon={<svg width="30" height="30" viewBox="0 0 24 24" fill={liked ? '#FE2C55' : 'white'}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>}
            label={fmtNum((card.likes || 0) + likeOffset)}
            onTap={() => { setLiked(v => !v); setLikeOffset(o => liked ? o - 1 : o + 1) }}
          />
          <ActionBtn
            icon={<svg width="28" height="28" viewBox="0 0 24 24" fill="white"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>}
            label={fmtNum(card.comments || 0)}
            onTap={() => {}}
          />
          <ActionBtn
            icon={<svg width="26" height="26" viewBox="0 0 24 24" fill="white"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>}
            label={fmtNum(card.saves || 0)}
            onTap={() => {}}
          />
          <ActionBtn
            icon={<svg width="26" height="26" viewBox="0 0 24 24" fill="white"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6" stroke="white" strokeWidth="2" fill="none"/><line x1="12" y1="2" x2="12" y2="15" stroke="white" strokeWidth="2"/></svg>}
            label="Share"
            onTap={() => {}}
          />
          <div style={{ animation: 'fyd-spin 5s linear infinite', width: 38, height: 38, marginTop: 2 }}>
            <svg viewBox="0 0 38 38" fill="none">
              <circle cx="19" cy="19" r="18" fill="#111" stroke="rgba(255,255,255,0.25)" strokeWidth="1"/>
              <circle cx="19" cy="19" r="14" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1"/>
              <circle cx="19" cy="19" r="10" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1"/>
              <circle cx="19" cy="19" r="5.5" fill={card.accent || '#FE2C55'} opacity="0.9"/>
              <circle cx="19" cy="19" r="1.8" fill="white"/>
            </svg>
          </div>
        </div>

        <div
          className="absolute left-0 z-20 px-3"
          style={{ bottom: 'max(50px, calc(48px + env(safe-area-inset-bottom, 0px)))', right: 76 }}
        >
          <div className="flex items-center gap-2 flex-wrap mb-[5px]">
            <span className="text-white font-bold" style={{ fontSize: 16, textShadow: '0 1px 8px rgba(0,0,0,0.9)' }}>@{card.user}</span>
            {card.poi && (
              <div className="flex items-center gap-[4px] px-[7px] py-[2px] rounded-full flex-shrink-0" style={{ background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(4px)' }}>
                <span style={{ width: 4, height: 4, borderRadius: '50%', background: card.accent || '#25F4EE', display: 'inline-block' }} />
                <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}>{card.poi}</span>
              </div>
            )}
          </div>

          <p className="text-white leading-[1.38] mb-[8px] line-clamp-3" style={{ fontSize: 14, textShadow: '0 1px 6px rgba(0,0,0,0.8)' }}>
            {card.caption}
          </p>

          <div className="flex items-center gap-[6px] mb-[8px]">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="17 1 21 5 17 9"/>
              <path d="M3 11V9a4 4 0 0 1 4-4h14"/>
              <polyline points="7 23 3 19 7 15"/>
              <path d="M21 13v2a4 4 0 0 1-4 4H3"/>
            </svg>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>Repost to followers</span>
          </div>

          <div className="flex items-center gap-[6px] overflow-hidden">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="rgba(255,255,255,0.75)" style={{ flexShrink: 0 }}>
              <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
            </svg>
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <span style={{
                color: 'rgba(255,255,255,0.85)', fontSize: 13, display: 'inline-block',
                whiteSpace: 'nowrap',
                animation: ((card as any).song?.length || 0) > 28 ? 'fyd-tick 8s linear infinite' : 'none',
              }}>
                {(card as any).song || 'Original Sound'}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="absolute bottom-[140px] left-3 z-20"
          style={{ pointerEvents: 'auto' }}
          onClick={() => navigate(`/poi/${card.id}`)}
        >
          <span className="text-white/60 text-[11px]">+ details →</span>
        </button>
      </motion.div>

      <motion.div style={{ position: 'absolute', inset: 0, y: nextY }}>
        <BgCard card={nextCard} />
      </motion.div>

      <div className="absolute left-0 right-0 z-[30] pointer-events-none" style={{
        top: 0, height: 72,
        background: 'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, transparent 100%)',
      }} />

      <div className="absolute left-0 right-0 z-50 px-3 pt-3 pointer-events-none">
        <div className="h-[2px] w-full rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.22)' }}>
          <div className="h-full rounded-full transition-none" style={{ width: `${progress}%`, background: 'white' }} />
        </div>
      </div>
    </div>
  )
}
