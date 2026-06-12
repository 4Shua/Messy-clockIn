import type { ThemeDefinition } from '../themes/types'

interface ThemePreviewProps {
  theme: ThemeDefinition
  size?: 'md' | 'sm'
}

export function ThemePreview({ theme, size = 'md' }: ThemePreviewProps) {
  const [bg, accent, card] = theme.preview

  return (
    <span
      className={`theme-preview theme-preview-${size}`}
      aria-hidden="true"
    >
      <span className="theme-preview-bg" style={{ background: bg }} />
      <span className="theme-preview-card" style={{ background: card }} />
      <span className="theme-preview-accent" style={{ background: accent }} />
    </span>
  )
}

interface ThemeSummaryProps {
  theme: ThemeDefinition
}

export function ThemeSummary({ theme }: ThemeSummaryProps) {
  return (
    <span className="theme-summary">
      <ThemePreview theme={theme} size="sm" />
      <span className="theme-summary-text">
        <span>{theme.name}</span>
        {theme.description ? <small>{theme.description}</small> : null}
      </span>
    </span>
  )
}
