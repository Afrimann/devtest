'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { useNotificationPreferences, useUpdateNotifications } from '@/lib/hooks/useSettings'
import type { NotificationPreferences, NotificationChannelPreferences } from '@/lib/types/auth.types'

const ROWS: { key: keyof NotificationChannelPreferences; label: string }[] = [
  { key: 'followUpDue', label: 'Follow-up due' },
  { key: 'followUpOverdue', label: 'Follow-up overdue' },
  { key: 'newQrContact', label: 'New QR contact' },
  { key: 'contactAssigned', label: 'Contact assigned' },
  { key: 'taskDueToday', label: 'Task due today' },
  { key: 'weeklyDigest', label: 'Weekly digest' },
]

const CHANNELS: { key: keyof NotificationPreferences; label: string }[] = [
  { key: 'inApp', label: 'In-app' },
  { key: 'webPush', label: 'Web push' },
  { key: 'email', label: 'Email' },
]

const DEFAULT_CHANNEL: NotificationChannelPreferences = {
  followUpDue: true,
  followUpOverdue: true,
  newQrContact: true,
  contactAssigned: true,
  taskDueToday: true,
  weeklyDigest: false,
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
  inApp: { ...DEFAULT_CHANNEL },
  webPush: { ...DEFAULT_CHANNEL },
  email: { ...DEFAULT_CHANNEL },
}

export default function NotificationsTab() {
  const { preferences, isLoading } = useNotificationPreferences()
  const updateNotifications = useUpdateNotifications()
  const [local, setLocal] = useState<NotificationPreferences>(DEFAULT_PREFERENCES)

  const [prevPreferences, setPrevPreferences] = useState(preferences)
  if (preferences !== prevPreferences) {
    setPrevPreferences(preferences)
    if (preferences) setLocal(preferences)
  }

  function toggle(channel: keyof NotificationPreferences, row: keyof NotificationChannelPreferences) {
    setLocal((prev) => ({
      ...prev,
      [channel]: { ...prev[channel], [row]: !prev[channel][row] },
    }))
  }

  function handleSave() {
    updateNotifications.mutate(local)
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        {ROWS.map((row) => (
          <div key={row.key} className="h-10 rounded-xl bg-surface-hover animate-pulse" />
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl border border-border-card overflow-hidden">
        <div className="grid grid-cols-[1fr_repeat(3,72px)] items-center gap-2 px-4 py-3 bg-surface-muted">
          <span className="text-sm font-bold uppercase tracking-widest text-subtle">Notify me about</span>
          {CHANNELS.map((c) => (
            <span key={c.key} className="text-sm font-semibold text-muted-foreground text-center">{c.label}</span>
          ))}
        </div>
        {ROWS.map((row, i) => (
          <div
            key={row.key}
            className="grid grid-cols-[1fr_repeat(3,72px)] items-center gap-2 px-4 py-3"
            style={{ borderTop: i > 0 ? '1px solid var(--color-border-subtle)' : undefined }}
          >
            <span className="text-sm text-body">{row.label}</span>
            {CHANNELS.map((c) => (
              <div key={c.key} className="flex justify-center">
                <Switch
                  checked={local[c.key][row.key]}
                  onCheckedChange={() => toggle(c.key, row.key)}
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div>
        <button
          onClick={handleSave}
          disabled={updateNotifications.isPending}
          className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 flex items-center gap-2"
        >
          {updateNotifications.isPending && <Loader2 size={14} className="animate-spin" />}
          {updateNotifications.isPending ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </div>
  )
}
