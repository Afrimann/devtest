# Care Cadences — Staged Implementation Plan

A workspace module that notifies management when contacts need action — especially new or idle contacts with no activity. Default checkpoints: **1, 3, and 7 days**. Cadences are customizable per workspace.

This document splits delivery into stages. **Stage 1 (UI skeleton) ships first** with no backend dependency.

---

## Goals

- Ensure management is reminded of contacts that need follow-up
- Default “First hello” cadence for new contacts with no activity (1 / 3 / 7 days)
- Customizable policies (checkpoints, stages, escalation, channels)
- Standalone module that uses Contacts + Notifications, without owning them

## Non-goals (for early stages)

- Replacing the contacts pipeline
- Building a full CRM task system
- Per-contact one-off reminders (v1 is policy-based)

---

## Module boundaries

```
features/care-cadences/          # UI (pages, boards, settings)
lib/types/care-cadence.types.ts
lib/repositories/care-cadence.repository.ts
lib/hooks/useCareCadences.ts
app/(workspace)/[workspaceId]/care-cadences/
```

**Depends on:** contacts (stage, activity, assignee), notifications/socket, workspace, team roles  
**Does not own:** contact CRUD, pipeline UI, generic notification preference storage

---

## Stage overview

| Stage | Name | Outcome | Backend? |
|------:|------|---------|----------|
| **1** | UI skeleton | Navigable pages + empty states + mock layout | No |
| **2** | Types + mocks | Typed models, MSW fixtures, local mock store | Optional mocks |
| **3** | Settings UI | Create/edit cadences, default 1/3/7 seeded in UI | Read/write API later |
| **4** | Attention surfaces | Needs-attention filter, bell integration, badges | Events API |
| **5** | Shepherd Board | Kanban of open reminder events by severity | Events API |
| **6** | Backend evaluator | Idle-day evaluation, idempotent events, auto-resolve | Required |
| **7** | Delivery + prefs | Socket/email/push wired to existing prefs | Required |
| **8** | Polish | Digests, presets, analytics, permissions | Optional |

---

## Stage 1 — UI skeleton *(start here)*

**Goal:** Ship a clickable, on-brand shell so product can review layout and IA before APIs exist.

### Scope

1. **Route** — `/{workspaceId}/care-cadences`
2. **Nav** — Admin sidebar item below Team / Integrations (e.g. “Care Cadences” or “Follow-up”)
3. **Mobile** — entry on More → Admin
4. **Page shell** — header + subtitle + tab or section switcher:
   - **Overview** — summary cards (placeholders: Open nudges / Attention / Urgent)
   - **Shepherd Board** — three empty columns: Nudges · Attention · Urgent
   - **Cadence rules** — list of default cadence cards (First hello: 1, 3, 7) in read-only / disabled edit state
5. **Empty states** — “No contacts need attention yet”, “Connect activity tracking to activate”
6. **Skeleton loaders** — matching board + settings layouts (per project loading rules)
7. **Coming-soon CTAs** — Edit cadence / Mark resolved buttons toast or disabled with tooltip

### Deliverables

- [x] `features/care-cadences/` feature folder
- [x] `CareCadencesPage`, board + settings skeleton components
- [x] App route + sidebar + more-page links + workspace page title map
- [x] Design tokens only (no one-off colors); shadcn where interactive
- [x] No real API calls

### Acceptance criteria

- [x] User can open Care Cadences from desktop and mobile nav
- [x] Page matches HarvestTrack visual language (light tokens, typography scale)
- [x] Board columns and default cadence (1/3/7) are visible as UI structure
- [x] No console errors; skeletons show if `SHOW_LOADING_SKELETON` is toggled in `CareCadencesPage`

### Out of scope for Stage 1

- Zustand persistence of real events
- Forms that save cadences
- Contact deep-links that depend on live reminder IDs

---

## Stage 2 — Types, fixtures, and client mocks

**Goal:** Lock the domain model and develop UI against predictable data.

### Core types (draft)

```ts
type CareCadence = {
  id: string
  workspaceId: string
  name: string
  enabled: boolean
  scope: { stages: ContactStage[]; sources?: ContactSource[] }
  trigger: { type: 'no_activity' | 'stage_stale' | 'follow_up_missed' }
  checkpoints: number[] // e.g. [1, 3, 7]
  escalateTo: 'assignee' | 'assignee_then_managers' | 'managers'
  channels: ('inApp' | 'email' | 'webPush')[]
}

type ReminderEvent = {
  id: string
  contactId: string
  cadenceId: string
  checkpointDay: number
  severity: 'nudge' | 'attention' | 'urgent'
  status: 'open' | 'snoozed' | 'resolved' | 'dismissed'
  dueAt: string
}
```

### Scope

