---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments:
  - _bmad-output/planning-artifacts/prds/prd-sdd-kata-copilot-2026-05-20/prd.md
  - _bmad-output/planning-artifacts/briefs/brief-sdd-kata-copilot-2026-05-20/brief.md
  - _bmad-output/planning-artifacts/briefs/brief-sdd-kata-copilot-2026-05-20/addendum.md
  - docs/bridge-bar-self-service-announcements-presentation.md
workflowType: 'architecture'
project_name: 'Bridge Bar Self-Service Announcements'
user_name: 'Ramesh_Rajwar'
date: '2026-05-20'
lastStep: 8
status: 'complete'
completedAt: '2026-05-20'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:** 10 FRs across 7 feature areas — Templates (FR-1, FR-2), Targeting by Region (FR-3), Scheduling (FR-4), Preview with parity (FR-5), Lifecycle/Publishing (FR-6, FR-7, FR-8), Audit (FR-9), Operational Visibility (FR-10). The architectural spine is the Announcement lifecycle state machine: every FR is either a transition, a precondition to a transition, or a read view over the result. Template (curated, 1–2 seeds in v1) is the second domain object; Targeting is scoped to Region only for v1.

**Non-Functional Requirements:**
- Safety — no author input can break Bridge Bar rendering; Template schema is the validation boundary.
- Preview parity — author Preview equals end-user render; pushes toward a single shared render surface.
- Reversibility — Retract propagates to end-user view within 60s.
- Role separation — Author / Approver / Publisher / Auditor system-enforced; Approver structural-only in v1.
- Auditability — 100% of state-changing actions in an append-only log (immutable through product surface).
- Observability — Live-inventory view reflects state changes within 30s.
- Accessibility — WCAG 2.1 AA basics on the authoring UI.
- Data realism — synthetic data only (no production integrations).

**Scale & Complexity:**
- Primary domain: full-stack web (authoring UI + Bridge Bar render surface + service + persistence)
- Complexity level: medium — small surface area, but state machine + render parity + audit + SLO bounds raise the bar
- Estimated architectural components: ~6 (Authoring UI, Bridge Bar render surface, Announcement service, Template service, Audit log, AuthZ)

### Technical Constraints & Dependencies

- Source-declared tech-agnostic posture overridden by user decision; architecture will commit to concrete choices in later steps.
- No real customer data — synthetic users, segments, and content only.
- WCAG 2.1 AA on authoring UI constrains UI framework / component choices.
- Append-only Audit requires a persistence approach that cannot be mutated through the product surface.
- Retract SLO ≤60s and Live-inventory ≤30s constrain caching and invalidation strategy on the Bridge Bar read path.

### Cross-Cutting Concerns Identified

- **Authorization** — role lattice enforced on every state-changing action (FR-6, FR-7, FR-8, FR-9, FR-10).
- **Audit** — atomic with every mutation; cannot be a post-hoc concern (FR-9, NFR Auditability).
- **Time-driven behavior** — scheduled transitions, SLO-bound visibility propagation (FR-4, FR-8, NFR Reversibility/Observability).
- **Render parity** — single rendering surface invoked from both authoring Preview and Bridge Bar end-user view (FR-5, NFR Preview parity).
- **Template-as-schema** — Templates are not just content patterns; they are validation boundaries that gate transitions (FR-1, FR-2, NFR Safety).

## Starter Template Evaluation

### Primary Technology Domain

Full-stack web. Two surfaces (authoring SPA, Bridge Bar render) with a thin TypeScript API in between.

### Starter Options Considered

- **Vite + React (TypeScript template) + Hono API** — chosen. Two-codebase pattern (web/, api/) in a single repo. Vite for fast dev loop on the SPA; Hono for a minimal, TS-native API server with low boilerplate fit for the kata time-box.
- **Next.js (App Router)** — considered and rejected. Stronger fit for render parity (single render path) but adds framework learning surface; user chose the SPA+API shape with explicit awareness of the parity tradeoff.
- **T3 stack** — considered and rejected. tRPC + Prisma overhead exceeds kata scope.
- **Express + server-rendered templates** — considered and rejected. Lower TS ergonomics, no client-side interactivity affordance for the authoring UI.

### Selected Starter: Vite + React + TypeScript (SPA) paired with Hono (API)

**Rationale for Selection:**

- Vite + React + TypeScript is the lowest-friction modern TS SPA starter (`npm create vite@latest`), zero config to working.
- Hono is a lightweight TypeScript-native API server with first-class types and minimal ceremony — fits a 3-hour time-box.
- Plain Tailwind keeps the styling surface small while leaving the door open to accessible primitives the team adds as needed for WCAG 2.1 AA.
- In-memory store with JSON-file persistence is sufficient at kata scale; the storage interface is abstracted so SQLite/Postgres could replace it without touching the service layer.
- Stub auth (hardcoded users with role claims in a signed session cookie) demoes role separation without external dependencies.

**Initialization Commands:**

