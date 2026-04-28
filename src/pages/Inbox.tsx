import { motion } from 'framer-motion'
import { useStore } from '../store'

const NOTIFICATIONS = [
  {
    id: 'rsvp',
    type: 'rsvp',
    icon: '🎉',
    bg: 'linear-gradient(135deg,#7c3aed,#a855f7)',
    title: 'RSVP Confirmed!',
    body: 'See you at SoHo Fashion Pop-up tonight 🎨',
    time: 'Just now',
    dot: true,
  },
  {
    id: 'chain',
    type: 'chain',
    icon: '🎬',
    bg: 'linear-gradient(135deg,#0891b2,#06b6d4)',
    title: 'New POV Added',
    body: '@alex.nyc joined the "SoHo Pulse Chain" 🎨',
    time: '3m',
    dot: true,
  },
  {
    id: 'activity',
    type: 'activity',
    icon: '❤️',
    bg: 'linear-gradient(135deg,#e11d48,#fb7185)',
    title: 'Activity',
    body: 'sophianyc, foodie.soho and 8 others liked your clip',
    time: '12m',
    dot: false,
  },
  {
    id: 'pulse',
    type: 'pulse',
    icon: '🔥',
    bg: 'linear-gradient(135deg,#ea580c,#f97316)',
    title: 'Prince St. Pizza is buzzing',
    body: '124 people vibing there right now — join the Pulse!',
    time: '24m',
    dot: false,
  },
  {
    id: 'followers',
    type: 'followers',
    icon: '👤',
    bg: 'linear-gradient(135deg,#1d4ed8,#3b82f6)',
    title: 'New followers',
    body: 'See your new followers here.',
    time: '1h',
    dot: false,
  },
  {
    id: 'clip',
    type: 'clip',
    icon: '✨',
    bg: 'linear-gradient(135deg,#059669,#34d399)',
    title: 'Your clip went live!',
    body: 'Your Glossier haul was added to the SoHo beauty Pulse',
    time: '2h',
    dot: false,
  },
  {
    id: 'tako',
    type: 'system',
    icon: '🤖',
    bg: 'linear-gradient(135deg,#374151,#6b7280)',
    title: 'City Pulse AI',
    body: 'Top spots for tonight: Spring St. Gallery & Ear Inn',
    time: '3h',
    dot: false,
  },
]

const SUGGESTED = [
  { user: 'soho.vibes', subtitle: 'From your contacts', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=48&h=48&fit=crop&q=80' },
  { user: 'nyc.foodcritic', subtitle: 'Popular in SoHo', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=48&h=48&fit=crop&q=80' },
]

export default function Inbox() {
  const { rsvpEvents } = useStore()

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-black pb-28">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pb-2" style={{ paddingTop: 62 }}>
        <button>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>
          </svg>
        </button>

        <button className="flex items-center gap-1.5">
          <span className="text-white font-bold text-[17px]">Inbox</span>
          <div className="w-5 h-5 rounded-full bg-[#2a2a2a] flex items-center justify-center">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </div>
        </button>

        <button>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
            <circle cx="10.5" cy="10.5" r="7.5"/><path d="m21 21-5-5"/>
          </svg>
        </button>
      </div>

      {/* Story row */}
      <div className="flex gap-3 px-4 py-3">
        {/* Create story */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="relative w-[60px] h-[60px] rounded-full overflow-hidden border-2 border-dashed" style={{ borderColor: 'rgba(255,255,255,0.2)' }}>
            <img src="https://images.unsplash.com/photo-1618333453296-9e35280fd6b1?w=60&h=60&fit=crop&q=80" className="w-full h-full object-cover opacity-60" />
            <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-[#FE2C55] flex items-center justify-center border-2 border-black">
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </div>
          </div>
          <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>Create</span>
        </div>

        {/* Widget */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="w-[60px] h-[60px] rounded-full bg-[#1a1a1a] flex items-center justify-center border border-white/10">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.6">
              <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
              <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
            </svg>
          </div>
          <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>+ Widget</span>
        </div>
      </div>

      {/* RSVP Pulse banner (if user has events) */}
      {rsvpEvents.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mb-3 rounded-2xl overflow-hidden p-4 relative"
          style={{ background: 'linear-gradient(135deg,#1e1035,#2d1b69)', border: '1px solid rgba(167,139,250,0.3)' }}
        >
          <div className="absolute inset-0 opacity-20" style={{ background: 'radial-gradient(ellipse at 20% 50%,#a78bfa,transparent 70%)' }} />
          <div className="relative flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[9px] font-black bg-violet-500 text-white px-2 py-[2px] rounded uppercase tracking-wide">Confirmed</span>
                <span className="w-[5px] h-[5px] rounded-full bg-green-400 animate-pulse" />
              </div>
              <div className="text-white font-bold text-[14px]">You're going: {rsvpEvents[0].title}</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 2 }}>📅 {rsvpEvents[0].date} · {rsvpEvents[0].time}</div>
            </div>
            <div className="text-3xl">🎉</div>
          </div>
        </motion.div>
      )}

      {/* Notifications list */}
      <div className="flex-1">
        {NOTIFICATIONS.map((n, i) => (
          <motion.button
            key={n.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04 }}
            className="w-full flex items-center gap-3 px-4 py-3 active:bg-white/5 transition-colors"
          >
            {/* Icon circle */}
            <div className="relative flex-shrink-0">
              <div className="w-[50px] h-[50px] rounded-full flex items-center justify-center text-[22px]" style={{ background: n.bg }}>
                {n.icon}
              </div>
              {n.dot && (
                <span className="absolute top-0 right-0 w-[10px] h-[10px] rounded-full bg-[#FE2C55] border-2 border-black" />
              )}
            </div>

            {/* Text */}
            <div className="flex-1 text-left min-w-0">
              <div className="text-white font-semibold text-[14px] leading-tight">{n.title}</div>
              <div className="text-[12px] leading-relaxed mt-[2px] truncate" style={{ color: 'rgba(255,255,255,0.5)' }}>{n.body}</div>
            </div>

            {/* Time */}
            <span className="flex-shrink-0 text-[11px]" style={{ color: 'rgba(255,255,255,0.28)' }}>{n.time}</span>
          </motion.button>
        ))}

        {/* Suggested accounts */}
        <div className="px-4 pt-5 pb-2">
          <div className="flex items-center gap-1.5 mb-3">
            <span className="text-white font-bold text-[14px]">Suggested accounts</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </div>

          {SUGGESTED.map((s) => (
            <div key={s.user} className="flex items-center gap-3 py-2.5">
              <img src={s.avatar} className="w-[46px] h-[46px] rounded-full object-cover border border-white/10" />
              <div className="flex-1 min-w-0">
                <div className="text-white font-semibold text-[14px]">{s.user}</div>
                <div className="text-[12px]" style={{ color: 'rgba(255,255,255,0.4)' }}>{s.subtitle}</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="px-5 py-[7px] rounded-md text-[13px] font-bold text-white"
                  style={{ background: '#FE2C55' }}
                >
                  Follow
                </button>
                <button style={{ color: 'rgba(255,255,255,0.3)' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
