'use client'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog'
import { SegmentedToggle } from '@/components/ui/segmented-toggle'
import { cn } from '@/lib/utils'
import { FILTER_STAGES, type StageFilter, type CareFilter } from './ContactsToolbar'

interface ContactsFilterSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  activeFilter: StageFilter
  onFilterChange: (v: StageFilter) => void
  stageCounts: Record<string, number>
  careFilter: CareFilter
  onCareFilterChange: (v: CareFilter) => void
  careCounts: { due: number; overdue: number }
  resultCount: number
}

/**
 * Mobile-only replacement for the two horizontally-scrolling pill rows. Those
 * rows cost ~110px above the fold and read as two equally-weighted twins, so
 * neither was scannable; collapsing them behind one trigger keeps the contact
 * list where the thumb already is.
 *
 * Selections apply immediately rather than on confirm — the footer button is a
 * dismiss with a live result count, not an Apply gate, so a user who taps a
 * stage and swipes the sheet away still gets the filter they asked for.
 */
export default function ContactsFilterSheet({
  open,
  onOpenChange,
  activeFilter,
  onFilterChange,
  stageCounts,
  careFilter,
  onCareFilterChange,
  careCounts,
  resultCount,
}: ContactsFilterSheetProps) {
  const hasActiveFilters = activeFilter !== 'All' || careFilter !== 'all'

  function handleReset() {
    onFilterChange('All')
    onCareFilterChange('all')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent variant="sheet" aria-describedby={undefined}>
        <DialogHeader className="items-center px-5 pt-4 pb-3">
          <DialogTitle>Filters</DialogTitle>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="text-sm font-semibold text-primary transition-colors duration-150 hover:text-primary-dark"
            >
              Reset
            </button>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-5 pb-4">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-subtle">Stage</p>
          <div className="grid grid-cols-2 gap-2">
            {FILTER_STAGES.map((stage) => {
              const isActive = stage === activeFilter
              return (
                <button
                  key={stage}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onFilterChange(stage)}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors duration-150',
                    isActive
                      ? 'border-primary bg-surface-active'
                      : 'border-border bg-surface hover:bg-surface-hover',
                  )}
                >
                  <span
                    className={cn(
                      'truncate text-sm font-semibold',
                      isActive ? 'text-primary' : 'text-body',
                    )}
                  >
                    {stage}
                  </span>
                  <span
                    className={cn(
                      'shrink-0 text-sm tabular-nums',
                      isActive ? 'text-primary' : 'text-subtle',
                    )}
                  >
                    {stageCounts[stage] ?? 0}
                  </span>
                </button>
              )
            })}
          </div>

          <p className="mt-5 mb-2 text-sm font-semibold uppercase tracking-wide text-subtle">Care</p>
          <SegmentedToggle
            aria-label="Filter by care state"
            className="flex w-full [&>button]:flex-1"
            value={careFilter}
            onChange={onCareFilterChange}
            options={[
              { value: 'all', label: 'All' },
              { value: 'due', label: `Due (${careCounts.due})` },
              { value: 'overdue', label: `Overdue (${careCounts.overdue})` },
            ]}
          />
        </div>

        <DialogFooter className="px-5">
          <DialogClose className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-primary-dark">
            {`Show ${resultCount} contact${resultCount !== 1 ? 's' : ''}`}
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
