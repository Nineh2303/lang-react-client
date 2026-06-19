import { create } from 'zustand'

type Theme = 'light' | 'dark' | 'system'

interface ThemeState {
  theme: Theme
  setTheme: (t: Theme) => void
  init: () => void
}

function apply(t: Theme) {
  const root = document.documentElement
  root.classList.remove('light', 'dark')
  if (t === 'system') {
    root.classList.add(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  } else {
    root.classList.add(t)
  }
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: 'system',

  setTheme: (t: Theme) => {
    set({ theme: t })
    localStorage.setItem('theme', t)
    apply(t)
  },

  init: () => {
    const saved = (localStorage.getItem('theme') as Theme | null) ?? 'system'
    set({ theme: saved })
    apply(saved)
  },
}))

