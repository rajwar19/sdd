# Story 1.4: Stub auth — signed cookie + seeded users + login endpoint

Status: done

## Story

As a kata user,
I want to POST a username to a login endpoint, receive an HMAC-signed session cookie, and have a middleware that extracts my user + roles on every subsequent request,
so that role-gated actions in later stories have a real identity to check against.

## Acceptance Criteria

1. `api/src/auth/users.ts` exports a `SEEDED_USERS` map: `maya` (Author), `raj` (Author), `pat` (Approver), `sam` (Publisher), `ali` (Auditor), `admin` (Author, Approver, Publisher, Auditor).
2. `POST /api/login` with body `{username: string}` — if username is in `SEEDED_USERS`, sets a `session` cookie with value `username.signature`, `HttpOnly`, `SameSite=Lax`, `Path=/`. Returns `{user, roles}`.
3. Signature uses HMAC-SHA256 over username with a secret from `process.env.SESSION_SECRET` (fallback to a constant default for kata).
4. `POST /api/logout` clears the cookie. Returns 204.
5. `GET /api/me` returns `{user, roles}` if the cookie is present and signature verifies; returns 401 with `{error:{code:'UNAUTHENTICATED'}}` envelope otherwise.
6. Hono middleware `requireAuth` populates `c.var.user = {username, roles}` from a valid cookie or returns 401.
7. Hono middleware `requireRole(role)` returns 403 with `{error:{code:'FORBIDDEN'}}` envelope when `c.var.user.roles` does not include the role.
8. Tampered cookies (signature mismatch) are rejected as if no cookie was provided.
9. All endpoints respond with the `{error:{code,message,field?}}` envelope on failure (AR-9).
10. Co-located tests cover: successful login round trip, unknown user → 401, tampered signature → 401, `requireRole` allow + deny.

## Tasks / Subtasks

- [x] Implement `SEEDED_USERS` and `Role` enum in `api/src/auth/users.ts` (AC: 1)
- [x] Implement `signSession`/`verifySession` using `node:crypto` HMAC-SHA256 in `api/src/auth/session.ts` (AC: 3, 8)
- [x] Add `POST /api/login` route (AC: 2)
- [x] Add `POST /api/logout` route (AC: 4)
- [x] Add `GET /api/me` route (AC: 5)
- [x] Implement `requireAuth` and `requireRole` middlewares in `api/src/auth/middleware.ts` (AC: 6, 7)
- [x] Define `errorEnvelope(code, message, field?)` helper in `api/src/http/errors.ts` (AC: 9)
- [x] Write tests in `api/src/auth/session.test.ts` and `api/src/auth/routes.test.ts` and `api/src/auth/middleware.test.ts` (AC: 10)

## Dev Notes

- **Architecture refs:** AR-4 (stub auth), AR-9 (error envelope), NFR-4 (role separation). [Source: _bmad-output/planning-artifacts/architecture.md]
- Cookie format: `value` is `base64url(username) + '.' + base64url(hmac)`. Keeps username extractable on the server without a session store.
- DO NOT hash or salt — these are seeded test identities. Document this clearly with a comment.
- Use Hono's built-in cookie helpers (`getCookie`, `setCookie`, `deleteCookie`) from `hono/cookie`.

### Project Structure Notes

- `c.var` typing: extend Hono's `ContextVariableMap` declaration in `api/src/http/context.d.ts`.

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#AR-4]
- [Source: _bmad-output/planning-artifacts/architecture.md#AR-9]
- [Source: _bmad-output/planning-artifacts/architecture.md#NFR-4]

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

- HMAC-SHA256 over username; `timingSafeEqual` comparison; rejects tampered + swapped-username forgery.
- `session` cookie: HttpOnly, SameSite=Lax, Path=/.
- Hono `ContextVariableMap` extended for typed `c.var.user`.
- `index.ts` guards `serve()` so tests can import `app` without starting the listener.
- Tests use `app.request()` (no live socket).

### File List

- api/src/auth/users.ts
- api/src/auth/session.ts
- api/src/auth/middleware.ts
- api/src/auth/routes.ts
- api/src/auth/session.test.ts
- api/src/auth/routes.test.ts
- api/src/auth/middleware.test.ts
- api/src/http/errors.ts
- api/src/http/context.d.ts
- api/src/index.ts (modified)
