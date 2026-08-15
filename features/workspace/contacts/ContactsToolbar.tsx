"use client";

import { Search, Filter, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { ContactStage } from "@/lib/types/contact.types";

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

export type CareFilter = "all" | "due" | "overdue";

interface ContactsToolbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  activeFilter: StageFilter;
  onFilterChange: (v: StageFilter) => void;
  stageCounts: Record<string, number>;
  careFilter: CareFilter;
  onCareFilterChange: (v: CareFilter) => void;
  careCounts: { due: number; overdue: number };
  selectedCount: number;
  onClearSelection: () => void;
  onBulkDelete: () => void;
  onExportSelected: () => void;
  onChangeStage: (stage: ContactStage) => void;
  isBulkDeleting?: boolean;
  isChangingStage?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
}

const STAGE_OPTIONS = FILTER_STAGES.filter((s): s is ContactStage => s !== "All");

export default function ContactsToolbar({
  search,
  onSearchChange,
  activeFilter,
  onFilterChange,
  stageCounts,
  careFilter,
  onCareFilterChange,
  careCounts,
  selectedCount,
  onClearSelection,
  onBulkDelete,
  onExportSelected,
  onChangeStage,
  isBulkDeleting,
  isChangingStage,
  canUpdate = true,
  canDelete = true,
}: ContactsToolbarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-start">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-subtle"
            />
            <Input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by name, phone..."
              className="pl-9 pr-8"
            />
            {search && (
              <button
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2"
                style={{ color: "var(--color-subtle)" }}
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
              color: "var(--color-muted)",
              borderColor: "var(--color-border)",
            }}
            title="Advanced filters"
          >
            <Filter size={16} />
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {FILTER_STAGES.map((stage) => {
            const isActive = stage === activeFilter;
            const label =
              stage === "All" ? `All (${stageCounts["All"] ?? 0})` : stage;
            return (
              <button
                key={stage}
                onClick={() => onFilterChange(stage)}
                className="rounded-[8px] shadow-sm px-3.5 py-1.5 font-medium whitespace-nowrap transition-colors duration-150 text-sm border"
                style={
                  isActive
                    ? {
                        backgroundColor: "var(--color-primary)",
                        color: "var(--color-surface)",
                        borderColor: "var(--color-primary)",
                      }
                    : {
                        backgroundColor: "var(--color-surface)",
                        color: "var(--color-body)",
                        borderColor: "var(--color-border)",
                      }
                }
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {(
          [
            { key: "all", label: "All care" },
            { key: "due", label: `Due (${careCounts.due})` },
            { key: "overdue", label: `Overdue (${careCounts.overdue})` },
          ] as const
        ).map(({ key, label }) => {
          const isActive = careFilter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onCareFilterChange(key)}
              className="rounded-[8px] shadow-sm px-3.5 py-1.5 font-medium whitespace-nowrap transition-colors duration-150 text-sm border"
              style={
                isActive
                  ? {
                      backgroundColor: "var(--color-primary)",
                      color: "var(--color-surface)",
                      borderColor: "var(--color-primary)",
                    }
                  : {
                      backgroundColor: "var(--color-surface)",
                      color: "var(--color-body)",
                      borderColor: "var(--color-border)",
                    }
              }
            >
              {label}
            </button>
          );
        })}
      </div>

      {selectedCount > 0 && (
        <div
          className="rounded-xl px-4 py-3"
          style={{ backgroundColor: "var(--color-surface-active)", border: "1px solid var(--color-success-ring)" }}
        >
          <div className="sm:hidden">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <div
                  className="rounded-full shrink-0"
                  style={{ width: 8, height: 8, backgroundColor: "var(--color-primary)" }}
                />
                <span style={{ fontSize: 'var(--font-size-md)', color: "var(--color-success-text)", fontWeight: 500 }}>
                  {selectedCount} contact{selectedCount !== 1 ? "s" : ""} selected
                </span>
              </div>
              <button
                onClick={onClearSelection}
                className="flex items-center gap-1 text-sm font-medium"
                style={{ color: "var(--color-muted)" }}
              >
                <X size={13} />
                Clear
              </button>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-hide">
              {canUpdate && <BulkBtn>Assign Missionary</BulkBtn>}
              {canUpdate && (
                <ChangeStageButton onChangeStage={onChangeStage} isChangingStage={isChangingStage} />
              )}
              <BulkBtn onClick={onExportSelected}>Export Selected</BulkBtn>
              {canDelete && (
                <BulkBtn danger onClick={onBulkDelete} disabled={isBulkDeleting}>
                  {isBulkDeleting ? "Deleting…" : "Delete"}
                </BulkBtn>
              )}
            </div>
          </div>

          <div className="hidden sm:flex sm:items-center sm:justify-between sm:gap-2 sm:flex-wrap">
            <div className="flex items-center gap-2">
              <div
                className="rounded-full shrink-0"
                style={{ width: 8, height: 8, backgroundColor: "var(--color-primary)" }}
              />
              <span style={{ fontSize: 'var(--font-size-md)', color: "var(--color-success-text)", fontWeight: 500 }}>
                {selectedCount} contact{selectedCount !== 1 ? "s" : ""} selected
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {canUpdate && <BulkBtn>Assign Missionary</BulkBtn>}
              {canUpdate && (
                <ChangeStageButton onChangeStage={onChangeStage} isChangingStage={isChangingStage} />
              )}
              <BulkBtn onClick={onExportSelected}>Export Selected</BulkBtn>
              {canDelete && (
                <BulkBtn danger onClick={onBulkDelete} disabled={isBulkDeleting}>
                  {isBulkDeleting ? "Deleting…" : "Delete"}
                </BulkBtn>
              )}
            </div>
            <button
              onClick={onClearSelection}
              className="flex items-center gap-1 text-sm font-medium transition-colors duration-150"
              style={{ color: "var(--color-primary)" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--color-body)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--color-muted)")}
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

function ChangeStageButton({
  onChangeStage,
  isChangingStage,
}: {
  onChangeStage: (stage: ContactStage) => void;
  isChangingStage?: boolean;
}) {
  return (
    <Popover>
      <PopoverTrigger
        disabled={isChangingStage}
        className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--color-surface-muted)]"
        style={{ backgroundColor: "var(--color-surface)", color: "var(--color-body)", border: "1px solid var(--color-subtle)" }}
      >
        {isChangingStage ? "Moving…" : "Change Stage"}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-40">
        {STAGE_OPTIONS.map((stage) => (
          <button
            key={stage}
            type="button"
            onClick={() => onChangeStage(stage)}
            className="block w-full rounded-lg px-2.5 py-1.5 text-left text-sm font-medium text-body transition-colors hover:bg-surface-hover"
          >
            {stage}
          </button>
        ))}
      </PopoverContent>
    </Popover>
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
      className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
      style={
        danger
          ? {
              backgroundColor: "var(--color-surface)",
              color: "var(--color-destructive)",
              border: "1px solid var(--color-destructive)",
            }
          : {
              backgroundColor: "var(--color-surface)",
              color: "var(--color-body)",
              border: "1px solid var(--color-subtle)",
            }
      }
      onMouseEnter={(e) =>
        (e.currentTarget.style.backgroundColor = danger ? "var(--color-destructive-muted)" : "var(--color-surface-muted)")
      }
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "var(--color-surface)")}
    >
      {children}
    </button>
  );
}
