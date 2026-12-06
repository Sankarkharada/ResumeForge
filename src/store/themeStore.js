import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const initial = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: initial(),
      toggleTheme: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
    }),
    { name: 'rf-theme' },
  ),
)
