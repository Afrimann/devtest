'use client'

import { useState } from 'react'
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
import ChannelStep, { type InviteChannel } from './ChannelStep'
import EmailComposeStep from './EmailComposeStep'
import WhatsAppComposeStep from './WhatsAppComposeStep'

interface InviteContactsModalProps {
  event: Event | null
  onClose: () => void
}

export default function InviteContactsModal({ event, onClose }: InviteContactsModalProps) {
  const [step, setStep] = useState<'channel' | 'audience' | 'compose'>('channel')
  const [channel, setChannel] = useState<InviteChannel | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const { data } = useContacts()
  const contacts = data?.data ?? []

  const [prevEvent, setPrevEvent] = useState(event)
  if (event !== prevEvent) {
    setPrevEvent(event)
    if (event) {
      setStep('channel')
      setChannel(null)
      setSelectedIds(new Set())
    }
  }

  function handleSelectChannel(next: InviteChannel) {
    setChannel(next)
    setSelectedIds(new Set())
    setStep('audience')
  }

  const selectedContacts = contacts.filter((c) => selectedIds.has(c.id))

  return (
    <Dialog open={!!event} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-xl max-h-[90svh]">
        <DialogHeader>
          <div>
            <DialogTitle>Invite contacts{event ? ` — ${event.name}` : ''}</DialogTitle>
            <DialogDescription>
              {step === 'channel' && 'Choose how to send this invite.'}
              {step === 'audience' && 'Choose who to invite.'}
              {step === 'compose' && 'Personalize the message and send.'}
            </DialogDescription>
          </div>
          <DialogCloseButton />
        </DialogHeader>

        <div className="flex-1 overflow-y-auto min-h-0 px-6 py-5">
          {event && step === 'channel' && <ChannelStep onSelect={handleSelectChannel} />}
          {event && step === 'audience' && channel && (
            <AudienceStep channel={channel} contacts={contacts} selectedIds={selectedIds} onChangeSelected={setSelectedIds} />
          )}
          {event && step === 'compose' && channel === 'email' && (
            <EmailComposeStep event={event} contacts={selectedContacts} />
          )}
          {event && step === 'compose' && channel === 'whatsapp' && (
            <WhatsAppComposeStep event={event} contacts={selectedContacts} />
          )}
        </div>

        <DialogFooter className="bg-surface-muted justify-between">
          {step === 'audience' ? (
            <button
              type="button"
              onClick={() => setStep('channel')}
              className="flex items-center gap-1 rounded-xl px-4 py-2.5 text-sm font-semibold text-body bg-surface border border-border hover:bg-surface-hover transition-colors duration-150"
            >
              <ChevronLeft size={15} />
              Back
            </button>
          ) : step === 'compose' ? (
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
          ) : step === 'compose' ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150"
            >
              Done
            </button>
          ) : (
            <span />
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
