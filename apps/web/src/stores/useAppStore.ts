import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Currency, UserProfile } from '../lib/api';

export interface HomeVars {
  hasElevator: boolean;
  walkToStationMin: number;
  reentryBufferMin: number;
}

export interface MeetingItem {
  id: string;
  title: string;
  startTime: string;
  oneThing: string;
  completed: boolean;
}

interface AppState {
  token: string | null;
  user: UserProfile | null;
  currency: Currency;
  colorMode: 'light' | 'dark';
  homeVars: HomeVars;
  meetings: MeetingItem[];
  lastReceiptId: string | null;
  setAuth: (token: string, user: UserProfile) => void;
  logout: () => void;
  setCurrency: (currency: Currency) => void;
  toggleColorMode: () => void;
  setHomeVars: (vars: HomeVars) => void;
  addMeeting: (meeting: MeetingItem) => void;
  toggleMeetingDone: (id: string) => void;
  setLastReceiptId: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      currency: 'KRW',
      colorMode: 'dark',
      homeVars: {
        hasElevator: true,
        walkToStationMin: 8,
        reentryBufferMin: 5
      },
      meetings: [
        {
          id: 'mtg-demo-1',
          title: 'Product Sync & Investor Demo',
          startTime: new Date(Date.now() + 90 * 60_000).toISOString(),
          oneThing: 'Finalize Pricing & Enterprise Proof Flow',
          completed: false
        }
      ],
      lastReceiptId: null,
      setAuth: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
      setCurrency: (currency) => set({ currency }),
      toggleColorMode: () =>
        set((state) => {
          const next = state.colorMode === 'dark' ? 'light' : 'dark';
          document.documentElement.setAttribute('data-theme', next);
          return { colorMode: next };
        }),
      setHomeVars: (homeVars) => set({ homeVars }),
      addMeeting: (meeting) => set((state) => ({ meetings: [...state.meetings, meeting] })),
      toggleMeetingDone: (id) =>
        set((state) => ({
          meetings: state.meetings.map((m) => (m.id === id ? { ...m, completed: !m.completed } : m))
        })),
      setLastReceiptId: (lastReceiptId) => set({ lastReceiptId })
    }),
    {
      name: 'dont-be-late-store'
    }
  )
);
