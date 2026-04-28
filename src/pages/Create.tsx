import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { useLocation, useNavigate } from 'react-router-dom'
import { STATUS_BAR_H } from '../components/IOSStatusBar'
import { CREATE_SHEET_RADIUS_PX, PHONE_SHELL_MAX_W_PX, PHONE_SHELL_PAGE_GUTTER_PX } from '../constants/layout'
import { FEED_CARDS } from '../data'

export type CreateLocationState = { nearbyTags?: string[] }

const MODES = ['10m', '60s', '15s', 'PHOTO', 'TEXT'] as const

const GALLERY_THUMB =
  FEED_CARDS.find(c => !(c as { isEvent?: boolean }).isEvent)?.imageUrl ?? ''

function normalizeTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).map(t => t.trim())
}

const G = PHONE_SHELL_PAGE_GUTTER_PX

/** Spring sheet motion — TikTok-ish bottom-presented modal */
const sheetSpring = { type: 'spring' as const, damping: 32, stiffness: 400, mass: 0.88 }

export default function Create() {
  const navigate = useNavigate()
  const location = useLocation()
  const preset = useMemo(
    () => normalizeTags((location.state as CreateLocationState | null)?.nearbyTags),
    [location.key, JSON.stringify((location.state as CreateLocationState | null)?.nearbyTags)],
  )

  const [tags, setTags] = useState<string[]>(() => preset)
  const [modeIdx, setModeIdx] = useState(3)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [cameraReady, setCameraReady] = useState(false)

  useEffect(() => {
    setTags(preset)
  }, [preset])

  useEffect(() => {
    let stream: MediaStream | null = null
    ;(async () => {
      try {
        stream = await navigator.mediaDevices?.getUserMedia?.({
          video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 1280 } },
          audio: false,
        })
        if (!videoRef.current || !stream) return
        videoRef.current.srcObject = stream
        await videoRef.current.play().catch(() => {})
        setCameraReady(true)
      } catch {
        setCameraReady(false)
      }
    })()
    return () => {
      stream?.getTracks()?.forEach(t => t.stop())
    }
  }, [])

  const removeTag = (label: string) => setTags(t => t.filter(x => x !== label))

  return (
    <>
      {/* Black matte strip (0→status bar height) stays device chrome — Dynamic Island overlays it; sheet starts below */}
      <style>{`
        .cr-scroll::-webkit-scrollbar { display:none; }
        .cr-scroll { scrollbar-width:none; -ms-overflow-style:none; }
      `}</style>

      <motion.div
        className="fixed inset-x-0 z-[35] mx-auto flex min-h-0 flex-col overflow-hidden bg-neutral-950"
        style={{
          top: STATUS_BAR_H,
          bottom: 0,
          maxWidth: PHONE_SHELL_MAX_W_PX,
          borderTopLeftRadius: CREATE_SHEET_RADIUS_PX,
          borderTopRightRadius: CREATE_SHEET_RADIUS_PX,
          boxShadow: `
            0 -20px 64px rgba(0,0,0,0.55),
            0 -1px 0 rgba(255,255,255,0.06) inset`,
        }}
        initial={{ y: '108%' }}
        animate={{ y: 0 }}
        transition={sheetSpring}
      >
        {/* ── Preview layer ── */}
        <div className="absolute inset-0">
          {!cameraReady && <CameraFallback />}
          <video
            ref={videoRef}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${cameraReady ? 'opacity-100' : 'opacity-0'}`}
            playsInline
            muted
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 120% 95% at 50% -8%, transparent 42%, rgba(0,0,0,0.38) 100%), linear-gradient(to bottom, rgba(0,0,0,0.22) 0%, transparent 14%, transparent 62%, rgba(0,0,0,0.35) 100%)',
            }}
          />
          <div className="pointer-events-none absolute inset-0 opacity-[0.035] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIj48ZmVUdXJidWxlbmNlMjIgdHlwZT0iZnJhY3RhbE5vaXNlIiBiYXNlRnJlcXVlbmN5PSIwLjczIiBvY3RhdmVzPSIzIi8+PC9maWx0ZXI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiIGZpbHRlcj0idXJsKCNhKSIgb3BhY2l0eT0iMC4zNSIvPjwvc3ZnPg==')] mix-blend-overlay" />
        </div>

        {/* ── Header (below rounded edge — intentional padding, no duplicate safe-area) ── */}
        <div className="relative z-30 shrink-0 pt-[12px]" style={{ paddingLeft: G, paddingRight: G }}>
          <div className="relative flex items-start justify-between">
            <button
              type="button"
              aria-label="Close"
              className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full active:scale-[0.94]"
              style={{ backdropFilter: 'blur(14px)', background: 'rgba(12,14,22,0.44)', border: '1px solid rgba(255,255,255,0.06)' }}
              onClick={() => navigate(-1)}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.94)" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
            <button
              type="button"
              className="-mt-px flex min-h-[38px] w-[236px] max-w-[min(240px,calc(100%-96px))] shrink-0 items-center justify-center gap-[6px] rounded-full px-[17px] py-2 active:scale-[0.985]"
              style={{
                background: 'rgba(8,10,16,0.52)',
                backdropFilter: 'blur(18px)',
                WebkitBackdropFilter: 'blur(18px)',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 12px 36px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.08)',
                position: 'absolute',
                left: '50%',
                transform: 'translateX(-50%)',
              }}
            >
              <span className="text-[15px] leading-none" aria-hidden>🎵</span>
              <span className="text-[14px] font-semibold tracking-[0.015em] text-white">Add sound</span>
            </button>
            <button
              type="button"
              aria-label="Flip camera"
              className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full active:scale-[0.94]"
              style={{ backdropFilter: 'blur(14px)', background: 'rgba(12,14,22,0.44)', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <IconFlip />
            </button>
          </div>
        </div>

        {/* Nearby tags */}
        <div className="relative z-[31] shrink-0 pt-[10px] pb-[6px]" style={{ paddingLeft: G, paddingRight: G + 2 }}>
          <div className="cr-scroll flex flex-wrap gap-2 overflow-x-auto py-[2px]" style={{ WebkitOverflowScrolling: 'touch' }}>
            {tags.length === 0 && (
              <span
                className="flex-shrink-0 rounded-full px-3 py-2 text-[11px] font-medium text-white/40"
                style={{
                  background: 'rgba(6,8,14,0.45)',
                  border: '1px solid rgba(255,255,255,0.05)',
                  backdropFilter: 'blur(12px)',
                }}
              >
                No nearby tags · open from Pulse map for auto tags
              </span>
            )}
            {tags.map(tag => (
              <span
                key={tag}
                className="inline-flex flex-shrink-0 items-center gap-1 rounded-full border border-white/[0.11] pl-3 pr-[2px]"
                style={{ background: 'rgba(4,6,12,0.58)', backdropFilter: 'blur(14px)' }}
              >
                <span className="max-w-[160px] truncate text-[12px] font-semibold text-white/[0.95]">#{tag.replace(/^#/, '')}</span>
                <button
                  type="button"
                  aria-label={`Remove ${tag}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-white/45 transition hover:text-white active:scale-90"
                  onClick={() => removeTag(tag)}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Occupy space so bottom dock sits on the visual bottom of the sheet */}
        <div className="relative z-10 min-h-0 flex-1" aria-hidden />

        {/* Floating right rail — TikTok: flush to bezel; order Flash → AI Cast → Timer → Layout → Effects → ∨ */}
        <div className="pointer-events-none absolute right-[5px] top-[118px] z-30 bottom-[200px] flex flex-col items-end">
          <div className="pointer-events-auto flex flex-1 flex-col items-end justify-between gap-[15px] min-h-0">
            <div className="flex flex-col items-end gap-[15px]">
              <CircleTool label="Flash"><IconFlash /></CircleTool>

              <button
                type="button"
                className="pointer-events-auto relative w-[152px] rounded-[20px] border border-white/[0.12] px-2.5 py-2 text-left active:scale-[0.98]"
                style={{
                  background: 'rgba(255,255,255,0.11)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  boxShadow: '0 12px 36px rgba(0,0,0,0.35)',
                }}
              >
                <span className="absolute -left-0.5 -top-1.5 rounded-[3px] px-[5px] py-[1px] text-[7px] font-black tracking-[0.08em] text-black" style={{ background: 'linear-gradient(135deg,#2af0e8,#35d4ff)', boxShadow: '0 2px 8px rgba(42,240,232,0.35)' }}>
                  NEW
                </span>
                <div className="flex items-start gap-2 pt-1.5">
                  <div className="min-w-0 flex-1 pl-1">
                    <div className="text-[12px] font-bold leading-tight text-white">AI Cast</div>
                    <div className="text-[10px] font-medium leading-tight text-white/50">Seedance 2.0</div>
                  </div>
                  <div className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full border border-white/[0.15]" style={{ background: 'linear-gradient(145deg,#1a9e98,#0d4a4c)' }}>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7H8l-5 3v-3.4A8.5 8.5 0 0 1 4.1 4.1a8.38 8.38 0 0 1 3.8-.9H12a8.5 8.5 0 0 1 8.5 8.5z" stroke="rgba(255,255,255,0.95)" strokeWidth="1.6" strokeLinejoin="round" />
                      <circle cx="9" cy="11" r="1.1" fill="rgba(255,255,255,0.9)" />
                      <circle cx="13" cy="11" r="1.1" fill="rgba(255,255,255,0.9)" />
                    </svg>
                  </div>
                </div>
              </button>

              <CircleTool label="Timer"><IconTimer /></CircleTool>
              <CircleTool label="Layout"><IconGrid /></CircleTool>

              <div className="relative">
                <CircleTool label="Effects"><IconWand /></CircleTool>
                <span className="pointer-events-none absolute -bottom-px -right-px flex h-[17px] w-[17px] items-center justify-center rounded-full border border-white/22 text-[8px] font-black text-white" style={{ background: '#FE2C55', boxShadow: '0 2px 8px rgba(254,44,85,0.55)' }}>
                  ✓
                </span>
              </div>
            </div>
            <button
              type="button"
              aria-label="More tools"
              className="pointer-events-auto flex h-[39px] w-[39px] shrink-0 items-center justify-center rounded-full text-white/95 active:scale-90"
              style={{ background: 'rgba(0,0,0,0.34)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1"><path d="m6 9 6 6 6-6"/></svg>
            </button>
          </div>
        </div>

        {/* Bottom dock — light vignette only (ref: subtle, not a heavy blackout) */}
        <div className="relative z-[32] mt-auto flex shrink-0 flex-col">
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-0"
            style={{
              height: 130,
              background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.12) 55%, transparent 100%)',
            }}
          />

          <div
            className="relative z-[2] px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3"
            style={{ paddingLeft: G, paddingRight: G }}
          >
            <div className="cr-scroll -mx-1 flex gap-[22px] overflow-x-auto px-2 pb-3 pt-1" style={{ justifyContent: 'center', WebkitOverflowScrolling: 'touch' }}>
              {MODES.map((m, idx) => (
                <ModePill key={m} active={modeIdx === idx} onClick={() => setModeIdx(idx)} label={m} />
              ))}
            </div>

            {/* Shutter row — gallery | ring shutter | Fx | sticker */}
            <div className="mx-auto mb-6 flex items-center justify-between gap-2 px-2" style={{ maxWidth: 340 }}>
              <GalleryThumb />
              {/* Donut shutter: preview shows in ring gap */}
              <button
                type="button"
                aria-label="Capture"
                className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center active:scale-[0.93]"
              >
                <span
                  className="absolute rounded-full bg-transparent"
                  style={{
                    width: 72,
                    height: 72,
                    borderWidth: 5,
                    borderStyle: 'solid',
                    borderColor: '#ffffff',
                    background: 'transparent',
                    boxShadow: '0 18px 48px rgba(0,0,0,0.45)',
                  }}
                />
                <span
                  className="absolute left-1/2 top-1/2 size-[46px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-inner"
                />
              </button>

              <div className="flex w-[116px] items-center justify-end gap-[14px]">
                <button
                  type="button"
                  aria-label="Effects browser"
                  className="relative flex h-[49px] w-[49px] shrink-0 items-center justify-center rounded-full active:scale-95"
                  style={{
                    border: '1px solid rgba(255,255,255,0.12)',
                    background: 'linear-gradient(180deg,#1a2230,#0f121a)',
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden fill="rgba(255,255,255,0.85)"><rect x="6" y="10" rx="6" height="26" width="36" /></svg>
                  <div className="absolute inset-[7px_9px_auto_9px] h-[13px] rounded bg-white/16" />
                </button>

                <button
                  type="button"
                  aria-label="Stickers"
                  className="h-[52px] w-[52px] shrink-0 overflow-hidden rounded-full border border-white/[0.14] active:scale-95"
                  style={{ boxShadow: '0 14px 32px rgba(0,0,0,0.45)' }}
                >
                  <StickerPreview />
                </button>
              </div>
            </div>

            {/* POST | CREATE | LIVE */}
            <div
              className="relative border-t border-white/[0.06] pb-1 pt-1.5"
              style={{ marginLeft: -G, marginRight: -G, background: 'linear-gradient(to top, rgba(0,0,0,0.55), transparent)' }}
            >
              <div className="absolute bottom-[14px] z-10 rounded-full border border-white/25 p-[2px]" style={{ left: G + 2 }}>
                <img src={avatarSmall} alt="" className="block size-[40px] rounded-full object-cover" draggable={false} />
              </div>
              <nav className="flex items-center justify-center gap-[42px] py-[18px]" style={{ paddingLeft: G + 58, paddingRight: G + 22 }}>
                {(['POST', 'CREATE', 'LIVE'] as const).map(tab => {
                  const primary = tab === 'POST'
                  return (
                    <button key={tab} type="button" className="min-w-[56px] text-center uppercase transition-opacity active:opacity-90">
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: primary ? 800 : 500,
                          letterSpacing: '0.2em',
                          color: primary ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,0.29)',
                        }}
                      >
                        {tab}
                      </span>
                    </button>
                  )
                })}
              </nav>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  )
}

