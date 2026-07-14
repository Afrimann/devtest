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
import { useUpdateEvent } from '@/lib/hooks/useEvents'
import type { Event } from '@/lib/types/event.types'
import MissionaryPicker from './MissionaryPicker'

const MAX_FLYER_BYTES = 5 * 1024 * 1024

interface EventEditModalProps {
  event: Event | null
  onClose: () => void
}

export default function EventEditModal({ event, onClose }: EventEditModalProps) {
  const [form, setForm] = useState({ name: '', description: '', date: '', time: '', location: '' })
  const [flyer, setFlyer] = useState<File | null>(null)
  const [missionaryIds, setMissionaryIds] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const updateEvent = useUpdateEvent()

  const [prevEventId, setPrevEventId] = useState(event?.id)
  if (event?.id !== prevEventId) {
    setPrevEventId(event?.id)
    if (event) {
      setForm({
        name: event.name,
        description: event.description ?? '',
        date: event.date,
        time: event.time,
        location: event.location,
      })
      setMissionaryIds(event.missionaryIds ?? [])
      setFlyer(null)
    }
  }

  function patch(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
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
    if (!event) return
    updateEvent.mutate(
      { id: event.id, data: { ...form, flyer: flyer ?? undefined, missionaryIds } },
      { onSuccess: () => onClose() },
    )
  }

  return (
    <Dialog open={!!event} onOpenChange={(v) => { if (!v) onClose() }}>
      <DialogContent className="max-w-lg max-h-[90svh]">
        <DialogHeader>
          <div>
            <DialogTitle>Edit event</DialogTitle>
            <DialogDescription>Update this event&apos;s details.</DialogDescription>
          </div>
          <DialogCloseButton />
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto min-h-0 px-6 py-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Event name <span className="text-destructive">*</span>
              </label>
              <Input value={form.name} onChange={(e) => patch('name', e.target.value)} required />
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
              <Input value={form.location} onChange={(e) => patch('location', e.target.value)} required />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Description <span className="font-normal normal-case text-subtle">(optional)</span>
              </label>
              <textarea
                value={form.description}
                onChange={(e) => patch('description', e.target.value)}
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
                  {event?.flyerUrl ? 'Replace event flyer' : 'Attach an event flyer'}
                </button>
              )}
            </div>
          </div>

          <DialogFooter className="bg-surface-muted">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-body bg-surface border border-border hover:bg-surface-hover transition-colors duration-150"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                updateEvent.isPending || !form.name.trim() || !form.date || !form.time || !form.location.trim()
              }
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {updateEvent.isPending && <Loader2 size={14} className="animate-spin" />}
              {updateEvent.isPending ? 'Saving…' : 'Save changes'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
