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
                                                                                        ↓
                                                                          same-origin /api/* → rewrite (next.config.ts) → backend
```

- **`lib/api/api-client.ts`** — single `apiRequest()` function handles all HTTP calls. It sets **no `Authorization` header** — there is no Bearer token anywhere in the frontend. Auth rides on the backend's **httpOnly session cookie**, sent via `credentials: "include"`. It fetches the **relative** path it is given (`fetch(endpoint, …)`) so the request stays same-origin and is proxied by the rewrite in `next.config.ts`; it does not read `NEXT_PUBLIC_API_URL` itself. Throws `HttpError` on failure.
- **Session expiry** — pass `authenticated: true` for calls that require a session. A 401 on one of those calls triggers `handleExpiredSession()`, which clears the auth/user/workspace Zustand stores, toasts, and hard-redirects to `/auth/login`. A 401 without the flag is left alone (on `/api/auth/login` it just means bad credentials). Set the flag on any new authenticated endpoint or expiry will silently do nothing.
- **`lib/repositories/`** — one file per domain (`auth`, `contact`, `workspace`, `team`). Each exports plain async functions that call `apiRequest()`. The session itself is read via `GET /api/auth/session` (`auth.repository.ts`).
- **`lib/hooks/`** — React Query hooks that wrap repository functions; these are what components import.
- **`lib/stores/`** — Zustand. `useUserStore` and `useWorkspaceStore` use `persist` (localStorage keys `harvesttrack-user`, `harvesttrack-workspace`); `useAuthStore` is **not** persisted and holds no token — only `pendingEmail`/`pendingOtp`, plus a `clearAuth()` that drops the `onboarding_done` / `workspace_id` routing cookies.

### State Split

| Concern | Tool |
|---|---|
| **The session itself** | httpOnly cookie set by the backend — not readable from JS, never in a store |
| User profile, active workspace | Zustand (`useUserStore`, `useWorkspaceStore`, both persisted) |
| Pending signup email / OTP | `useAuthStore` (Zustand, not persisted — holds no token) |
| Server data (contacts, members, etc.) | React Query (1 retry, 60 s staleTime, no refetch on focus) |
| UI ephemera (modals, selected contact) | `useUIStore` (Zustand) |
| Route-level auth | Live `GET /api/auth/session` check in `middleware.ts` (see below) |
| Route-level *hints* | Cookies `workspace_id` (dashboard redirect target) and `onboarding_done` (locks the onboarding flow) |

There is no `auth_token` cookie. The name survives only in stale e2e fixtures (`tests/e2e/helpers.ts`, `tests/e2e/auth.spec.ts`); nothing in `app/`, `lib/`, or `middleware.ts` reads it.

### Routing & Middleware

- App Router with two route groups: `app/(workspace)/[workspaceId]/` for the main app, `app/auth/` for the auth flow.
- `middleware.ts` gates routing — consult it before touching auth-related redirects. It does **not** trust a local cookie flag for auth: every gated navigation forwards the inbound `cookie` header to `GET /api/auth/session` and treats a non-OK response as unauthenticated. Cookies are only read for the *destination* (`workspace_id`, `onboarding_done`). Note this puts a backend round-trip on gated navigations.
- The matcher deliberately **excludes `/api`** — those paths are proxied straight to the backend, and gating them here would redirect the login request before it ever arrived.
- Onboarding sequence: signup → verify-email → `/auth/details` → `/auth/workspace` → `/auth/setting-up` → workspace dashboard.

### Feature Modules (`features/`)

Code is organized by domain under `features/` (e.g., `features/workspace/contacts/`, `features/auth/`). Each feature folder holds its own components, which call hooks from `lib/hooks/` rather than repositories directly.

### Key Env Var

```
NEXT_PUBLIC_API_URL=https://harvest-track-backend.onrender.com
```

Still required, but **no longer read by `apiRequest()`** — client API calls go to relative `/api/*` paths. It is consumed in four places:

| Consumer | Use |
|---|---|
| `next.config.ts` | the `/api/:path*` → backend rewrite. Rewrites are **skipped entirely when unset**, so every API call 404s against Next itself |
| `middleware.ts` | server-side `fetch(${API_URL}/api/auth/session)` — goes direct to the backend, not through the rewrite. When unset, `hasValidSession()` returns `false` and every gated route bounces to `/auth` |
| `features/auth/OAuthButtons.tsx` | direct browser navigation to the backend OAuth entry point (falls back to `http://localhost:8000`) |
| `lib/socket/socket.ts` | socket URL, behind `NEXT_PUBLIC_SOCKET_URL` |

`vitest.config.ts` pins it for the unit suite.

The rewrite exists so the backend's session cookie is set on **this** origin rather than the backend's — that is what makes `credentials: "include"` work without third-party-cookie problems. Don't "simplify" a client call to an absolute `NEXT_PUBLIC_API_URL` URL; it will send the request cross-origin and drop the session.

### Admin UI preview

`/admin?preview=1` shows local sample data without calling admin APIs. It is enabled automatically in development and can be enabled for a specific demo deployment with `NEXT_PUBLIC_ADMIN_PREVIEW_ENABLED=true`. Keep that flag off in production; it is disabled by default.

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