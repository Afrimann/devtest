'use client'

import { useMemo, useState } from 'react'
import { Check, ImageIcon, Send } from 'lucide-react'
import { useUserStore } from '@/lib/stores/user.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { useReverseGeocode } from '@/lib/hooks/useGeocoding'
import type { Contact } from '@/lib/types/contact.types'
import type { Event } from '@/lib/types/event.types'
import {
  buildEventInviteLink,
  DEFAULT_EVENT_INVITE_TEMPLATE,
  EVENT_INVITE_TEMPLATE_MAX_LENGTH,
  renderEventInviteMessage,
} from '@/lib/whatsapp'
import { formatEventDate, formatEventTime } from '../event-format'
import { getContactName } from './contact-meta'

const PLACEHOLDERS = [
  '[Contact Name]',
  '[Evangelist Name]',
  '[Church Name]',
  '[Event Name]',
  '[Date]',
  '[Time]',
  '[Location]',
]

interface WhatsAppComposeStepProps {
  event: Event
  contacts: Contact[]
}

export default function WhatsAppComposeStep({ event, contacts }: WhatsAppComposeStepProps) {
  const [template, setTemplate] = useState(DEFAULT_EVENT_INVITE_TEMPLATE)
  const [sentIds, setSentIds] = useState<Set<string>>(new Set())

  const user = useUserStore((s) => s.user)
  const workspace = useWorkspaceStore((s) => s.workspace)
  const { data: locationLabel } = useReverseGeocode(event.latitude, event.longitude)
  const evangelistName = user?.fullName ?? user?.username ?? user?.email?.split('@')[0] ?? ''
  const churchName = workspace?.name ?? 'our church'
  const date = formatEventDate(event.date)
  const time = formatEventTime(event.time)
  const location = locationLabel ?? ''

  const previewContact = contacts[0]
  const preview = previewContact
    ? renderEventInviteMessage({
        contactName: getContactName(previewContact),
        evangelistName,
        churchName,
        eventName: event.name,
        date,
        time,
        location,
        templateText: template,
      })
    : ''

  function handleSend(contact: Contact) {
    if (!contact.phone) return
    if (event.imageUrl) {
      window.open(event.imageUrl, '_blank', 'noopener,noreferrer')
    }
    const link = buildEventInviteLink({
      phone: contact.phone,
      contactName: getContactName(contact),
      evangelistName,
      churchName,
      eventName: event.name,
      date,
      time,
      location,
      templateText: template,
    })
    window.open(link, '_blank', 'noopener,noreferrer')
    setSentIds((prev) => new Set(prev).add(contact.id))
  }

  const nextPending = useMemo(() => contacts.find((c) => !sentIds.has(c.id)), [contacts, sentIds])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Message template</label>
          <span
            className="text-xs font-medium tabular-nums"
            style={{ color: template.length >= EVENT_INVITE_TEMPLATE_MAX_LENGTH ? 'var(--color-destructive)' : 'var(--color-subtle)' }}
          >
            {template.length}/{EVENT_INVITE_TEMPLATE_MAX_LENGTH}
          </span>
        </div>
        <textarea
          value={template}
          onChange={(e) => setTemplate(e.target.value.slice(0, EVENT_INVITE_TEMPLATE_MAX_LENGTH))}
          maxLength={EVENT_INVITE_TEMPLATE_MAX_LENGTH}
          rows={4}
          className="flex w-full rounded-xl border border-border bg-surface-muted px-3 py-2.5 text-sm text-heading placeholder:text-subtle outline-none transition-all duration-150 focus:border-primary focus:bg-surface focus:shadow-[0_0_0_3px_rgba(26,122,60,0.12)] resize-none"
        />
        <div className="flex flex-wrap gap-1.5">
          {PLACEHOLDERS.map((p) => (
            <span key={p} className="rounded-full px-2 py-0.5 text-xs font-medium bg-surface-hover text-muted-foreground">
              {p}
            </span>
          ))}
        </div>
      </div>

      {event.imageUrl && (
        <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-muted px-3 py-2.5 text-sm text-muted-foreground">
          <ImageIcon size={14} className="shrink-0" />
          This event has a flyer attached. Tapping Send opens the flyer image first so you can save and attach it in
          WhatsApp manually — wa.me links can&apos;t pre-attach images.
        </div>
      )}

      {previewContact && (
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Preview for {getContactName(previewContact)}
          </p>
          <p className="rounded-xl border border-border-card bg-surface-muted px-3 py-2.5 text-sm text-body whitespace-pre-wrap">
            {preview}
          </p>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between px-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Recipients ({sentIds.size}/{contacts.length} sent)
          </p>
          {nextPending && (
            <button
              type="button"
              onClick={() => handleSend(nextPending)}
              className="flex items-center gap-1.5 text-xs font-semibold text-primary-dark hover:text-primary transition-colors duration-150"
            >
              <Send size={12} />
              Send next
            </button>
          )}
        </div>
        <div className="rounded-2xl border border-border-card overflow-hidden max-h-64 overflow-y-auto">
          {contacts.map((c) => {
            const sent = sentIds.has(c.id)
            return (
              <div
                key={c.id}
                className="flex items-center gap-3 px-4 py-3 border-b border-border-subtle last:border-b-0"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-heading truncate">{getContactName(c)}</p>
                  <p className="text-xs text-muted-foreground">{c.phone}</p>
                </div>
                {sent ? (
                  <span className="flex items-center gap-1 text-xs font-semibold text-primary-dark">
                    <Check size={13} /> Sent
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSend(c)}
                    className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150"
                  >
                    <Send size={12} />
                    Send
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
