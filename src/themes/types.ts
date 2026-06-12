export type ThemeId = string

export type ThemeVariables = Record<`--${string}`, string>

export interface ThemeDefinition {
  id: ThemeId
  name: string
  description?: string
  /** 预览色：背景、强调色、卡片色 */
  preview: [string, string, string]
  /** 标准 / 像素等特殊 UI 变体 */
  variant?: 'standard' | 'pixel' | 'cute' | 'cyber' | '2077' | 'stardew'
  variables: ThemeVariables
}
