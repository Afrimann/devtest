'use client'

import * as React from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

export interface ComboboxOption {
  value: string
  label: string
  /** Secondary line under the label, e.g. a phone number or email. */
  hint?: string
  /** Extra text folded into the search match but never displayed. */
  keywords?: string
  /** Leading visual, e.g. an Avatar. */
  icon?: React.ReactNode
}

interface ComboboxProps {
  options: ComboboxOption[]
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  isLoading?: boolean
  disabled?: boolean
  id?: string
  className?: string
}

/**
 * A Select that can be searched.
 *
 * Radix's Select only supports single-keystroke typeahead, which is unusable
 * once a list runs to hundreds of entries. This keeps the same trigger
 * appearance as SelectTrigger so the two are visually interchangeable, but
 * filters the list as you type.
 */
export function Combobox({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search...',
  emptyText = 'No results found.',
  isLoading,
  disabled,
  id,
  className,
}: ComboboxProps) {
  const listboxId = React.useId()
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState('')
  const [highlighted, setHighlighted] = React.useState(0)
  const listRef = React.useRef<HTMLDivElement>(null)
  const searchRef = React.useRef<HTMLInputElement>(null)

  const selected = options.find((o) => o.value === value)

  const filtered = React.useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return options
    return options.filter((option) =>
      `${option.label} ${option.hint ?? ''} ${option.keywords ?? ''}`
        .toLowerCase()
        .includes(term),
    )
  }, [options, search])

  // Keep the highlight inside the filtered list as it shrinks.
  const activeIndex = Math.min(highlighted, Math.max(filtered.length - 1, 0))

  React.useEffect(() => {
    if (!open) return
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
    node?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, open])

  function commit(optionValue: string) {
    onChange(optionValue)
    setOpen(false)
    setSearch('')
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setHighlighted((i) => Math.min(i + 1, filtered.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlighted((i) => Math.max(i - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const option = filtered[activeIndex]
      if (option) commit(option.value)
    }
  }

  return (
    <Popover
      // `modal` is required when this is used inside a Dialog: the content is
      // portalled to document.body, which a modal Dialog marks
      // `pointer-events: none`, so without it the list renders but ignores
      // clicks. Modal mode gives the popover its own dismissable layer.
      modal
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setSearch('')
        else setHighlighted(Math.max(filtered.findIndex((o) => o.value === value), 0))
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-haspopup="listbox"
          disabled={disabled}
          className={cn(
            'flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-border bg-white px-3 py-2 text-sm',
            'text-body outline-none focus:border-primary focus:ring-2 focus:ring-primary/15',
            'disabled:cursor-not-allowed disabled:opacity-50',
            className,
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            {selected?.icon}
            <span className={cn('truncate', !selected && 'text-subtle')}>
              {selected?.label ?? placeholder}
            </span>
          </span>
          <ChevronDown size={14} className="shrink-0 text-subtle" />
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="p-0"
        style={{ width: 'var(--radix-popover-trigger-width)' }}
        // Focus the search field rather than the first option, so the user
        // can start typing immediately.
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          searchRef.current?.focus()
        }}
      >
        <div className="border-b border-border-subtle p-2">
          <Input
            ref={searchRef}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setHighlighted(0)
            }}
            onKeyDown={handleKeyDown}
            placeholder={searchPlaceholder}
            className="h-9 rounded-lg py-1.5"
          />
        </div>

        <div id={listboxId} ref={listRef} role="listbox" className="max-h-60 overflow-y-auto p-1">
          {isLoading ? (
            <div className="flex flex-col gap-1 p-1">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-9 w-full rounded-md" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">{emptyText}</p>
          ) : (
            filtered.map((option, index) => {
              const isSelected = option.value === value
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  data-index={index}
                  onClick={() => commit(option.value)}
                  onMouseEnter={() => setHighlighted(index)}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors',
                    index === activeIndex ? 'bg-surface-hover' : 'bg-transparent',
                  )}
                >
                  {option.icon}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body">{option.label}</span>
                    {option.hint && (
                      <span className="block truncate text-sm text-subtle">{option.hint}</span>
                    )}
                  </span>
                  {isSelected && <Check size={15} className="shrink-0 text-primary" />}
                </button>
              )
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
