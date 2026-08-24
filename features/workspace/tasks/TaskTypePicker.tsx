'use client'

import { Phone, MapPin, MessageSquare, Heart, type LucideIcon } from 'lucide-react'
import type { TaskType } from '@/lib/types/task.types'
import { TASK_TYPES, TASK_TYPE_LABELS } from '@/lib/types/task.types'

const TYPE_ICON: Record<TaskType, LucideIcon> = {
  CALL: Phone,
  VISIT: MapPin,
  MESSAGE: MessageSquare,
  PRAYER: Heart,
}

interface TaskTypePickerProps {
  value: TaskType
  onChange: (value: TaskType) => void
}

/**
 * Four fixed options, each with an icon the list rows already use — a
 * dropdown hid all of them behind a click and showed no icon. This picks in
 * one tap and carries the same visual vocabulary as the task list.
 */
export default function TaskTypePicker({ value, onChange }: TaskTypePickerProps) {
  return (
    <div role="radiogroup" aria-label="Task type" className="grid grid-cols-2 gap-2">
      {TASK_TYPES.map((type) => {
        const Icon = TYPE_ICON[type]
        const isActive = type === value
        return (
          <button
            key={type}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(type)}
            className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
              isActive
                ? 'border-primary bg-surface-active text-primary'
                : 'border-border bg-surface-muted text-muted-foreground hover:bg-surface-hover'
            }`}
          >
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                isActive ? 'bg-success-muted' : 'bg-surface'
              }`}
            >
              <Icon size={16} strokeWidth={isActive ? 2.4 : 2} />
            </span>
            <span className={`text-sm ${isActive ? 'font-semibold' : 'font-medium'}`}>
              {TASK_TYPE_LABELS[type]}
            </span>
          </button>
        )
      })}
    </div>
  )
}
