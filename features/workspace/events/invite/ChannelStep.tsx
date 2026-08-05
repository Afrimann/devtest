'use client'

import { Mail, MessageCircle } from 'lucide-react'

export type InviteChannel = 'email' | 'whatsapp'

interface ChannelStepProps {
  onSelect: (channel: InviteChannel) => void
}

const CHANNELS: Array<{ id: InviteChannel; label: string; description: string; icon: typeof Mail }> = [
  {
    id: 'email',
    label: 'Email',
    description: 'Send one email to everyone you select.',
    icon: Mail,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    description: 'Send a personalized message to one contact.',
    icon: MessageCircle,
  },
]

export default function ChannelStep({ onSelect }: ChannelStepProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {CHANNELS.map(({ id, label, description, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onSelect(id)}
          className="flex flex-col items-start gap-2 rounded-2xl border border-border-card bg-surface px-4 py-5 text-left transition-colors duration-150 hover:border-primary hover:bg-surface-hover"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-muted text-primary">
            <Icon size={18} />
          </span>
          <span className="text-sm font-semibold text-heading">{label}</span>
          <span className="text-sm text-muted-foreground">{description}</span>
        </button>
      ))}
    </div>
  )
}