const avatarSmall = FEED_CARDS[0]?.avatar ?? ''

function CameraFallback() {
  return (
    <div className="absolute inset-0" style={{
      background: `
        radial-gradient(ellipse 92% 68% at 48% 18%, rgba(120,115,165,0.16) 0%, transparent 50%),
        radial-gradient(ellipse 130% 58% at 72% 100%, rgba(255,164,124,0.1) 0%, transparent 45%),
        linear-gradient(to bottom,#0c0e12 0%,#141922 42%, #0a0908 88%)
      `,
    }} />
  )
}

function GalleryThumb() {
  return (
    <button
      type="button"
      className="group relative shrink-0 overflow-hidden rounded-[16px] active:scale-[0.98]"
      aria-label="Open gallery"
      style={{
        width: 52,
        height: 52,
        border: '2.6px solid rgba(255,255,255,0.98)',
        boxShadow: '0 12px 28px rgba(0,0,0,0.42), inset 0 0 0 1px rgba(0,0,0,0.14)',
      }}
    >
      {GALLERY_THUMB ? (
        <img src={GALLERY_THUMB} alt="" draggable={false} className="h-full w-full object-cover transition group-active:brightness-90" />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-neutral-900 text-[8px] font-bold text-white/30">⋯</div>
      )}
    </button>
  )
}

