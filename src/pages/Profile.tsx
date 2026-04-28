import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../store'

// City Footprints — POIs the user has "collaborated" on
const FOOTPRINTS = [
  { id: 'glossier', emoji: '💄', name: 'Glossier SoHo', role: 'POV posted', color: '#f472b6', collab: 3 },
  { id: 'prince', emoji: '🍕', name: 'Prince St. Pizza', role: 'Chain joined', color: '#f97316', collab: 7 },
  { id: 'spring', emoji: '🎨', name: 'Spring Gallery', role: 'RSVP\'d', color: '#a78bfa', collab: 1 },
  { id: 'balthazar', emoji: '🥂', name: 'Balthazar', role: 'POV posted', color: '#34d399', collab: 2 },
]

// Clip thumbnails for the "Videos" tab grid
const MY_CLIPS = [
  { id: 1, img: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=200&h=356&fit=crop&q=80', views: '2.1k' },
  { id: 2, img: 'https://images.unsplash.com/photo-1567521464027-f127ff144326?w=200&h=356&fit=crop&q=80', views: '847' },
  { id: 3, img: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=356&fit=crop&q=80', views: '4.3k' },
  { id: 4, img: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=200&h=356&fit=crop&q=80', views: '993' },
  { id: 5, img: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=200&h=356&fit=crop&q=80', views: '1.7k' },
  { id: 6, img: 'https://images.unsplash.com/photo-1511556820780-d912e42b4980?w=200&h=356&fit=crop&q=80', views: '521' },
]

const TABS = [
  {
    id: 'videos',
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? 'white' : 'rgba(255,255,255,0.35)'} strokeWidth="1.7">
        <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
      </svg>
    ),
  },
  {
    id: 'pulse',
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? 'white' : 'rgba(255,255,255,0.35)'} strokeWidth="1.7" strokeLinecap="round">
        <rect x="3" y="4" width="18" height="18" rx="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
        <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>
      </svg>
    ),
  },
  {
    id: 'private',
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? 'white' : 'rgba(255,255,255,0.35)'} strokeWidth="1.7" strokeLinecap="round">
        <rect x="3" y="11" width="18" height="11" rx="2"/>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
      </svg>
    ),
  },
  {
    id: 'saved',
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? 'white' : 'rgba(255,255,255,0.35)'} strokeWidth="1.7" strokeLinecap="round">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
      </svg>
    ),
  },
  {
    id: 'liked',
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? 'white' : 'none'} stroke={active ? 'white' : 'rgba(255,255,255,0.35)'} strokeWidth="1.7">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
      </svg>
    ),
  },
]

