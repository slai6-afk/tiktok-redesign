import { useState, useEffect } from 'react'
import { PHONE_SHELL_MAX_W_PX } from '../constants/layout'

function fmt(d: Date) {
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}

function SignalBars() {
  return (
    <svg width="17" height="12" viewBox="0 0 17 12" fill="white">
      <rect x="0"   y="8"   width="3" height="4"  rx="1" />
      <rect x="4.5" y="5.5" width="3" height="6.5" rx="1" />
      <rect x="9"   y="3"   width="3" height="9"  rx="1" />
      <rect x="13.5" y="0"  width="3" height="12" rx="1" />
    </svg>
  )
}

function WifiIcon() {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
      <circle cx="8" cy="11" r="1.5" fill="white" />
      <path d="M4.2 7.5 Q8 3.8 11.8 7.5" stroke="white" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <path d="M1.5 5 Q8 -0.5 14.5 5" stroke="white" strokeWidth="1.4" strokeLinecap="round" fill="none" />
    </svg>
  )
}

function BatteryIcon() {
  return (
    <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
      {/* Outline */}
      <rect x="0.5" y="0.5" width="22" height="12" rx="3.5" stroke="white" strokeOpacity="0.35" />
      {/* Terminal nub */}
      <path d="M23.5 4.5 C24.5 4.5 25 5 25 6.5 C25 8 24.5 8.5 23.5 8.5" stroke="white" strokeOpacity="0.4" strokeWidth="1" fill="none" />
      {/* Fill ~80% */}
      <rect x="2" y="2" width="17" height="9" rx="2.5" fill="white" />
    </svg>
  )
}

/** Fixed iOS-style status bar overlay. Renders over all content, pointer-events:none. */
export default function IOSStatusBar() {
  const [time, setTime] = useState(() => fmt(new Date()))

  useEffect(() => {
    const id = setInterval(() => setTime(fmt(new Date())), 15_000)
    return () => clearInterval(id)
  }, [])

  return (
    <>
      {/* ── Status bar ── */}
      <div
        className="fixed top-0 z-[9999] pointer-events-none"
        style={{ left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: PHONE_SHELL_MAX_W_PX, height: 54 }}
      >
        {/* Dynamic Island pill */}
        <div style={{
          position: 'absolute',
          top: 10,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 120,
          height: 34,
          background: '#000',
          borderRadius: 22,
          zIndex: 1,
        }} />

        {/* Time — left */}
        <div style={{ position: 'absolute', left: 22, bottom: 9 }}>
          <span style={{
            fontSize: 15,
            fontWeight: 600,
            color: 'white',
            letterSpacing: '-0.3px',
            lineHeight: 1,
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
          }}>
            {time}
          </span>
        </div>

        {/* Icons — right */}
        <div style={{ position: 'absolute', right: 18, bottom: 9, display: 'flex', alignItems: 'center', gap: 6 }}>
          <SignalBars />
          <WifiIcon />
          <BatteryIcon />
        </div>
      </div>

      {/* ── Home indicator ── */}
      <div
        className="fixed bottom-0 z-[9999] pointer-events-none flex justify-center items-end"
        style={{ left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: PHONE_SHELL_MAX_W_PX, height: 34, paddingBottom: 8 }}
      >
        <div style={{ width: 134, height: 5, background: 'rgba(255,255,255,0.55)', borderRadius: 3 }} />
      </div>
    </>
  )
}

/**
 * Approx. height of the non-interactive **top chrome** (clock + island cutout).
 * Immersive flows like Create should start full-bleed *below* this so the Dynamic Island stays in the matte header,
 * matching native “sheet pinned under status bar” behavior without duplicating Safe Area APIs in every screen.
 */
export const STATUS_BAR_H = 54
/** How many px the home indicator occupies at the bottom */
export const HOME_BAR_H = 34
