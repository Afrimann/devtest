'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogCloseButton,
} from '@/components/ui/dialog'
import { useContacts } from '@/lib/hooks/useContacts'
import type { Event } from '@/lib/types/event.types'
import AudienceStep from './AudienceStep'
import ComposeSendStep from './ComposeSendStep'

interface InviteContactsModalProps {
  event: Event | null
  onClose: () => void
}

export default function InviteContactsModal({ event, onClose }: InviteContactsModalProps) {
  const [step, setStep] = useState<'audience' | 'compose'>('audience')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const { data } = useContacts()
  const contacts = data?.data ?? []

  useEffect(() => {
    if (event) {
      setStep('audience')
      setSelectedIds(new Set())
    }
  }, [event])

  const selectedContacts = contacts.filter((c) => selectedIds.has(c.id))

  return (
    <Dialog open={!!event} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-xl max-h-[90svh]">
        <DialogHeader>
          <div>
            <DialogTitle>Invite contacts{event ? ` — ${event.name}` : ''}</DialogTitle>
            <DialogDescription>
              {step === 'audience' ? 'Choose who to invite.' : 'Personalize the message and send.'}
            </DialogDescription>
          </div>
          <DialogCloseButton />
        </DialogHeader>

        <div className="flex-1 overflow-y-auto min-h-0 px-6 py-5">
          {event && step === 'audience' && (
            <AudienceStep contacts={contacts} selectedIds={selectedIds} onChangeSelected={setSelectedIds} />
          )}
          {event && step === 'compose' && <ComposeSendStep event={event} contacts={selectedContacts} />}
        </div>

        <DialogFooter className="bg-surface-muted justify-between">
          {step === 'compose' ? (
            <button
              type="button"
              onClick={() => setStep('audience')}
              className="flex items-center gap-1 rounded-xl px-4 py-2.5 text-sm font-semibold text-body bg-surface border border-border hover:bg-surface-hover transition-colors duration-150"
            >
              <ChevronLeft size={15} />
              Back
            </button>
          ) : (
            <span />
          )}
          {step === 'audience' ? (
            <button
              type="button"
              disabled={selectedIds.size === 0}
              onClick={() => setStep('compose')}
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue ({selectedIds.size})
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150"
            >
              Done
            </button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
