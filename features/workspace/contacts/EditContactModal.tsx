'use client'

import { useState, useEffect, useRef } from 'react'
import { Loader2 } from 'lucide-react'
import { useUIStore } from '@/lib/stores/ui.store'
import { useUpdateContact } from '@/lib/hooks/useContacts'
import type { CreateContactRequest } from '@/lib/types/contact.types'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogCloseButton,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import EventSelect from './EventSelect'

type EditForm = Required<Omit<CreateContactRequest, 'eventId'>> & { eventId?: string }

export default function EditContactModal() {
  const { editingContact, closeEditContact } = useUIStore()
  const updateContact = useUpdateContact()
  const firstInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState<EditForm>({
    firstName: '', lastName: '', email: '', phone: '',
    country: '', city: '', state: '', zip: '', address: '', eventId: undefined,
  })

  const [prevContactId, setPrevContactId] = useState(editingContact?.id)
  if (editingContact?.id !== prevContactId) {
    setPrevContactId(editingContact?.id)
    if (editingContact) {
      setForm({
        firstName: editingContact.firstName ?? '',
        lastName:  editingContact.lastName  ?? '',
        email:     editingContact.email     ?? '',
        phone:     editingContact.phone     ?? '',
        country:   editingContact.country   ?? '',
        city:      editingContact.city      ?? '',
        state:     editingContact.state     ?? '',
        zip:       editingContact.zip       ?? '',
        address:   editingContact.address   ?? '',
        eventId:   editingContact.eventId,
      })
    }
  }

  useEffect(() => {
    if (!editingContact) return
    const t = setTimeout(() => firstInputRef.current?.focus(), 60)
    return () => clearTimeout(t)
  }, [editingContact])

  function patch(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!editingContact || !form.firstName.trim()) return
    const payload: Partial<CreateContactRequest> = { firstName: form.firstName }
    if (form.lastName) payload.lastName = form.lastName
    if (form.phone)    payload.phone    = form.phone
    if (form.country)  payload.country  = form.country
    if (form.city)     payload.city     = form.city
    if (form.state)    payload.state    = form.state
    if (form.zip)      payload.zip      = form.zip
    if (form.address)  payload.address  = form.address
    payload.eventId = form.eventId
    updateContact.mutate({ id: editingContact.id, data: payload })
  }

  return (
    <Dialog open={!!editingContact} onOpenChange={(v) => !v && closeEditContact()}>
      <DialogContent className="max-w-lg max-h-[90svh]">
        {/* Header */}
        <DialogHeader>
          <div>
            <DialogTitle>Edit contact</DialogTitle>
            <DialogDescription>
              {[editingContact?.firstName, editingContact?.lastName].filter(Boolean).join(' ')}
            </DialogDescription>
          </div>
          <DialogCloseButton />
        </DialogHeader>

        {/* Scrollable form body */}
        <form onSubmit={handleSubmit} className="flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto min-h-0 px-6 py-5 flex flex-col gap-5">

            {/* Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  First name <span className="text-destructive">*</span>
                </label>
                <Input
                  ref={firstInputRef}
                  type="text"
                  placeholder="Amara"
                  value={form.firstName}
                  onChange={(e) => patch('firstName', e.target.value)}
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Last name
                </label>
                <Input
                  type="text"
                  placeholder="Okafor"
                  value={form.lastName}
                  onChange={(e) => patch('lastName', e.target.value)}
                />
              </div>
            </div>

            {/* Phone + Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Phone</label>
                <Input type="tel" placeholder="+254 700 000 000" value={form.phone} onChange={(e) => patch('phone', e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Email</label>
                <Input type="email" placeholder="name@example.com" value={form.email} disabled className="cursor-not-allowed opacity-60" />
              </div>
            </div>

            <div className="h-px bg-border-subtle" />

            {/* Address */}
            <div className="flex flex-col gap-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Address <span className="font-normal normal-case text-subtle">(optional)</span>
              </p>
              <Input type="text" placeholder="Street address" value={form.address} onChange={(e) => patch('address', e.target.value)} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input type="text" placeholder="City" value={form.city} onChange={(e) => patch('city', e.target.value)} />
                <Input type="text" placeholder="State / Province" value={form.state} onChange={(e) => patch('state', e.target.value)} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input type="text" placeholder="ZIP / Postal code" value={form.zip} onChange={(e) => patch('zip', e.target.value)} />
                <Input type="text" placeholder="Country" value={form.country} onChange={(e) => patch('country', e.target.value)} />
              </div>
            </div>

            <div className="h-px bg-border-subtle" />

            <EventSelect
              value={form.eventId}
              onChange={(eventId) => setForm((prev) => ({ ...prev, eventId }))}
            />
          </div>

          {/* Footer */}
          <DialogFooter className="bg-surface-muted">
            <button
              type="button"
              onClick={closeEditContact}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-body bg-surface border border-border hover:bg-surface-hover transition-colors duration-150"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateContact.isPending || !form.firstName.trim()}
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {updateContact.isPending && <Loader2 size={14} className="animate-spin" />}
              {updateContact.isPending ? 'Saving…' : 'Save changes'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
