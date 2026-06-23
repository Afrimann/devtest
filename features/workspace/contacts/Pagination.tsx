"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  rowsPerPage: number;
  startIndex: number;
  endIndex: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rows: number) => void;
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
  const pages: (number | "...")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push("...");
    for (
      let i = Math.max(2, currentPage - 1);
      i <= Math.min(totalPages - 1, currentPage + 1);
      i++
    ) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
  }

  return (
    <div className="flex items-center justify-between flex-wrap gap-3">
      <div className="flex items-center gap-3">
        <span style={{ fontSize: 13, color: "#6b7280" }}>
          Showing {startIndex + 1}–{Math.min(endIndex, totalItems)} of{" "}
          {totalItems} contacts
        </span>
      </div>

      <div className="flex items-center gap-1 ">
        <div className="relative">
          <select
            value={rowsPerPage}
            onChange={(e) => onRowsPerPageChange(Number(e.target.value))}
            className="appearance-none rounded-lg border pl-3 pr-8 py-1.5 text-sm outline-none cursor-pointer transition-colors duration-150"
            style={{
              borderColor: "#e5e7eb",
              color: "#374151",
              backgroundColor: "#ffffff",
            }}
          >
            {[10, 25, 50, 100].map((n) => (
              <option key={n} value={n}>
                Show: {n} rows
              </option>
            ))}
          </select>
          <ChevronRight
            size={12}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none rotate-90"
            style={{ color: "#9ca3af" }}
          />
        </div>
        <button
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="flex items-center justify-center rounded-lg transition-colors duration-150 disabled:opacity-40"
          style={{
            width: 32,
            height: 32,
            border: "1px solid #e5e7eb",
            color: "#374151",
          }}
        >
          <ChevronLeft size={14} />
        </button>

        {pages.map((p, i) =>
          p === "..." ? (
            <span
              key={`ellipsis-${i}`}
              className="flex items-center justify-center"
              style={{ width: 32, height: 32, color: "#9ca3af", fontSize: 14 }}
            >
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p as number)}
              className="flex items-center justify-center rounded-lg text-sm font-medium transition-colors duration-150"
              style={
                p === currentPage
                  ? {
                      width: 32,
                      height: 32,
                      backgroundColor: "#1A7A3C",
                      color: "#ffffff",
                    }
                  : {
                      width: 32,
                      height: 32,
                      border: "1px solid #e5e7eb",
                      color: "#374151",
                    }
              }
            >
              {p}
            </button>
          ),
        )}

        <button
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="flex items-center justify-center rounded-lg transition-colors duration-150 disabled:opacity-40"
          style={{
            width: 32,
            height: 32,
            border: "1px solid #e5e7eb",
            color: "#374151",
          }}
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