```bash
# Monorepo layout: ./web (SPA) and ./api (Hono)
mkdir bridge-announcements && cd bridge-announcements

# SPA
npm create vite@latest web -- --template react-ts
cd web && npm install && npm install -D tailwindcss postcss autoprefixer && npx tailwindcss init -p && cd ..

# API
mkdir api && cd api && npm init -y
npm install hono @hono/node-server
npm install -D typescript tsx @types/node
npx tsc --init
cd ..

# Shared render module (consumed by both web and api)
mkdir -p shared/render
```

> Versions: verify with `npm view <pkg> version` at init — current majors as of 2026-05-20 are Vite 5.x, Hono 4.x, Tailwind 4.x, React 19.x. The kata team should pin actual versions in their lockfiles.

**Architectural Decisions Provided by Starter:**

**Language & Runtime:**
- TypeScript across SPA, API, and shared modules.
- Node.js runtime for the API (Hono via `@hono/node-server`).
- Browser runtime for the SPA, built by Vite.

**Styling Solution:**
- Plain Tailwind CSS, configured via `tailwindcss init`.
- No component library — accessible primitives built per-component, kept minimal.

**Build Tooling:**
- Vite for the SPA (dev server + production build).
- `tsx` for API dev runs; `tsc` for production compile.

**Testing Framework:**
- Vitest (ships with Vite ecosystem) for unit tests on both web and api, plus the shared render module.
- A render-parity snapshot test lives next to the shared render module — same payload + Template version produces identical DOM in both invocation contexts.

**Code Organization:**

```
bridge-announcements/
├── web/                  # Vite + React SPA (authoring UI)
│   └── src/
│       ├── components/   # Authoring forms, Preview wrapper
│       ├── pages/        # Routes (Drafts, Live inventory, Audit)
│       └── api-client.ts # Typed Hono client
├── api/                  # Hono API server
│   └── src/
│       ├── routes/       # Announcements, Templates, Audit, Auth
│       ├── domain/       # Announcement aggregate + state machine
│       ├── store/        # Storage interface + JSON-file impl
│       └── server.ts
└── shared/
    └── render/           # renderAnnouncement(payload, templateVersion)
        └── index.ts      # Pure TS, imported by web (Preview) AND api (server-side render or hydration source)
```

**Development Experience:**
- Vite HMR on the SPA.
- `tsx watch` on the API for live reload.
- Single `package.json` at root with `npm-run-all` (or `concurrently`) running `web` and `api` together.

### Critical Architectural Note: Render Parity

The chosen shape (SPA + API) does not give render parity for free — it must be engineered. The mitigation is enforced by the project structure:

- The `shared/render` module is the **single render path**.
- The SPA Preview component MUST render by calling `renderAnnouncement(payload, templateVersion)` — never by re-implementing the render.
- The Bridge Bar end-user surface (served as an HTML response from `api/`, or as a separate SPA route) MUST render by calling the same `renderAnnouncement`.
- A snapshot test in `shared/render` asserts identical DOM output across both invocation contexts.

This makes FR-5 testable mechanically rather than by convention.

**Note:** Project initialization using the commands above should be the first implementation story (Epic 1, Story 1).

## Core Architectural Decisions

### Decision Priority Analysis

**Critical (block implementation):**
- Lifecycle state set, including new `Expired` state.
- Single `transition()` function as the only mutation entry point — owns state machine, role check, and audit write atomically.
- Render parity via the `shared/render` module (already established in Starter section).
- Audit log as append-only JSONL.

**Important (shape the architecture):**
- Zod schemas as the Template-as-schema validation boundary.
- Check-on-read for time-driven state derivation (no background scheduler).
- TanStack Query + react-hook-form on the SPA.
- Cookie-based stub auth with seeded users.

**Deferred (post-kata):**
- Real auth (NextAuth/Clerk/SSO).
- Durable storage (SQLite/Postgres).
- Push-based Bridge Bar updates (SSE/WebSocket).
- Multi-region scheduling worker.
- Background expiry job (currently check-on-read).

### Data Architecture

**Domain model.** Announcement aggregate fields: `{ id, templateId, templateVersion, payload, targeting: { regions[] }, schedule: { start, end }, state, createdBy, createdAt, updatedAt }`. Announcement state machine implemented as a pure function `nextState(current, action) -> NewState | Error`.

**Validation.** Zod 3.x. Each Template is a Zod object schema registered at startup. `templates.get(id, version) -> ZodSchema`. Announcement payload validation = `templateSchema.parse(payload)`; failure produces field-level errors used directly by the SPA's `react-hook-form` resolver. Same schema satisfies FR-2 server-side and shapes the SPA form mechanically.

**Storage.** JSON-file persistence behind a `Store` interface:

```ts
interface Store {
  announcements: Repo<Announcement>;
  templates: TemplateRegistry; // read-only at runtime
  audit: AppendOnlyLog<AuditEvent>;
}
```

The `audit` impl opens its file with `fs.createWriteStream(path, { flags: 'a' })` and exposes only `append()` and `read()` — no update/delete methods exist, making immutability through the product surface structural rather than policy.

**Time-driven state.** Check-on-read. The repo's `get` and `list` methods compute *derived* state by overlaying time against stored `schedule`:

- stored=`Scheduled` and `now >= start` → derived `Live`
- stored=`Live` (or derived `Live`) and `now >= end` → derived `Expired`

