import { DEFAULT_THEME_ID } from './themes'
import { isValidThemeId } from './themes'
import type { ThemeId } from './types'

const STORAGE_KEY = 'habit-checkin-theme'

export function loadStoredThemeId(): ThemeId {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && isValidThemeId(stored)) return stored
  } catch {
    // localStorage unavailable
  }
  return DEFAULT_THEME_ID
}

export function saveThemeId(id: ThemeId): void {
  try {
    localStorage.setItem(STORAGE_KEY, id)
  } catch {
    // ignore
  }
}