export default function Profile() {
  const navigate = useNavigate()
  const { rsvpEvents } = useStore()
  const [activeTab, setActiveTab] = useState('videos')

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-black">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pb-2" style={{ paddingTop: 62 }}>
        {/* Add friend */}
        <button>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>
          </svg>
        </button>
        {/* Right icons */}
        <div className="flex items-center gap-5">
          <button>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
              <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4m0 0h18"/>
            </svg>
          </button>
          <button>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
            </svg>
          </button>
          <button>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-28">
        {/* Avatar + username */}
        <div className="flex flex-col items-center px-4 pt-2 pb-0">
          {/* Avatar */}
          <div className="relative mb-3">
            <div className="w-[96px] h-[96px] rounded-full overflow-hidden border border-white/15">
              <img
                src="https://images.unsplash.com/photo-1618333453296-9e35280fd6b1?w=96&h=96&fit=crop&q=80"
                className="w-full h-full object-cover"
                alt="avatar"
              />
            </div>
            <div className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#25F4EE] flex items-center justify-center border-2 border-black">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2.8">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </div>
          </div>

          {/* Username */}
          <div className="flex items-center gap-[6px] mb-[2px]">
            <span className="text-white font-bold text-[18px]">SoHo Explorer 🗺️</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2.2">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </div>
          <span className="text-white/45 text-[13px] mb-4">@soho.explorer</span>

          {/* Edit + Follow row */}
          <div className="flex gap-2 mb-4 w-full max-w-[300px]">
            <button className="flex-1 py-[8px] rounded-md border border-white/25 text-white text-[14px] font-semibold">Edit profile</button>
            <button className="px-4 py-[8px] rounded-md border border-white/25 text-white text-[14px] font-semibold">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
              </svg>
            </button>
          </div>

          {/* Stats */}
          <div className="flex mb-4" style={{ gap: 0 }}>
            <StatBlock n="47" label="Following" />
            <div className="w-px bg-white/10 my-1" />
            <StatBlock n="1.2k" label="Followers" />
            <div className="w-px bg-white/10 my-1" />
            <StatBlock n="3.4k" label="Likes" />
            <div className="w-px bg-white/10 my-1" />
            <StatBlock n={String(rsvpEvents.length)} label="Upcoming" highlight={rsvpEvents.length > 0} />
          </div>

          {/* Bio chips */}
          <div className="flex gap-2 mb-5">
            <button className="px-4 py-[5px] rounded-full border border-white/18 text-white/55 text-[13px]">+ Add bio</button>
            <button className="px-4 py-[5px] rounded-full border border-white/18 text-white/55 text-[13px]">+ Add college</button>
          </div>
        </div>

        {/* ── City Footprints ── */}
        <div className="mb-1">
          <div className="flex items-center gap-2 px-4 mb-2">
            <span className="w-[5px] h-[5px] rounded-full bg-[#25F4EE] animate-pulse" />
            <span className="text-white/60 text-[12px] font-semibold uppercase tracking-widest">City Footprints</span>
          </div>
          <div className="flex gap-3 overflow-x-auto px-4 pb-1" style={{ scrollbarWidth: 'none' }}>
            {FOOTPRINTS.map((fp) => (
              <div key={fp.id} className="flex-shrink-0 flex flex-col items-center gap-[5px]">
                <div
                  className="w-[58px] h-[58px] rounded-xl flex items-center justify-center text-[24px] relative"
                  style={{ background: `${fp.color}18`, border: `1.5px solid ${fp.color}40` }}
                >
                  {fp.emoji}
                  {fp.collab > 1 && (
                    <span
                      className="absolute -top-[3px] -right-[3px] text-white text-[8px] font-black rounded-full flex items-center justify-center"
                      style={{ background: fp.color, width: 16, height: 16 }}
                    >
                      {fp.collab}
                    </span>
                  )}
                </div>
                <span className="text-white/80 text-[10px] font-medium text-center max-w-[62px] leading-tight">{fp.name}</span>
                <span className="text-white/35 text-[9px]">{fp.role}</span>
              </div>
            ))}
            {/* Explore more */}
            <div className="flex-shrink-0 flex flex-col items-center gap-[5px]">
              <button
                onClick={() => navigate('/')}
                className="w-[58px] h-[58px] rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1.5px dashed rgba(255,255,255,0.15)' }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
              </button>
              <span className="text-white/30 text-[10px]">Explore</span>
            </div>
          </div>
        </div>

        {/* ── Tab bar ── */}
        <div className="flex border-b border-white/10 mt-2">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex-1 flex flex-col items-center py-[10px] relative"
              >
                {tab.icon(isActive)}
                {/* Pulse badge on calendar tab */}
                {tab.id === 'pulse' && rsvpEvents.length > 0 && (
                  <span
                    className="absolute top-[6px] right-[18%] rounded-full flex items-center justify-center text-white"
                    style={{ background: '#FE2C55', width: 14, height: 14, fontSize: 8, fontWeight: 800 }}
                  >
                    {rsvpEvents.length}
                  </span>
                )}
                {isActive && (
                  <span className="absolute bottom-0 left-[20%] right-[20%] h-[1.5px] bg-white rounded-full" />
                )}
              </button>
            )
          })}
        </div>

        {/* ── Tab content ── */}
        <AnimatePresence mode="wait">
          {activeTab === 'videos' && (
            <motion.div
              key="videos"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {/* Story "expired" banner — TikTok style */}
              <div className="flex items-center justify-between px-3 py-2 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.8" strokeLinecap="round">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="16 12 12 8 8 12"/>
                    <line x1="12" y1="16" x2="12" y2="8"/>
                  </svg>
                  <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)' }}>View expired Stories in "Your private videos"</span>
                </div>
                <button style={{ color: 'rgba(255,255,255,0.3)' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-[1px] bg-[#0a0a0a]">
                {MY_CLIPS.map((clip) => (
                  <div key={clip.id} className="relative" style={{ aspectRatio: '9/16' }}>
                    <img src={clip.img} className="w-full h-full object-cover" />
                    <div className="absolute bottom-[5px] left-[5px] flex items-center gap-1">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="rgba(255,255,255,0.85)">
                        <polygon points="5 3 19 12 5 21 5 3"/>
                      </svg>
                      <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.85)', fontWeight: 600 }}>{clip.views}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'pulse' && (
            <motion.div
              key="pulse"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="px-4 py-4"
            >
              {/* Upcoming Pulse header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-white font-bold text-[16px]">Upcoming Pulse</div>
                  <div className="text-white/40 text-[12px] mt-[1px]">Your confirmed events & plans</div>
                </div>
                <div className="flex items-center gap-1 px-3 py-[5px] rounded-full" style={{ background: 'rgba(37,244,238,0.1)', border: '1px solid rgba(37,244,238,0.2)' }}>
                  <span className="w-[5px] h-[5px] rounded-full bg-[#25F4EE] animate-pulse" />
                  <span style={{ fontSize: 11, color: '#25F4EE', fontWeight: 700 }}>LIVE</span>
                </div>
              </div>

              {/* Calendar week strip */}
              <CalendarStrip hasEvent={rsvpEvents.length > 0} />

              {/* Events */}
              <div className="mt-4 space-y-3">
                {rsvpEvents.length === 0 ? (
                  <EmptyState onExplore={() => navigate('/')} />
                ) : (
                  rsvpEvents.map((event, i) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08 }}
                      className="rounded-2xl overflow-hidden p-4 relative"
                      style={{
                        background: 'linear-gradient(135deg,#1e1035 0%,#2d1b69 60%,#0e1628 100%)',
                        border: '1px solid rgba(167,139,250,0.3)',
                      }}
                    >
                      <div className="absolute inset-0 pointer-events-none opacity-20" style={{ background: 'radial-gradient(ellipse at 15% 50%,#a78bfa,transparent 65%)' }} />
                      <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-[6px]">
                          <span className="text-[9px] font-black bg-violet-500 text-white px-2 py-[2px] rounded uppercase tracking-wider">Confirmed</span>
                          <span className="w-[5px] h-[5px] rounded-full bg-green-400 animate-pulse" />
                          <span className="text-white/35 text-[10px] ml-auto">{event.date}</span>
                        </div>
                        <div className="text-white font-bold text-[16px] leading-tight mb-[3px]">{event.title}</div>
                        <div className="text-white/50 text-[12px]">🕐 {event.time} &nbsp;·&nbsp; 📍 {event.location}</div>
                        <div className="flex items-center gap-1.5 mt-3">
                          <div className="flex -space-x-1.5">
                            {['👨','👩','🧑','👦'].map((e, j) => (
                              <div key={j} className="w-5 h-5 rounded-full bg-white/10 border border-black flex items-center justify-center text-[10px]">{e}</div>
                            ))}
                          </div>
                          <span className="text-white/45 text-[11px]">+ {event.friendCount} friends going</span>
                          <button className="ml-auto px-3 py-[4px] rounded-lg text-[11px] font-bold text-white" style={{ background: 'rgba(167,139,250,0.25)', border: '1px solid rgba(167,139,250,0.35)' }}>
                            View details
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Past Pulses */}
              <div className="mt-6">
                <div className="text-white/40 text-[12px] font-semibold uppercase tracking-widest mb-3">Past Pulses</div>
                <div className="space-y-2">
                  {[
                    { title: 'Glossier Beauty Night', date: 'Apr 19', emoji: '💄' },
                    { title: 'Prince St. Pizza Collab', date: 'Apr 12', emoji: '🍕' },
                    { title: 'SoHo Art Walk', date: 'Apr 5', emoji: '🎨' },
                  ].map((p) => (
                    <div key={p.title} className="flex items-center gap-3 py-2 px-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
                      <div className="text-[20px]">{p.emoji}</div>
                      <div className="flex-1 min-w-0">
                        <div className="text-white/70 text-[13px] font-medium">{p.title}</div>
                        <div className="text-white/30 text-[11px]">{p.date}</div>
                      </div>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2">
                        <polyline points="9 18 15 12 9 6"/>
                      </svg>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {(activeTab === 'private' || activeTab === 'saved' || activeTab === 'liked') && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center py-16 gap-3"
            >
              <div className="text-5xl mb-1">
                {activeTab === 'private' ? '🔒' : activeTab === 'saved' ? '🔖' : '♡'}
              </div>
              <div className="text-white/45 text-[14px] font-medium">
                {activeTab === 'private' ? 'Your private videos' : activeTab === 'saved' ? 'Saved content' : 'Liked videos'}
              </div>
              <div className="text-white/25 text-[12px]">Only visible to you</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// ── Calendar strip ─────────────────────────────────────────────────────────
function CalendarStrip({ hasEvent }: { hasEvent: boolean }) {
  const today = new Date()
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
  const todayIdx = today.getDay()

  // Build 7-day row centered on today
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - todayIdx + i)
    return { label: days[i], date: d.getDate(), isToday: i === todayIdx }
  })

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
      {/* Month header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07]">
        <span className="text-white font-semibold text-[14px]">
          {today.toLocaleString('default', { month: 'long', year: 'numeric' })}
        </span>
        <div className="flex gap-3">
          <button style={{ color: 'rgba(255,255,255,0.3)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <button style={{ color: 'rgba(255,255,255,0.3)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      </div>
      {/* Day strip */}
      <div className="flex justify-between px-3 py-3">
        {week.map((day, i) => {
          const hasEventDay = hasEvent && day.isToday
          return (
            <div key={i} className="flex flex-col items-center gap-1" style={{ minWidth: 32 }}>
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', fontWeight: 500 }}>{day.label}</span>
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center relative"
                style={{
                  background: day.isToday ? (hasEventDay ? 'linear-gradient(135deg,#7c3aed,#a855f7)' : '#FE2C55') : 'transparent',
                }}
              >
                <span style={{ fontSize: 13, fontWeight: day.isToday ? 700 : 400, color: day.isToday ? 'white' : 'rgba(255,255,255,0.55)' }}>
                  {day.date}
                </span>
                {hasEventDay && (
                  <span className="absolute -bottom-[2px] w-[4px] h-[4px] rounded-full bg-[#a78bfa]" />
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function StatBlock({ n, label, highlight }: { n: string; label: string; highlight?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-[2px] px-6">
      <span className={`font-bold text-[17px] ${highlight ? 'text-[#25F4EE]' : 'text-white'}`}>{n}</span>
      <span className="text-white/45 text-[12px]">{label}</span>
    </div>
  )
}

function EmptyState({ onExplore }: { onExplore: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <div className="text-5xl">📅</div>
      <div className="text-white/50 text-[14px] font-medium">No upcoming pulses</div>
      <div className="text-white/25 text-[12px]">RSVP to events in your local feed</div>
      <button
        onClick={onExplore}
        className="mt-2 px-6 py-2.5 rounded-full text-[14px] font-bold text-white"
        style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)' }}
      >
        Explore Local
      </button>
    </div>
  )
}