Stored state changes only on explicit user actions (Publish, Pause, Resume, Retract). This eliminates the background scheduler entirely and resolves the "what if the worker is down at 9:00 AM" failure mode by construction.

### Authentication & Security

**Authentication.** Signed cookie (`bridge_session`), payload `{ userId, roles[], iat }`, signed with HMAC-SHA256 using a secret from `.env`. Cookie attributes: `HttpOnly`, `SameSite=Lax`, `Secure` off in dev only. Verification on every API request via Hono middleware.

**Seeded users (kata-only):**

```
maya@bridge.local      roles=[Author]
raj@bridge.local       roles=[Author]
pat@bridge.local       roles=[Approver]
sam@bridge.local       roles=[Publisher]
ali@bridge.local       roles=[Auditor]
admin@bridge.local     roles=[Author, Publisher, Auditor]
```

Login surface: a dropdown picking one of the seeded users (no password). Acknowledged as kata-grade; flagged in §"Deferred" for real auth post-kata.

**Authorization.** Role lattice is **flat** (no inheritance). Each FR-N action declares its required role; the `transition()` function checks the actor's `roles[]` against that requirement before applying the state change. Resolves PRD Open Question #2.

**Action → required role:**
- Create Draft, edit Draft, Publish → **Author**
- Pause, Resume, Retract → **Publisher**
- Read Audit Log, read Live inventory → **Auditor**
- Approver — no action gate in v1 (FR placeholder per PRD §6.2)

**Audit immutability.** Structural: the `audit.log.jsonl` file is opened append-only; no code path in the application can mutate prior lines. Kata constraint; for production this would extend to filesystem-level write-once or DB constraints.

### API & Communication Patterns

**Style.** REST over Hono. Routes mirror domain operations, not CRUD:

```
POST   /api/announcements                  # create Draft
PATCH  /api/announcements/:id              # edit Draft fields
POST   /api/announcements/:id/publish      # Author publishes
POST   /api/announcements/:id/pause        # Publisher pauses
POST   /api/announcements/:id/resume       # Publisher resumes
POST   /api/announcements/:id/retract      # Publisher retracts
GET    /api/announcements/:id              # detail (with derived state)
GET    /api/announcements?state=Live       # list (with derived state)
GET    /api/templates                       # list active Templates
GET    /api/templates/:id                   # Template schema
GET    /api/audit?announcementId=...        # audit entries
GET    /api/audit?actor=...                 # audit entries
GET    /bridge-bar?region=TX                # end-user surface (HTML response)
POST   /api/auth/login                      # pick seeded user
POST   /api/auth/logout
```

**Validation.** `@hono/zod-validator` on every mutating route. Payload validation uses the Template's Zod schema for `/announcements`.

**Error format:**

```json
{ "error": { "code": "VALIDATION_FAILED", "message": "...", "field": "headline" } }
```

Codes: `UNAUTHENTICATED`, `FORBIDDEN`, `VALIDATION_FAILED`, `INVALID_TRANSITION`, `NOT_FOUND`.

### Frontend Architecture

**State management.** TanStack Query for server state (cache, refetch, optimistic updates on transitions). Local form state via `react-hook-form`. No global store.

**Forms.** `react-hook-form` + `@hookform/resolvers/zod`. The Template's Zod schema is fetched from `/api/templates/:id` and fed into the resolver — so adding a Template adds a form, no UI code change.

**Routing.** React Router 6.x. Routes:

```
/                       redirect to /drafts
/drafts                 list current user's Drafts
/announcements/new      pick Template
/announcements/:id      edit / preview / publish
/live                   Live inventory (Auditor)
/audit                  Audit Log (Auditor)
/bridge-bar             demo end-user surface (region picker)
/login                  pick seeded user
```

**Bridge Bar demo surface.** Either a thin React route that fetches `/bridge-bar?region=...` and renders via `shared/render/renderAnnouncement`, OR the Hono route returns the rendered HTML directly. Both invocations import the same `renderAnnouncement` — single render path enforced (FR-5).

**Polling for visibility SLOs.** The Bridge Bar surface polls every 15s; the Live inventory view polls every 10s. Comfortably inside 60s retract / 30s observability SLOs.

### Infrastructure & Deployment

**Local-only.** Single command at repo root: `npm run dev` runs `web` (Vite) and `api` (tsx watch) concurrently. No CI, no Docker, no hosting. Synthetic data ships in `seed/` and is loaded on API startup.

**Configuration.** `.env` at repo root; loaded by both `api` and `web` (Vite `VITE_*` prefix for client). Variables: `SESSION_SECRET`, `STORE_PATH`, `AUDIT_PATH`.

**Observability.** Console logs on the API for state transitions (already implied by audit writes). No external observability stack.

### Decision Impact Analysis

**Implementation sequence:**

1. Project init (web/, api/, shared/render/) — first story.
2. `Store` interface + JSON-file impl + seed data.
3. `transition()` function + state machine tests (no HTTP yet).
4. Hono routes wired to `transition()` + Zod validation.
5. `shared/render/renderAnnouncement` + parity snapshot test.
6. SPA: auth dropdown, drafts list, Template-driven form, Preview.
7. Publish / Pause / Resume / Retract actions wired.
8. Live inventory + Audit Log views.
9. Bridge Bar demo route.

