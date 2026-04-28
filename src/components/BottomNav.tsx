import { useNavigate, useLocation } from 'react-router-dom'
import { PHONE_SHELL_MAX_W_PX } from '../constants/layout'
import { useStore } from '../store'

export default function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { rsvpEvents } = useStore()

  if (pathname.startsWith('/poi/') || pathname === '/create') return null

  const isHome = pathname === '/'
  const isInbox = pathname === '/inbox'
  const isProfile = pathname === '/profile'
  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 mx-auto"
      style={{ maxWidth: PHONE_SHELL_MAX_W_PX, background: '#000', borderTop: '0.5px solid rgba(255,255,255,0.1)' }}
    >
      <div
        className="flex items-center justify-around"
        style={{ paddingTop: 8, paddingBottom: 34, paddingLeft: 4, paddingRight: 4 }}
      >
        {/* Home */}
        <NavBtn
          icon={
            <svg width="25" height="25" viewBox="0 0 24 24" fill={isHome ? 'white' : 'none'} stroke="white" strokeWidth={isHome ? 0 : 1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              {isHome && <polyline points="9 22 9 12 15 12 15 22" stroke="#000" strokeWidth="1.6" fill="none"/>}
              {!isHome && <polyline points="9 22 9 12 15 12 15 22"/>}
            </svg>
          }
          label="Home" active={isHome} onClick={() => navigate('/')}
        />

        {/* Friends */}
        <NavBtn
          icon={
            <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          }
          label="Friends" active={false} onClick={() => {}}
        />

        {/* Create — TikTok pill */}
        <button
          type="button"
          onClick={() => navigate('/create')}
          aria-label="Create"
          style={{ position: 'relative', width: 50, height: 30, flexShrink: 0 }}
        >
          <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 40, background: '#25F4EE', borderRadius: 6 }} />
          <span style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 40, background: '#FE2C55', borderRadius: 6 }} />
          <span
            style={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              top: 0,
              bottom: 0,
              width: 36,
              background: '#000',
              borderRadius: 6,
              zIndex: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          </span>
        </button>

        {/* Inbox */}
        <NavBtn
          icon={
            <div className="relative">
              <svg width="25" height="25" viewBox="0 0 24 24" fill={isInbox ? 'white' : 'none'} stroke="white" strokeWidth="1.8" strokeLinecap="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              <span
                className="absolute -top-[3px] -right-[5px] rounded-full flex items-center justify-center text-white"
                style={{ background: '#FE2C55', width: 14, height: 14, fontSize: 8, fontWeight: 800, display: rsvpEvents.length > 0 ? 'flex' : 'none' }}
              >
                {rsvpEvents.length}
              </span>
            </div>
          }
          label="Inbox" active={isInbox} onClick={() => navigate('/inbox')}
        />

        {/* Profile */}
        <NavBtn
          icon={
            <svg width="25" height="25" viewBox="0 0 24 24" fill={isProfile ? 'white' : 'none'} stroke="white" strokeWidth="1.8" strokeLinecap="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          }
          label="Profile" active={isProfile} onClick={() => navigate('/profile')}
        />
      </div>
    </div>
  )
}

function NavBtn({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center" style={{ gap: 3, minWidth: 50 }}>
      {icon}
      <span style={{ fontSize: 10, lineHeight: 1, color: active ? '#fff' : 'rgba(255,255,255,0.45)', fontWeight: active ? 600 : 400 }}>
        {label}
      </span>
    </button>
  )
}
