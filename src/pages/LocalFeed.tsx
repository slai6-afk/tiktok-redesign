import { useRef, useState } from 'react'
import { motion, useMotionValue, useTransform } from 'framer-motion'
import TopNav from '../components/TopNav'
import FeedCard from '../components/FeedCard'
import PulseMap from '../components/PulseMap'
import SwipeVideoFeed from '../components/SwipeVideoFeed'
import { FEED_CARDS, MAP_BUBBLES } from '../data'
import { useStore } from '../store'

const PULL_THRESHOLD = 80
const TABS_ORDER = ['STEM', 'Explore', 'Local', 'Following', 'Shop', 'For You']

// ── Shop data ─────────────────────────────────────────────────────────────────
const UQ = (id: string) => `https://images.unsplash.com/${id}?w=400&h=600&fit=crop&q=80`
const SHOP_PRODUCTS = [
  { id: 'p1', name: 'SoHo Oversized Tee', price: '$28', img: UQ('photo-1529156069898-49953e39b3ac'), badge: '-30%', sold: '2.1K sold' },
  { id: 'p2', name: 'Glazed Lip Kit', price: '$18', img: UQ('photo-1596462502278-27bfdc403348'), badge: 'HOT', sold: '8.4K sold' },
  { id: 'p3', name: 'Mini Shoulder Bag', price: '$44', img: UQ('photo-1548036328-c9fa89d128fa'), badge: '', sold: '1.2K sold' },
  { id: 'p4', name: 'Oat Matcha Set', price: '$32', img: UQ('photo-1515823064-d6e0c04616a7'), badge: 'NEW', sold: '567 sold' },
  { id: 'p5', name: 'Vintage Denim Jacket', price: '$85', img: UQ('photo-1529139574466-a303027c1d8b'), badge: '-20%', sold: '3.2K sold' },
  { id: 'p6', name: 'Warhol Print Poster', price: '$55', img: UQ('photo-1513364776144-60967b0f800f'), badge: '', sold: '892 sold' },
]
const SHOP_BRANDS = [
  { name: 'Glossier', img: UQ('photo-1596462502278-27bfdc403348'), accent: '#ff6b9d' },
  { name: 'Kith', img: UQ('photo-1529156069898-49953e39b3ac'), accent: '#60a5fa' },
  { name: 'Aesop', img: UQ('photo-1515823064-d6e0c04616a7'), accent: '#4ade80' },
  { name: 'A.P.C.', img: UQ('photo-1520483984082-37caa3093d0f'), accent: '#fbbf24' },
  { name: 'Jacquemus', img: UQ('photo-1548036328-c9fa89d128fa'), accent: '#f472b6' },
]
const SHOP_CATS = ['All', 'Fashion', 'Beauty', 'Home', 'Food', 'LIVE']

