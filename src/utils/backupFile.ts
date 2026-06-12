import { Capacitor } from '@capacitor/core'
import { APP_DISPLAY_NAME } from '../constants/app'
import { Clipboard } from '@capacitor/clipboard'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

export type BackupExportMode = 'share-file' | 'share-text' | 'clipboard' | 'download'

function backupFilename(): string {
  return `habit-backup-${new Date().toISOString().slice(0, 10)}.json`
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message
  if (typeof err === 'object' && err && 'message' in err) {
    return String((err as { message: unknown }).message)
  }
  return String(err)
}

function isShareCanceled(err: unknown): boolean {
  const msg = getErrorMessage(err).toLowerCase()
  return msg.includes('cancel') || msg.includes('abort')
}

function downloadInBrowser(json: string, filename: string): void {
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function isMobileBrowser(): boolean {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
}

async function writeBackupFile(json: string, filename: string): Promise<string> {
  await Filesystem.writeFile({
    path: filename,
    data: json,
    directory: Directory.Cache,
    encoding: Encoding.UTF8,
  })

  const { uri } = await Filesystem.getUri({
    directory: Directory.Cache,
    path: filename,
  })

  return uri
}

async function shareBackupFile(uri: string): Promise<void> {
  await Share.share({
    title: `${APP_DISPLAY_NAME}备份`,
    files: [uri],
    dialogTitle: '导出备份',
  })
}

async function shareBackupText(json: string): Promise<void> {
  await Share.share({
    title: `${APP_DISPLAY_NAME}备份`,
    text: json,
    dialogTitle: '导出备份',
  })
}

async function copyBackup(json: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await Clipboard.write({ string: json })
    return
  }

  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(json)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = json
  textarea.style.position = 'fixed'
  textarea.style.left = '-9999px'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  document.body.removeChild(textarea)
}

async function exportOnNative(json: string, filename: string): Promise<BackupExportMode> {
  try {
    const fileUri = await writeBackupFile(json, filename)
    await shareBackupFile(fileUri)
    return 'share-file'
  } catch (err) {
    if (isShareCanceled(err)) throw err
  }

  try {
    await shareBackupText(json)
    return 'share-text'
  } catch (err) {
    if (isShareCanceled(err)) throw err
  }

  await copyBackup(json)
  return 'clipboard'
}

async function shareViaWebApi(json: string, filename: string): Promise<boolean> {
  if (!navigator.share) return false

  const file = new File([json], filename, { type: 'application/json' })
  const payload = { files: [file], title: `${APP_DISPLAY_NAME}备份` }

  if (navigator.canShare && !navigator.canShare(payload)) return false

  await navigator.share(payload)
  return true
}

export async function saveBackupFile(json: string): Promise<BackupExportMode> {
  const filename = backupFilename()

  if (Capacitor.isNativePlatform()) {
    return exportOnNative(json, filename)
  }

  try {
    if (await shareViaWebApi(json, filename)) return 'share-file'
  } catch (err) {
    if (isShareCanceled(err)) throw err
  }

  if (isMobileBrowser()) {
    await copyBackup(json)
    return 'clipboard'
  }

  downloadInBrowser(json, filename)
  return 'download'
}

export function backupResultMessage(mode: BackupExportMode): string {
  switch (mode) {
    case 'share-file':
      return '已打开分享面板，请选择「保存到文件」或发送给微信'
    case 'share-text':
      return '已打开分享面板（文本模式），请保存或发送备份内容'
    case 'clipboard':
      return '分享不可用，备份已复制到剪贴板，请粘贴到备忘录保存'
    case 'download':
      return '备份文件已开始下载'
  }
}

export function getBackupErrorMessage(err: unknown): string {
  return getErrorMessage(err) || '导出失败，请重试'
}

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform()
}
