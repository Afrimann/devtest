'use client'

import { useRef, useState } from 'react'
import { Upload, FileText, AlertCircle, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogCloseButton,
} from '@/components/ui/dialog'
import { useBatchCreateContacts } from '@/lib/hooks/useContacts'
import { IMPORT_REQUIRED_HEADERS, IMPORT_OPTIONAL_HEADERS, titleCaseHeader, parseContactsCSV } from '@/lib/utils/csv'
import type { CreateContactRequest } from '@/lib/types/contact.types'
import EventSelect from './EventSelect'

// The batch-create endpoint accepts at most 100 contacts per request and is
// all-or-nothing, so larger files are split into sequential chunks.
const MAX_BATCH_SIZE = 100

const REQUIRED_HEADERS_LABEL = IMPORT_REQUIRED_HEADERS.map(titleCaseHeader).join(', ')
const OPTIONAL_HEADERS_LABEL = IMPORT_OPTIONAL_HEADERS.map(titleCaseHeader).join(', ')
const MISSING_HEADERS_ERROR = `Import failed — required fields missing. Your file must include: ${REQUIRED_HEADERS_LABEL}.`

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = []
  for (let i = 0; i < items.length; i += size) chunks.push(items.slice(i, i + size))
  return chunks
}

interface ImportContactsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function ImportContactsModal({ open, onOpenChange }: ImportContactsModalProps) {
  const [file, setFile] = useState<File | null>(null)
  const [headerError, setHeaderError] = useState<string | null>(null)
  const [contacts, setContacts] = useState<CreateContactRequest[]>([])
  const [reading, setReading] = useState(false)
  const [eventId, setEventId] = useState<string | undefined>(undefined)
  const [importing, setImporting] = useState(false)
  const [importProgress, setImportProgress] = useState({ current: 0, total: 0 })
  const inputRef = useRef<HTMLInputElement>(null)
  const batchCreateContacts = useBatchCreateContacts()

  function reset() {
    setFile(null)
    setHeaderError(null)
    setContacts([])
    setEventId(undefined)
    if (inputRef.current) inputRef.current.value = ''
  }

  function handleFileSelect(selected: File | null) {
    if (!selected) return
    setReading(true)
    setFile(selected)
    setHeaderError(null)
    setContacts([])

    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : ''
      const { missingRequiredHeaders, contacts: parsed } = parseContactsCSV(text)
      if (missingRequiredHeaders.length > 0) {
        setHeaderError(MISSING_HEADERS_ERROR)
      } else {
        setContacts(parsed)
      }
      setReading(false)
    }
    reader.onerror = () => {
      setHeaderError('Could not read this file. Please try again.')
      setReading(false)
    }
    reader.readAsText(selected)
  }

  async function handleImport() {
    if (!file || headerError || contacts.length === 0 || importing) return
    const payload = eventId ? contacts.map((c) => ({ ...c, eventId })) : contacts
    console.log(payload);
    
    // const batches = chunk(payload, MAX_BATCH_SIZE)
    // setImportProgress({ current: 0, total: batches.length })
    setImporting(true)
    try {
      // for (let i = 0; i < batches.length; i++) {
      //   await batchCreateContacts.mutateAsync(batches[i])
      //   setImportProgress({ current: i + 1, total: batches.length })
      // }
      await batchCreateContacts.mutate(payload)
      reset()
      onOpenChange(false)
    } catch {
      // Error toast already surfaced by useBatchCreateContacts; keep the
      // modal open so the user can see how far the import got.
    } finally {
      setImporting(false)
    }
  }

  const canImport = !!file && !headerError && !reading && contacts.length > 0 && !importing

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v) }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div>
            <DialogTitle>Import contacts</DialogTitle>
            <DialogDescription>Upload a CSV file of contacts to add.</DialogDescription>
          </div>
          <DialogCloseButton />
        </DialogHeader>

        <div className="px-6 py-5 flex flex-col gap-4">
          <EventSelect value={eventId} onChange={setEventId} label="Tag all imported contacts to event" />

          <div className="rounded-xl border border-border bg-surface-muted px-3 py-2.5 flex flex-col gap-2">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Required columns</p>
              <p className="text-sm text-body mt-0.5">{REQUIRED_HEADERS_LABEL}</p>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Optional columns</p>
              <p className="text-sm text-body mt-0.5">{OPTIONAL_HEADERS_LABEL}</p>
            </div>
          </div>

          <label
            className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed cursor-pointer transition-colors duration-150 px-4 py-8 text-center"
            style={{
              borderColor: headerError ? 'var(--color-destructive-ring)' : 'var(--color-border)',
              backgroundColor: headerError ? 'var(--color-destructive-muted)' : 'var(--color-surface-muted)',
            }}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files?.[0] ?? null)}
            />
            {file ? (
              <FileText size={22} className="text-muted-foreground" />
            ) : (
              <Upload size={22} className="text-muted-foreground" />
            )}
            <p className="text-sm font-medium text-body">
              {file ? file.name : 'Click to choose a CSV file'}
            </p>
            {!file && (
              <p className="text-sm text-muted-foreground">
                Must include {REQUIRED_HEADERS_LABEL} columns
              </p>
            )}
          </label>

          {reading && <p className="text-sm text-muted-foreground">Checking file…</p>}

          {headerError && (
            <div className="flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm" style={{ backgroundColor: 'var(--color-destructive-muted)', color: 'var(--color-destructive)' }}>
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{headerError}</span>
            </div>
          )}

          {!headerError && !reading && file && (
            <p className="text-sm text-muted-foreground">
              {contacts.length} contact{contacts.length !== 1 ? 's' : ''} detected. Rows missing optional fields will still be imported.
            </p>
          )}
        </div>

        <DialogFooter className="bg-surface-muted">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-body bg-surface border border-border hover:bg-surface-hover transition-colors duration-150"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={!canImport}
            className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {importing && <Loader2 size={14} className="animate-spin" />}
            {importing
              ? importProgress.total > 1
                ? `Importing batch ${importProgress.current + 1}/${importProgress.total}…`
                : 'Importing…'
              : 'Import'}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
