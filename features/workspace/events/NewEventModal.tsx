'use client'

import { useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { Image as ImageIcon, Loader2, X } from 'lucide-react'
import { toast } from 'sonner'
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
import { Textarea } from '@/components/ui/textarea'
import { ImageCropperDialog } from '@/components/ui/image-cropper'
import { useCreateEvent } from '@/lib/hooks/useEvents'
import EventDateTimeFields from './EventDateTimeFields'
import { isPastDateTime } from './event-format'
import type { Coordinates } from './LocationPicker'

// Leaflet touches `window` at import time — must never be server-rendered.
const LocationPicker = dynamic(() => import('./LocationPicker'), { ssr: false })

const MAX_FLYER_BYTES = 5 * 1024 * 1024

const empty = { name: '', description: '', date: '', time: '' }

interface NewEventModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function NewEventModal({ open, onOpenChange }: NewEventModalProps) {
  const [form, setForm] = useState(empty)
  const [coords, setCoords] = useState<Coordinates | null>(null)
  const [flyer, setFlyer] = useState<File | null>(null)
  const [flyerError, setFlyerError] = useState<string | null>(null)
  const [pendingCrop, setPendingCrop] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const createEvent = useCreateEvent()

  function patch(field: keyof typeof empty, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function reset() {
    setForm(empty)
    setCoords(null)
    setFlyer(null)
    setFlyerError(null)
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    // Reset immediately so re-picking the same file still fires onChange.
    e.target.value = ''
    if (!file) return
    if (file.size > MAX_FLYER_BYTES) {
      setFlyerError('Image must be under 5 MB. Please choose a smaller file.')
      return
    }
    setFlyerError(null)
    setPendingCrop(file)
  }

  function handleCropped(cropped: File) {
    setPendingCrop(null)
    setFlyer(cropped)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!flyer || !coords) return

    if (isPastDateTime(form.date, form.time)) {
      toast.error('Event date and time cannot be in the past.')
      return
    }

    createEvent.mutate(
      { ...form, latitude: coords.lat, longitude: coords.lng, image: flyer },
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
      <DialogContent
        className="max-w-lg max-h-[90svh]"
        // The cropper portals outside this content, so dragging in it would
        // otherwise read as an outside interaction and discard the whole form.
        onInteractOutside={(e) => {
          if (pendingCrop) e.preventDefault()
        }}
      >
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
              <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Event name <span className="text-destructive">*</span>
              </label>
              <Input
                value={form.name}
                onChange={(e) => patch('name', e.target.value)}
                placeholder="Sunday Service"
                required
              />
            </div>

            <EventDateTimeFields
              date={form.date}
              time={form.time}
              onDateChange={(v) => patch('date', v)}
              onTimeChange={(v) => patch('time', v)}
            />

            <LocationPicker value={coords} onChange={setCoords} />

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Description <span className="font-normal normal-case text-subtle">(optional)</span>
              </label>
              <Textarea
                value={form.description}
                onChange={(e) => patch('description', e.target.value)}
                placeholder="What should people know before coming?"
                rows={3}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Flyer <span className="text-destructive">*</span>{' '}
                <span className="font-normal normal-case text-subtle">(max 5MB)</span>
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
              {flyerError && (
                <p className="text-sm text-destructive mt-1">{flyerError}</p>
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
                createEvent.isPending ||
                !form.name.trim() ||
                !form.date ||
                !form.time ||
                !coords ||
                !flyer
              }
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {createEvent.isPending && <Loader2 size={14} className="animate-spin" />}
              {createEvent.isPending ? 'Creating…' : 'Create event'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>

      <ImageCropperDialog
        file={pendingCrop}
        aspect={16 / 9}
        title="Crop event flyer"
        description="Flyers display in 16:9. Drag to reposition, pinch or scroll to zoom."
        confirmLabel="Use flyer"
        onCancel={() => setPendingCrop(null)}
        onCropped={handleCropped}
      />
    </Dialog>
  )
}