function StickerPreview() {
  return (
    <svg viewBox="0 0 56 56" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="stk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffb8c9" /><stop offset="100%" stopColor="#7dd3fc" />
        </linearGradient>
      </defs>
      <ellipse cx="18" cy="44" rx="14" ry="5" fill="rgba(0,0,0,0.35)" />
      <circle cx="32" cy="22" r="18" fill="url(#stk)" opacity="0.95" stroke="rgba(255,255,255,0.25)" strokeWidth="1"/>
      <path d="M22 42 L34 42 L42 28 L28 38 Z" fill="#475569" opacity="0.9"/>
      <circle cx="30" cy="18" r="5" fill="#1e293b"/>
      <path d="M36 42 L52 42 L44 30 Z" fill="#fca5a5"/>
    </svg>
  )
}

function ModePill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex-shrink-0 snap-center whitespace-nowrap">
      <span
        className="inline-block px-[13px] py-[6px] text-[13px]"
        style={{
          fontWeight: 700,
          letterSpacing: '0.05em',
          borderRadius: 999,
          color: active ? '#000000' : 'rgba(255,255,255,0.72)',
          background: active ? '#ffffff' : 'transparent',
          boxShadow: active ? '0 8px 24px rgba(0,0,0,0.35)' : 'none',
        }}
      >
        {label}
      </span>
    </button>
  )
}

