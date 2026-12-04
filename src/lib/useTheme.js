import { useEffect, useState } from 'react'

const KEY = 'cpa-theme'
const ORDER = ['system', 'light', 'dark']

// Tema: sistema → claro → oscuro. Se aplica como data-theme en <html>.
export function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(KEY) || 'system'
    } catch {
      return 'system'
    }
  })
  useEffect(() => {
    const el = document.documentElement
    if (theme === 'system') delete el.dataset.theme
    else el.dataset.theme = theme
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      /* sin almacenamiento */
    }
  }, [theme])
  const cycle = () => setTheme(ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length])
  return { theme, cycle }
}
