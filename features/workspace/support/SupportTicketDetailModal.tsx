'use client'

import { Paperclip } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogCloseButton,
} from '@/components/ui/dialog'
import type { SupportTicket } from '@/lib/types/support.types'

interface SupportTicketDetailModalProps {
  ticket: SupportTicket | null
  onOpenChange: (open: boolean) => void
}

export default function SupportTicketDetailModal({ ticket, onOpenChange }: SupportTicketDetailModalProps) {
  return (
    <Dialog open={!!ticket} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        {ticket && (
          <>
            <DialogHeader>
              <div className="min-w-0">
                <DialogTitle className="truncate">{ticket.subject}</DialogTitle>
                <DialogDescription>
                  Submitted {new Date(ticket.createdAt).toLocaleString(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </DialogDescription>
              </div>
              <DialogCloseButton />
            </DialogHeader>

            <div className="px-6 pb-6 flex flex-col gap-4">
              <p className="text-sm text-body whitespace-pre-wrap rounded-xl border border-border-card bg-surface-muted px-3 py-2.5">
                {ticket.message}
              </p>

              {ticket.attachmentUrl && (
                <a
                  href={ticket.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-medium text-primary-dark hover:bg-surface-hover transition-colors duration-150 w-fit"
                >
                  <Paperclip size={14} />
                  {ticket.attachmentFileName || 'View attachment'}
                </a>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