function CircleTool({ label, children }: { label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex flex-col items-center justify-center rounded-full border border-white/[0.09] shadow-[0_8px_22px_rgba(0,0,0,0.33)] backdrop-blur-md transition-transform bg-black/[0.28] active:scale-[0.95]"
      style={{ width: 44, height: 44 }}
    >
      {children}
    </button>
  )
}

function IconFlip() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.5 2v6h-6M2.5 22v-6h6" />
      <path d="M22 11.5A10 10 0 0 0 3.2 7.2M2 12.5a10 10 0 0 0 18.8 4.3" />
    </svg>
  )
}

function IconFlash() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="rgba(255,255,255,0.94)">
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
    </svg>
  )
}

function IconTimer() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="14" r="9" stroke="rgba(255,255,255,0.92)" strokeWidth="1.8" />
      <path d="M12 6V3 M9 3h6" stroke="rgba(255,255,255,0.92)" strokeWidth="1.8" />
      <path d="M12 14V10l4 4" stroke="rgba(255,255,255,0.92)" strokeWidth="1.82" strokeLinejoin="round" />
    </svg>
  )
}

function IconGrid() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.92)" strokeWidth="2" strokeLinecap="square">
      <path d="M3 13V3h8v10H3zM13 21V11h8v10h-8zM3 21v-6h10v6H3zM13 3h8v6h-8V3z" />
    </svg>
  )
}

/** Magic wand — TikTok effects / beautify slot */
function IconWand() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.95)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 4 5 5" />
      <path d="M6.71 21.71a3 3 0 0 1-.42-.93L4.8 17.76a4 4 0 1 1 4.94-6.24l-.28.28" />
      <path d="m10.71 17.71 4 4" />
      <circle cx="8.5" cy="8.5" r="1.2" fill="white" />
    </svg>
  )
}
