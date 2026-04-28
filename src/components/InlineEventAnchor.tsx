/** Event metadata attached to feed/POI cards. Kept inline with data.ts usage. */
export type InlineEventPayload = {
  id: string
  title: string
  subtitle: string
  date: string
  time: string
  location: string
  friendCount: number
  cta: string
  accent: string
}

type RsvpState = 'idle' | 'confirming' | 'done'

/**
 * Compact bottom-left “anchor” for an event: TikTok-style translucent bar + small CTA,
 * instead of a tall purple promo card.
 */
export function InlineEventAnchor({
  event: e,
  alreadyGoing,
  rsvpState,
  onRsvp,
  className = '',
}: {
  event: InlineEventPayload
  alreadyGoing: boolean
  rsvpState: RsvpState
  onRsvp: () => void
  className?: string
}) {
  const accent = e.accent || '#25F4EE'
  const meta = [e.date, e.time, e.location.split(',')[0].trim()]
    .filter(Boolean)
    .join(' · ')

  return (
    <div
      className={`pointer-events-auto ${className}`}
      style={{
        background: 'rgba(0,0,0,0.42)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: 10,
        padding: '8px 10px 9px',
        backdropFilter: 'blur(10px)',
        maxWidth: '100%',
        boxShadow: '0 4px 20px rgba(0,0,0,0.45)',
      }}
    >
      <div className="text-white font-bold text-[14px] leading-tight pr-0.5" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
        {e.title}
      </div>
      <div className="text-white/45 text-[11px] mt-[3px] line-clamp-1">{meta}</div>
      {e.subtitle ? (
        <div className="text-white/32 text-[11px] mt-[2px] line-clamp-1">{e.subtitle}</div>
      ) : null}
      {e.friendCount > 0 && (
        <div className="text-white/28 text-[10px] mt-[3px]">Shay +{e.friendCount} going</div>
      )}
      <button
        type="button"
        onClick={e => { e.stopPropagation(); onRsvp() }}
        disabled={rsvpState === 'confirming'}
        className="w-full mt-2.5 py-2 rounded-lg font-bold text-white text-[13px] active:scale-[0.99] transition-transform disabled:opacity-75"
        style={alreadyGoing
          ? { background: 'linear-gradient(135deg,#16a34a,#15803d)', boxShadow: '0 2px 10px rgba(22,163,74,0.35)' }
          : { background: accent, boxShadow: `0 2px 10px ${accent}55` }}
      >
        {alreadyGoing
          ? 'Spotlight me'
          : rsvpState === 'confirming'
            ? '…'
            : e.cta}
      </button>
    </div>
  )
}
