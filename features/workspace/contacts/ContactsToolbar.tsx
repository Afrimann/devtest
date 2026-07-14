"use client";

import { Search, Filter, X } from "lucide-react";

export type StageFilter =
  | "All"
  | "New Contact"
  | "Contacted"
  | "Interested"
  | "Discipleship"
  | "Joined Church";

export const FILTER_STAGES: StageFilter[] = [
  "All",
  "New Contact",
  "Contacted",
  "Interested",
  "Discipleship",
  "Joined Church",
];

interface ContactsToolbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  activeFilter: StageFilter;
  onFilterChange: (v: StageFilter) => void;
  stageCounts: Record<string, number>;
  selectedCount: number;
  onClearSelection: () => void;
  onBulkDelete: () => void;
  onExportSelected: () => void;
  isBulkDeleting?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
}

export default function ContactsToolbar({
  search,
  onSearchChange,
  activeFilter,
  onFilterChange,
  stageCounts,
  selectedCount,
  onClearSelection,
  onBulkDelete,
  onExportSelected,
  isBulkDeleting,
  canUpdate = true,
  canDelete = true,
}: ContactsToolbarProps) {
  return (
    <div className="flex flex-col gap-3">
      {/* Search + filter tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-start">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "#9ca3af" }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by name, phone..."
              className="w-full rounded-lg py-2 pl-9 pr-4 text-sm outline-none border transition-all duration-150"
              style={{
                backgroundColor: "#ffffff",
                borderColor: search ? "#2E9E52" : "#e5e7eb",
                boxShadow: search ? "0 0 0 3px rgba(46,158,82,0.1)" : "none",
              }}
            />
            {search && (
              <button
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2"
                style={{ color: "#9ca3af" }}
              >
                <X size={15} />
              </button>
            )}
          </div>
          <button
            className="flex items-center justify-center rounded-lg border transition-colors duration-150 shrink-0"
            style={{
              width: 36,
              height: 36,
              color: "#6b7280",
              borderColor: "#e5e7eb",
            }}
            title="Advanced filters"
          >
            <Filter size={16} />
          </button>
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {FILTER_STAGES.map((stage) => {
            const isActive = stage === activeFilter;
            const label =
              stage === "All" ? `All (${stageCounts["All"] ?? 0})` : stage;
            return (
              <button
                key={stage}
                onClick={() => onFilterChange(stage)}
                className="rounded-[8px] shadow-sm px-3.5 py-1.5 font-medium whitespace-nowrap transition-colors duration-150 text-[12px] border"
                style={
                  isActive
                    ? {
                        backgroundColor: "#1A7A3C",
                        color: "#ffffff",
                        borderColor: "#1A7A3C",
                      }
                    : {
                        backgroundColor: "#ffffff",
                        color: "#444444",
                        borderColor: "#e5e7eb",
                      }
                }
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bulk action bar */}
      {selectedCount > 0 && (
        <div
          className="rounded-xl px-4 py-3"
          style={{ backgroundColor: "#f0fdf4", border: "1px solid #bbf7d0" }}
        >
          {/* Mobile layout: count + clear on one row, actions scroll below */}
          <div className="sm:hidden">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <div
                  className="rounded-full shrink-0"
                  style={{ width: 8, height: 8, backgroundColor: "#1A7A3C" }}
                />
                <span style={{ fontSize: 14, color: "#166534", fontWeight: 500 }}>
                  {selectedCount} contact{selectedCount !== 1 ? "s" : ""} selected
                </span>
              </div>
              <button
                onClick={onClearSelection}
                className="flex items-center gap-1 text-[12px] font-medium"
                style={{ color: "#6b7280" }}
              >
                <X size={13} />
                Clear
              </button>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-hide">
              {canUpdate && <BulkBtn>Assign Missionary</BulkBtn>}
              {canUpdate && <BulkBtn>Change Stage</BulkBtn>}
              <BulkBtn onClick={onExportSelected}>Export Selected</BulkBtn>
              {canDelete && (
                <BulkBtn danger onClick={onBulkDelete} disabled={isBulkDeleting}>
                  {isBulkDeleting ? "Deleting…" : "Delete"}
                </BulkBtn>
              )}
            </div>
          </div>

          {/* Desktop layout: single row */}
          <div className="hidden sm:flex sm:items-center sm:justify-between sm:gap-2 sm:flex-wrap">
            <div className="flex items-center gap-2">
              <div
                className="rounded-full shrink-0"
                style={{ width: 8, height: 8, backgroundColor: "#1A7A3C" }}
              />
              <span style={{ fontSize: 14, color: "#166534", fontWeight: 500 }}>
                {selectedCount} contact{selectedCount !== 1 ? "s" : ""} selected
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {canUpdate && <BulkBtn>Assign Missionary</BulkBtn>}
              {canUpdate && <BulkBtn>Change Stage</BulkBtn>}
              <BulkBtn onClick={onExportSelected}>Export Selected</BulkBtn>
              {canDelete && (
                <BulkBtn danger onClick={onBulkDelete} disabled={isBulkDeleting}>
                  {isBulkDeleting ? "Deleting…" : "Delete"}
                </BulkBtn>
              )}
            </div>
            <button
              onClick={onClearSelection}
              className="flex items-center gap-1 text-[12px] font-medium transition-colors duration-150"
              style={{ color: "#1A7A3C" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#374151")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#6b7280")}
            >
              <X size={13} />
              Clear selection
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function BulkBtn({
  children,
  danger,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  danger?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
      style={
        danger
          ? {
              backgroundColor: "#ffffff",
              color: "#dc2626",
              border: "1px solid #dc2626",
            }
          : {
              backgroundColor: "#ffffff",
              color: "#444444",
              border: "1px solid #d1d5db",
            }
      }
      onMouseEnter={(e) =>
        (e.currentTarget.style.backgroundColor = danger ? "#fef2f2" : "#f9fafb")
      }
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#ffffff")}
    >
      {children}
    </button>
  );
}
