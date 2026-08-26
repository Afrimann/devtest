'use client'

import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FILTER_STAGES, type StageFilter } from '@/features/workspace/contacts/ContactsToolbar'
import type { Contact } from '@/lib/types/contact.types'
import type { InviteChannel } from './ChannelStep'
import { getContactEvangelist, getContactName, getContactStage } from './contact-meta'

interface AudienceStepProps {
  channel: InviteChannel
  contacts: Contact[]
  selectedIds: Set<string>
  onChangeSelected: (ids: Set<string>) => void
}

export default function AudienceStep({ channel, contacts, selectedIds, onChangeSelected }: AudienceStepProps) {
  const [search, setSearch] = useState('')
  const [stage, setStage] = useState<StageFilter>('All')
  const [evangelist, setEvangelist] = useState('All')

  const evangelists = useMemo(() => {
    const values = new Set<string>()
    for (const c of contacts) {
      const e = getContactEvangelist(c)
      if (e) values.add(e)
    }
    return Array.from(values).sort()
  }, [contacts])

  const isEmail = channel === 'email'

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return contacts.filter((c) => {
      const name = getContactName(c).toLowerCase()
      const matchesSearch =
        !q || name.includes(q) || (c.phone ?? '').includes(q) || (c.email ?? '').toLowerCase().includes(q)
      const matchesStage = stage === 'All' || getContactStage(c) === stage
      const matchesEvangelist = evangelist === 'All' || getContactEvangelist(c) === evangelist
      return matchesSearch && matchesStage && matchesEvangelist
    })
  }, [contacts, search, stage, evangelist])

  const eligible = filtered.filter((c) => (isEmail ? !!c.email : !!c.phone))
  const allFilteredSelected = isEmail && eligible.length > 0 && eligible.every((c) => selectedIds.has(c.id))

  function toggle(id: string) {
    if (!isEmail) {
      onChangeSelected(new Set([id]))
      return
    }
    const next = new Set(selectedIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    onChangeSelected(next)
  }

  function toggleSelectAllFiltered() {
    const next = new Set(selectedIds)
    if (allFilteredSelected) {
      eligible.forEach((c) => next.delete(c.id))
    } else {
      eligible.forEach((c) => next.add(c.id))
    }
    onChangeSelected(next)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contacts..."
            className="pl-9"
          />
        </div>
        <Select value={stage} onValueChange={(v) => setStage(v as StageFilter)}>
          <SelectTrigger className="sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FILTER_STAGES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={evangelist} onValueChange={setEvangelist}>
          <SelectTrigger className="sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All missionaries</SelectItem>
            {evangelists.map((e) => (
              <SelectItem key={e} value={e}>
                {e}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between px-1">
        {isEmail ? (
          <label className="flex items-center gap-2 text-sm text-body cursor-pointer">
            <input
              type="checkbox"
              checked={allFilteredSelected}
              onChange={toggleSelectAllFiltered}
              disabled={eligible.length === 0}
            />
            Select all matching ({eligible.length})
          </label>
        ) : (
          <span />
        )}
        <span className="text-sm text-muted-foreground">{selectedIds.size} selected</span>
      </div>

      <div className="rounded-2xl border border-border-card overflow-hidden max-h-72 overflow-y-auto">
        {filtered.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">No contacts match these filters.</p>
        ) : (
          filtered.map((c) => {
            const hasContactInfo = isEmail ? !!c.email : !!c.phone
            return (
              <label
                key={c.id}
                className="flex items-center gap-3 px-4 py-3 border-b border-border-subtle last:border-b-0"
                style={{ opacity: hasContactInfo ? 1 : 0.5 }}
              >
                <input
                  type={isEmail ? 'checkbox' : 'radio'}
                  checked={selectedIds.has(c.id)}
                  disabled={!hasContactInfo}
                  onChange={() => toggle(c.id)}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-heading truncate">{getContactName(c)}</p>
                  <p className="text-sm text-muted-foreground">
                    {hasContactInfo
                      ? isEmail
                        ? c.email
                        : c.phone
                      : isEmail
                        ? 'No email address — cannot be invited'
                        : 'No phone number — cannot be invited'}
                  </p>
                </div>
              </label>
            )
          })
        )}
      </div>
    </div>
  )
}
