import { useEffect, useRef } from 'react'
import { useStore } from '../store'

const TABS = ['STEM', 'Explore', 'Local', 'Following', 'Shop', 'For You']

export default function TopNav() {
  const { activeTab, setActiveTab } = useStore()
  const scrollRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef<HTMLButtonElement>(null)

  // Scroll active tab into view on mount + when tab changes
  useEffect(() => {
    activeRef.current?.scrollIntoView({ inline: 'center', behavior: 'smooth', block: 'nearest' })
  }, [activeTab])

  return (
    <div className="sticky top-0 z-30 bg-black" style={{ paddingTop: 54 }}>
      <div className="flex items-center" style={{ height: 44 }}>

        {/* LIVE badge — TV icon + text in white-border box */}
        <button
          className="flex-shrink-0 pl-2 pr-1 flex items-center"
          onClick={() => setActiveTab('LIVE')}
        >
          <div className="flex items-center gap-[3px] border border-white rounded-[3px]" style={{ padding: '3px 5px 2px 4px' }}>
            <svg width="13" height="11" viewBox="0 0 22 17" fill="none">
              <rect x="1.5" y="5" width="19" height="11" rx="2" stroke="white" strokeWidth="1.9"/>
              <path d="M7 5L11 1.5L15 5" stroke="white" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/>
              <line x1="8" y1="13" x2="10" y2="13" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
            <span style={{ fontSize: 10, fontWeight: 800, color: '#fff', letterSpacing: '0.04em', lineHeight: 1 }}>LIVE</span>
          </div>
        </button>

        {/* Thin vertical divider after LIVE */}
        <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.2)', flexShrink: 0, marginRight: 2 }} />

        {/* Scrollable tabs */}
        <div
          ref={scrollRef}
          className="flex items-center overflow-x-auto"
          style={{ flex: '1 1 0', minWidth: 0, scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' } as React.CSSProperties}
        >
          {TABS.map((tab) => {
            const active = activeTab === tab
            return (
              <button
                key={tab}
                ref={active ? activeRef : undefined}
                onClick={() => setActiveTab(tab)}
                className="flex-shrink-0 flex flex-col items-center justify-center relative"
                style={{ padding: '0 8px', height: 44 }}
              >
                <span style={{
                  fontSize: active ? 15 : 13,
                  fontWeight: active ? 700 : 400,
                  color: active ? '#fff' : 'rgba(255,255,255,0.5)',
                  lineHeight: 1,
                  letterSpacing: active ? '-0.01em' : '0',
                  whiteSpace: 'nowrap',
                }}>
                  {tab}
                </span>
                {active && (
                  <span style={{
                    position: 'absolute', bottom: 0,
                    left: '50%', transform: 'translateX(-50%)',
                    width: 20, height: 2,
                    borderRadius: 2, background: '#fff',
                  }} />
                )}
              </button>
            )
          })}
        </div>

        {/* Right icons — circle-right-arrow + search */}
        <div className="flex items-center flex-shrink-0" style={{ gap: 10, paddingRight: 10 }}>
          {/* Cast / broadcast icon */}
          <button className="flex items-center justify-center" style={{ width: 24, height: 24 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.9" strokeLinecap="round">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
          {/* Search */}
          <button className="flex items-center justify-center" style={{ width: 24, height: 24 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.1" strokeLinecap="round">
              <circle cx="10.5" cy="10.5" r="7.5"/>
              <path d="m21 21-5-5"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
