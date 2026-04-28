const CN_BLOCKS = [
  'TikTok "Local Pulse"',
  '1. 核心洞察：现在的 Local 为什么不好用？',
  '用户痛点： 现在的同城内容是“死”的，刷到好店想去，还得跳出 App 去查地图、看时间、搜活动，链路太长，看完就忘了。',
  '业务痛点： 流量只停留在看视频上，没法帮本地商家带人流（Conversion），也没法让用户在本地建立真实的社交关系。',
  '2. 方案落地：好玩、好用、有沉浸感',
  'A. 借鉴 Snap Map 的“地图视角”：从搜地点到逛街',
  '灵感： 像 Snapchat 一样，把冰冷的地图变成“活”的社区。',
  '做法： 别做成美团那种列表。我们做一个抽象霓虹感的 3D 地图，视频直接在地图坐标上“呼吸”闪烁。用户下拉就能进地图，这种**“探索感”**比点击生硬的按钮更让年轻人上瘾。',
  'B. 引入 Luma 的“活动闭环”：把流量变成人流量',
  '灵感： 借鉴 Luma 的 RSVP 逻辑，但做得更原生。',
  '做法： 在视频里直接塞入一个 RSVP 原生卡片。刷到 SoHo 的披萨节或画展，不用跳出 App，一键报名。报名成功自动进 Inbox 提醒，并同步到个人主页的“行程表”。这直接解决了**“看完视频没下文”**的问题。',
  'C. 借鉴 Instagram 的“共创基因”：人人都是本地探店达人',
  '灵感： IG 的内容聚合能力。',
  '做法： 用户去完活动，App 引导你发一个“打卡 POV”视频。这些视频会自动串联在活动卡片下。这种**“共创链”**让普通人也能低门槛创作，商家也得到了免费且真实的传播。',
  '3. 这套方案能给 TikTok 带来什么？',
  '用户侧 (User Goal)： 终于能在 TikTok 上玩转本地生活了。不再只是刷视频打发时间，而是能通过地图发现“现在哪儿最火”，通过行程表约朋友“明天去哪儿”。',
  '商业侧 (Business Goal)： * 本地商家服务 (ToB)： 商家不再需要复杂的投流，只要发个活动，挂上 RSVP 卡片，就能直接拉人到店。',
  '商业化： 基于地理位置的精准营销服务，能撬动巨大的本地餐饮、展览、社交市场的营销预算。',
]

const EN_BLOCKS = [
  'Product Design Summary (English Version)',
  'Goal: Bridge the gap between digital content and physical attendance.',
  '1. Spatial Discovery (Inspired by Snapchat):',
  'We’re replacing the static list with an Abstract Neon Map. Users dive into the map via a natural "pull-down" gesture. It’s not just a tool; it’s an exploration game where localized videos pulse in real-time, showing where the "vibe" is.',
  '2. Seamless Conversion (Inspired by Luma):',
  'Integrated a Native RSVP Card directly onto the video flow. This eliminates the friction of external links. A single tap secures a spot at a SoHo pop-up or a pizza fest, automatically syncing to a "Personal Schedule" tab in the user profile.',
  '3. Community Creation (Inspired by Instagram):',
  'By introducing the "Merge POV" chain, we encourage every attendee to become a creator. These crowd-sourced videos form a living documentary of the city, significantly boosting UGC density in the Local tab.',
  'Business Impact:',
  'This transforms TikTok from a media-consumption app into an O2O (Online-to-Offline) engine. It unlocks massive revenue from Local Marketing Services, allowing small businesses to drive foot traffic through native event-based advertising rather than just "views."',
]

export default function ProductIntroCard() {
  return (
    <aside
      className="h-full rounded-[30px] border border-white/10 overflow-hidden"
      style={{
        background:
          'radial-gradient(120% 80% at 0% 0%, rgba(37,244,238,0.12) 0%, transparent 45%), radial-gradient(120% 80% at 100% 100%, rgba(254,44,85,0.15) 0%, transparent 40%), rgba(10,10,14,0.88)',
        backdropFilter: 'blur(16px)',
        boxShadow: '0 24px 70px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
      }}
    >
      <div className="h-full overflow-y-auto px-5 pb-5 pt-0">
        {/* Frosted header so title never clashes with body text while scrolling */}
        <div
          className="sticky top-0 z-20 -mx-5 px-5 pb-4 pt-0"
          style={{
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            background:
              'linear-gradient(to bottom, rgba(10,10,14,0.95) 0%, rgba(10,10,14,0.84) 58%, rgba(10,10,14,0.34) 86%, transparent 100%)',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <p className="text-[10px] font-black tracking-[0.16em] text-[#25F4EE] mb-1">TIKTOK LOCAL PULSE</p>
          <h3 className="text-white font-black text-[24px] leading-tight">从刷视频到去现场</h3>
          <p className="text-white/55 text-[12px] mt-1">From Local Feed to Real-World Attendance</p>
          <div className="mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1.5 border border-white/20 bg-black/35">
            <span className="text-white/88 text-[11px] font-semibold">下滑继续</span>
            <span className="text-white/50 text-[10px]">Swipe down</span>
          </div>
        </div>

        <div className="space-y-3 pb-4 pt-3">
          {CN_BLOCKS.map((line, i) => (
            <article
              key={`cn-${i}`}
              className="rounded-2xl px-4 py-3 border border-white/10"
              style={{ background: 'rgba(255,255,255,0.04)' }}
            >
              <p className="text-white text-[13px] leading-relaxed font-semibold whitespace-pre-wrap">{line}</p>
            </article>
          ))}

          {EN_BLOCKS.map((line, i) => (
            <article
              key={`en-${i}`}
              className="rounded-2xl px-4 py-3 border border-white/10"
              style={{ background: 'rgba(255,255,255,0.04)' }}
            >
              <p className="text-white/80 text-[12px] leading-relaxed whitespace-pre-wrap">{line}</p>
            </article>
          ))}
        </div>
      </div>
    </aside>
  )
}

