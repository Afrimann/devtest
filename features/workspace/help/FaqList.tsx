'use client'

import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { FAQ_CATEGORIES, getFaqsForAudience } from '@/lib/data/faq-content'
import FaqItem from './FaqItem'

export default function FaqList({ isAdmin }: { isAdmin: boolean }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>('All')

  const faqs = useMemo(() => getFaqsForAudience(isAdmin), [isAdmin])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return faqs.filter((faq) => {
      const matchesCategory = category === 'All' || faq.category === category
      const matchesSearch = !q || faq.question.toLowerCase().includes(q) || faq.answer.toLowerCase().includes(q)
      return matchesCategory && matchesSearch
    })
  }, [faqs, search, category])

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search FAQs..."
          className="pl-9 pr-9"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle"
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {['All', ...FAQ_CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className="rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap border transition-colors duration-150"
            style={
              c === category
                ? { backgroundColor: 'var(--color-primary)', color: 'var(--color-surface)', borderColor: 'var(--color-primary)' }
                : { backgroundColor: 'var(--color-surface)', color: 'var(--color-body)', borderColor: 'var(--color-border)' }
            }
          >
            {c}
          </button>
        ))}
      </div>

      <div className="bg-surface rounded-2xl border border-border-card overflow-hidden">
        {filtered.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted-foreground">
            No FAQs match &quot;{search}&quot;.
          </p>
        ) : (
          filtered.map((faq) => <FaqItem key={faq.id} faq={faq} />)
        )}
      </div>
    </div>
  )
}
