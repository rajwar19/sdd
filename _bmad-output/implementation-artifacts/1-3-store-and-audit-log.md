# Story 1.3: Store interface + JSON persistence + append-only audit log

Status: skipped (deferred — will land alongside Epic 3 when first real persistence need arises)

## Story

As a developer,
I want a `Store` module backing `data/announcements.json` and an append-only `audit-log` module backing `data/audit.log.jsonl`,
so that every later story has a single, safe way to read/write announcement state and a single, safe way to append audit entries.

## Acceptance Criteria

1. `api/src/store/announcements.ts` exports `loadAll()`, `getById(id)`, `saveAll(items)`. Backed by `data/announcements.json`.
2. `saveAll` writes atomically: write to `data/announcements.json.tmp` then `fs.rename` to `data/announcements.json`.
3. On first read with no file present, returns an empty array (does not throw).
4. `api/src/audit/audit-log.ts` exports `append(entry)` that appends one JSON-line to `data/audit.log.jsonl` using `fs.appendFile` with the file opened in append mode.
5. An audit entry has shape `{ id, ts, actor, action, target, fromState, toState }` — types exported from the module.
6. Audit log file is never read by application code (append-only by contract); read access only exists in tests.
7. Both modules have co-located tests covering: empty-state read, write-then-read round trip, atomic write does not leave a `.tmp` artifact, audit append preserves order.
8. No external database, no SQLite, no ORM.

## Tasks / Subtasks

- [ ] Define `Announcement` minimal interface (id, state, schedule, region, templateId, templateVersion, fields, createdAt, updatedAt) in `api/src/domain/types.ts` (AC: 1)
- [ ] Implement `Store` with `loadAll`/`getById`/`saveAll` and atomic write (AC: 1, 2, 3)
- [ ] Implement `audit-log` with `append` (AC: 4, 5, 6)
- [ ] Write tests in `api/src/store/announcements.test.ts` (AC: 7)
- [ ] Write tests in `api/src/audit/audit-log.test.ts` (AC: 7)
- [ ] Tests use a temp dir (`os.tmpdir()`) per test; do not pollute repo `data/`

## Dev Notes

- **Architecture refs:** AR-5 (file persistence + atomic write), AR-10 (co-located tests), NFR-5 (auditability foundation). [Source: _bmad-output/planning-artifacts/architecture.md]
- Modules should accept a `dataDir` constructor argument (or env var) so tests can point at a temp directory without monkey-patching `process.cwd()`.
- Use Node `node:fs/promises` everywhere. No `sync` fs calls in production paths.
- Audit append must be crash-safe: append-mode `fs.appendFile` is sufficient — do not buffer in memory.
- JSON file is rewritten in full on every `saveAll`; that's fine for kata-scale inventory (< 100 items).

### Project Structure Notes

- Production code reads `dataDir` from `process.env.DATA_DIR ?? path.join(process.cwd(), 'data')`.
- Do NOT yet wire HTTP routes — those land in subsequent stories. This story is module + unit tests only.

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#AR-5]
- [Source: _bmad-output/planning-artifacts/architecture.md#NFR-5]

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List
