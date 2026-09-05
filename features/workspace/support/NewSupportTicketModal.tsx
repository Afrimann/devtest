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
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { useCreateSupportTicket } from '@/lib/hooks/useSupport'

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024

interface NewSupportTicketModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function NewSupportTicketModal({ open, onOpenChange }: NewSupportTicketModalProps) {
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [attachment, setAttachment] = useState<File | null>(null)
  const [attachmentError, setAttachmentError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const createTicket = useCreateSupportTicket()

  function reset() {
    setSubject('')
    setMessage('')
    setAttachment(null)
    setAttachmentError(null)
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > MAX_ATTACHMENT_BYTES) {
      e.target.value = ''
      setAttachmentError('File is too large — max 5MB.')
      return
    }
    setAttachmentError(null)
    setAttachment(file)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    createTicket.mutate(
      { subject: subject.trim(), message: message.trim(), attachment: attachment ?? undefined },
      { onSuccess: () => { reset(); onOpenChange(false) } },
    )
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v) }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div>
            <DialogTitle>New support ticket</DialogTitle>
            <DialogDescription>We typically respond within one business day.</DialogDescription>
          </div>
          <DialogCloseButton />
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col min-h-0">
          <div className="px-6 py-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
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
              <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Message <span className="text-destructive">*</span>
              </label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe the issue or question in detail..."
                rows={5}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Attachment <span className="font-normal normal-case text-subtle">(optional, max 5MB)</span>
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
              />
              {attachment ? (
                <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-muted px-3 py-2.5 text-sm text-body">
                  <Paperclip size={14} className="shrink-0 text-subtle" />
                  <span className="flex-1 truncate">{attachment.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAttachment(null)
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
                  Attach an image, PDF, or document
                </button>
              )}
              {attachmentError && <p className="text-sm text-destructive mt-1">{attachmentError}</p>}
            </div>
          </div>

          <DialogFooter className="bg-surface-muted">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createTicket.isPending || !subject.trim() || !message.trim()}>
              {createTicket.isPending && <Loader2 size={14} className="animate-spin" />}
              {createTicket.isPending ? 'Submitting…' : 'Submit ticket'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
