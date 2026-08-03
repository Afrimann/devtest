'use client'

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

export interface BreadcrumbItem {
  label: string
  /** When present the crumb is a link; the leaf crumb omits it. */
  href?: string
}

interface PageBreadcrumbProps {
  items: BreadcrumbItem[]
  /** Render the leaf as a skeleton bar while an entity title is loading. */
  leafLoading?: boolean
}

export default function PageBreadcrumb({ items, leafLoading = false }: PageBreadcrumbProps) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {items.map((item, i) => {
        const isLeaf = i === items.length - 1
        return (
          <span key={`${item.label}-${i}`} className="flex items-center gap-2">
            {i > 0 && <ChevronRight size={14} className="text-subtle" />}
            {isLeaf && leafLoading ? (
              <Skeleton className="h-3.5 w-28" />
            ) : item.href ? (
              <Link href={item.href} className="font-medium text-muted-foreground hover:underline">
                {item.label}
              </Link>
            ) : (
              <span className="font-semibold text-heading">{item.label}</span>
            )}
          </span>
        )
      })}
    </div>
  )
}
