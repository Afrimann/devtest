'use client'

import { useState, useRef } from 'react'
import { Paperclip, X, Loader2 } from 'lucide-react'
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
import { useSubmitSupportRequest } from '@/lib/hooks/useHelp'

const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024

interface ContactSupportModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function ContactSupportModal({ open, onOpenChange }: ContactSupportModalProps) {
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [screenshot, setScreenshot] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const submitSupportRequest = useSubmitSupportRequest()

  function reset() {
    setSubject('')
    setMessage('')
    setScreenshot(null)
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > MAX_SCREENSHOT_BYTES) {
      e.target.value = ''
      return
    }
    setScreenshot(file)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    submitSupportRequest.mutate(
      { subject, message, screenshot: screenshot ?? undefined },
      {
        onSuccess: () => {
          reset()
          onOpenChange(false)
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div>
            <DialogTitle>Contact support</DialogTitle>
            <DialogDescription>We typically respond within one business day.</DialogDescription>
          </div>
          <DialogCloseButton />
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col min-h-0">
          <div className="px-6 py-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Subject <span className="text-destructive">*</span>
              </label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="What do you need help with?"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Message <span className="text-destructive">*</span>
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe the issue or question..."
                rows={4}
                required
                className="flex w-full rounded-xl border border-border bg-surface-muted px-3 py-2.5 text-sm text-heading placeholder:text-subtle outline-none transition-all duration-150 focus:border-primary focus:bg-surface focus:shadow-[0_0_0_3px_rgba(26,122,60,0.12)] resize-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Screenshot <span className="font-normal normal-case text-subtle">(optional, max 5MB)</span>
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              {screenshot ? (
                <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-muted px-3 py-2.5 text-sm text-body">
                  <Paperclip size={14} className="shrink-0 text-subtle" />
                  <span className="flex-1 truncate">{screenshot.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setScreenshot(null)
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
                  <Paperclip size={14} />
                  Attach a screenshot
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
              disabled={submitSupportRequest.isPending || !subject.trim() || !message.trim()}
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {submitSupportRequest.isPending && <Loader2 size={14} className="animate-spin" />}
              {submitSupportRequest.isPending ? 'Sending…' : 'Send request'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
