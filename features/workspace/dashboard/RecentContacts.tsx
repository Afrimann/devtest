import { ArrowUpRight } from 'lucide-react'
import StatusBadge from '@/features/workspace/contacts/StatusBadge'
import type { ContactStage } from '@/lib/types/contact.types'

interface RecentContact {
  initials: string
  name: string
  phone: string
  city: string
  status: Extract<ContactStage, 'New Contact' | 'Contacted' | 'Interested'>
  timeAgo: string
}

const contacts: RecentContact[] = [
  { initials: 'AO', name: 'Amara Okafor',   phone: '+254 709 360 662', city: 'Nairobi',  status: 'New Contact', timeAgo: '2 months ago' },
  { initials: 'DM', name: 'David Mensah',   phone: '+254 733 573 129', city: 'Accra',    status: 'New Contact', timeAgo: '5 days ago' },
  { initials: 'GM', name: 'Grace Mwangi',   phone: '+254 705 734 339', city: 'Lagos',    status: 'Contacted',   timeAgo: '20 days ago' },
  { initials: 'JB', name: 'Joseph Banda',   phone: '+254 788 627 227', city: 'Kampala',  status: 'Contacted',   timeAgo: '3 days ago' },
  { initials: 'EA', name: 'Esther Adeyemi', phone: '+254 710 829 951', city: 'Lusaka',   status: 'Interested',  timeAgo: '2 months ago' },
  { initials: 'SN', name: 'Samuel Nkomo',   phone: '+254 748 823 568', city: 'Kigali',   status: 'Interested',  timeAgo: '6 days ago' },
]

export default function RecentContacts() {
  return (
    <div className="bg-surface rounded-2xl border border-border-card">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
        <h3 className="font-bold text-lg text-heading">Recent contacts</h3>
        <button className="flex items-center gap-1 font-semibold text-sm text-primary-dark hover:text-primary transition-colors duration-150">
          View all <ArrowUpRight size={14} />
        </button>
      </div>

      {/* Rows */}
      <div>
        {contacts.map((c, i) => (
          <div
            key={i}
            className="flex items-center gap-3 px-4 sm:px-5 py-3.5 cursor-pointer hover:bg-surface-hover transition-colors duration-150"
            style={{ borderBottom: i < contacts.length - 1 ? '1px solid var(--color-border-subtle)' : 'none' }}
          >
            {/* Avatar */}
            <div
              className="flex items-center justify-center rounded-full font-bold shrink-0 text-sm"
              style={{ width: 38, height: 38, backgroundColor: 'var(--color-success-muted)', color: 'var(--color-primary)' }}
            >
              {c.initials}
            </div>

            {/* Name + sub-text */}
            <div className="flex-1 min-w-0">
              {/* Mobile: name row with badge inline */}
              <div className="flex items-center justify-between gap-2 sm:block">
                <p className="font-semibold truncate text-base text-heading">{c.name}</p>
                {/* Badge — mobile only, inline with name */}
                <span className="sm:hidden shrink-0">
                  <StatusBadge stage={c.status} />
                </span>
              </div>

              {/* Mobile sub-text: City · Phone */}
              <p className="truncate text-sm text-muted-foreground sm:hidden">
                {c.city} · {c.phone}
              </p>

              {/* Desktop sub-text: Phone · City */}
              <p className="hidden sm:block truncate text-sm text-muted-foreground">
                {c.phone} · {c.city}
              </p>
            </div>

            {/* Desktop: badge + time */}
            <div className="hidden sm:flex items-center gap-4 shrink-0">
              <StatusBadge stage={c.status} />
              <p className="text-sm text-subtle text-right" style={{ minWidth: 100 }}>
                {c.timeAgo}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
