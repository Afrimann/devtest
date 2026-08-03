'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useUserStore } from '@/lib/stores/user.store'
import { useUpdateProfile } from '@/lib/hooks/useSettings'

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'French' },
  { value: 'es', label: 'Spanish' },
  { value: 'pt', label: 'Portuguese' },
  { value: 'sw', label: 'Swahili' },
]

const TIMEZONES = [
  'Africa/Lagos',
  'Africa/Accra',
  'Africa/Nairobi',
  'Africa/Johannesburg',
  'Africa/Cairo',
  'Europe/London',
  'Europe/Paris',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Australia/Sydney',
  'UTC',
]

const THEMES: { value: 'light' | 'dark' | 'system'; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
]

export default function PreferencesTab() {
  const user = useUserStore((state) => state.user)
  const updateProfile = useUpdateProfile()
  const [language, setLanguage] = useState(user?.language ?? 'en')
  const [timezone, setTimezone] = useState(user?.timezone ?? 'UTC')
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(user?.theme ?? 'system')

  function handleSave() {
    updateProfile.mutate({ language, timezone, theme })
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl border border-border-card p-5 flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Language</label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((l) => (
                  <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Timezone</label>
            <Select value={timezone} onValueChange={setTimezone}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {TIMEZONES.map((tz) => (
                  <SelectItem key={tz} value={tz}>{tz.replace('_', ' ')}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Theme</label>
            <Select value={theme} onValueChange={(v) => setTheme(v as typeof theme)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {THEMES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Timezone determines when Day 3, Day 7, and Day 30 follow-up reminders fire.
        </p>
      </div>

      <div>
        <button
          onClick={handleSave}
          disabled={updateProfile.isPending}
          className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 flex items-center gap-2"
        >
          {updateProfile.isPending && <Loader2 size={14} className="animate-spin" />}
          {updateProfile.isPending ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </div>
  )
}