**Cross-component dependencies:**

- `transition()` depends on `Store` (audit append + announcement write) and AuthZ check.
- SPA Preview depends on `shared/render` AND on `/api/templates/:id` for the schema.
- Bridge Bar surface depends on `shared/render` AND on `/api/announcements?state=Live` filtered by region (with derived state).
- The Template registry is read-only at runtime — adding a Template is a code change (acknowledged; Template authoring is out of v1 per PRD §6.2).

## Implementation Patterns & Consistency Rules

These patterns are the convention floor every agent and contributor follows. They are mechanical, not aesthetic — they exist to prevent merge conflicts and integration drift.

### Naming Patterns

**Code (TypeScript across web/, api/, shared/):**
- Files: `kebab-case.ts` for non-component modules; `PascalCase.tsx` for React components.
- React components: `PascalCase`.
- Functions, variables: `camelCase`.
- Types, interfaces, enums: `PascalCase`. Type aliases for unions: `PascalCase`.
- Constants (true compile-time constants): `SCREAMING_SNAKE_CASE`. Configuration objects: `camelCase`.
- Test files: co-located, `*.test.ts` / `*.test.tsx`. Snapshot files: `__snapshots__/`.

**Domain terms (must match PRD §3 Glossary exactly):**
- `Announcement`, `Template`, `Targeting`, `Region`, `Schedule`, `Preview`, `Publish`, `Retract`, `Audit Log`, `Role`.
- Lifecycle states are PascalCase string literals exactly as defined: `'Draft' | 'Scheduled' | 'Live' | 'Paused' | 'Retracted' | 'Expired'`.
- Role names exactly: `'Author' | 'Approver' | 'Publisher' | 'Auditor'`.
- No synonyms in code, docs, or UI strings. "Post", "campaign", "notice", "alert" are forbidden as substitutes for `Announcement`.

**API:**
- Routes: `kebab-case`, plural resources, RPC-style action suffixes for transitions (`/announcements/:id/publish`).
- Path parameters: `:camelCase` (`:announcementId` when nested, `:id` when local).
- Query parameters: `camelCase` (e.g., `?state=Live`, `?region=TX`).
- JSON field names: `camelCase` everywhere — request bodies, responses, errors, audit events. No `snake_case` anywhere on the wire.
- Timestamps: ISO 8601 strings in UTC (`"2026-05-21T09:00:00Z"`). Never epoch numbers.

**Files (storage):**
- `announcements.json` — array of stored Announcement objects.
- `audit.log.jsonl` — one JSON event per line, append-only.
- `templates/<templateId>.ts` — Template registration modules (code, not data).

### Structure Patterns

**Repo layout (already declared in Starter section, normative here):**

```
bridge-announcements/
├── web/                 # Vite + React SPA
├── api/                 # Hono server
├── shared/render/       # Pure render module (parity-critical)
├── seed/                # Synthetic users + announcements bootstrapped on api start
├── .env                 # SESSION_SECRET, STORE_PATH, AUDIT_PATH
├── package.json         # Root workspace; runs web + api concurrently
└── tsconfig.base.json   # Shared TS config; web/api extend
```

**Within `api/src`:**

```
routes/      # One file per resource: announcements.ts, templates.ts, audit.ts, auth.ts, bridge-bar.ts
domain/      # transition.ts, state-machine.ts, types.ts (Announcement, AuditEvent)
store/       # store.ts (interface), json-file-store.ts (impl)
auth/        # cookie.ts, users.ts (seed list), middleware.ts
templates/   # One file per Template; each exports { id, version, schema, render }
server.ts    # Hono app composition + middleware wiring
```

**Within `web/src`:**

```
components/  # PascalCase one-component-per-file, co-located *.test.tsx
pages/       # Route components: DraftsPage.tsx, AnnouncementEditPage.tsx, etc.
hooks/       # camelCase use*.ts hooks (useAnnouncement, useTemplate, useCurrentUser)
api-client.ts # Single typed wrapper around fetch
```

**Tests:** Co-located with source (`foo.ts` → `foo.test.ts`). No `__tests__/` directories. Vitest config at repo root.

### Format Patterns

**API response (success):** the resource directly, no wrapper.
```json
{ "id": "ann_01", "state": "Live", ... }
```

**API response (error):** uniform shape, always.
```json
{ "error": { "code": "INVALID_TRANSITION", "message": "Cannot Publish from Retracted state", "field": null } }
```

**HTTP status codes:**
- `200` — success with body.
- `201` — resource created.
- `204` — success, no body.
- `400` — `VALIDATION_FAILED`.
- `401` — `UNAUTHENTICATED`.
- `403` — `FORBIDDEN`.
- `404` — `NOT_FOUND`.
- `409` — `INVALID_TRANSITION`.
- `500` — uncaught; the global error middleware emits a single line to console and returns the uniform error envelope.

