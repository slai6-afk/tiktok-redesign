import { motion, AnimatePresence } from 'framer-motion'
import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { MAP_BUBBLES, POI_DETAILS } from '../data'

type Bubble = (typeof MAP_BUBBLES)[number]

interface Props {
  bubble: Bubble
  pingTarget: string | null
  pingDone: string | null
  onPing: () => void
  onClose: () => void
}

type Clip = { img: string; user: string; likes: number; isEvent?: boolean }

// Collaborative clips per POI — real photos, 8–10 per location
const POI_CLIPS: Record<string, Clip[]> = {
  museum: [
    { img: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=200&h=356&fit=crop&q=80', user: 'art.wanderer', likes: 3400, isEvent: true },
    { img: 'https://images.unsplash.com/photo-1531913223931-b0d3198229ee?w=200&h=356&fit=crop&q=80', user: 'gallery.hop', likes: 1200, isEvent: true },
    { img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&h=356&fit=crop&q=80', user: 'soho.culture', likes: 892, isEvent: true },
    { img: 'https://images.unsplash.com/photo-1536924430914-91f9e2041b83?w=200&h=356&fit=crop&q=80', user: 'nyc.artwalker', likes: 445 },
    { img: 'https://images.unsplash.com/photo-1577083552431-6e5fd01988ec?w=200&h=356&fit=crop&q=80', user: 'basquiat.fan', likes: 2100, isEvent: true },
    { img: 'https://images.unsplash.com/photo-1549289524-06cf8837ace5?w=200&h=356&fit=crop&q=80', user: 'soho.galleries', likes: 788 },
    { img: 'https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=200&h=356&fit=crop&q=80', user: 'openingnight_', likes: 621 },
    { img: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=200&h=356&fit=crop&q=80', user: 'canvaswalk', likes: 410 },
  ],
  glossier: [
    { img: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=200&h=356&fit=crop&q=80', user: 'sophianyc', likes: 512, isEvent: true },
    { img: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=200&h=356&fit=crop&q=80', user: 'nycbeauty', likes: 341, isEvent: true },
    { img: 'https://images.unsplash.com/photo-1583241475880-083f84372725?w=200&h=356&fit=crop&q=80', user: 'soho.girl', likes: 276 },
    { img: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=200&h=356&fit=crop&q=80', user: 'makeup.moves', likes: 188, isEvent: true },
    { img: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200&h=356&fit=crop&q=80', user: 'glossierhaul_', likes: 924 },
    { img: 'https://images.unsplash.com/photo-1519058082700-08a704d630c3?w=200&h=356&fit=crop&q=80', user: 'cloudpaint.fan', likes: 739 },
    { img: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&h=356&fit=crop&q=80', user: 'skincare.nyc', likes: 413 },
    { img: 'https://images.unsplash.com/photo-1502764613149-7f1d229e230f?w=200&h=356&fit=crop&q=80', user: 'mercer.st_', likes: 288 },
  ],
  sandro: [
    { img: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=200&h=356&fit=crop&q=80', user: 'streetstyle.nyc', likes: 847, isEvent: true },
    { img: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=200&h=356&fit=crop&q=80', user: 'fashionrun', likes: 590, isEvent: true },
    { img: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=200&h=356&fit=crop&q=80', user: 'sampleking', likes: 412, isEvent: true },
    { img: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=200&h=356&fit=crop&q=80', user: 'ari.lens', likes: 230 },
    { img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=200&h=356&fit=crop&q=80', user: 'fitcheck.nyc', likes: 1130, isEvent: true },
    { img: 'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=200&h=356&fit=crop&q=80', user: 'samplesalequeen', likes: 662 },
    { img: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=356&fit=crop&q=80', user: 'soho.fashion_', likes: 389 },
    { img: 'https://images.unsplash.com/photo-1506863530036-1efeddc69082?w=200&h=356&fit=crop&q=80', user: 'princestreet_', likes: 210 },
  ],
  princest: [
    { img: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&h=356&fit=crop&q=80', user: 'foodie.soho', likes: 1200 },
    { img: 'https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=200&h=356&fit=crop&q=80', user: 'nycfoodcritic', likes: 743 },
    { img: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=200&h=356&fit=crop&q=80', user: 'pizza.nyc', likes: 509 },
    { img: 'https://images.unsplash.com/photo-1511689660979-10d2b1eccbf0?w=200&h=356&fit=crop&q=80', user: 'hungryinnyc_', likes: 311 },
    { img: 'https://images.unsplash.com/photo-1528137871618-79d2761e3fd5?w=200&h=356&fit=crop&q=80', user: 'slicereview_', likes: 888 },
    { img: 'https://images.unsplash.com/photo-1548365328-8c6db3220e4c?w=200&h=356&fit=crop&q=80', user: 'nolita.eats', likes: 612 },
    { img: 'https://images.unsplash.com/photo-1458644267420-66630de578b3?w=200&h=356&fit=crop&q=80', user: 'soho.bites', likes: 421 },
    { img: 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=200&h=356&fit=crop&q=80', user: 'lunchbreak_nyc', likes: 187 },
  ],
  balthazar: [
    { img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=200&h=356&fit=crop&q=80', user: 'brunchnyc', likes: 2100 },
    { img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=200&h=356&fit=crop&q=80', user: 'sundaymood', likes: 1430 },
    { img: 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=200&h=356&fit=crop&q=80', user: 'morningrun', likes: 887 },
    { img: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=200&h=356&fit=crop&q=80', user: 'brunch.addict', likes: 562 },
    { img: 'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?w=200&h=356&fit=crop&q=80', user: 'eggsbennynyc', likes: 1340 },
    { img: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=200&h=356&fit=crop&q=80', user: 'frenchbrasserie', likes: 788 },
    { img: 'https://images.unsplash.com/photo-1484723091739-30990a1d9b7a?w=200&h=356&fit=crop&q=80', user: 'sunday.ritual_', likes: 510 },
    { img: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=200&h=356&fit=crop&q=80', user: 'spring.st.eats', likes: 322 },
  ],
  crosby: [
    { img: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=200&h=356&fit=crop&q=80', user: 'runclubnj', likes: 678 },
    { img: 'https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=200&h=356&fit=crop&q=80', user: 'morningpace', likes: 344 },
    { img: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=200&h=356&fit=crop&q=80', user: 'city.run', likes: 210 },
    { img: 'https://images.unsplash.com/photo-1530143584546-02191bc84eb5?w=200&h=356&fit=crop&q=80', user: 'soho.run', likes: 178 },
    { img: 'https://images.unsplash.com/photo-1594882645126-14020914d58d?w=200&h=356&fit=crop&q=80', user: 'cobblestone.run', likes: 445 },
    { img: 'https://images.unsplash.com/photo-1502904550040-7534597429ae?w=200&h=356&fit=crop&q=80', user: 'earlybird.nyc', likes: 312 },
    { img: 'https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?w=200&h=356&fit=crop&q=80', user: '7amclub_', likes: 231 },
    { img: 'https://images.unsplash.com/photo-1547483238-f400e65ccd56?w=200&h=356&fit=crop&q=80', user: 'runsoho', likes: 168 },
  ],
  vintage: [
    { img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&h=356&fit=crop&q=80', user: 'thriftqueen.nyc', likes: 9100 },
    { img: 'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=200&h=356&fit=crop&q=80', user: 'thriftGod_', likes: 3400 },
    { img: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=356&fit=crop&q=80', user: 'vintagenyc', likes: 1820 },
    { img: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=200&h=356&fit=crop&q=80', user: 'canal.st', likes: 912 },
    { img: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=200&h=356&fit=crop&q=80', user: 'fleamarket.nyc', likes: 2310 },
    { img: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=200&h=356&fit=crop&q=80', user: 'secondhand.svn', likes: 1540 },
    { img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=200&h=356&fit=crop&q=80', user: 'channelhaul_', likes: 876 },
    { img: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=200&h=356&fit=crop&q=80', user: 'thrift.fit_', likes: 544 },
  ],
  nolita: [
    { img: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=200&h=356&fit=crop&q=80', user: 'nolita.eats', likes: 4200 },
    { img: 'https://images.unsplash.com/photo-1551183053-bf91798d792c?w=200&h=356&fit=crop&q=80', user: 'hungryinnyc_', likes: 2100 },
    { img: 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=200&h=356&fit=crop&q=80', user: 'mott.st.eats', likes: 1340 },
    { img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=200&h=356&fit=crop&q=80', user: 'nyc.pasta', likes: 789 },
    { img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=200&h=356&fit=crop&q=80', user: 'italian.nyc_', likes: 1820 },
    { img: 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=200&h=356&fit=crop&q=80', user: 'dinnertable.nyc', likes: 993 },
    { img: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=200&h=356&fit=crop&q=80', user: 'mott.st.girl', likes: 654 },
    { img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&h=356&fit=crop&q=80', user: 'nolita.vibes_', likes: 431 },
  ],
  // Cha Cha Matcha — real matcha cafe photos (green drinks, cafe aesthetic, selfies)
  coffee: [
    { img: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=200&h=356&fit=crop&q=80', user: 'minjin.nyc', likes: 3410 },
    { img: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=200&h=356&fit=crop&q=80', user: 'studiobrew_', likes: 4890 },
    { img: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=200&h=356&fit=crop&q=80', user: 'morningcoffee.nyc', likes: 1830 },
    { img: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=200&h=356&fit=crop&q=80', user: 'matcha.life', likes: 2200 },
    { img: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=200&h=356&fit=crop&q=80', user: 'chacha.fan_', likes: 1560 },
    { img: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=200&h=356&fit=crop&q=80', user: 'greendrink.nyc', likes: 987 },
    { img: 'https://images.unsplash.com/photo-1506863530036-1efeddc69082?w=200&h=356&fit=crop&q=80', user: 'soho.sips', likes: 741 },
    { img: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=200&h=356&fit=crop&q=80', user: 'matchagirl_', likes: 621 },
    { img: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=200&h=356&fit=crop&q=80', user: 'latte.diary_', likes: 489 },
    { img: 'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?w=200&h=356&fit=crop&q=80', user: 'coffeestudy.nyc', likes: 372 },
  ],
}

function fmtNum(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n)
}

export default function PulseCard({ bubble, pingTarget, pingDone, onPing, onClose }: Props) {
  const navigate = useNavigate()
  const poiData = POI_DETAILS[bubble.id]
  const showEvent = poiData?.showEvent ?? false
  const clips = POI_CLIPS[bubble.id] ?? []
  const eventClipCount = clips.filter(c => c.isEvent).length
  const totalClips = clips.length + 14

  const [expanded, setExpanded] = useState(false)
  const gridTouchStartY = useRef(0)

  const handleGridTouchStart = (e: React.TouchEvent) => {
    gridTouchStartY.current = e.touches[0].clientY
  }
  const handleGridTouchEnd = (e: React.TouchEvent) => {
    const dy = gridTouchStartY.current - e.changedTouches[0].clientY
    if (dy > 28) setExpanded(true)
  }

  return (
    <>
      <motion.div
        initial={{ y: 140, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 140, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 34 }}
        style={{ background: '#0a0a12', borderTop: `1.5px solid ${bubble.accent}50` }}
      >
        {/* ── Header ─────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ border: `1.5px solid ${bubble.accent}88`, background: `${bubble.accent}18` }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={bubble.accent} strokeWidth="1.8" strokeLinecap="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
              </svg>
            </div>
            <div>
              <div className="text-white font-bold text-[15px] leading-tight">{bubble.label}</div>
              <div className="flex items-center gap-1.5 mt-[3px]">
                <span className="w-[5px] h-[5px] rounded-full bg-[#FE2C55] animate-pulse" />
                <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.45)' }}>
                  {bubble.liveCount} live · {bubble.vibe}
                </span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-1 active:scale-90 transition-transform">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* ── Vibe pills ─────────────────────────────────────────────── */}
        <div className="flex gap-2 px-4 pb-3 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {[bubble.vibe, bubble.noise, bubble.waitTime].map((label, i) => (
            <div key={i} className="flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium" style={{ background: `${bubble.accent}15`, border: `1px solid ${bubble.accent}28`, color: 'rgba(255,255,255,0.7)' }}>
              {label}
            </div>
          ))}
        </div>

        {/* ── Pulse Chain / Video Grid ───────────────────────────────── */}
        {clips.length > 0 && (
          <div className="pb-1">
            {/* Section header */}
            <div className="flex items-center justify-between px-4 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-white font-semibold text-[13px]">Pulse Chain</span>
                <div className="flex items-center gap-1 px-2 py-[2px] rounded-full" style={{ background: `${bubble.accent}22`, border: `1px solid ${bubble.accent}40` }}>
                  <span className="w-[4px] h-[4px] rounded-full bg-[#FE2C55] animate-pulse" />
                  <span style={{ fontSize: 10, fontWeight: 700, color: bubble.accent }}>{totalClips} clips</span>
                </div>
                {showEvent && eventClipCount > 0 && (
                  <div className="flex items-center gap-1 px-2 py-[2px] rounded-full" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <span style={{ fontSize: 9, fontWeight: 800, color: 'rgba(255,255,255,0.55)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>✦ Event</span>
                  </div>
                )}
              </div>
              <button onClick={() => setExpanded(true)} style={{ fontSize: 11, color: bubble.accent, fontWeight: 600 }}>See all →</button>
            </div>

            {/* 2-col peek grid — swipe up to expand */}
            <div
              className="px-4 relative"
              style={{ maxHeight: 196, overflow: 'hidden' }}
              onTouchStart={handleGridTouchStart}
              onTouchEnd={handleGridTouchEnd}
            >
              <div className="grid grid-cols-2 gap-[6px]">
                {clips.slice(0, 4).map((clip, i) => (
                  <ClipThumbnail key={i} clip={clip} accent={bubble.accent} showEvent={showEvent} />
                ))}
              </div>
              {/* Bottom fade with swipe-up cue */}
              <div
                className="absolute bottom-0 left-0 right-0 flex flex-col items-center justify-end pb-2 cursor-pointer"
                style={{ height: 56, background: 'linear-gradient(to top,#0a0a12 0%,#0a0a1299 60%,transparent 100%)' }}
                onClick={() => setExpanded(true)}
              >
                <div className="flex items-center gap-1.5" style={{ color: bubble.accent }}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <polyline points="18 15 12 9 6 15" />
                  </svg>
                  <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.04em' }}>SWIPE UP · {totalClips} CLIPS</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Actions ────────────────────────────────────────────────── */}
        <div className="flex gap-2 px-4 py-3 pb-5">
          <button
            onClick={onPing}
            disabled={!!pingTarget}
            className="flex-1 flex items-center justify-center gap-1.5 py-[11px] rounded-xl text-[13px] font-semibold active:scale-95 transition-all disabled:opacity-60"
            style={{ border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.65)', background: 'rgba(255,255,255,0.04)' }}
          >
            {pingDone === bubble.id ? <>✅ <span>Ping Sent!</span></> :
              pingTarget === bubble.id ? <>⚡ <span>Sending…</span></> :
                <>⚡ <span>Ping someone here</span></>}
          </button>
          <button
            onClick={() => { onClose(); navigate(`/poi/${bubble.id}`) }}
            className="flex-1 py-[11px] rounded-xl text-[13px] font-bold text-white active:scale-95 transition-transform"
            style={{ background: bubble.accent, boxShadow: `0 0 18px ${bubble.accent}50` }}
          >
            Explore →
          </button>
        </div>
      </motion.div>

      {/* ── Full Expanded Clip Grid ─────────────────────────────────── */}
      <AnimatePresence>
        {expanded && (
          <>
            <motion.div
              className="fixed inset-0 z-[200]"
              style={{ background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(4px)' }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setExpanded(false)}
            />
            <motion.div
              className="fixed inset-x-0 bottom-0 z-[201] rounded-t-2xl overflow-hidden flex flex-col"
              style={{ maxHeight: '88vh', background: '#08080f', borderTop: `1.5px solid ${bubble.accent}44` }}
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            >
              {/* Handle + header */}
              <div className="flex-shrink-0">
                <div className="flex justify-center pt-3 pb-1">
                  <div className="w-10 h-[3px] rounded-full bg-white/20" />
                </div>
                <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-bold text-[16px]">{bubble.label}</span>
                      {showEvent && (
                        <span className="px-2 py-[2px] rounded-full text-[9px] font-black uppercase tracking-wide" style={{ background: `${bubble.accent}30`, color: bubble.accent, border: `1px solid ${bubble.accent}55` }}>✦ Event</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-[2px]">
                      <span className="w-[5px] h-[5px] rounded-full bg-[#FE2C55] animate-pulse" />
                      <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{totalClips} clips in the Pulse Chain</span>
                    </div>
                  </div>
                  <button onClick={() => setExpanded(false)} className="p-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Scrollable 2-col grid */}
              <div className="overflow-y-auto flex-1" style={{ WebkitOverflowScrolling: 'touch' } as React.CSSProperties}>
                <div className="grid grid-cols-2 gap-[5px] p-3">
                  {clips.map((clip, i) => (
                    <ClipThumbnail key={i} clip={clip} accent={bubble.accent} showEvent={showEvent} large />
                  ))}
                </div>
                {/* Post CTA */}
                <div className="px-4 pb-8 pt-2">
                  <button
                    className="w-full py-3 rounded-2xl text-[14px] font-bold text-white flex items-center justify-center gap-2"
                    style={{ background: `linear-gradient(135deg,${bubble.accent}dd,${bubble.accent}88)`, boxShadow: `0 0 20px ${bubble.accent}40` }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M23 7l-7 5 7 5V7z" /><rect x="1" y="5" width="15" height="14" rx="2" fill="white" /></svg>
                    Add your clip to the Chain
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

// ── Clip thumbnail with optional event frame ──────────────────────────────
function ClipThumbnail({
  clip,
  accent,
  showEvent,
  large = false,
}: {
  clip: { img: string; user: string; likes: number; isEvent?: boolean }
  accent: string
  showEvent: boolean
  large?: boolean
}) {
  const hasFrame = showEvent && clip.isEvent

  return (
    <div className="relative overflow-hidden" style={{ aspectRatio: '9/16', borderRadius: 8 }}>
      <img src={clip.img} className="w-full h-full object-cover" />

      {/* Event frame — corner brackets + accent glow */}
      {hasFrame && (
        <>
          {/* Glow border */}
          <div className="absolute inset-0 rounded-[7px]" style={{ boxShadow: `inset 0 0 0 1.5px ${accent}`, pointerEvents: 'none' }} />
          {/* Top-left bracket */}
          <div style={{ position: 'absolute', top: 5, left: 5, width: 10, height: 10, borderTop: `1.5px solid ${accent}`, borderLeft: `1.5px solid ${accent}`, borderRadius: '1px 0 0 0', pointerEvents: 'none' }} />
          {/* Top-right bracket */}
          <div style={{ position: 'absolute', top: 5, right: 5, width: 10, height: 10, borderTop: `1.5px solid ${accent}`, borderRight: `1.5px solid ${accent}`, borderRadius: '0 1px 0 0', pointerEvents: 'none' }} />
          {/* Bottom-left bracket */}
          <div style={{ position: 'absolute', bottom: 5, left: 5, width: 10, height: 10, borderBottom: `1.5px solid ${accent}`, borderLeft: `1.5px solid ${accent}`, borderRadius: '0 0 0 1px', pointerEvents: 'none' }} />
          {/* Bottom-right bracket */}
          <div style={{ position: 'absolute', bottom: 5, right: 5, width: 10, height: 10, borderBottom: `1.5px solid ${accent}`, borderRight: `1.5px solid ${accent}`, borderRadius: '0 0 1px 0', pointerEvents: 'none' }} />
          {/* ✦ watermark bottom center */}
          <div style={{ position: 'absolute', bottom: 7, left: '50%', transform: 'translateX(-50%)', fontSize: 7, fontWeight: 900, color: accent, letterSpacing: '0.08em', whiteSpace: 'nowrap', textShadow: `0 0 8px ${accent}` }}>✦ EVENT</div>
        </>
      )}

      {/* Bottom meta */}
      <div className="absolute bottom-0 left-0 right-0 px-1.5 pb-1.5 pt-4" style={{ background: 'linear-gradient(to top,rgba(0,0,0,0.75) 0%,transparent 100%)' }}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.7)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 60 }}>{clip.user}</span>
          <div className="flex items-center gap-[2px]">
            <svg width="8" height="8" viewBox="0 0 24 24" fill="rgba(255,255,255,0.65)"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            <span style={{ fontSize: 8, color: 'rgba(255,255,255,0.65)', fontWeight: 600 }}>{fmtNum(clip.likes)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function VibePill({ emoji, label, accent }: { emoji: string; label: string; accent: string }) {
  return (
    <div
      className="flex items-center gap-[5px] px-[10px] py-[5px] rounded-full text-[11.5px] font-medium"
      style={{ background: `${accent}18`, border: `1px solid ${accent}30`, color: 'rgba(255,255,255,0.78)' }}
    >
      <span style={{ fontSize: 12 }}>{emoji}</span>
      <span>{label}</span>
    </div>
  )
}
