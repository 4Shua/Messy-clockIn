import { useState } from 'react'
import { CollapsibleSettingsGroup } from './CollapsibleSettingsGroup'
import { ThemePreview, ThemeSummary } from './ThemePreview'
import { useTheme } from '../context/ThemeContext'

export function ThemePicker() {
  const { themeId, theme, themes, setThemeId } = useTheme()
  const [open, setOpen] = useState(false)

  const handleSelect = (id: string) => {
    setThemeId(id)
    setOpen(false)
  }

  return (
    <CollapsibleSettingsGroup
      title="主题"
      summary={<ThemeSummary theme={theme} />}
      open={open}
      onOpenChange={setOpen}
    >
      <div className="theme-picker-scroll">
        <div className="theme-picker" role="listbox" aria-label="选择主题">
          {themes.map((item) => {
            const selected = item.id === themeId

            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={selected}
                className={`theme-option${selected ? ' selected' : ''}`}
                onClick={() => handleSelect(item.id)}
              >
                <ThemePreview theme={item} />
                <span className="theme-option-text">
                  <strong>{item.name}</strong>
                  {item.description ? <small>{item.description}</small> : null}
                </span>
                {selected ? <span className="theme-check">✓</span> : null}
              </button>
            )
          })}
        </div>
      </div>
    </CollapsibleSettingsGroup>
  )
}
