import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import LocalFeed from './pages/LocalFeed'
import POIDetail from './pages/POIDetail'
import VideoViewer from './pages/VideoViewer'
import Profile from './pages/Profile'
import Inbox from './pages/Inbox'
import Create from './pages/Create'
import BottomNav from './components/BottomNav'
import DeviceShell from './components/DeviceShell'
import IOSStatusBar from './components/IOSStatusBar'
import ProductIntroCard from './components/ProductIntroCard'
import { useStore } from './store'

function AnimatedRoutes() {
  const location = useLocation()
  const isDetail = location.pathname.startsWith('/poi/') || location.pathname.startsWith('/video/')
  const isCreate = location.pathname === '/create'
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{
          opacity: isCreate ? 1 : 0,
          y: isCreate ? 0 : isDetail ? 0 : 8,
        }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: isCreate ? 0 : 0.15, ease: 'easeOut' }}
        className="flex min-h-0 flex-1 flex-col bg-black overflow-hidden"
      >
        <Routes location={location}>
          <Route path="/" element={<LocalFeed />} />
          <Route path="/poi/:id" element={<POIDetail />} />
          <Route path="/video/:id" element={<VideoViewer />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/inbox" element={<Inbox />} />
          <Route path="/create" element={<Create />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

function Toast() {
  const { toast } = useStore()
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key="toast"
          initial={{ opacity: 0, y: 16, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          className="pointer-events-none absolute z-[9999] left-1/2 -translate-x-1/2"
          style={{ bottom: 104 }}
        >
          <div
            className="flex items-center gap-2 px-4 py-[10px] rounded-full"
            style={{
              background: 'linear-gradient(135deg,#1e1035,#2d1b69)',
              border: '1px solid rgba(167,139,250,0.5)',
              boxShadow: '0 4px 24px rgba(124,58,237,0.45)',
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ fontSize: 14 }}>🎟</span>
            <span className="text-white font-semibold" style={{ fontSize: 13 }}>{toast}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function CelebrationFx() {
  const tick = useStore(s => s.celebrateTick)
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!tick) return
    setShow(true)
    const t = setTimeout(() => setShow(false), 900)
    return () => clearTimeout(t)
  }, [tick])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-[9998]"
        >
          {[
            { x: '20%', y: '56%', d: 0 },
            { x: '36%', y: '48%', d: 0.05 },
            { x: '52%', y: '58%', d: 0.1 },
            { x: '68%', y: '50%', d: 0.15 },
            { x: '80%', y: '60%', d: 0.2 },
          ].map((p, i) => (
            <motion.span
              key={i}
              className="absolute text-[28px]"
              style={{ left: p.x, top: p.y, textShadow: '0 6px 18px rgba(0,0,0,0.35)' }}
              initial={{ opacity: 0, scale: 0.6, y: 8 }}
              animate={{ opacity: [0, 1, 1, 0], scale: [0.6, 1.1, 1, 0.9], y: [8, -8, -24, -40], rotate: [0, -8, 6, 0] }}
              transition={{ duration: 0.8, delay: p.d, ease: 'easeOut' }}
            >
              🎉
            </motion.span>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function MobileLocalNotice() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const isMobileViewport = window.innerWidth < 900
    if (!isMobileViewport) return
    setOpen(true)
  }, [])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="absolute inset-0 z-[10000]"
            style={{ background: 'rgba(0,0,0,0.45)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            className="absolute inset-0 z-[10001] flex items-center justify-center px-6 pointer-events-none"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 6 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          >
            <div
              className="w-full max-w-[300px] overflow-hidden rounded-2xl pointer-events-auto"
              style={{
                background: 'rgba(245,245,247,0.92)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
              }}
            >
              <div className="px-5 pt-5 pb-4 text-center">
                <p className="text-black font-semibold text-[16px]">提示</p>
                <p className="text-black/75 text-[14px] leading-relaxed mt-2">
                  本次是针对 Local 的再设计。电脑端左侧有完整方案说明。
                </p>
              </div>
              <div style={{ borderTop: '1px solid rgba(60,60,67,0.25)' }}>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-full h-11 text-[#007AFF] font-semibold text-[17px] active:opacity-70"
                >
                  OK
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <DeviceShell leftRail={<ProductIntroCard />}>
        <div className="flex h-full min-h-0 flex-1 flex-col bg-black">
          <IOSStatusBar />
          <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
            <AnimatedRoutes />
            <BottomNav />
            <CelebrationFx />
            <MobileLocalNotice />
          </div>
          <Toast />
        </div>
      </DeviceShell>
    </BrowserRouter>
  )
}
