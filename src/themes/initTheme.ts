import { applyTheme } from './applyTheme'
import { loadStoredThemeId } from './storage'

/** 在 React 渲染前应用主题，避免闪烁 */
export function initTheme(): void {
  applyTheme(loadStoredThemeId())
}
