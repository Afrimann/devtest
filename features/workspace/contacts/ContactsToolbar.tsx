'use client'

import { Search, Filter, X } from 'lucide-react'

export type StageFilter = 'All' | 'New Contact' | 'Contacted' | 'Interested' | 'Discipleship' | 'Joined Church'

export const FILTER_STAGES: StageFilter[] = [
  'All', 'New Contact', 'Contacted', 'Interested', 'Discipleship', 'Joined Church',
]

interface ContactsToolbarProps {
  search: string
  onSearchChange: (v: string) => void
  activeFilter: StageFilter
  onFilterChange: (v: StageFilter) => void
  stageCounts: Record<string, number>
  selectedCount: number
  onClearSelection: () => void
}

export default function ContactsToolbar({
  search,
  onSearchChange,
  activeFilter,
  onFilterChange,
  stageCounts,
  selectedCount,
  onClearSelection,
}: ContactsToolbarProps) {
  return (
    <div className="flex flex-col gap-3">
      {/* Search + filter tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: '#9ca3af' }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by name, phone..."
              className="w-full rounded-lg py-2 pl-9 pr-4 text-sm outline-none border transition-all duration-150"
              style={{
                backgroundColor: '#ffffff',
                borderColor: search ? '#2E9E52' : '#e5e7eb',
                boxShadow: search ? '0 0 0 3px rgba(46,158,82,0.1)' : 'none',
              }}
            />
            {search && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2"
                style={{ color: '#9ca3af' }}
              >
                <X size={15} />
              </button>
            )}
          </div>
          <button
            className="flex items-center justify-center rounded-lg border transition-colors duration-150 shrink-0"
            style={{ width: 36, height: 36, color: '#6b7280', borderColor: '#e5e7eb' }}
            title="Advanced filters"
          >
            <Filter size={16} />
          </button>
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {FILTER_STAGES.map((stage) => {
            const isActive = stage === activeFilter
            const count = stageCounts[stage] ?? 0
            return (
              <button
                key={stage}
                onClick={() => onFilterChange(stage)}
                className="rounded-full px-3.5 py-1.5 font-medium whitespace-nowrap transition-colors duration-150 text-sm"
                style={
                  isActive
                    ? { backgroundColor: '#2E9E52', color: '#ffffff' }
                    : { backgroundColor: '#ffffff', color: '#374151' }
                }
              >
                {stage}
                {stage !== 'All' && (
                  <span style={{ marginLeft: 4, opacity: 0.7 }}>{count}</span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Bulk action bar */}
      {selectedCount > 0 && (
        <div
          className="flex items-center justify-between rounded-xl px-4 py-3"
          style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}
        >
          <span style={{ fontSize: 14, color: '#166534', fontWeight: 500 }}>
            {selectedCount} contact{selectedCount !== 1 ? 's' : ''} selected
          </span>

          <div className="flex items-center gap-2">
            <button
              className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150"
              style={{ backgroundColor: '#ffffff', color: '#374151', border: '1px solid #d1d5db' }}
            >
              Assign Missionary
            </button>
            <button
              className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150"
              style={{ backgroundColor: '#ffffff', color: '#374151', border: '1px solid #d1d5db' }}
            >
              Change Stage
            </button>
            <button
              className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150"
              style={{ backgroundColor: '#ffffff', color: '#374151', border: '1px solid #d1d5db' }}
            >
              Export
            </button>
            <button
              className="rounded-lg px-3 py-1.5 text-sm font-semibold text-white transition-colors duration-150"
              style={{ backgroundColor: '#dc2626' }}
            >
              Delete
            </button>
            <button
              onClick={onClearSelection}
              className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150"
              style={{ color: '#6b7280' }}
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
