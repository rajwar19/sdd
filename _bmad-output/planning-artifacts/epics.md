---
stepsCompleted: [1, 2]
inputDocuments:
  - _bmad-output/planning-artifacts/prds/prd-sdd-kata-copilot-2026-05-20/prd.md
  - _bmad-output/planning-artifacts/architecture.md
  - _bmad-output/planning-artifacts/ux-design-specification.md
  - _bmad-output/planning-artifacts/briefs/brief-sdd-kata-copilot-2026-05-20/brief.md
  - _bmad-output/planning-artifacts/briefs/brief-sdd-kata-copilot-2026-05-20/addendum.md
---

# Bridge Bar Self-Service Announcements - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for **Bridge Bar Self-Service Announcements**, decomposing the requirements from the PRD, UX Design specification, and Architecture into implementable stories. MVP-scope only; v2/v3 concerns are explicitly out of scope.

## Requirements Inventory

### Functional Requirements

- **FR-1** Select Template — An Author can list and select an available Template to start a new Draft Announcement.
- **FR-2** Fill Template fields with validation — An Author can fill Template-defined fields; system validates input against Template rules before transition out of Draft.
- **FR-3** Configure Region targeting — An Author can set one or more Regions on a Draft Announcement; cannot Publish with zero Regions.
- **FR-4** Set Schedule window — An Author can set start + end timestamps; end must be after start; automatic transition to terminal state when end passes (resolved as `Expired`).
- **FR-5** Preview parity — Author Preview rendering is identical to end-user Bridge Bar rendering for the same payload + Template version. Verifiable by automated comparison.
- **FR-6** Publish a valid Draft — Author can Publish a Draft with valid Template content, ≥1 Region, and valid Schedule. Transitions to Scheduled (start in future) or Live (start ≤ now).
- **FR-7** Pause and resume a Live Announcement — Publisher can Pause a Live Announcement and resume it back to Live.
- **FR-8** Retract an Announcement — Publisher can Retract a Scheduled, Live, or Paused Announcement. Retracted is terminal.
- **FR-9** Record state-changing actions — Append-only Audit Log: actor, timestamp, action, target Announcement ID, prior state, new state.
- **FR-10** Live inventory view — Auditor can view list of Announcements currently Live with Targeting, Schedule, and author; filterable by Region.

### NonFunctional Requirements

- **NFR-1 Safety** — No author input can break Bridge Bar rendering for end users. Enforced by Template schema + constrained render surface.
- **NFR-2 Preview parity** — Author Preview equals end-user rendering. Verifiable by automated snapshot comparison.
- **NFR-3 Reversibility** — Retract removes end-user visibility within **60 seconds**.
- **NFR-4 Role separation** — Author, Approver, Publisher, Auditor are distinct system-enforced roles; a user may hold multiple; each action is role-checked.
- **NFR-5 Auditability** — 100% of state-changing actions are recorded; Audit Log is append-only via the product surface.
- **NFR-6 Observability** — Live inventory reflects state changes within **30 seconds**.
- **NFR-7 Accessibility** — Authoring UI meets WCAG 2.1 AA basics: keyboard navigation, sufficient contrast, accessible labels, focus order.
- **NFR-8 Data realism** — Synthetic users and content only; no real customer data.

### Additional Requirements

From Architecture (READY FOR IMPLEMENTATION):

