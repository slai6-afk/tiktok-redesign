import { useEffect, useState, type ReactNode } from 'react'
import { IPHONE_16_APP_HEIGHT_PX, PHONE_SHELL_MAX_W_PX } from '../constants/layout'

const R = 52

/**
 * Locks the product to a **393×852 px** iPhone 16–class canvas, centered on the viewport.
 * The whole shell is **uniformly scaled down** when the window is smaller; layout never “stretches”
 * with browser width — reflow is disabled by design.
 *
 * `position:fixed` descendants (status bar, overlays) are contained by this layer’s transform.
 */
export default function DeviceShell({ children, leftRail }: { children: ReactNode; leftRail?: ReactNode }) {
  const [scale, setScale] = useState(1)
  const [vw, setVw] = useState(0)

  useEffect(() => {
    const fit = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const s = Math.min(vw / PHONE_SHELL_MAX_W_PX, vh / IPHONE_16_APP_HEIGHT_PX, 1)
      setScale(Number(s.toFixed(4)))
      setVw(vw)
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  const showRail = !!leftRail && vw >= 1120

  return (
    <div
      className="fixed inset-0 z-0 flex items-center justify-center overflow-hidden"
      style={{ background: 'radial-gradient(ellipse 80% 70% at 50% 45%, #2a2a2e 0%, #0f0f11 55%, #09090b 100%)' }}
    >
      <div className="flex items-center justify-center gap-6 px-6 w-full max-w-[1600px]">
        {showRail && (
          <div
            className="z-10 shrink-0"
            style={{ width: 560, height: 400 }}
          >
            {leftRail}
          </div>
        )}

        <div
          className="relative shrink-0"
          style={{
            width: PHONE_SHELL_MAX_W_PX,
            height: IPHONE_16_APP_HEIGHT_PX,
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
          }}
        >
          <div
            className="relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-black"
            style={{
              borderRadius: R,
              boxShadow:
                '0 32px 96px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.07), inset 0 0 0 1px rgba(255,255,255,0.04)',
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
