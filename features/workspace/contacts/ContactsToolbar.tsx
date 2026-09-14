"use client";

import { forwardRef, useState, type ButtonHTMLAttributes } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { ContactStage } from "@/lib/types/contact.types";
import type { WorkspaceMember } from "@/lib/types/team.types";
import ContactsFilterSheet from "./ContactsFilterSheet";
import AssignMemberMenu from "./AssignMemberMenu";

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
  members: WorkspaceMember[];
  onAssign: (memberId: string) => void;
  isBulkDeleting?: boolean;
  isChangingStage?: boolean;
  isAssigning?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
  /** Server-side total for the current filter set — drives the mobile "N shown" readout. */
  resultCount: number;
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
  members,
  onAssign,
  isBulkDeleting,
  isChangingStage,
  isAssigning,
  canUpdate = true,
  canDelete = true,
  resultCount,
}: ContactsToolbarProps) {
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const activeFilterCount =
    (activeFilter === "All" ? 0 : 1) + (careFilter === "all" ? 0 : 1);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-start">
        <div className="relative sm:w-64">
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

        {/* Mobile: both filter rows collapse behind one trigger. Two scrolling
            pill rows cost ~110px above the fold on a 375px screen and read as
            confusing twins; the sheet keeps the list in thumb reach. */}
        <div className="flex items-center justify-between gap-3 sm:hidden">
          <button
            type="button"
            onClick={() => setFilterSheetOpen(true)}
            aria-haspopup="dialog"
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-semibold text-body shadow-sm transition-colors duration-150 hover:bg-surface-hover"
          >
            <SlidersHorizontal size={15} />
            Filters
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-sm font-bold text-white tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>
          <span className="text-sm text-subtle tabular-nums">{resultCount} shown</span>
        </div>

        <div className="hidden sm:flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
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

      {/* Desktop only — on mobile this lives in the filter sheet. Lighter,
          smaller pills than the stage row above: this is a secondary
          refinement, not a second equally-weighted filter, and should read
          that way at a glance rather than as a confusing twin row. */}
      <div className="hidden sm:flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
        <span className="text-sm font-medium text-subtle shrink-0 pr-0.5">Care:</span>
        {(
          [
            { key: "all", label: "All" },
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
              className={`rounded-full px-2.5 py-1 font-medium whitespace-nowrap transition-colors duration-150 text-sm border ${
                isActive
                  ? "border-primary bg-surface-active text-primary"
                  : "border-transparent text-muted-foreground hover:bg-surface-hover"
              }`}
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
              {canUpdate && (
                <AssignMemberMenu
                  members={members}
                  onAssign={onAssign}
                  isAssigning={isAssigning}
                  trigger={
                    <BulkBtn disabled={isAssigning}>
                      {isAssigning ? "Assigning…" : "Assign Missionary"}
                    </BulkBtn>
                  }
                />
              )}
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
              {canUpdate && (
                <AssignMemberMenu
                  members={members}
                  onAssign={onAssign}
                  isAssigning={isAssigning}
                  trigger={
                    <BulkBtn disabled={isAssigning}>
                      {isAssigning ? "Assigning…" : "Assign Missionary"}
                    </BulkBtn>
                  }
                />
              )}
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

      <ContactsFilterSheet
        open={filterSheetOpen}
        onOpenChange={setFilterSheetOpen}
        activeFilter={activeFilter}
        onFilterChange={onFilterChange}
        stageCounts={stageCounts}
        careFilter={careFilter}
        onCareFilterChange={onCareFilterChange}
        careCounts={careCounts}
        resultCount={resultCount}
      />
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

const BulkBtn = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { danger?: boolean }
>(function BulkBtn({ children, danger, ...props }, ref) {
  return (
    <button
      ref={ref}
      {...props}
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
});
