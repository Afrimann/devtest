'use client'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { RANGE_PRESET_LABELS, type RangePreset } from '@/lib/utils/analytics-range'

interface RangeSelectProps {
  value: RangePreset
  onChange: (value: RangePreset) => void
}

export default function RangeSelect({ value, onChange }: RangeSelectProps) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as RangePreset)}>
      <SelectTrigger className="w-40">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {(Object.keys(RANGE_PRESET_LABELS) as RangePreset[]).map((preset) => (
          <SelectItem key={preset} value={preset}>
            {RANGE_PRESET_LABELS[preset]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
