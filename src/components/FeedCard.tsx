import { useNavigate } from 'react-router-dom'
import { useRef, useState } from 'react'
import { FEED_CARDS } from '../data'

type Card = (typeof FEED_CARDS)[number]

function VideoThumb({ videoUrl, imageUrl }: { videoUrl: string; imageUrl: string }) {
  const [failed, setFailed] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  if (failed) {
    return <img src={imageUrl} className="w-full h-full object-cover" loading="lazy" decoding="async" />
  }

  return (
    <video
      ref={videoRef}
      src={videoUrl}
      poster={imageUrl}
      autoPlay
      muted
      loop
      playsInline
      className="w-full h-full object-cover"
      onError={() => setFailed(true)}
    />
  )
}

export default function FeedCard({ card }: { card: Card }) {
  const navigate = useNavigate()
  const hasVideo = !!(card as any).videoUrl
  const ev = (card as any).event as
    | { title: string; date: string; time: string; accent: string; subtitle?: string }
    | undefined
  const hasEvent = !!ev
  const accent = hasEvent && ev ? ev.accent || (card as any).accent : null

  return (
    <div
      className="flex flex-col cursor-pointer active:opacity-80 transition-opacity rounded-lg overflow-hidden"
      onClick={() => navigate(`/video/${card.id}`)}
      style={
        hasEvent && accent
          ? {
            background: 'linear-gradient(180deg, rgba(14,14,16,0.95) 0%, #0a0a0a 100%)',
            boxShadow: `0 0 0 1px ${accent}2e, 0 8px 20px -6px ${accent}18`,
          }
          : { background: '#111' }
      }
    >
      {/* Thumbnail — 9:16 */}
      <div className="w-full relative overflow-hidden bg-[#111]" style={{ aspectRatio: '9/16' }}>
        {hasVideo ? (
          <VideoThumb videoUrl={(card as any).videoUrl} imageUrl={card.imageUrl} />
        ) : (
          <img
            src={card.imageUrl}
            alt={card.poi}
            className="w-full h-full object-cover"
            loading="lazy"
            decoding="async"
          />
        )}

        {/* Media type badge — top right */}
        <div className="absolute top-2 right-2">
          {hasVideo ? (
            /* Play icon for video cards */
            <svg width="15" height="15" viewBox="0 0 24 24" fill="rgba(255,255,255,0.85)" stroke="none" opacity="0.9">
              <circle cx="12" cy="12" r="11" fill="rgba(0,0,0,0.35)" />
              <polygon points="10 8 17 12 10 16" fill="white" />
            </svg>
          ) : (
            /* Gallery icon for photo cards */
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" opacity="0.85">
              <rect x="3" y="3" width="18" height="18" rx="2.5"/>
              <circle cx="8.5" cy="8.5" r="1.5" fill="white" stroke="none"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
          )}
        </div>

        {/* POI live badge */}
        <div
          className="absolute bottom-[6px] left-[6px] flex items-center gap-1 px-[6px] py-[3px] rounded-full"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)' }}
        >
          <span
            className="w-[5px] h-[5px] rounded-full animate-pulse"
            style={{ background: hasEvent && accent ? accent : '#FE2C55' }}
          />
          <span className="text-white font-semibold leading-none" style={{ fontSize: 10 }}>{card.poi}</span>
        </div>

        {hasEvent && accent && (
          <div
            className="absolute bottom-0 left-0 right-0 h-[3px]"
            style={{ background: `linear-gradient(90deg,${accent}dd,${accent}66,transparent)` }}
            aria-hidden
          />
        )}
      </div>

      {hasEvent && ev && accent && (
        <div
          className="px-[6px] py-1.5 min-w-0 border-t"
          style={{
            borderColor: `${accent}35`,
            background: `linear-gradient(95deg, ${accent}24 0%, ${accent}08 50%, rgba(0,0,0,0.2) 100%)`,
          }}
        >
          <p className="text-[7px] font-bold text-white/50 tracking-wide">NYC pick</p>
          <p className="text-white text-[11.5px] font-semibold leading-tight line-clamp-1 mt-0.5" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}>{ev.title}</p>
          <p className="text-white/40 text-[9.5px] font-medium leading-none mt-0.5 line-clamp-1">{ev.date}{ev.time ? ` · ${ev.time}` : ''}</p>
        </div>
      )}

      {/* Meta — light accent wash for event so the caption area reads “something’s up” */}
      <div
        className="px-[7px] pt-[8px] pb-[9px]"
        style={
          hasEvent && accent
            ? { background: `linear-gradient(180deg, ${accent}12 0%, #050505 32%, #000 100%)` }
            : { background: '#000' }
        }
      >
        <p className="text-white leading-[1.32] line-clamp-2" style={{ fontSize: 13, fontWeight: 500 }}>
          {card.caption}
        </p>
        <div className="flex items-center justify-between mt-[6px]">
          <div className="flex items-center gap-[5px] min-w-0">
            <img
              src={card.avatar}
              alt={card.user}
              className="w-4 h-4 rounded-full object-cover flex-shrink-0"
            />
            <span className="truncate max-w-[80px]" style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', fontWeight: 400 }}>
              {card.user}
            </span>
          </div>
          <div className="flex items-center gap-[3px] flex-shrink-0">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="rgba(255,255,255,0.5)" stroke="none">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)', fontWeight: 400 }}>
              {(card.likes || 0) >= 1000 ? `${((card.likes || 0) / 1000).toFixed(1)}k` : card.likes}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
