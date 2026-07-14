'use client'

import { useRef, useState } from 'react'
import { Upload, FileText, AlertCircle } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogCloseButton,
} from '@/components/ui/dialog'
import { useImportContacts } from '@/lib/hooks/useContacts'
import EventSelect from './EventSelect'

const REQUIRED_HEADERS = ['first name', 'last name', 'number', 'address']
const MISSING_HEADERS_ERROR =
  'Import failed — required fields missing. Your file must include: First Name, Last Name, Number, Address.'

function parseHeaderRow(text: string): string[] {
  const firstLine = text.split(/\r\n|\r|\n/, 1)[0] ?? ''
  return firstLine.split(',').map((h) => h.trim().replace(/^"|"$/g, '').toLowerCase())
}

function countDataRows(text: string): number {
  return text.split(/\r\n|\r|\n/).slice(1).filter((line) => line.trim().length > 0).length
}

interface ImportContactsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function ImportContactsModal({ open, onOpenChange }: ImportContactsModalProps) {
  const [file, setFile] = useState<File | null>(null)
  const [headerError, setHeaderError] = useState<string | null>(null)
  const [rowCount, setRowCount] = useState<number | null>(null)
  const [reading, setReading] = useState(false)
  const [eventId, setEventId] = useState<string | undefined>(undefined)
  const inputRef = useRef<HTMLInputElement>(null)
  const importContacts = useImportContacts()

  function reset() {
    setFile(null)
    setHeaderError(null)
    setRowCount(null)
    setEventId(undefined)
    if (inputRef.current) inputRef.current.value = ''
  }

  function handleFileSelect(selected: File | null) {
    if (!selected) return
    setReading(true)
    setFile(selected)
    setHeaderError(null)
    setRowCount(null)

    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : ''
      const headers = parseHeaderRow(text)
      const missing = REQUIRED_HEADERS.some((required) => !headers.includes(required))
      if (missing) {
        setHeaderError(MISSING_HEADERS_ERROR)
      } else {
        setRowCount(countDataRows(text))
      }
      setReading(false)
    }
    reader.onerror = () => {
      setHeaderError('Could not read this file. Please try again.')
      setReading(false)
    }
    reader.readAsText(selected)
  }

  function handleImport() {
    if (!file || headerError) return
    importContacts.mutate({ file, eventId }, {
      onSuccess: () => {
        reset()
        onOpenChange(false)
      },
    })
  }

  const canImport = !!file && !headerError && !reading && !importContacts.isPending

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

          <label
            className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed cursor-pointer transition-colors duration-150 px-4 py-8 text-center"
            style={{
              borderColor: headerError ? '#fca5a5' : '#e5e7eb',
              backgroundColor: headerError ? '#fef2f2' : '#fafafa',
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
              <p className="text-xs text-muted-foreground">
                Must include First Name, Last Name, Number, and Address columns
              </p>
            )}
          </label>

          {reading && <p className="text-xs text-muted-foreground">Checking file…</p>}

          {headerError && (
            <div className="flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm" style={{ backgroundColor: '#fef2f2', color: '#b91c1c' }}>
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{headerError}</span>
            </div>
          )}

          {!headerError && rowCount !== null && (
            <p className="text-xs text-muted-foreground">
              {rowCount} contact{rowCount !== 1 ? 's' : ''} detected. Rows missing an address will still be imported.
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
            className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {importContacts.isPending ? 'Importing…' : 'Import'}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
