'use client'

import { useId } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export interface SegmentedToggleOption<T extends string> {
  value: T
  label: string
}

interface SegmentedToggleProps<T extends string> {
  value: T
  options: SegmentedToggleOption<T>[]
  onChange: (value: T) => void
  className?: string
  'aria-label'?: string
}

// A segmented switch whose active highlight is one element sliding between options (framer-motion layoutId), not each button recoloring.
export function SegmentedToggle<T extends string>({
  value,
  options,
  onChange,
  className,
  'aria-label': ariaLabel,
}: SegmentedToggleProps<T>) {
  const layoutId = useId()

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center gap-0.5 rounded-lg border border-border bg-surface-muted p-0.5',
        className,
      )}
    >
      {options.map((option) => {
        const isActive = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(option.value)}
            className="relative h-8 rounded-md px-3 text-sm font-medium"
          >
            {isActive && (
              <motion.span
                layoutId={`${layoutId}-thumb`}
                className="absolute inset-0 rounded-md bg-white shadow-sm"
                transition={{ type: 'spring', stiffness: 500, damping: 32 }}
              />
            )}
            <span
              className={cn(
                'relative z-10 transition-colors duration-200',
                isActive ? 'text-heading' : 'text-muted-foreground',
              )}
            >
              {option.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