**Audit event shape (JSONL):**
```json
{ "ts": "2026-05-20T14:03:11.421Z", "actor": "maya@bridge.local", "action": "publish", "announcementId": "ann_01", "fromState": "Draft", "toState": "Scheduled" }
```
One line per event. No trailing comma, no array wrapping.

**Booleans, nulls, arrays:** `true`/`false` (never `1`/`0`). `null` is preferred to omitted keys when a field is structurally present but absent. Single items are still wrapped in arrays where the schema declares an array.

### Communication Patterns

**Action / event naming:** verbs in lowercase (`publish`, `retract`, `pause`, `resume`, `create`, `edit`). Audit `action` field uses these tokens verbatim. State names stay PascalCase as declared above — actions and states are distinct vocabularies and must not be confused.

**Client → server state updates:** TanStack Query mutations call the action endpoint, then invalidate the affected query keys. Query keys are tuples by convention: `['announcements', { state: 'Live' }]`, `['announcement', id]`, `['audit', { announcementId }]`. No string-concatenated keys.

**Server → client updates:** pull-only (polling). Bridge Bar polls every 15s; Live inventory every 10s. No SSE/WebSocket in v1.

### Process Patterns

**Error handling:**
- All API handlers return through `try/catch` middleware that maps thrown `DomainError` instances to the uniform error envelope.
- `DomainError` subclasses: `ValidationError`, `AuthorizationError`, `InvalidTransitionError`, `NotFoundError`. One subclass per error code.
- SPA: every TanStack Query call surfaces `error.message` to the user via a toast or inline form error. No silent failures.

**Loading states:**
- TanStack Query's `isLoading` / `isFetching` drive UI. Inline skeletons for read views; disable submit buttons during mutations.
- No global loading spinner. Loading is always local to the view requesting data.

**Validation timing:**
- Forms validate on blur (react-hook-form default) AND on submit.
- Server re-validates every payload (never trust the client). The Template's Zod schema is the single source of truth, invoked on both sides.

**Logging:**
- API logs to stdout, one JSON object per line: `{ "level": "info|warn|error", "ts": "...", "msg": "...", "route": "...", "actor": "..." }`.
- No logs from the SPA except errors via `console.error`.
- Audit Log is distinct from operational logs; never co-mingled.

### Enforcement Guidelines

**All contributors and agents MUST:**

1. Use Glossary terms verbatim — no synonyms in code, types, UI strings, or commit messages.
2. Use the same lifecycle-state and role string literals exactly as declared.
3. Route every state-changing action through `transition()` — never mutate Announcement state in route handlers directly.
4. Render Announcements only via `shared/render/renderAnnouncement` — never re-implement render.
5. Validate with the Template's Zod schema on both client and server.
6. Append to the Audit Log atomically with the state change — never as a separate code path.
7. Use `camelCase` JSON over the wire and ISO 8601 timestamps.
8. Co-locate tests with source files.

**Enforcement mechanics:**

- TypeScript strict mode catches type drift.
- The state-machine `nextState()` function is exhaustive (compiler errors on missing cases) — agents cannot silently add a state.
- The Glossary list lives in `shared/render/types.ts` as string-literal union types; agents cannot introduce synonyms without a type error.
- The render-parity snapshot test fails the build if either consumer diverges from `renderAnnouncement`.

### Pattern Examples

**Good:**

```ts
// api/src/routes/announcements.ts
app.post('/api/announcements/:id/publish', requireRole('Author'), async (c) => {
  const ann = await store.announcements.get(c.req.param('id'));
  const updated = await transition(ann, { type: 'publish' }, currentUser(c));
  return c.json(updated, 200);
});
```

**Anti-pattern:**

```ts
// 🚫 mutating state directly, bypassing transition() and audit
app.post('/api/announcements/:id/publish', async (c) => {
  const ann = await store.announcements.get(c.req.param('id'));
  ann.state = 'Scheduled';                      // bypasses state-machine validity check
  await store.announcements.put(ann);           // bypasses audit append
  return c.json(ann);                           // no role check
});
```

**Anti-pattern:**

```ts
// 🚫 introducing a synonym for an Announcement
type Notice = { /* ... */ };                    // Glossary term is Announcement
```

## Project Structure & Boundaries

### Complete Project Directory Structure

