import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type Backup, makeBackup, parseBackup } from '../data/backup'
import { db } from '../data/db'
import { Button } from './Button'
import { Modal } from './Modal'

function download(backup: Backup) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = `chess-trainer-${backup.exportedAt.slice(0, 10)}.json`
  link.click()
  // Some browsers read the file only after the click has returned.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function BackupSettings() {
  const { t, i18n } = useTranslation()
  const [message, setMessage] = useState<
    'imported' | 'invalid' | 'tooNew' | 'exportFailed' | 'importFailed' | null
  >(null)
  const [pending, setPending] = useState<Backup | null>(null)

  async function exportProgress() {
    setMessage(null)
    try {
      download(makeBackup(await db.boards.toArray(), new Date()))
    } catch {
      setMessage('exportFailed')
    }
  }

  async function readFile(file: File) {
    setMessage(null)
    const result = parseBackup(await file.text().catch(() => ''))
    if (typeof result === 'string') setMessage(result)
    else setPending(result)
  }

  async function restore(backup: Backup) {
    try {
      await db.transaction('rw', db.boards, async () => {
        await db.boards.clear()
        await db.boards.bulkAdd(backup.boards)
      })
      setMessage('imported')
    } catch {
      setMessage('importFailed')
    }
  }

  return (
    <section className="mt-8">
      <h2 className="text-xl font-semibold">{t('backup.title')}</h2>
      <p className="mt-2 max-w-prose text-muted">{t('backup.description')}</p>
      <div className="mt-4 flex flex-wrap items-end gap-6">
        <Button onClick={exportProgress}>{t('backup.export')}</Button>
        <label className="grid min-w-0 gap-1">
          {t('backup.import')}
          <input
            type="file"
            accept=".json,application/json"
            className="max-w-full file:mr-3 file:rounded-md file:border file:border-muted file:bg-surface file:px-3 file:py-2"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void readFile(file)
              event.target.value = '' // so that picking the same file again works
            }}
          />
        </label>
      </div>
      <p role="status" className="mt-3 font-semibold">
        {message && t(`backup.${message}`)}
      </p>
      {pending && (
        <Modal
          title={t('backup.confirmTitle')}
          onClose={(value) => {
            setPending(null)
            if (value === 'replace') void restore(pending)
          }}
        >
          <p className="mt-3">
            {t('backup.confirmText', {
              date: new Date(pending.exportedAt).toLocaleString(i18n.language, {
                dateStyle: 'long',
                timeStyle: 'short',
              }),
            })}
          </p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Button type="submit" value="">
              {t('backup.cancel')}
            </Button>
            <Button type="submit" value="replace">
              {t('backup.replace')}
            </Button>
          </div>
        </Modal>
      )}
    </section>
  )
}
