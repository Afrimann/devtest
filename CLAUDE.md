# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server on port 3001
npm run build        # Production build
npm run start        # Start production server on port 3001
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit (no test runner configured)
```

## Architecture Overview

**Stack:** Next.js 16 App Router · React 19 · TypeScript 5 · TailwindCSS 4 · Zustand 5 · TanStack React Query 5

### Layered Data Flow

```
UI (features/)  →  hooks (lib/hooks/)  →  repositories (lib/repositories/)  →  apiRequest() (lib/api/api-client.ts)
                     React Query cache        domain API functions              fetch wrapper + HttpError
```

- **`lib/api/api-client.ts`** — single `apiRequest()` function handles all HTTP calls, attaches Bearer token, throws `HttpError` on failure, reads base URL from `NEXT_PUBLIC_API_URL`.
- **`lib/repositories/`** — one file per domain (`auth`, `contact`, `workspace`, `team`). Each exports plain async functions that call `apiRequest()`.
- **`lib/hooks/`** — React Query hooks that wrap repository functions; these are what components import.
- **`lib/stores/`** — Zustand stores with `persist` middleware (localStorage keys: `harvesttrack-auth`, `harvesttrack-user`, `harvesttrack-workspace`).

### State Split

| Concern | Tool |
|---|---|
| Auth token, user profile, active workspace | Zustand (`useAuthStore`, `useUserStore`, `useWorkspaceStore`) |
| Server data (contacts, members, etc.) | React Query (1 retry, 60 s staleTime, no refetch on focus) |
| UI ephemera (modals, selected contact) | `useUIStore` (Zustand) |
| Route-level auth | Cookies (`auth_token`, `workspace_id`, `onboarding_done`) |

### Routing & Middleware

- App Router with two route groups: `app/(workspace)/[workspaceId]/` for the main app, `app/auth/` for the auth flow.
- `middleware.ts` enforces auth and onboarding state via cookies — consult it before touching auth-related redirects.
- Onboarding sequence: signup → verify-email → `/auth/details` → `/auth/workspace` → `/auth/setting-up` → workspace dashboard.

### Feature Modules (`features/`)

Code is organized by domain under `features/` (e.g., `features/workspace/contacts/`, `features/auth/`). Each feature folder holds its own components, which call hooks from `lib/hooks/` rather than repositories directly.

### Key Env Var

```
NEXT_PUBLIC_API_URL=https://harvest-track-backend.onrender.com
```

### Path Aliases

`@/*` maps to the project root (e.g., `@/lib/utils`, `@/features/workspace/...`).

Loading rules
For all in-page data loading, use a skeleton to mock the type of display the data is going to show, until the data loads and shows.

## UI Consistency & Design Tokens

### Components

- Use shadcn/ui primitives for all interactive elements — `Select`, `Input`, `Button`, `Checkbox`, `Dialog`, `DropdownMenu`, `Tabs`, etc. Do not hand-roll a native `<select>`, `<input>`, or `<button>` where a shadcn equivalent already exists in the project.
- Check `components/ui/` before adding a new primitive — extend an existing component via variants/`className` rather than duplicating it.  
- New primitives should follow the same composition pattern shadcn uses (Radix primitive + `cva` for variants) so they stay consistent with and swappable within the rest of the design system.

### Typography Scale

- Use three text sizes only: **small**, **medium**, **large**. Avoid arbitrary one-off sizes (e.g. `text-[15px]`, ad-hoc `text-xl`) outside this scale unless a design explicitly calls for a distinct heading tier.
- Define these once as root CSS variables in `globals.css` (e.g. `--font-size-sm`, `--font-size-md`, `--font-size-lg`) and reference them through Tailwind theme tokens — never hardcode px/rem font sizes directly in a component.

### Color Tokens

- Audit existing color usage across `features/` and `components/` — consolidate hardcoded hex values and one-off Tailwind palette classes (e.g. `text-blue-600`, `bg-[#1a73e8]`) into named CSS variables in `:root` (e.g. `--color-primary`, `--color-muted`, `--color-destructive`).
- All color usage going forward should reference these root variables — never introduce a new raw color value directly inside a component.
- When implementing a Figma design, map Figma color tokens to these existing root variables first; only add a new variable if no existing token matches the design intent.

### Spacing & Icons

- Use a single icon set throughout — `lucide-react` (shadcn's default) — rather than mixing icon libraries.
- Prefer Tailwind's default spacing scale over arbitrary spacing values, for the same consistency reasoning as typography and color above.

### Modals
- Use shadcn dialog primitive for my modals 