```
bridge-announcements/
├── README.md
├── package.json                       # Root workspace; npm-run-all for web+api
├── tsconfig.base.json                 # Shared strict TS config
├── .env                               # SESSION_SECRET, STORE_PATH, AUDIT_PATH
├── .env.example
├── .gitignore
├── vitest.config.ts                   # Root Vitest config (covers web/api/shared)
│
├── shared/
│   └── render/
│       ├── index.ts                   # renderAnnouncement(payload, templateVersion)
│       ├── index.test.ts              # parity snapshot test (FR-5)
│       ├── types.ts                   # Glossary string-literal unions: State, Role, Action
│       └── __snapshots__/
│
├── api/
│   ├── package.json
│   ├── tsconfig.json                  # extends tsconfig.base.json
│   └── src/
│       ├── server.ts                  # Hono app composition + middleware wiring
│       ├── routes/
│       │   ├── announcements.ts       # POST/PATCH/GET + transitions (FR-1,2,3,4,6,7,8)
│       │   ├── templates.ts           # GET templates + GET schema (FR-1)
│       │   ├── audit.ts               # GET audit (FR-9 read side)
│       │   ├── auth.ts                # POST login/logout
│       │   └── bridge-bar.ts          # GET /bridge-bar?region= (end-user render)
│       ├── domain/
│       │   ├── types.ts               # Announcement, AuditEvent, errors
│       │   ├── state-machine.ts       # nextState() pure function
│       │   ├── transition.ts          # transition(ann, action, actor) — only mutation entry
│       │   ├── transition.test.ts     # state-machine + role-check + audit-append tests
│       │   └── derive-state.ts        # check-on-read derivation (Live/Expired)
│       ├── store/
│       │   ├── store.ts               # Store interface
│       │   ├── json-file-store.ts     # JSON-file impl (announcements.json)
│       │   ├── audit-log.ts           # AppendOnlyLog<AuditEvent> on audit.log.jsonl
│       │   └── store.test.ts
│       ├── auth/
│       │   ├── users.ts               # seeded user list
│       │   ├── cookie.ts              # sign/verify HMAC-SHA256 session
│       │   ├── middleware.ts          # requireAuth, requireRole(role)
│       │   └── middleware.test.ts
│       ├── templates/
│       │   ├── index.ts               # TemplateRegistry
│       │   ├── product-launch.ts      # Seed Template (Zod schema + render hook)
│       │   └── regional-notice.ts     # Seed Template
│       └── errors.ts                  # DomainError + subclasses + error-mapping middleware
│
├── web/
│   ├── package.json
│   ├── tsconfig.json                  # extends tsconfig.base.json
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   ├── postcss.config.js
│   ├── index.html
│   └── src/
│       ├── main.tsx                   # Vite entry; QueryClientProvider + Router
│       ├── App.tsx
│       ├── api-client.ts              # typed fetch wrapper
│       ├── pages/
│       │   ├── LoginPage.tsx          # pick seeded user
│       │   ├── DraftsPage.tsx         # list current user's Drafts
│       │   ├── AnnouncementNewPage.tsx # pick Template (FR-1)
│       │   ├── AnnouncementEditPage.tsx # form + preview + publish (FR-2,3,4,5,6)
│       │   ├── LiveInventoryPage.tsx  # FR-10
│       │   ├── AuditPage.tsx          # FR-9 read view
│       │   └── BridgeBarDemoPage.tsx  # region picker + iframe to /bridge-bar
│       ├── components/
│       │   ├── TemplateForm.tsx       # schema-driven form (Zod resolver)
│       │   ├── AnnouncementPreview.tsx # invokes shared/render
│       │   ├── ScheduleField.tsx
│       │   ├── RegionPicker.tsx
│       │   ├── RoleBadge.tsx
│       │   ├── StateChip.tsx          # Draft/Scheduled/Live/Paused/Retracted/Expired
│       │   └── ActionButton.tsx       # role-gated transition trigger
│       ├── hooks/
│       │   ├── use-current-user.ts
│       │   ├── use-announcement.ts
│       │   ├── use-announcements.ts
│       │   ├── use-template.ts
│       │   └── use-audit.ts
│       └── styles/
│           └── globals.css            # Tailwind layers
│
└── seed/
    ├── users.ts                       # 6 seeded users (PRD demo personas)
    └── announcements.ts               # ~3 fixture announcements across states
```

### Architectural Boundaries

**API boundaries (between SPA and api/):** the HTTP REST surface declared in step 4. The SPA never reaches around the API to read the store directly. The Bridge Bar route at `GET /bridge-bar` is the only non-`/api/*` HTTP surface and serves end-user HTML.

**Internal api boundaries:**
- `routes/` → calls `domain/transition` for mutations and `store/` for reads. Never imports `store/` directly for writes.
- `domain/transition` → owns the only write path. Calls `state-machine.nextState()`, then `store.announcements.put()` + `store.audit.append()` atomically (within a single async operation).
- `store/` → opaque persistence. No domain knowledge beyond the `Announcement` shape. The audit impl exposes only `append()` + `read()`.
- `auth/` → middleware runs before any `routes/` handler that requires identity/role.

**Component boundaries (web/):**
- `pages/` orchestrate; `components/` are presentational + form bindings.
- All server interaction goes through `hooks/use-*` (TanStack Query) which call `api-client.ts`. No `fetch()` calls in components or pages.
- `AnnouncementPreview.tsx` imports from `shared/render` — never re-implements render.

**Render parity boundary (cross-cutting):**
- `shared/render/index.ts` is the single render path. Imported by `web/src/components/AnnouncementPreview.tsx` AND `api/src/routes/bridge-bar.ts`.
- A snapshot test in `shared/render/index.test.ts` asserts: given the same `(payload, templateVersion)`, the DOM output is byte-identical across both invocation contexts.

**Data boundaries:**
- `announcements.json` is the only mutable persistent state. Rewritten atomically (write-temp-then-rename) on each Announcement mutation.
- `audit.log.jsonl` is append-only. Read-side parses one JSON object per line.
- `templates/` is read-only at runtime (Templates are code, not data — PRD §6.2).
- `seed/` is loaded once on api startup; if `announcements.json` exists, it takes precedence.

