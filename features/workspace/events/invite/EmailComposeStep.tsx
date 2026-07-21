'use client'

import { useState } from 'react'
import { Check, ImageIcon, Send } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useUserStore } from '@/lib/stores/user.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { useReverseGeocode } from '@/lib/hooks/useGeocoding'
import type { Contact } from '@/lib/types/contact.types'
import type { Event } from '@/lib/types/event.types'
import {
  buildEventInviteEmailLink,
  DEFAULT_EVENT_INVITE_EMAIL_TEMPLATE,
  EVENT_INVITE_EMAIL_TEMPLATE_MAX_LENGTH,
  renderEventInviteEmailMessage,
} from '@/lib/email'
import { formatEventDate, formatEventTime } from '../event-format'
import { getContactName } from './contact-meta'

const PLACEHOLDERS = ['[Evangelist Name]', '[Church Name]', '[Event Name]', '[Date]', '[Time]', '[Location]']

interface EmailComposeStepProps {
  event: Event
  contacts: Contact[]
}

export default function EmailComposeStep({ event, contacts }: EmailComposeStepProps) {
  const [subject, setSubject] = useState(`Join us for ${event.name}`)
  const [template, setTemplate] = useState(DEFAULT_EVENT_INVITE_EMAIL_TEMPLATE)
  const [sent, setSent] = useState(false)

  const user = useUserStore((s) => s.user)
  const workspace = useWorkspaceStore((s) => s.workspace)
  const { data: locationLabel } = useReverseGeocode(event.latitude, event.longitude)
  const evangelistName = user?.fullName ?? user?.username ?? user?.email?.split('@')[0] ?? ''
  const churchName = workspace?.name ?? 'our church'
  const date = formatEventDate(event.date)
  const time = formatEventTime(event.time)
  const location = locationLabel ?? ''

  const preview = renderEventInviteEmailMessage({
    evangelistName,
    churchName,
    eventName: event.name,
    date,
    time,
    location,
    templateText: template,
  })

  function handleSend() {
    const emails = contacts.map((c) => c.email).filter((e): e is string => !!e)
    if (emails.length === 0) return
    if (event.imageUrl) {
      window.open(event.imageUrl, '_blank', 'noopener,noreferrer')
    }
    const link = buildEventInviteEmailLink({
      emails,
      subject,
      evangelistName,
      churchName,
      eventName: event.name,
      date,
      time,
      location,
      templateText: template,
    })
    window.open(link, '_blank', 'noopener,noreferrer')
    setSent(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Subject</label>
        <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Email subject" />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Message template</label>
          <span
            className="text-xs font-medium tabular-nums"
            style={{ color: template.length >= EVENT_INVITE_EMAIL_TEMPLATE_MAX_LENGTH ? 'var(--color-destructive)' : 'var(--color-subtle)' }}
          >
            {template.length}/{EVENT_INVITE_EMAIL_TEMPLATE_MAX_LENGTH}
          </span>
        </div>
        <textarea
          value={template}
          onChange={(e) => setTemplate(e.target.value.slice(0, EVENT_INVITE_EMAIL_TEMPLATE_MAX_LENGTH))}
          maxLength={EVENT_INVITE_EMAIL_TEMPLATE_MAX_LENGTH}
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
          This event has a flyer attached. Sending opens the flyer image first so you can save and attach it to the
          email manually — mailto links can&apos;t pre-attach images.
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Preview</p>
        <p className="rounded-xl border border-border-card bg-surface-muted px-3 py-2.5 text-sm text-body whitespace-pre-wrap">
          {preview}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground px-1">
          Recipients ({contacts.length})
        </p>
        <div className="rounded-2xl border border-border-card overflow-hidden max-h-64 overflow-y-auto">
          {contacts.map((c) => (
            <div key={c.id} className="flex items-center gap-3 px-4 py-3 border-b border-border-subtle last:border-b-0">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-heading truncate">{getContactName(c)}</p>
                <p className="text-xs text-muted-foreground">{c.email}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={handleSend}
        disabled={contacts.length === 0}
        className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {sent ? (
          <>
            <Check size={14} /> Email opened
          </>
        ) : (
          <>
            <Send size={14} /> Send email
          </>
        )}
      </button>
    </div>
  )
}
