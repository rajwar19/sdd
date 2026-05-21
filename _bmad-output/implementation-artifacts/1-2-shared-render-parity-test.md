# Story 1.2: Shared render module + parity test scaffold

Status: done

## Story

As a developer,
I want `shared/render/renderAnnouncement()` defined and covered by a snapshot parity test,
so that the SPA Preview and the Hono `/bridge-bar` route will share a single render path in later stories — and parity is mechanically enforced from day one.

## Acceptance Criteria

1. `shared/render/src/index.ts` exports `renderAnnouncement(payload, templateVersion): string` returning an HTML string.
2. Function signature accepts a generic payload object plus a string `templateVersion`; returns `string`.
3. For an empty/minimal payload, returns a deterministic placeholder HTML (e.g. `<div class="bb-empty" data-template-version="v0"></div>`).
4. `shared/render/src/index.test.ts` contains a snapshot test of the rendered output for the minimal payload.
5. The test runs under `npm test` at root and passes.
6. The function is pure: same input → same output; no `Date.now()`, no `Math.random()`, no I/O.
7. Module is importable as a workspace dependency from `web/` and `api/`.

## Tasks / Subtasks

- [ ] Define payload + templateVersion types in `shared/render/src/types.ts` (AC: 1, 2)
- [ ] Implement minimal `renderAnnouncement` returning placeholder HTML (AC: 1, 3, 6)
- [ ] Add Vitest snapshot test in `shared/render/src/index.test.ts` (AC: 4, 5)
- [ ] Verify both `web/` and `api/` can import `@kata/shared-render` (or relative path); add a smoke import in `api/src/index.ts` (AC: 7)

## Dev Notes

- **Architecture refs:** AR-3 (shared render module + snapshot parity test). [Source: _bmad-output/planning-artifacts/architecture.md#AR-3]
- This story establishes the *contract*. Actual rendering of real templates lands in Epic 2.
- Keep the HTML output minimal and stable; avoid CSS class churn. Future stories will extend, not rewrite.
- Snapshot file lives next to the test (Vitest default).

### Project Structure Notes

- Add to `shared/render/package.json`: `"name": "@kata/shared-render"`, `"main": "src/index.ts"`.
- Root workspaces array must include `shared/*` (done in 1.1).

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#AR-3]
- [Source: _bmad-output/planning-artifacts/architecture.md#NFR-2]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#UX-DR2]

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List