### Requirements → Structure Mapping

| FR | Capability | Location |
|---|---|---|
| FR-1 | Select Template | `api/src/routes/templates.ts`, `web/src/pages/AnnouncementNewPage.tsx`, `api/src/templates/*` |
| FR-2 | Fill fields + validation | `api/src/templates/*` (Zod schemas), `web/src/components/TemplateForm.tsx` |
| FR-3 | Region targeting | `web/src/components/RegionPicker.tsx`, `api/src/routes/announcements.ts` (PATCH targeting) |
| FR-4 | Schedule | `web/src/components/ScheduleField.tsx`, `api/src/domain/derive-state.ts` (time → state) |
| FR-5 | Preview parity | `shared/render/*`, `web/src/components/AnnouncementPreview.tsx`, `api/src/routes/bridge-bar.ts` |
| FR-6 | Publish | `api/src/domain/transition.ts`, action `publish`; `web/src/components/ActionButton.tsx` |
| FR-7 | Pause / Resume | `transition.ts` actions `pause`/`resume`; `ActionButton` |
| FR-8 | Retract | `transition.ts` action `retract`; `ActionButton` |
| FR-9 | Audit Log | `api/src/store/audit-log.ts`, `api/src/routes/audit.ts`, `web/src/pages/AuditPage.tsx` |
| FR-10 | Live inventory | `api/src/routes/announcements.ts` (`?state=Live`), `web/src/pages/LiveInventoryPage.tsx` |

**Cross-cutting concerns:**

| Concern | Location |
|---|---|
| AuthZ (role lattice) | `api/src/auth/middleware.ts` + `transition.ts` role check |
| Audit immutability | `api/src/store/audit-log.ts` (append-only file handle) |
| Render parity | `shared/render/index.ts` + snapshot test |
| Glossary discipline | `shared/render/types.ts` (string-literal unions exported and imported across web/api) |
| Time-driven state | `api/src/domain/derive-state.ts` (read-time only; no scheduler) |
| Error mapping | `api/src/errors.ts` (DomainError → HTTP response middleware) |

### Integration Points

**Internal communication:**
- SPA ↔ API: HTTP REST + signed session cookie. Typed contract via `api-client.ts`.
- Bridge Bar surface ↔ API: same-origin HTTP fetch by the Hono route to compose the rendered HTML.
- `transition.ts` ↔ `store`: in-process function calls. No queue, no broker.

**External integrations (v1):** none. No SSO, no analytics, no message queue, no real Bridge Bar production surface (the demo surface stands in).

**Data flow (mutation path):**

```
SPA action button → use-* mutation → api-client.ts → POST /api/announcements/:id/<action>
  → auth middleware (requireRole) → route handler → transition(ann, action, actor)
  → state-machine.nextState (validity) → role check → store.announcements.put (atomic write)
  + store.audit.append (atomic line) → response → TanStack Query invalidates → UI refreshes
```

**Data flow (read path, end-user Bridge Bar):**

```
Bridge Bar surface polls /bridge-bar?region=TX → route handler →
  store.announcements.list filtered by region + derive-state(now) → shared/render → HTML response
```

### File Organization Patterns

**Configuration files** live at repo root (`.env`, `package.json`, `tsconfig.base.json`, `vitest.config.ts`). Per-package configs (`web/tsconfig.json`, `api/tsconfig.json`, `web/vite.config.ts`, `web/tailwind.config.ts`) extend root configs.

**Source organization** is package-scoped: `api/src/`, `web/src/`, `shared/render/`. Each package owns its own dependency graph; `shared/` is the only cross-package import allowed (web and api both depend on it; it depends on neither).

**Test organization** is co-located. `foo.ts` → `foo.test.ts` next to it. Single Vitest config at root discovers across all packages.

**Assets:** Tailwind handles all styling; no separate asset pipeline. The few static assets (favicon, demo logos) live under `web/public/`.

### Development Workflow Integration

**Dev server:** `npm run dev` at repo root runs `tsx watch api/src/server.ts` and `vite` (in `web/`) concurrently. Vite proxies `/api/*` and `/bridge-bar` to the Hono server (default port 3001).

**Build:** `npm run build` runs `tsc -p api/tsconfig.json` for the API and `vite build` for the SPA. Outputs to `api/dist/` and `web/dist/`. Not required for the kata demo.

**Deployment:** none in v1. Local-only.

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:** All decisions interlock around a single chokepoint — `transition()`. State machine validity, role authorization, store mutation, and audit append all converge there, eliminating split-brain risks. Technology choices (Vite, Hono, Tailwind, Zod, TanStack Query, react-hook-form, React Router) are mainstream TypeScript stack with no known incompatibilities. Versions noted as current majors at 2026-05-20; kata teams pin via lockfile.

**Pattern Consistency:** Naming patterns (camelCase JSON, ISO 8601, PascalCase states/roles, lowercase actions) apply uniformly. Glossary terms enforced as string-literal union types in `shared/render/types.ts` so deviation produces a compile error. Co-located tests, error-format conventions, query-key tuples — all aligned with stack norms.

