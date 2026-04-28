import { create } from 'zustand'

export interface RSVPEvent {
  id: string
  title: string
  date: string
  time: string
  location: string
  friendCount: number
  confirmed: boolean
}

interface AppState {
  rsvpEvents: RSVPEvent[]
  activeTab: string
  pulseMapOpen: boolean
  selectedPOI: string | null
  toast: string | null
  celebrateTick: number
  addRSVP: (event: RSVPEvent) => void
  setActiveTab: (tab: string) => void
  setPulseMapOpen: (open: boolean) => void
  setSelectedPOI: (poi: string | null) => void
  showToast: (message: string) => void
  celebrate: () => void
}

export const useStore = create<AppState>((set) => ({
  rsvpEvents: [],
  activeTab: 'Local',
  pulseMapOpen: false,
  selectedPOI: null,
  toast: null,
  celebrateTick: 0,
  addRSVP: (event) =>
    set((s) => ({ rsvpEvents: [...s.rsvpEvents.filter(e => e.id !== event.id), event] })),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setPulseMapOpen: (open) => set({ pulseMapOpen: open }),
  setSelectedPOI: (poi) => set({ selectedPOI: poi }),
  showToast: (message) => {
    set({ toast: message })
    setTimeout(() => set({ toast: null }), 3000)
  },
  celebrate: () => set((s) => ({ celebrateTick: s.celebrateTick + 1 })),
}))