- **AR-1 Starter scaffold** — Vite + React + Hono monorepo: repo root with `web/`, `api/`, `shared/render/`, root `tsconfig.base.json`, `vitest.config.ts`, `package.json` with concurrent dev script. TypeScript strict mode across all packages.
- **AR-2 Mutation chokepoint** — `api/src/domain/transition.ts` is the only file permitted to mutate Announcement state. All state-changing routes invoke `transition()`; no direct store writes elsewhere.
- **AR-3 Shared render module** — `shared/render/renderAnnouncement(payload, templateVersion): string` is the single renderer used by both the SPA Preview component and the Hono `/bridge-bar` route. Backed by a snapshot parity test in `shared/render/index.test.ts`.
- **AR-4 Stub auth** — Login endpoint accepts seeded usernames; sets an HMAC-SHA256 signed cookie. Seeded users: `maya` (Author), `raj` (Author), `pat` (Approver), `sam` (Publisher), `ali` (Auditor), `admin` (all roles).
- **AR-5 File-backed persistence** — `data/announcements.json` rewritten atomically (write-temp + rename); `data/audit.log.jsonl` opened in append-only mode. No external database.
- **AR-6 Check-on-read derived state** — Time-driven transitions (`Scheduled → Live`, `Live → Expired`) computed at read time by comparing `now` against `schedule.start`/`schedule.end`. No background scheduler.
- **AR-7 Polling cadence** — Bridge Bar consumer polls `/bridge-bar` every 15s; Live Inventory page polls `/api/announcements?state=live` every 10s.
- **AR-8 Templates as Zod schemas** — Each Template is a `.ts` file exporting a Zod schema. Server validates payload against the schema before any transition; client uses the same schema via react-hook-form's Zod resolver.
- **AR-9 Error envelope** — All API error responses use shape `{error:{code,message,field?}}`.
- **AR-10 Co-located tests** — `foo.ts` ↔ `foo.test.ts` adjacency; single root Vitest config discovers across packages.
- **AR-11 Naming conventions** — kebab-case filenames; PascalCase React components; camelCase JSON wire fields; ISO 8601 UTC timestamps everywhere.

### UX Design Requirements

From UX Design Specification (MVP-only):

- **UX-DR1 Status-first Live Inventory** — Leftmost visual element of each row is a state-colored badge that *is* the state; users scan by color, not by reading.
- **UX-DR2 Preview is the Bridge Bar render** — Preview pane embeds the exact HTML output of `shared/render/renderAnnouncement()`; no parallel rendering implementation.
- **UX-DR3 Action gating by absence** — Role × state determines which action buttons render. Buttons that aren't available are absent, not disabled / greyed out.
- **UX-DR4 Live preview as you type** — Preview re-renders on every form change via React state; no "Save to preview" step.
- **UX-DR5 Single-confirm Retract modal** — One confirmation modal that renders the actual announcement preview; no typed-name confirmation; no double confirm.
- **UX-DR6 Inline field validation** — Zod errors render under each field on blur; submit button stays disabled until the form is valid.
- **UX-DR7 Relative time default** — "Goes live in 12m" / "Live for 14m" / "Expired 3h ago" everywhere; absolute ISO timestamp only on hover and in the Audit Log.
- **UX-DR8 State color system** — Draft = neutral grey; Scheduled = blue; Live = steady green; Paused = amber; Retracted = muted red; Expired = grey. Color + label + icon (a11y).
- **UX-DR9 Per-Announcement audit timeline** — Detail page renders the Audit Log entries for a single Announcement chronologically: actor, action, from→to state, timestamp.
- **UX-DR10 Quiet success / quiet failure** — Both success and error use the same inline-banner pattern at the action site. No toasts. No modal "Success!" dialogs.
- **UX-DR11 Accessibility baseline** — WCAG 2.1 AA: keyboard navigation across all interactive elements, ≥4.5:1 contrast for text, accessible labels on form fields and icon-only buttons, logical focus order.
- **UX-DR12 Desktop-only viewport** — Designed at 1440px; minimum supported 1280×800. No responsive breakpoints below 1280; no mobile / tablet layouts.

### FR Coverage Map

| Requirement | Epic | Landing point |
|---|---|---|
| FR-1 Select Template | Epic 2 | Template registry + `AnnouncementNewPage` |
| FR-2 Fill + validate | Epic 2 | Zod schema + `TemplateForm` + server validation |
| FR-3 Region targeting | Epic 2 | `RegionPicker` + PATCH targeting |
| FR-4 Schedule | Epic 2 | `ScheduleField` + `derive-state` seed |
| FR-5 Preview parity | Epic 2 | `shared/render` in active use; parity test scaffolded in Epic 1 |
| FR-6 Publish | Epic 3 | `transition('publish')` |
| FR-7 Pause / Resume | Epic 3 | `transition('pause'/'resume')` |
| FR-8 Retract | Epic 3 | `transition('retract')` |
| FR-9 Audit Log | Epic 3 | `audit-log.ts` (file handle in Epic 1) + Audit timeline UI |
| FR-10 Live Inventory | Epic 3 | `LiveInventoryPage` + GET `?state=Live` |
| NFR-1 Safety | Epic 1 (foundation) + Epic 2 (enforcement) | Template Zod schema as validation boundary |
| NFR-2 Preview parity | Epic 1 (test scaffold) + Epic 2 (enforced in use) | `shared/render` + snapshot parity test |
| NFR-3 Reversibility (≤60s) | Epic 3 | 15s Bridge Bar polling ≪ 60s SLO |
| NFR-4 Role separation | Epic 1 (wired) + Epic 3 (enforced per action) | `requireRole` middleware + `transition()` role check |
| NFR-5 Auditability | Epic 1 (append-only file handle) + Epic 3 (full coverage) | `audit-log.ts` |
| NFR-6 Observability (≤30s) | Epic 3 | 10s Live Inventory polling ≪ 30s SLO |
| NFR-7 Accessibility (WCAG 2.1 AA) | Epic 1 (baseline) + Epic 2 (form a11y) + Epic 3 (action button a11y) | Per-component a11y discipline |
| NFR-8 Synthetic data only | Epic 1 | `seed/` module loaded on api start |