**Structure Alignment:** The directory tree reifies every architectural decision. `shared/render` is physically positioned to be the only import path for rendering. `domain/transition.ts` is the only file that mutates state. The store interface boundary is enforced by directory placement. Boundaries are layout-enforced, not policy-enforced.

### Requirements Coverage Validation ✅

**Functional Requirements Coverage:** All 10 FRs mapped to specific files and components (see "Requirements → Structure Mapping" in the Project Structure section).

**Non-Functional Requirements Coverage:** All 8 NFRs from PRD §5 architecturally supported. Reversibility (≤60s) and Observability (≤30s) SLOs are comfortably inside the chosen 15s/10s polling intervals.

### Implementation Readiness Validation ✅

**Decision Completeness:** All critical decisions documented. Tech versions noted with verification step (`npm view`) at kata init. No unresolved blockers.

**Structure Completeness:** Full directory tree to file level. Cross-package boundaries explicit (`shared/` is the only allowed cross-import).

**Pattern Completeness:** Naming, structure, format, communication, and process patterns all defined with examples and anti-patterns. Enforcement mechanics named (TS strict mode, exhaustive `nextState()`, string-literal unions, parity snapshot test).

### Gap Analysis Results

**Critical Gaps:** None.

**Important Gaps (consciously deferred):**

1. **Template field schemas not pre-specified.** The two seed Templates (`product-launch`, `regional-notice`) are declared as files but their field schemas are intentionally left to the kata team to define during implementation — this is the SDD exercise itself. Not a blocker; it's the point.
2. **WCAG AA verification.** No automated a11y gate (axe-core, etc.). Relies on developer discipline + manual review during the kata demo. Acknowledged kata-grade constraint.
3. **Single-process write safety.** `announcements.json` atomic rewrite (temp-then-rename) is sufficient at kata scale; multi-process or multi-node deployment is out of v1.

**Minor Gaps:**

- Cookie `Secure` flag is dev-off / prod-on policy; production hardening is post-kata.
- Server clock drift affecting `derive-state` is not material in single-host demo.
- Bridge Bar end-user *view* is itself a demo route, not a real Bridge Bar integration — explicit in PRD §6.2.

### Validation Issues Addressed

The render-parity tradeoff introduced by the SPA+API stack shape (flagged at step 3) is mechanically mitigated by:

1. Physical placement of the render code in `shared/render`.
2. A snapshot test that asserts byte-identical output across both invocation contexts.
3. A pattern rule forbidding re-implementation of render (with an anti-pattern example).

This converts a stack-shape risk into a mechanical, testable constraint.

### Architecture Completeness Checklist

**Requirements Analysis**

- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed
- [x] Technical constraints identified
- [x] Cross-cutting concerns mapped

**Architectural Decisions**

- [x] Critical decisions documented with versions
- [x] Technology stack fully specified
- [x] Integration patterns defined
- [x] Performance considerations addressed (polling intervals tied to SLOs)

**Implementation Patterns**

- [x] Naming conventions established
- [x] Structure patterns defined
- [x] Communication patterns specified
- [x] Process patterns documented

**Project Structure**

- [x] Complete directory structure defined
- [x] Component boundaries established
- [x] Integration points mapped
- [x] Requirements to structure mapping complete

### Architecture Readiness Assessment

**Overall Status:** **READY FOR IMPLEMENTATION**

**Confidence Level:** **High** — all 16 checklist items satisfied; no Critical Gaps; Important Gaps are deliberately deferred kata constraints documented in PRD §6.2 or addendum.

**Key Strengths:**

- Single mutation chokepoint (`transition()`) collapses state-machine, AuthZ, and audit concerns into one testable seam.
- Render parity converted from convention to mechanical constraint via shared module + snapshot test.
- Check-on-read derivation eliminates background-scheduler failure modes entirely.
- Templates-as-Zod-schemas gives one source of truth for client form, server validation, and stored payload shape.
- Glossary discipline enforced by the type system, not by review.

**Areas for Future Enhancement (post-kata):**

- Replace stub auth with real SSO; promote role lattice to a proper permission system.
- Move from JSON file to SQLite/Postgres; add migrations.
- Switch Bridge Bar from poll to push (SSE/WebSocket) for sub-second updates.
- Introduce a background expiry job for batch reporting (read-time derivation remains canonical).
- Automated WCAG AA gate via axe-core in CI.
- Business-facing Template authoring (currently code-only by design).

### Implementation Handoff

**AI Agent Guidelines:**

- Follow all architectural decisions in this document exactly.
- Use Glossary terms verbatim; introducing a synonym is a discipline violation and a compile error.
- Route every state change through `transition()`; never mutate Announcement state in route handlers.
- Render Announcements only via `shared/render`; never re-implement.
- Validate every payload server-side via the Template's Zod schema.
- Append to the Audit Log atomically with the state change.

**First Implementation Priority:** Project initialization per the "Initialization Commands" in Starter Template Evaluation — establishes `web/`, `api/`, `shared/render/`, root config, and the parity snapshot test scaffold.
