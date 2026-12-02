'use client'

import { useMemo, useState } from 'react'
import { Megaphone, Plus, Send, Clock3, FileText } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ADMIN_PREVIEW_ANNOUNCEMENTS } from '@/lib/data/admin-preview'
import { useAdminPreview } from '@/lib/providers/AdminPreviewProvider'
import {
  AdminBadge,
  AdminDataTable,
  AdminMetricCard,
  AdminPageHeader,
  AdminPanel,
  AdminPreviewDataNotice,
} from './AdminUI'

const ANNOUNCEMENT_FILTERS = ['All', 'Sent', 'Scheduled', 'Draft'] as const

export default function AdminAnnouncementsPage() {
  const previewMode = useAdminPreview()
  const [filter, setFilter] = useState<(typeof ANNOUNCEMENT_FILTERS)[number]>('All')
  const [composeOpen, setComposeOpen] = useState(false)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const announcements = useMemo(
    () =>
      previewMode
        ? ADMIN_PREVIEW_ANNOUNCEMENTS.filter(
            (announcement) => filter === 'All' || announcement.status === filter,
          )
        : [],
    [filter, previewMode],
  )

  function handleCompose(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!previewMode) return
    toast.info('Preview only — no announcement was sent.')
    setComposeOpen(false)
    setSubject('')
    setMessage('')
  }

  const sentCount = ADMIN_PREVIEW_ANNOUNCEMENTS.filter((item) => item.status === 'Sent').length
  const scheduledCount = ADMIN_PREVIEW_ANNOUNCEMENTS.filter((item) => item.status === 'Scheduled').length
  const draftCount = ADMIN_PREVIEW_ANNOUNCEMENTS.filter((item) => item.status === 'Draft').length

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Operations"
        title="Announcements"
        description="Reach workspace leaders with product updates, service notices, and pilot communications."
        action={
          <Button
            type="button"
            disabled={!previewMode}
            onClick={() => setComposeOpen(true)}
          >
            <Plus size={16} />
            Compose announcement
          </Button>
        }
      />
      <AdminPreviewDataNotice />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard icon={Megaphone} label="Total sent" value={previewMode ? '42' : '—'} detail="Platform-wide messages" />
        <AdminMetricCard icon={Send} label="Sent this month" value={previewMode ? String(sentCount) : '—'} detail="Including pilot updates" />
        <AdminMetricCard icon={Clock3} label="Scheduled" value={previewMode ? String(scheduledCount) : '—'} detail="Waiting to be delivered" />
        <AdminMetricCard icon={FileText} label="Drafts" value={previewMode ? String(draftCount) : '—'} detail="Not yet published" />
      </div>

      <AdminPanel
        title="Message history"
        description="Track delivery, audience, and recipient totals."
        action={
          <Tabs value={filter} onValueChange={(value) => setFilter(value as typeof filter)}>
            <TabsList aria-label="Filter announcements">
              {ANNOUNCEMENT_FILTERS.map((status) => (
                <TabsTrigger key={status} value={status}>{status}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        }
      >
        <AdminDataTable
          rows={announcements}
          emptyMessage={previewMode ? 'No announcements in this view.' : 'Announcement history will appear when the admin API is connected.'}
          columns={[
            {
              label: 'Announcement',
              render: (announcement) => (
                <div className="max-w-md">
                  <p className="font-semibold text-heading">{announcement.title}</p>
                  <p className="mt-0.5 truncate text-sm text-muted-foreground">{announcement.body}</p>
                </div>
              ),
            },
            { label: 'Audience', render: (announcement) => <span className="text-sm text-body">{announcement.audience}</span> },
            {
              label: 'Status',
              render: (announcement) => (
                <AdminBadge tone={announcement.status === 'Sent' ? 'success' : announcement.status === 'Scheduled' ? 'info' : 'neutral'}>
                  {announcement.status}
                </AdminBadge>
              ),
            },
            { label: 'Recipients', render: (announcement) => <span className="text-sm text-body">{announcement.recipients.toLocaleString()}</span> },
            { label: 'Updated', render: (announcement) => <span className="text-sm text-muted-foreground">{new Date(`${announcement.updatedAt}T00:00:00Z`).toLocaleDateString(undefined, { dateStyle: 'medium', timeZone: 'UTC' })}</span> },
          ]}
        />
      </AdminPanel>

      <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
        <DialogContent>
          <DialogHeader className="flex-col">
            <DialogTitle>Compose announcement</DialogTitle>
            <DialogDescription>
              Draft a platform message. Preview mode never sends or saves it.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCompose} className="flex flex-col gap-4 px-6 pb-5">
            <label className="flex flex-col gap-1.5 text-sm font-medium text-heading">
              Subject
              <Input value={subject} onChange={(event) => setSubject(event.target.value)} required maxLength={120} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-heading">
              Audience
              <Input value="All workspace administrators" readOnly />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-heading">
              Message
              <Textarea value={message} onChange={(event) => setMessage(event.target.value)} required rows={5} />
            </label>
            <DialogFooter className="-mx-6 -mb-5 justify-end px-6">
              <Button type="button" variant="outline" onClick={() => setComposeOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!previewMode}>
                <Send size={15} />
                Preview send
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
