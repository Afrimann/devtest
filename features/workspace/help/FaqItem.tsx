'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { FaqEntry } from '@/lib/data/faq-content'

export default function FaqItem({ faq }: { faq: FaqEntry }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="border-b border-border-subtle last:border-b-0">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left"
      >
        <span className="font-medium text-sm text-heading">{faq.question}</span>
        <ChevronDown
          size={16}
          className="shrink-0 text-subtle transition-transform duration-150"
          style={{ transform: open ? 'rotate(180deg)' : 'none' }}
        />
      </button>
      {open && <p className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>}
    </div>
  )
}
