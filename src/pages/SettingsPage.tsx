import { useRef, useState } from 'react'
import { CollapsibleSettingsGroup } from '../components/CollapsibleSettingsGroup'
import { ThemePicker } from '../components/ThemePicker'
import { APP_VERSION } from '../constants/app'
import { useAppDataContext } from '../context/AppDataContext'
import {
  backupResultMessage,
  getBackupErrorMessage,
  isNativeApp,
  saveBackupFile,
} from '../utils/backupFile'

function isShareCanceledError(err: unknown): boolean {
  const msg =
    err instanceof Error
      ? err.message.toLowerCase()
      : String(err).toLowerCase()
  return msg.includes('cancel') || msg.includes('abort')
}

export function SettingsPage() {
  const { exportBackup, importBackup } = useAppDataContext()
  const fileRef = useRef<HTMLInputElement>(null)
  const [exporting, setExporting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleExport = async () => {
    setExporting(true)
    setMessage('')
    setError('')
    try {
      const json = await exportBackup()
      const mode = await saveBackupFile(json)
      const resultText = backupResultMessage(mode)
      setMessage(resultText)
      if (isNativeApp()) {
        alert(resultText)
      }
    } catch (err) {
      if (isShareCanceledError(err)) return
      const errText = getBackupErrorMessage(err)
      setError(errText)
      if (isNativeApp()) {
        alert(`导出失败：${errText}`)
      }
    } finally {
      setExporting(false)
    }
  }

  const handleImport = async (file: File) => {
    try {
      const text = await file.text()
      if (confirm('导入会覆盖当前所有数据，确定继续？')) {
        await importBackup(text)
        alert('导入成功')
      }
    } catch (err) {
      alert(`导入失败：${getBackupErrorMessage(err)}`)
    }
  }

  return (
    <section className="page">
      <header className="page-header">
        <h1>设置</h1>
        <p>个性化与数据管理</p>
      </header>

      <ThemePicker />

      <CollapsibleSettingsGroup title="数据备份" summary="导出 / 导入 JSON">
        <div className="card-list">
          <button
            type="button"
            className="primary-btn block"
            onClick={() => void handleExport()}
            disabled={exporting}
          >
            {exporting ? '导出中…' : '导出备份 JSON'}
          </button>
          {message ? <p className="hint success">{message}</p> : null}
          {error ? <p className="hint error">{error}</p> : null}
          <button
            type="button"
            className="ghost-btn block"
            onClick={() => fileRef.current?.click()}
          >
            从 JSON 导入
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void handleImport(file)
              e.target.value = ''
            }}
          />
        </div>
      </CollapsibleSettingsGroup>

      <p className="version-tag">版本 v{APP_VERSION}</p>
    </section>
  )
}