## Epic List

### Epic 1: Foundations & First Render

**User outcome:** Walk into the running app, log in as Maya, see an empty Drafts page. The Bridge Bar demo page renders an empty state. The plumbing — project scaffold, shared render module, stub auth, store interface, audit log file handle, parity snapshot test — is alive and proven by tests.

**Demoable end-state:** `npm run dev` boots; login as `maya`; lands on empty Drafts page; visiting `/bridge-bar?region=TX` returns an empty render; render parity test passes in `vitest`.

**Requirements covered:**

- **FRs:** none directly (infrastructure for FR-1 through FR-10)
- **NFRs:** NFR-1 (safety baseline), NFR-4 (role separation wired), NFR-5 (audit file handle), NFR-7 (a11y baseline), NFR-8 (synthetic data only)
- **Architecture:** AR-1, AR-3 (parity test scaffold), AR-4, AR-5, AR-9, AR-10, AR-11
- **UX:** UX-DR11 (a11y baseline), UX-DR12 (desktop viewport)

### Epic 2: Author a Draft & See It as the Bridge Bar

**User outcome:** Maya picks the Product Launch Template, fills its fields with live Zod validation, sets Region (TX) and Schedule, and watches a Preview that *is* the Bridge Bar render update as she types. She saves the Draft. She does *not* yet Publish — but the entire authoring surface is real, and the Preview is provably identical to what the Bridge Bar would render.

**Demoable end-state:** Maya creates a Draft, sees it preview correctly, saves, refreshes — Draft is still there. Server-side Zod rejects invalid payload with a `VALIDATION_FAILED` error envelope.

**Requirements covered:**

- **FRs:** FR-1, FR-2, FR-3, FR-4, FR-5
- **NFRs:** NFR-1 (Template-schema validation in use), NFR-2 (preview parity verified mechanically), NFR-7 (form a11y)
- **Architecture:** AR-3 (active use), AR-8 (Templates-as-Zod), AR-9 (error envelope on PATCH)
- **UX:** UX-DR2, UX-DR4, UX-DR6, UX-DR11

### Epic 3: Publish, Pause, Retract — the Full Lifecycle

**User outcome:** Maya Publishes her Draft (it becomes Scheduled or Live based on start time); Sam can Pause / Resume / Retract from Live Inventory; the Bridge Bar route reflects the change within polling cadence; every action lands in the Audit Log; the per-Announcement timeline is visible to Ali.

**Demoable end-state:** Maya publishes; switch to Sam; Sam sees the announcement Live in inventory with a green badge; Sam clicks Retract; modal shows the rendered announcement; one confirm; badge flips to muted red; the Bridge Bar route stops showing it within 15s; switch to Ali; Audit Log timeline shows `publish → retract` with actors and ISO timestamps.

**Requirements covered:**

- **FRs:** FR-6, FR-7, FR-8, FR-9, FR-10
- **NFRs:** NFR-3 (reversibility ≤60s via 15s polling), NFR-4 (per-action role enforcement), NFR-5 (full audit coverage), NFR-6 (observability ≤30s via 10s polling)
- **Architecture:** AR-2 (`transition()` chokepoint in active use), AR-6 (derive-state for Live/Expired), AR-7 (polling cadence)
- **UX:** UX-DR1, UX-DR3, UX-DR5, UX-DR7, UX-DR8, UX-DR9, UX-DR10
