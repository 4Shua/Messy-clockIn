import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { applyTheme } from '../themes/applyTheme'
import { loadStoredThemeId, saveThemeId } from '../themes/storage'
import { themes } from '../themes/themes'
import type { ThemeDefinition, ThemeId } from '../themes/types'

interface ThemeContextValue {
  themeId: ThemeId
  theme: ThemeDefinition
  themes: ThemeDefinition[]
  setThemeId: (id: ThemeId) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>(() => loadStoredThemeId())

  const setThemeId = useCallback((id: ThemeId) => {
    applyTheme(id)
    saveThemeId(id)
    setThemeIdState(id)
  }, [])

  const value = useMemo(
    () => ({
      themeId,
      theme: themes.find((t) => t.id === themeId) ?? themes[0],
      themes,
      setThemeId,
    }),
    [themeId, setThemeId],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return ctx
}
