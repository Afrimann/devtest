'use client'

interface PaginationProps {
  currentPage: number
  totalPages: number
  totalItems: number
  rowsPerPage: number
  startIndex: number
  endIndex: number
  onPageChange: (page: number) => void
  onRowsPerPageChange: (rows: number) => void
}

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  rowsPerPage,
  startIndex,
  endIndex,
  onPageChange,
  onRowsPerPageChange,
}: PaginationProps) {
  const pages: (number | '...')[] = []
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    pages.push(1)
    if (currentPage > 3) pages.push('...')
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      pages.push(i)
    }
    if (currentPage < totalPages - 2) pages.push('...')
    pages.push(totalPages)
  }

  return (
    <div className="flex items-center justify-between flex-wrap gap-3">
      <div className="flex items-center gap-3">
        <span style={{ fontSize: 13, color: '#6b7280' }}>
          Showing {startIndex + 1}–{Math.min(endIndex, totalItems)} of {totalItems} contacts
        </span>
        <select
          value={rowsPerPage}
          onChange={(e) => onRowsPerPageChange(Number(e.target.value))}
          className="rounded-lg border px-2 py-1 text-sm outline-none"
          style={{ borderColor: '#e5e7eb', color: '#374151' }}
        >
          <option value={10}>Show 10</option>
          <option value={25}>Show 25</option>
          <option value={50}>Show 50</option>
          <option value={100}>Show 100</option>
        </select>
      </div>

      <div className="flex items-center gap-1">
        <button
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150 disabled:opacity-40"
          style={{ border: '1px solid #e5e7eb', color: '#374151' }}
        >
          Prev
        </button>
        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`ellipsis-${i}`} style={{ padding: '0 6px', color: '#9ca3af' }}>
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150"
              style={
                p === currentPage
                  ? { backgroundColor: '#2E9E52', color: '#ffffff' }
                  : { border: '1px solid #e5e7eb', color: '#374151' }
              }
            >
              {p}
            </button>
          ),
        )}
        <button
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150 disabled:opacity-40"
          style={{ border: '1px solid #e5e7eb', color: '#374151' }}
        >
          Next
        </button>
      </div>
    </div>
  )
}
