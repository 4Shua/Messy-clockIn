import { useId, useState, type ReactNode } from 'react'

interface CollapsibleSettingsGroupProps {
  title: string
  summary?: ReactNode
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
}

export function CollapsibleSettingsGroup({
  title,
  summary,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  children,
}: CollapsibleSettingsGroupProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const panelId = useId()
  const open = controlledOpen ?? internalOpen

  const toggle = () => {
    const next = !open
    onOpenChange?.(next)
    if (controlledOpen === undefined) {
      setInternalOpen(next)
    }
  }

  return (
    <section className="settings-group">
      <button
        type="button"
        className={`settings-group-header${open ? ' open' : ''}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        <span className="settings-group-leading">
          <strong>{title}</strong>
          {!open && summary ? (
            <span className="settings-group-summary">{summary}</span>
          ) : null}
        </span>
        <span className="settings-group-chevron" aria-hidden="true">
          {open ? '▾' : '▸'}
        </span>
      </button>
      {open ? (
        <div id={panelId} className="settings-group-body">
          {children}
        </div>
      ) : null}
    </section>
  )
}
