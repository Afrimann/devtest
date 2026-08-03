'use client'

import { buildWhatsAppLink } from '@/lib/whatsapp'
import { useUserStore } from '@/lib/stores/user.store'

const SUPPORT_PHONE = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP_NUMBER

const SUPPORT_TEMPLATE = 'Hi, this is {missionary_name}. I need help with HarvestTrack.'

export default function WhatsAppSupportButton() {
  if (!SUPPORT_PHONE) return null

  const user = useUserStore.getState().user
  const missionaryName = user?.fullName ?? user?.username ?? user?.email?.split('@')[0] ?? ''

  const href = buildWhatsAppLink({
    phone: SUPPORT_PHONE,
    contactName: 'HarvestTrack support',
    missionaryName,
    templateText: SUPPORT_TEMPLATE,
  })

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold border transition-colors duration-150"
      style={{ color: 'var(--color-body)', borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-success-muted)')}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface)')}
    >
      WhatsApp support
    </a>
  )
}
