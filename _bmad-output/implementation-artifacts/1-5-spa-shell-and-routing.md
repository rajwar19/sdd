# Story 1.5: SPA shell — LoginPage, protected routing, empty DraftsPage

Status: review

## Story

As Maya the Author,
I want to log in via a username field and land on an empty Drafts page when authenticated (or be bounced to login when not),
so that I can prove the auth+routing+shell pipeline end-to-end before any real authoring work begins.

## Acceptance Criteria

1. `web/` has React Router 6 installed and configured with routes: `/login`, `/drafts` (protected), `/` redirects to `/drafts`.
2. `LoginPage` shows a single username input + Submit button; on submit, POSTs to `/api/login` and on success navigates to `/drafts`.
3. A `RequireAuth` route guard component calls `GET /api/me` on mount; if 401, redirects to `/login`; if OK, stores user in a React context.
4. `DraftsPage` shows the page header "Drafts", a "New Announcement" button (no handler yet — placeholder), and an empty-state message: "No Drafts yet."
5. Top app shell shows the current user's username + roles + a "Sign out" button that POSTs `/api/logout` and redirects to `/login`.
6. Vite dev server proxies `/api/*` to the Hono API on `localhost:8787` (or configured port).
7. WCAG 2.1 AA basics on all rendered pages: labelled form fields, focus-visible outlines, page has a single `<h1>`, keyboard tab order is sensible.
8. Pages are rendered at the desktop viewport assumption (≥1280×800); no responsive collapses below 1280.
9. Component tests cover: `LoginPage` calls API on submit; `RequireAuth` redirects on 401; `DraftsPage` shows empty state.

## Tasks / Subtasks

- [x] Install `react-router-dom` v6 in `web/` (AC: 1)
- [x] Add Vite proxy for `/api` in `web/vite.config.ts` (AC: 6) — also added `/bridge-bar`
- [x] Create `web/src/auth/AuthContext.tsx` with `useAuth()` hook and `AuthProvider` (AC: 3, 5)
- [x] Create `web/src/auth/RequireAuth.tsx` (AC: 3)
- [x] Create `web/src/pages/LoginPage.tsx` (AC: 2, 7)
- [x] Create `web/src/pages/DraftsPage.tsx` (AC: 4, 7, 8)
- [x] Create `web/src/shell/AppShell.tsx` (AC: 5, 7)
- [x] Wire routes in `web/src/App.tsx` (AC: 1)
- [x] Component tests using `@testing-library/react` + `vitest` (AC: 9)

## Dev Notes

- **Architecture refs:** AR-1, AR-4 (auth in use), NFR-4 (role separation surface), NFR-7 (a11y). UX refs: UX-DR11 (a11y), UX-DR12 (desktop only). [Source: _bmad-output/planning-artifacts/architecture.md, _bmad-output/planning-artifacts/ux-design-specification.md]
- Do NOT install TanStack Query yet — fetches in this story can use `fetch()` directly. Query lands in Epic 2 when polling matters.
- Tailwind utility classes only; no UI library.
- Use semantic HTML (`<form>`, `<label>`, `<button>`); a11y is acceptance criteria, not a polish item.
- Login form uses a real `<form onSubmit>`; pressing Enter must submit.

### Project Structure Notes

- `web/src/` layout:
  ```
  src/
    App.tsx
    main.tsx
    index.css
    auth/
      AuthContext.tsx
      RequireAuth.tsx
    pages/
      LoginPage.tsx
      LoginPage.test.tsx
      DraftsPage.tsx
      DraftsPage.test.tsx
    shell/
      AppShell.tsx
  ```

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#AR-1]
- [Source: _bmad-output/planning-artifacts/architecture.md#AR-4]
- [Source: _bmad-output/planning-artifacts/architecture.md#NFR-7]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#UX-DR11]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#UX-DR12]

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

- React Router 6 wired: `/login`, `/drafts` (protected), `/` → `/drafts`, `*` → `/drafts`.
- `AuthProvider` calls `GET /api/me` on mount; status machine: loading | authenticated | unauthenticated.
- `RequireAuth` shows `role="status"` loading indicator, then renders children or `<Navigate to="/login">`.
- `LoginPage`: semantic `<form>` + labelled input + `role="alert"` error banner; submit disabled when input empty or in-flight.
- `DraftsPage`: single `<h1>`, empty-state copy, disabled "New Announcement" button (placeholder for Epic 2).
- `AppShell` header shows username + roles + Sign out; uses `<Outlet>` for nested routes.
- Vitest configured for jsdom under `web/**`; `@testing-library/jest-dom` matchers loaded via `web/src/test-setup.ts`.
- 9 test files, 25 tests, all green; typecheck clean.

### File List

- web/package.json (modified)
- vitest.config.ts (modified)
- web/src/test-setup.ts
- web/src/api/client.ts
- web/src/auth/AuthContext.tsx
- web/src/auth/RequireAuth.tsx
- web/src/auth/RequireAuth.test.tsx
- web/src/pages/LoginPage.tsx
- web/src/pages/LoginPage.test.tsx
- web/src/pages/DraftsPage.tsx
- web/src/pages/DraftsPage.test.tsx
- web/src/shell/AppShell.tsx
- web/src/App.tsx (modified)

### Change Log

- 2026-05-20: Story 1.5 implemented — SPA shell, AuthProvider, protected routing, LoginPage, DraftsPage, AppShell, plus component tests.
