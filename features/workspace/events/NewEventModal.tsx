'use client'

import { useRef, useState } from 'react'
import { Image as ImageIcon, Loader2, X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogCloseButton,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useCreateEvent } from '@/lib/hooks/useEvents'
import MissionaryPicker from './MissionaryPicker'

const MAX_FLYER_BYTES = 5 * 1024 * 1024

const empty = { name: '', description: '', date: '', time: '', location: '' }

interface NewEventModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function NewEventModal({ open, onOpenChange }: NewEventModalProps) {
  const [form, setForm] = useState(empty)
  const [flyer, setFlyer] = useState<File | null>(null)
  const [missionaryIds, setMissionaryIds] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const createEvent = useCreateEvent()

  function patch(field: keyof typeof empty, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function reset() {
    setForm(empty)
    setFlyer(null)
    setMissionaryIds([])
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > MAX_FLYER_BYTES) {
      e.target.value = ''
      return
    }
    setFlyer(file)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    createEvent.mutate(
      { ...form, flyer: flyer ?? undefined, missionaryIds },
      {
        onSuccess: () => {
          reset()
          onOpenChange(false)
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) reset() }}>
      <DialogContent className="max-w-lg max-h-[90svh]">
        <DialogHeader>
          <div>
            <DialogTitle>New event</DialogTitle>
            <DialogDescription>Schedule a service, outreach, or gathering.</DialogDescription>
          </div>
          <DialogCloseButton />
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto min-h-0 px-6 py-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Event name <span className="text-destructive">*</span>
              </label>
              <Input
                value={form.name}
                onChange={(e) => patch('name', e.target.value)}
                placeholder="Sunday Service"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Date <span className="text-destructive">*</span>
                </label>
                <Input type="date" value={form.date} onChange={(e) => patch('date', e.target.value)} required />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Time <span className="text-destructive">*</span>
                </label>
                <Input type="time" value={form.time} onChange={(e) => patch('time', e.target.value)} required />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Location <span className="text-destructive">*</span>
              </label>
              <Input
                value={form.location}
                onChange={(e) => patch('location', e.target.value)}
                placeholder="Main auditorium, 12 Church Road"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Description <span className="font-normal normal-case text-subtle">(optional)</span>
              </label>
              <textarea
                value={form.description}
                onChange={(e) => patch('description', e.target.value)}
                placeholder="What should people know before coming?"
                rows={3}
                className="flex w-full rounded-xl border border-border bg-surface-muted px-3 py-2.5 text-sm text-heading placeholder:text-subtle outline-none transition-all duration-150 focus:border-primary focus:bg-surface focus:shadow-[0_0_0_3px_rgba(26,122,60,0.12)] resize-none"
              />
            </div>

            <MissionaryPicker selectedIds={missionaryIds} onChange={setMissionaryIds} />

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Flyer <span className="font-normal normal-case text-subtle">(optional, max 5MB)</span>
              </label>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              {flyer ? (
                <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-muted px-3 py-2.5 text-sm text-body">
                  <ImageIcon size={14} className="shrink-0 text-subtle" />
                  <span className="flex-1 truncate">{flyer.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setFlyer(null)
                      if (fileInputRef.current) fileInputRef.current.value = ''
                    }}
                    className="shrink-0 text-subtle hover:text-body"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 rounded-xl border border-dashed border-border px-3 py-2.5 text-sm text-muted-foreground hover:bg-surface-hover transition-colors duration-150"
                >
                  <ImageIcon size={14} />
                  Attach an event flyer
                </button>
              )}
            </div>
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
              type="submit"
              disabled={
                createEvent.isPending || !form.name.trim() || !form.date || !form.time || !form.location.trim()
              }
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {createEvent.isPending && <Loader2 size={14} className="animate-spin" />}
              {createEvent.isPending ? 'Creating…' : 'Create event'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