// ── Creator data for Following ────────────────────────────────────────────────
const TRENDING_CREATORS = [
  { id: 'jade', displayName: 'Jade & Clo', handle: '@jade.and.clo', avatar: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=80&h=80&fit=crop', thumb: UQ('photo-1506863530036-1efeddc69082'), followers: '142.3K' },
  { id: 'zara', displayName: 'Zara in NYC', handle: '@zara.in.nyc', avatar: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=80&h=80&fit=crop', thumb: UQ('photo-1515886657613-9f3515b0c78f'), followers: '234.1K' },
  { id: 'night', displayName: 'NYC Night Mode', handle: '@nycnight.mode', avatar: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=80&h=80&fit=crop', thumb: UQ('photo-1519058082700-08a704d630c3'), followers: '89.7K' },
  { id: 'art', displayName: 'Art Wanderer', handle: '@art.wanderer', avatar: 'https://images.unsplash.com/photo-1641622726874-953a70c4862b?w=80&h=80&fit=crop', thumb: UQ('photo-1513364776144-60967b0f800f'), followers: '56.2K' },
]

// ── Router ────────────────────────────────────────────────────────────────────
export default function LocalFeed() {
  const { activeTab } = useStore()
  if (activeTab === 'Shop') return <ShopFeed />
  if (activeTab === 'Following') return <FollowingFeed />
  /** For You = fullscreen vertical stream. Local = 2-col grid; tap a card → `/video/:id` for the stream. */
  if (activeTab === 'For You') return <ForYouSwipeLayout />
  return <GridFeed />
}

function ForYouSwipeLayout() {
  return (
    <div className="flex flex-col h-full bg-black overflow-hidden">
      <TopNav />
      <div className="flex-1 min-h-0 relative">
        <SwipeVideoFeed />
      </div>
    </div>
  )
}

// ── Shop Tab ──────────────────────────────────────────────────────────────────
function ShopFeed() {
  const [activeCat, setActiveCat] = useState('All')

  return (
    <div className="flex flex-col h-full bg-black overflow-hidden">
      <TopNav />
      <div className="flex-1 overflow-y-auto pb-24">

        {/* Search bar */}
        <div className="px-3 pt-2 pb-1 flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2 rounded-full px-3 py-[9px]" style={{ background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.12)' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2.2" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m21 21-5-5"/></svg>
            <span className="flex-1 text-white/35 text-[13px]">Search SoHo drops...</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="10" r="4"/><path d="M3 20a9 9 0 1 1 18 0"/></svg>
          </div>
          <button className="px-4 py-[9px] rounded-full bg-white text-black font-bold text-[12px] flex-shrink-0">Search</button>
        </div>

        {/* Action icons row */}
        <div className="flex justify-around px-2 py-3 border-b border-white/5">
          {[
            { label: 'Orders', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.7" strokeLinecap="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></svg> },
            { label: 'Messages', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.7" strokeLinecap="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg> },
            { label: 'Following', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.7" strokeLinecap="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>, dot: true },
            { label: 'AI Style', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.7" strokeLinecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/><text x="14" y="8" style={{ fontSize: 6, fill: 'white' }}>AI</text></svg> },
            { label: 'Saved', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.7" strokeLinecap="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg> },
          ].map(({ label, icon, dot }) => (
            <button key={label} className="flex flex-col items-center gap-1.5 relative active:opacity-70">
              <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.07)' }}>
                {icon}
                {dot && <span className="absolute top-0 right-0 w-[8px] h-[8px] rounded-full bg-[#FE2C55]" />}
              </div>
              <span className="text-white/55 text-[10px]">{label}</span>
            </button>
          ))}
        </div>

        {/* Promo banner */}
        <div className="mx-3 mt-3 mb-2 rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg,#7c3aed 0%,#a855f7 40%,#ec4899 100%)' }}>
          <div className="flex items-center justify-between p-4">
            <div className="flex-1">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-[9px] font-black text-white/80 tracking-widest uppercase">🔒 Spring Sale</span>
              </div>
              <div className="text-[26px] font-black leading-tight" style={{ color: '#ffff00', textShadow: '0 0 12px rgba(255,255,0,0.4)' }}>Up to 40% off</div>
              <button className="mt-2 px-5 py-1.5 rounded-full bg-[#FE2C55] text-white font-bold text-[12px] active:scale-95 transition-transform">Shop now →</button>
            </div>
            <div className="flex gap-2 ml-3">
              {SHOP_PRODUCTS.slice(0, 2).map(p => (
                <div key={p.id} className="w-[68px] h-[68px] rounded-xl overflow-hidden border-2 border-white/20">
                  <img src={p.img} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Premium Offers */}
        <div className="mb-3 mt-1">
          <div className="flex items-center gap-2 px-4 mb-2">
            <span className="font-black text-white text-[13px] tracking-tight">PREMIUM OFFERS</span>
            <span className="text-white/35 text-[11px]">Top SoHo brands</span>
          </div>
          <div className="flex gap-3 overflow-x-auto px-4" style={{ scrollbarWidth: 'none' }}>
            {SHOP_BRANDS.map(b => (
              <button key={b.name} className="flex-shrink-0 flex flex-col items-center gap-1.5 active:opacity-70">
                <div className="w-[68px] h-[68px] rounded-xl overflow-hidden" style={{ background: `${b.accent}18`, border: `1.5px solid ${b.accent}35` }}>
                  <img src={b.img} className="w-full h-full object-cover" />
                </div>
                <span className="text-white/65 text-[10px] font-medium">{b.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Trending / Flash sale / Brand edit */}
        <div className="grid grid-cols-3 gap-2 px-3 mb-3">
          <div className="rounded-xl overflow-hidden p-2.5" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="text-white font-bold text-[11px]">Trending</div>
            <div className="text-[#FE2C55] text-[9px] font-semibold mt-0.5">Video, LIVE, Product</div>
            <div className="flex mt-2 -space-x-2">
              {TRENDING_CREATORS.slice(0, 2).map(c => (
                <img key={c.id} src={c.avatar} className="w-8 h-8 rounded-full border-2 border-black object-cover flex-shrink-0" />
              ))}
            </div>
          </div>
          <div className="rounded-xl overflow-hidden p-2" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="text-white font-bold text-[11px] mb-1">Flash sale</div>
            <div className="w-full rounded-lg overflow-hidden" style={{ aspectRatio: '1' }}>
              <img src={SHOP_PRODUCTS[4].img} className="w-full h-full object-cover" />
            </div>
            <div className="flex items-center gap-1 mt-1">
              <span className="text-[#FE2C55] font-black text-[11px]">⚡ -42%</span>
            </div>
          </div>
          <div className="rounded-xl overflow-hidden p-2" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="text-white font-bold text-[11px] mb-1">Brand edit</div>
            <div className="w-full rounded-lg overflow-hidden" style={{ aspectRatio: '1' }}>
              <img src={SHOP_PRODUCTS[1].img} className="w-full h-full object-cover" />
            </div>
            <div className="text-white font-bold text-[11px] mt-1">{SHOP_PRODUCTS[1].price}</div>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex overflow-x-auto px-4 gap-5 mb-3 border-b border-white/7" style={{ scrollbarWidth: 'none' }}>
          {SHOP_CATS.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCat(cat)}
              className="flex-shrink-0 pb-2 text-[13px] font-medium"
              style={{
                color: activeCat === cat ? 'white' : 'rgba(255,255,255,0.4)',
                fontWeight: activeCat === cat ? 700 : 400,
                borderBottom: activeCat === cat ? '2px solid white' : '2px solid transparent',
              }}
            >{cat}</button>
          ))}
        </div>

        {/* Product grid */}
        <div className="grid grid-cols-2 gap-2 px-3">
          {SHOP_PRODUCTS.map(p => (
            <div key={p.id} className="rounded-xl overflow-hidden bg-[#111] active:opacity-80 transition-opacity cursor-pointer">
              <div className="relative overflow-hidden" style={{ aspectRatio: '3/4' }}>
                <img src={p.img} className="w-full h-full object-cover" loading="lazy" />
                {p.badge && (
                  <span className="absolute top-2 left-2 text-[9px] font-black text-white px-2 py-[2px] rounded" style={{ background: '#FE2C55' }}>{p.badge}</span>
                )}
                <div className="absolute bottom-2 left-2 text-white/70 text-[9px] px-1.5 py-0.5 rounded" style={{ background: 'rgba(0,0,0,0.5)' }}>{p.sold}</div>
              </div>
              <div className="px-2 py-2">
                <div className="text-white text-[12px] font-medium line-clamp-1">{p.name}</div>
                <div className="font-black text-[15px] mt-0.5" style={{ color: '#FE2C55' }}>{p.price}</div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}

// ── Following Tab ─────────────────────────────────────────────────────────────
function FollowingFeed() {
  const [followed, setFollowed] = useState<string[]>([])
  const { setActiveTab } = useStore()

  return (
    <div className="flex flex-col h-full bg-black overflow-hidden">
      <TopNav />

      <div className="flex-1 overflow-y-auto pb-24">
        {/* Header */}
        <div className="pt-8 pb-5 px-6 text-center">
          <h2 className="text-white font-black text-[24px] leading-tight mb-2">Trending creators</h2>
          <p className="text-white/45 text-[13px] leading-snug">Follow an account to see their latest videos here.</p>
        </div>

        {/* Horizontal carousel of creator cards */}
        <div className="flex overflow-x-auto gap-3 px-6" style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' } as React.CSSProperties}>
          {TRENDING_CREATORS.map(c => {
            const isFollowed = followed.includes(c.id)
            return (
              <div key={c.id} className="flex-shrink-0 rounded-2xl overflow-hidden relative" style={{ width: 294, maxWidth: 'min(294px, 76%)', aspectRatio: '3/4', background: '#111' }}>
                {/* Video bg */}
                <img src={c.thumb} className="absolute inset-0 w-full h-full object-cover" />
                {/* Gradient */}
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom,rgba(0,0,0,0.1) 0%,rgba(0,0,0,0.2) 40%,rgba(0,0,0,0.85) 100%)' }} />
                {/* Close × */}
                <button className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.45)' }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
                {/* Creator info */}
                <div className="absolute bottom-0 inset-x-0 flex flex-col items-center px-4 pb-5">
                  <img src={c.avatar} className="w-16 h-16 rounded-full border-[2.5px] border-white object-cover mb-2" />
                  <div className="text-white font-bold text-[16px] leading-tight">{c.displayName}</div>
                  <div className="text-white/55 text-[12px] mb-1">{c.handle}</div>
                  <div className="text-white/40 text-[11px] mb-3">{c.followers} followers</div>
                  <button
                    onClick={() => setFollowed(f => isFollowed ? f.filter(x => x !== c.id) : [...f, c.id])}
                    className="w-full py-2.5 rounded-full font-bold text-[14px] active:scale-95 transition-all"
                    style={{
                      background: isFollowed ? 'rgba(255,255,255,0.15)' : '#FE2C55',
                      color: 'white',
                      border: isFollowed ? '1px solid rgba(255,255,255,0.3)' : 'none',
                    }}
                  >{isFollowed ? 'Following ✓' : 'Follow'}</button>
                </div>
              </div>
            )
          })}
        </div>

        {/* Video previews below */}
        <div className="px-3 mt-6">
          <div className="text-white/40 text-[12px] px-1 mb-3">Videos you might like</div>
          <div className="grid grid-cols-2 gap-2">
            {FEED_CARDS.filter(c => !(c as any).isEvent && c.imageUrl).slice(0, 6).map(card => (
              <FeedCard key={card.id} card={card as any} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Grid view (Local / Explore / STEM) ────────────────────────────────────────
function GridFeed() {
  const { setPulseMapOpen, activeTab, setActiveTab } = useStore()
  const scrollRef = useRef<HTMLDivElement>(null)
  const touchStartY = useRef(0)
  const triggered = useRef(false)
  const swipeStartX = useRef(0)
  const swipeStartY = useRef(0)

  const onSwipeTouchStart = (e: React.TouchEvent) => {
    swipeStartX.current = e.touches[0].clientX
    swipeStartY.current = e.touches[0].clientY
  }
  const onSwipeTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - swipeStartX.current
    const dy = e.changedTouches[0].clientY - swipeStartY.current
    if (Math.abs(dx) > Math.abs(dy) * 1.5 && Math.abs(dx) > 60) {
      const curIdx = TABS_ORDER.indexOf(activeTab)
      if (curIdx === -1) return
      if (dx < 0) setActiveTab(TABS_ORDER[Math.min(curIdx + 1, TABS_ORDER.length - 1)])
      else setActiveTab(TABS_ORDER[Math.max(curIdx - 1, 0)])
    }
  }

  const pullY = useMotionValue(0)
  const dotScale = useTransform(pullY, [0, PULL_THRESHOLD], [0.4, 1])
  const dotOpacity = useTransform(pullY, [0, 20, PULL_THRESHOLD], [0, 1, 1])
  const indicatorH = useTransform(pullY, [0, PULL_THRESHOLD], [0, 36])

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY
    triggered.current = false
  }
  const onTouchMove = (e: React.TouchEvent) => {
    const el = scrollRef.current
    if (!el || el.scrollTop > 2) return
    const delta = e.touches[0].clientY - touchStartY.current
    if (delta <= 0) return
    pullY.set(Math.min(delta * 0.5, PULL_THRESHOLD + 24))
  }
  const onTouchEnd = () => {
    if (pullY.get() >= PULL_THRESHOLD && !triggered.current) {
      triggered.current = true
      setPulseMapOpen(true)
    }
    pullY.set(0)
  }

  const totalLive = MAP_BUBBLES.reduce((s, b) => s + b.liveCount, 0)
  const isLocal = activeTab === 'Local'

  return (
    <div
      className="flex flex-col h-full bg-black overflow-hidden"
      onTouchStart={onSwipeTouchStart}
      onTouchEnd={onSwipeTouchEnd}
    >
      <style>{`
        @keyframes stk-float {
          0%,100% { transform: translateY(0) rotate(-4deg) scale(1); }
          50%      { transform: translateY(-5px) rotate(6deg) scale(1.1); }
        }
        @keyframes map-aurora {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes map-shimmer {
          0%   { transform: translateX(-120%); }
          100% { transform: translateX(220%); }
        }
        @keyframes map-border-pulse {
          0%,100% { opacity: 0.55; }
          50%     { opacity: 1; }
        }
      `}</style>

      <TopNav />

      {/* Pull-down indicator dots — Local only */}
      {isLocal && (
        <motion.div
          className="flex justify-center items-center gap-[10px] overflow-hidden"
          style={{ height: indicatorH, opacity: dotOpacity }}
        >
          <motion.span className="w-[10px] h-[10px] rounded-full" style={{ scale: dotScale, background: '#25F4EE' }} />
          <motion.span className="w-[10px] h-[10px] rounded-full" style={{ scale: dotScale, background: '#FE2C55' }} />
        </motion.div>
      )}

      {/* MAP ENTRY — aurora neon CTA, Local only */}
      {isLocal && (
        <button
          onClick={() => setPulseMapOpen(true)}
          className="flex-shrink-0 w-full relative overflow-hidden active:scale-[0.99] transition-transform"
          style={{
            height: 56,
            // Flowing aurora gradient — cyan→purple→magenta→teal, all very dark
            background: 'linear-gradient(135deg, #04181f 0%, #0d0622 25%, #1c0812 50%, #061a10 75%, #04181f 100%)',
            backgroundSize: '400% 400%',
            animation: 'map-aurora 5s ease infinite',
            // Glowing top/bottom edge lines
            boxShadow: '0 -1px 0 rgba(37,244,238,0.5), 0 1px 0 rgba(254,44,85,0.45), 0 -6px 20px rgba(37,244,238,0.1), 0 6px 20px rgba(254,44,85,0.1)',
          }}
        >
          {/* Dot-grid texture */}
          <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle,rgba(255,255,255,0.055) 1px,transparent 1px)', backgroundSize: '16px 16px' }} />

          {/* Cyan top edge glow strip */}
          <div className="absolute top-0 left-0 right-0 h-[1px] pointer-events-none" style={{ background: 'linear-gradient(90deg,transparent 0%,#25F4EE 30%,#25F4EE 70%,transparent 100%)', animation: 'map-border-pulse 2.5s ease-in-out infinite' }} />
          {/* Magenta bottom edge glow strip */}
          <div className="absolute bottom-0 left-0 right-0 h-[1px] pointer-events-none" style={{ background: 'linear-gradient(90deg,transparent 0%,#FE2C55 30%,#FE2C55 70%,transparent 100%)', animation: 'map-border-pulse 2.5s ease-in-out infinite 1.25s' }} />

          {/* Shimmer sweep */}
          <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(105deg,transparent 40%,rgba(255,255,255,0.07) 50%,transparent 60%)', animation: 'map-shimmer 3.5s ease-in-out infinite' }} />

          {/* Content */}
          <div className="relative flex flex-col items-center justify-center h-full gap-[4px]">
            <div className="flex items-center gap-[8px]">
              {/* Glowing pin icon */}
              <div style={{ filter: 'drop-shadow(0 0 5px #25F4EE)' }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#25F4EE" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <span className="text-white font-bold tracking-tight" style={{ fontSize: 14, textShadow: '0 0 12px rgba(37,244,238,0.4)' }}>SoHo</span>
              <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: 13 }}>·</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.75)', letterSpacing: '-0.01em' }}>Explore by Map</span>
            </div>
            <div className="flex items-center gap-[6px]">
              <span className="w-[5px] h-[5px] rounded-full bg-[#FE2C55] animate-pulse" style={{ filter: 'drop-shadow(0 0 3px #FE2C55)' }} />
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', fontWeight: 500 }}>{totalLive} people out right now</span>
            </div>
          </div>
        </button>
      )}

      {/* Explore/STEM/Following tab header */}
      {!isLocal && (
        <div className="px-3 py-2 border-b border-white/5">
          <span className="text-white/40 text-[12px]">
            {activeTab === 'Explore' ? 'Trending in SoHo & nearby' :
             activeTab === 'STEM'    ? 'Science, Tech & NYC picks' :
             'Fresh content just for you'}
          </span>
        </div>
      )}

      {/* Scrollable grid */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="grid grid-cols-2 gap-2 bg-black pb-24 px-2 pt-2">
          {FEED_CARDS.map((card) =>
            (card as any).isEvent ? null : (  // event is now embedded in the museum card
              <FeedCard key={card.id} card={card as any} />
            )
          )}
        </div>
      </div>

      <PulseMap />
    </div>
  )
}
