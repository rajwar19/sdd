# Story 1.1: Initialize monorepo scaffold

Status: done

## Story

As a developer on the kata,
I want a Vite+React+Hono monorepo scaffold with TypeScript strict and Vitest wired up,
so that all subsequent stories have a working build, test, and dev environment.

## Acceptance Criteria

1. Repo root contains `web/`, `api/`, `shared/render/`, `data/`, `package.json`, `tsconfig.base.json`, `vitest.config.ts`.
2. `web/` is a Vite + React + TypeScript app; boots on `npm --workspace web run dev`.
3. `api/` is a Hono app served by `tsx` or `node --watch`; boots on `npm --workspace api run dev`.
4. Root `npm run dev` starts web + api concurrently (e.g. via `concurrently` or `npm-run-all`).
5. Root `npm test` runs `vitest run` and discovers tests across all packages via the single root config.
6. TypeScript strict mode enabled in `tsconfig.base.json`; each package extends it.
7. Tailwind installed and wired in `web/` with a Tailwind directive in `web/src/index.css`.
8. Adding a sample passing test in any package is discovered by `npm test` at root.
9. ESLint or `tsc --noEmit` typecheck script runs cleanly at root.

## Tasks / Subtasks

- [x] Initialize root `package.json` with npm workspaces for `web`, `api`, `shared/*` (AC: 1, 4, 5)
- [x] Create `tsconfig.base.json` with strict mode and resolve config (AC: 6)
- [x] Scaffold `web/` with Vite React-TS template, extend base tsconfig, install Tailwind (AC: 2, 7)
- [x] Scaffold `api/` Hono app with `tsx watch` dev script (AC: 3)
- [x] Add `vitest.config.ts` at root that includes `**/*.test.ts(x)` across packages (AC: 5)
- [x] Add root `dev` script using `concurrently` to launch web + api (AC: 4)
- [x] Add sample test in each package to prove discovery (AC: 8)
- [x] Add root `typecheck` script running per-workspace `tsc --noEmit` (AC: 9)
- [x] Create empty `data/` directory with `.gitkeep`

## Dev Notes

- **Architecture refs:** AR-1 (scaffold layout), AR-10 (co-located tests, single root vitest), AR-11 (kebab-case filenames). [Source: _bmad-output/planning-artifacts/architecture.md]
- Use npm workspaces, not pnpm or yarn (keep tooling minimal for kata).
- No backend framework choice beyond Hono. No Express. No Next.
- Tailwind is plain — no design system, no shadcn yet (story 1.5 may add basic primitives).
- Do NOT add React Router, TanStack Query, or react-hook-form yet — those land in their dedicated stories.
- Node ≥20 (top-level await + native test/watch).

### Project Structure Notes

Target structure after this story:

```
package.json (workspaces: web, api, shared/*)
tsconfig.base.json
vitest.config.ts
data/.gitkeep
web/
  package.json
  tsconfig.json
  vite.config.ts
  tailwind.config.ts
  postcss.config.js
  index.html
  src/main.tsx
  src/App.tsx
  src/index.css
  src/sample.test.ts
api/
  package.json
  tsconfig.json
  src/index.ts
  src/sample.test.ts
shared/
  render/
    package.json
    tsconfig.json
    src/index.ts          (export const placeholder = true)
    src/index.test.ts
```

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#AR-1]
- [Source: _bmad-output/planning-artifacts/architecture.md#AR-10]
- [Source: _bmad-output/planning-artifacts/architecture.md#AR-11]

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

- npm install green at root + per workspace.
- `npm test` runs vitest across 3 workspaces — all sample tests pass.
- `npm run typecheck` green across web/api/shared.
- Vite dev proxies `/api` and `/bridge-bar` to `localhost:8787`.
- Replaced `tsc -b` typecheck plan with per-workspace `tsc --noEmit` (composite project setup unnecessary for kata).

### File List

- package.json
- tsconfig.base.json
- tsconfig.json
- vitest.config.ts
- .gitignore
- data/.gitkeep
- web/package.json
- web/tsconfig.json
- web/vite.config.ts
- web/tailwind.config.ts
- web/postcss.config.js
- web/index.html
- web/src/main.tsx
- web/src/App.tsx
- web/src/index.css
- web/src/sample.test.ts
- api/package.json
- api/tsconfig.json
- api/src/index.ts
- api/src/sample.test.ts
- shared/render/package.json
- shared/render/tsconfig.json
- shared/render/src/index.ts
- shared/render/src/index.test.ts
