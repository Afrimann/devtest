"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

function RowsSelect({
  rowsPerPage,
  onRowsPerPageChange,
}: {
  rowsPerPage: number;
  onRowsPerPageChange: (rows: number) => void;
}) {
  return (
    <Select
      value={String(rowsPerPage)}
      onValueChange={(v) => onRowsPerPageChange(Number(v))}
    >
      <SelectTrigger className="h-8 w-36 text-sm">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {[10, 25, 50, 100].map((n) => (
          <SelectItem key={n} value={String(n)} className="text-sm">
            Show {n} rows
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function PageButtons({
  currentPage,
  totalPages,
  pages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  pages: (number | "...")[];
  onPageChange: (page: number) => void;
}) {
  return (
    <>
      <button
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="flex items-center justify-center rounded-lg transition-colors duration-150 disabled:opacity-40"
        style={{ width: 32, height: 32, border: "1px solid var(--color-border)", color: "var(--color-body)" }}
      >
        <ChevronLeft size={14} />
      </button>

      {pages.map((p, i) =>
        p === "..." ? (
          <span
            key={`ellipsis-${i}`}
            className="flex items-center justify-center"
            style={{ width: 32, height: 32, color: "var(--color-subtle)", fontSize: 'var(--font-size-md)' }}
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
                ? { width: 32, height: 32, backgroundColor: "var(--color-primary)", color: "var(--color-surface)" }
                : { width: 32, height: 32, border: "1px solid var(--color-border)", color: "var(--color-body)" }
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
        style={{ width: 32, height: 32, border: "1px solid var(--color-border)", color: "var(--color-body)" }}
      >
        <ChevronRight size={14} />
      </button>
    </>
  );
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
    <>
      {/* Mobile: info + rows select on one line, page nav centred below */}
      <div className="flex flex-col gap-3 sm:hidden">
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 'var(--font-size-sm)', color: "var(--color-muted)" }}>
            Showing {startIndex + 1}–{Math.min(endIndex, totalItems)} of {totalItems}
          </span>
          <RowsSelect rowsPerPage={rowsPerPage} onRowsPerPageChange={onRowsPerPageChange} />
        </div>
        <div className="flex items-center justify-center gap-1">
          <PageButtons currentPage={currentPage} totalPages={totalPages} pages={pages} onPageChange={onPageChange} />
        </div>
      </div>

      {/* Desktop: single row */}
      <div className="hidden sm:flex sm:items-center sm:justify-between">
        <span style={{ fontSize: 'var(--font-size-sm)', color: "var(--color-muted)" }}>
          Showing {startIndex + 1}–{Math.min(endIndex, totalItems)} of {totalItems} contacts
        </span>
        <div className="flex items-center gap-1">
          <RowsSelect rowsPerPage={rowsPerPage} onRowsPerPageChange={onRowsPerPageChange} />
          <PageButtons currentPage={currentPage} totalPages={totalPages} pages={pages} onPageChange={onPageChange} />
        </div>
      </div>
    </>
  );
}
