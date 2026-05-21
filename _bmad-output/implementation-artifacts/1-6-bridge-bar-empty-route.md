# Story 1.6: Bridge Bar route — empty state

Status: ready-for-dev

## Story

As an end-user-shaped HTTP client,
I want `GET /bridge-bar?region=TX` to return an empty rendered response (HTTP 200, valid HTML, region echoed) using the shared render module,
so that the Bridge Bar consumer path is alive and provably uses the same renderer as the SPA preview will.

## Acceptance Criteria

1. `GET /bridge-bar?region=<code>` returns HTTP 200 with `Content-Type: text/html`.
2. Response body is produced by calling `shared/render/renderAnnouncement(payload, templateVersion)`; for "no announcements" it returns the empty-state HTML defined in story 1.2.
3. The route reads from the `Store` (story 1.3); for now `loadAll()` returns `[]` so the empty-state path is always taken.
4. Missing or empty `region` query → 400 with `{error:{code:'INVALID_PARAM', message:'region required', field:'region'}}` JSON envelope.
5. Response is publicly accessible (no auth required) — Bridge Bar consumers are unauthenticated.
6. Cache headers set to `Cache-Control: no-store` so polling consumers always get current state.
7. Co-located test asserts: 200 on `?region=TX`, body contains the shared render's empty-state HTML, 400 on missing region, no auth needed.

## Tasks / Subtasks

- [ ] Add `GET /bridge-bar` route in `api/src/routes/bridge-bar.ts` (AC: 1, 2, 5, 6)
- [ ] Wire route in `api/src/index.ts` (AC: 1)
- [ ] Validate `region` query param; emit `errorEnvelope('INVALID_PARAM', ...)` on miss (AC: 4)
- [ ] Call `Store.loadAll()` (returns `[]`); pass minimal empty payload to `renderAnnouncement` (AC: 2, 3)
- [ ] Co-located test in `api/src/routes/bridge-bar.test.ts` (AC: 7)

## Dev Notes

- **Architecture refs:** AR-3 (renderer in use here), AR-5 (Store), AR-7 (polling cadence — this is the endpoint Bridge Bar polls every 15s), AR-9 (error envelope). [Source: _bmad-output/planning-artifacts/architecture.md]
- This story does NOT implement filtering by `region` against real data — `loadAll()` returns `[]` until Epic 2/3 stores real announcements. Validate the param shape only.
- The route is intentionally trivial so that Epic 3 can extend it (filter by region + Live state) without restructure.
- No HTML escaping concerns yet — empty-state HTML is a known constant from `shared/render`.

### Project Structure Notes

- Bridge Bar route is at the API base path (not under `/api`) because it's the consumer-facing surface, not a JSON API.
- All other endpoints (`/api/login`, `/api/me`, `/api/announcements`, etc.) sit under `/api`.

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#AR-3]
- [Source: _bmad-output/planning-artifacts/architecture.md#AR-5]
- [Source: _bmad-output/planning-artifacts/architecture.md#AR-7]
- [Source: _bmad-output/planning-artifacts/architecture.md#AR-9]

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List
