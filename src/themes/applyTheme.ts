import { themes, getTheme } from './themes'
import type { ThemeId } from './types'

export function applyTheme(themeId: ThemeId): void {
  const theme = getTheme(themeId)
  const root = document.documentElement

  const allKeys = new Set<string>()
  for (const t of themes) {
    for (const key of Object.keys(t.variables)) {
      allKeys.add(key)
    }
  }
  for (const key of allKeys) {
    root.style.removeProperty(key)
  }

  for (const [key, value] of Object.entries(theme.variables)) {
    root.style.setProperty(key, value)
  }

  root.setAttribute('data-theme', theme.id)
  root.style.colorScheme =
    theme.id === 'dark' ||
    theme.id === 'pixel-arcade' ||
    theme.id === 'cyberpunk' ||
    theme.id === '2077'
      ? 'dark'
      : 'light'
}