- [ ] `lib/types/care-cadence.types.ts`
- [ ] MSW handlers returning seeded First hello cadence + sample open events
- [ ] Optional Zustand `care-cadence.store` for UI-only state (selected tab, filters)
- [ ] Repository stubs throwing “not implemented” or hitting MSW

### Acceptance

- Shepherd Board renders mock cards from fixtures
- Cadence rules list shows editable-looking rows from fixtures

---

## Stage 3 — Cadence settings UI

**Goal:** Managers can view and (when API exists) customize policies.

### Scope

- [ ] List cadences with enable toggle
- [ ] Create / edit drawer or dialog:
  - Name, stages, checkpoint chips (add/remove days)
  - Escalation + channel checkboxes
- [ ] Presets: Light `[1,7]` · Standard `[1,3,7]` · Strict `[1,2,3,7]`
- [ ] Seed UI default: **First hello** → New Contact · no activity · `[1,3,7]`
- [ ] Permission gate (owners / workspace update)

### API (when ready)

- `GET/POST /api/workspaces/:id/care-cadences`
- `PATCH/DELETE /api/workspaces/:id/care-cadences/:cadenceId`

### Acceptance

- Standard preset matches product default
- Invalid empty checkpoint list blocked in UI

---

## Stage 4 — Attention surfaces in existing product

**Goal:** Surface due care without forcing users onto a new home page.

### Scope

- [ ] Contacts toolbar filter: **Needs attention**
- [ ] Notification bell items for `care_cadence_checkpoint`
- [ ] Unread / urgent badge counts from open events
- [ ] Contact detail “Care” marker (last checkpoint fired)

### Depends on

- Reminder events API (or Stage 2 mocks)
- Existing `notification:list` / notification store

---

## Stage 5 — Shepherd Board (interactive)

**Goal:** Management’s daily attention lane.

### Scope

- [ ] Columns by severity (nudge / attention / urgent)
- [ ] Cards: contact name, stage, idle days, assignee, checkpoint
- [ ] Actions: open contact, snooze, dismiss, mark resolved
- [ ] Empty column states
- [ ] Loading skeletons for columns

### Acceptance

- Acting on a card updates event status in client cache
- Deep-link to contact detail works

---

## Stage 6 — Backend evaluator

**Goal:** Correct, idempotent generation of reminder events.

### Scope (backend-led; frontend consumes)

- Maintain `lastActivityAt` on contacts (create + any meaningful activity)
- Scheduled evaluator (hourly/daily, workspace timezone)
- Emit events for crossed checkpoints; key `(contactId, cadenceId, checkpointDay)`
- Auto-resolve open events when activity / stage change occurs
- Default cadence seeded on workspace create

### Frontend

- Wire repositories to real endpoints
- Remove MSW-only paths for this module in prod

---

## Stage 7 — Delivery & preferences

**Goal:** Notifications reach the right people on the right channels.

### Scope

- Map severity → `followUpDue` / `followUpOverdue` prefs
- Assignee first; escalate to managers per cadence
- Socket push + optional email / web push
- Weekly digest hook into `weeklyDigest`

---

## Stage 8 — Polish & expansion

- Morning digest email/UI
- Per-source rules (QR vs Event)
- Analytics: time-to-first-touch, cadence hit rates
- Snooze schedules, quiet hours
- More cadences: Warm lead, Discipleship drift

---

## Suggested Stage 1 file map

```
app/(workspace)/[workspaceId]/care-cadences/page.tsx
features/care-cadences/
  CareCadencesHeader.tsx
  CareCadencesPage.tsx
  CareCadencesOverview.tsx      # summary skeleton cards
  ShepherdBoardSkeleton.tsx     # 3 columns
  CadenceRulesSkeleton.tsx      # First hello card shell
  EmptyAttentionState.tsx
```

Nav updates: `Sidebar.tsx`, `more/page.tsx`, `WorkspaceShell` `pageTitleMap`.

---

## Sequencing recommendation

```
Stage 1 (UI skeleton)
    → Stage 2 (types + mocks)
        → Stage 3 (settings UI)  ─┬→ Stage 6 (backend) in parallel when ready
        → Stage 5 (board)        ─┘
            → Stage 4 (contacts + bell)
                → Stage 7 (delivery)
                    → Stage 8 (polish)
```

Stage 1 unblocks design review immediately. Stages 3 and 5 can proceed on mocks while backend builds Stage 6.

---

## Open decisions

1. **Name in nav:** “Care Cadences” vs “Follow-up” vs “Shepherding”
2. **Who is “management”:** owners only, or any member with a specific permission?
3. **Activity definition:** which actions reset `lastActivityAt` (note, call, WhatsApp, stage change, assignment)?
4. **Timezone:** workspace timezone vs assignee timezone for day boundaries?

Resolve these before Stage 3/6 lock APIs.

---

## Success metrics (later)

- % of new contacts with first activity within 3 days
- Open urgent events older than 24h
- Manager engagement with Shepherd Board / Needs attention filter
