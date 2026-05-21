---
title: Bridge Bar Self-Service Announcements
status: draft
created: 2026-05-20
updated: 2026-05-20
---

# PRD: Bridge Bar Self-Service Announcements
*Working title — confirm.*

## 0. Document Purpose

This PRD feeds the May 20, 2026 Engineering Kata Round 1 spec for the Bridge Bar Self-Service Announcements capability. Audience: kata teams (spec-keeper, driver, navigator, tester) and the Sensei who signs off the spec. It is right-sized to the kata: capabilities and acceptance-ready FRs, not implementation. It builds on the product brief at [_bmad-output/planning-artifacts/briefs/brief-sdd-kata-copilot-2026-05-20/brief.md](_bmad-output/planning-artifacts/briefs/brief-sdd-kata-copilot-2026-05-20/brief.md) and the kata addendum at [_bmad-output/planning-artifacts/briefs/brief-sdd-kata-copilot-2026-05-20/addendum.md](_bmad-output/planning-artifacts/briefs/brief-sdd-kata-copilot-2026-05-20/addendum.md). Vocabulary is anchored in §3 Glossary; FRs are grouped by feature and globally numbered for stable downstream reference.

## 1. Vision

Bridge Bar announcements stop being an engineering ticket. Marketing and Product Readiness teams pick a curated **Template**, configure **Targeting**, set a **Schedule**, **Preview** the result with parity to end-user rendering, and **Publish** — all through one UI, with the same safety, role separation, auditability, and reversibility the engineering-mediated path provides today.

The win is organizational: a class of recurring work moves from the engineering backlog to a governed business workflow. The artifact becomes structured (a typed **Announcement**), the lifecycle becomes explicit, and time-to-market for time-sensitive messaging drops from days to minutes.

This PRD is also a teaching artifact: each FR is acceptance-ready so kata teams can practice Spec-Driven Development against a real-shaped problem.

## 2. Target User

### 2.1 Primary Persona

**Maya, Marketing author.** Owns campaign and launch messaging for Bridge Bar surfaces. Comfortable with web tools (CMS, marketing automation). Not technical. Today she opens a ticket and waits days; she wants to ship a regional announcement before lunch.

**Raj, Product Readiness author.** Coordinates dealer rollout and change-management messaging. Needs predictable, auditable delivery to specific segments. Same self-service need, different content patterns.

### 2.2 Jobs To Be Done

- Publish a targeted, scheduled Announcement end-to-end without engineering involvement.
- Trust that what I previewed is what end users will see.
- Retract a live Announcement quickly when something is wrong.
- Show an auditor exactly who did what, when.

### 2.3 Non-Users (v1)

- Bridge Bar end users — the audience for announcements, not authors. They do not interact with this product directly.
- Engineering teams — explicitly removed from the per-announcement path. They own the platform, not the content.
- Template designers — out of v1; templates are pre-seeded.

### 2.4 Key User Journey

- **UJ-1. Maya publishes a regional launch before lunch.**
  - **Persona + context:** Maya, Marketing author, needs to announce a dashboard rollout to dealers in TX for tomorrow 9:00 AM.
  - **Entry state:** Authenticated to the authoring UI with the **Author** role.
  - **Path:** Selects the **Product Launch** Template → configures **Targeting** to region TX → fills required fields → sets **Schedule** start tomorrow 9:00 AM, end +7 days → opens **Preview** → clicks **Publish**.
  - **Climax:** Announcement enters **Scheduled** state; UI confirms the live window and the targeted audience.
  - **Resolution:** The Announcement is visible to TX dealers on Bridge Bar at the scheduled time; the action and actor are in the **Audit Log**. Maya can return later to **Retract** if needed.
  - **Edge case:** If a required field is missing or violates a template constraint, **Publish** is blocked with a specific, actionable validation message; the Announcement stays in **Draft**.

## 3. Glossary

- **Announcement** — A typed, versioned artifact with a Template, Content payload, Targeting, Schedule, and Lifecycle State. The unit of work.
- **Template** — A curated, business-approved format an Announcement is instantiated from. Defines the field schema, validation rules, and rendering. Curated by the business; not author-editable in v1.
- **Targeting** — The audience specification on an Announcement. In v1, scoped to **Region**.
- **Region** — A defined geographic segment used for Targeting (e.g., "TX"). Cardinality: one Announcement targets one or more Regions.
- **Schedule** — The start and end timestamps that bound when an Announcement is live.
- **Lifecycle State** — One of: `Draft`, `Scheduled`, `Live`, `Paused`, `Retracted`. Each Announcement is in exactly one state at any time.
- **Preview** — A rendering of an Announcement that matches end-user rendering on the Bridge Bar.
- **Publish** — The action that transitions an Announcement from `Draft` to `Scheduled` (or directly to `Live` if the start time has passed).
- **Retract** — The action that transitions a `Scheduled`, `Live`, or `Paused` Announcement to `Retracted`, removing it from end-user view.
- **Audit Log** — An append-only record of every state-changing action on an Announcement, with actor identity, timestamp, and action.
- **Role** — One of: **Author**, **Approver**, **Publisher**, **Auditor**. Determines which actions a user may perform. *(Approver has no action gate in v1 — see §5 and §6.2.)*

## 4. Features

### 4.1 Template-Based Authoring

**Description:** An authenticated Author selects a curated Template from the library, fills the Template's required fields, and produces a valid Draft Announcement. The Template defines the field schema and validation rules; the system enforces them so malformed content cannot proceed. Realizes UJ-1. v1 ships with 1–2 seed Templates (e.g., "Product Launch"); Template authoring is out of v1. [ASSUMPTION] Field-level schema details for the seed Templates are decided by the kata team during spec sign-off.

**Functional Requirements:**

#### FR-1: Select Template

An Author can list and select an available Template to start a new Draft Announcement. Realizes UJ-1.

**Consequences (testable):**
- The library lists only Templates marked active.
- Selecting a Template creates a new Announcement in `Draft` state, bound to that Template version.
- A user without the Author role cannot create a Draft.

#### FR-2: Fill Template fields with validation

An Author can fill the fields defined by the selected Template; the system validates input against the Template's rules before allowing transition out of `Draft`.

**Consequences (testable):**
- Missing required fields block transition to `Scheduled` with a specific, field-level error.
- Field values violating Template constraints (length, type, allowed values) are rejected with a specific error.
- A Draft with invalid content cannot reach `Scheduled` or `Live`.

### 4.2 Targeting

**Description:** An Author specifies which audience sees the Announcement. v1 supports Targeting by Region only. Role-based and product-segment targeting are out of v1 (see §6.2).

#### FR-3: Configure Region targeting

An Author can set one or more Regions on a Draft Announcement.

**Consequences (testable):**
- An Announcement with no Region selected cannot be Published.
- Only end users in a targeted Region see the Announcement on the Bridge Bar.
- End users outside any targeted Region do not see the Announcement.

### 4.3 Scheduling

**Description:** An Author sets when the Announcement appears and disappears.

#### FR-4: Set Schedule window

An Author can set a start timestamp and an end timestamp on a Draft Announcement.

**Consequences (testable):**
- An Announcement with start time in the future enters `Scheduled` on Publish.
- An Announcement with start time at or before "now" enters `Live` on Publish.
- An Announcement transitions to a non-visible state (system terminal: schedule complete) when end time passes — [ASSUMPTION] modeled as automatic transition to `Retracted` or a dedicated `Expired` state; kata team decides the exact terminal-state naming during spec sign-off.
- End time must be after start time; otherwise Publish is blocked with a validation error.

### 4.4 Preview

**Description:** Before Publish, the Author sees a rendering of the Announcement that matches what end users will see on the Bridge Bar.

#### FR-5: Preview parity

An Author can open a Preview of any Draft Announcement.

**Consequences (testable):**
- The Preview rendering is identical to the end-user Bridge Bar rendering for the same Announcement payload and Template version. Identity is verifiable by automated comparison (e.g., DOM/snapshot equivalence).
- The Preview reflects current Draft content, not a stale snapshot.
- Preview does not write to the Audit Log and does not make the Announcement visible to end users.

### 4.5 Lifecycle and Publishing

**Description:** An Announcement moves through `Draft → Scheduled → Live → Paused → Retracted`. Publish and Retract are the primary author-driven transitions; Pause is reversible to Live. v1 has no explicit approval step — role separation is structural (Author / Approver / Publisher / Auditor exist as distinct roles) but the Approver role gates nothing in v1. Approval gating is deferred (see §6.2).

#### FR-6: Publish a valid Draft

An Author can Publish a Draft Announcement that has a Template, valid field content, at least one targeted Region, and a valid Schedule.

**Consequences (testable):**
- Publish of a valid Draft moves it to `Scheduled` (start in future) or `Live` (start ≤ now).
- Publish of an invalid Draft is blocked with the specific validation reason.
- Only a user with the Author role (or higher per role lattice — [ASSUMPTION] kata team confirms the lattice during spec sign-off) can Publish.

#### FR-7: Pause and resume a Live Announcement

A user with the Publisher role can Pause a `Live` Announcement and resume it back to `Live`.

**Consequences (testable):**
- A `Paused` Announcement is not visible to end users.
- Resuming a `Paused` Announcement restores end-user visibility without modifying Schedule.
- Only Publisher (or higher) can Pause / resume.

#### FR-8: Retract an Announcement

A user with the Publisher role can Retract a `Scheduled`, `Live`, or `Paused` Announcement.

**Consequences (testable):**
- A `Retracted` Announcement is not visible to end users.
- `Retracted` is terminal — a Retracted Announcement cannot be re-published. To re-issue, the Author creates a new Draft.
- Retraction is reflected to end users within the time bound stated in §5 Cross-Cutting NFRs.

### 4.6 Auditability

**Description:** Every state-changing action on an Announcement is recorded immutably with actor identity, timestamp, and action.

#### FR-9: Record state-changing actions

The system records, in an append-only Audit Log, every action that creates, edits, Publishes, Pauses, resumes, or Retracts an Announcement.

**Consequences (testable):**
- Each Audit Log entry contains: actor identity, timestamp, action, target Announcement ID, prior state, new state.
- Audit Log entries cannot be modified or deleted by any role through the product surface.
- An Auditor can list all Audit Log entries for a given Announcement and for a given actor.

### 4.7 Operational Visibility

**Description:** Operators (Auditor role, or higher) can answer "what is live right now?" at a glance.

#### FR-10: Live inventory view

A user with the Auditor role can view the list of Announcements currently in `Live` state, with their Targeting, Schedule, and author.

**Consequences (testable):**
- The view reflects state changes within the latency bound in §5.
- The view is filterable by Region.

## 5. Cross-Cutting NFRs

- **Safety.** No author-supplied input can break the Bridge Bar rendering for end users. Validated by the Template schema and by output rendering being constrained to the Template's defined surface.
- **Preview parity.** Author Preview rendering equals end-user rendering for the same payload and Template version. Verifiable by automated comparison.
- **Reversibility.** Retract of a `Live` Announcement removes end-user visibility within **60 seconds**. [ASSUMPTION] kata team confirms or adjusts the SLO during spec sign-off.
- **Role separation.** Author, Approver, Publisher, Auditor are distinct system-enforced roles. A single user may hold multiple roles, but each action is checked against the role required.
- **Auditability.** 100% of state-changing actions are recorded; the Audit Log is append-only via the product surface.
- **Observability.** Live inventory updates reflect state changes within **30 seconds**. [ASSUMPTION] kata team confirms.
- **Accessibility.** Authoring UI meets WCAG 2.1 AA basics — keyboard navigation, sufficient contrast, accessible labels, focus order.
- **Data realism.** Kata uses synthetic users and content only; no real customer data.

## 6. MVP Scope

### 6.1 In Scope

- Template selection from a 1–2 entry curated library.
- Templated field authoring with validation.
- Targeting by Region.
- Schedule with start and end timestamps.
- Preview with parity to end-user rendering.
- Lifecycle: Draft → Scheduled → Live → Paused → Retracted.
- Role-separated actions: Author, Publisher, Auditor distinct and enforced.
- Append-only Audit Log of state-changing actions.
- Live inventory view for Auditor.

### 6.2 Out of Scope for MVP

- **Explicit approval workflow.** Approver role exists structurally but gates no action in v1. [NOTE FOR PM] If governance posture changes, an FR for "Approver must approve before Publish is enabled" inserts cleanly between FR-2 and FR-6.
- **Template authoring** by business users — curated only.
- **Targeting beyond Region** — role-based, product, dealer-segment, behavior targeting all deferred.
- **Multilingual authoring**, **A/B variants**, **calendar view**, **impression/engagement metrics**, **AI-assisted drafting**, **reviewer comments** — all deferred (captured in kata addendum).
- **Stack / hosting / framework choice** — kata teams pick their own; not specified here.
- **Real customer data integration** — synthetic only.

## 7. Success Metrics

**Primary**

- **SM-1**: A Marketing or Product Readiness user completes an end-to-end Publish (Template → Targeting → Schedule → Preview → Publish) without engineering involvement, in a kata demo session. Validates FR-1 through FR-6.
- **SM-2**: Every FR has at least one passing automated acceptance test in the demo. Validates the kata's Spec-Driven Development outcome across all FRs.

**Secondary**

- **SM-3**: A Retract action removes end-user visibility within 60 seconds in the demo. Validates FR-8 and §5 Reversibility.
- **SM-4**: 100% of state-changing actions in the demo appear in the Audit Log with correct actor and timestamp. Validates FR-9.

**Counter-metrics (do not optimize)**

- **SM-C1**: Number of Templates in v1 — do not optimize upward. More Templates is not better; richer governance and preview parity are. Counterbalances any pressure to expand FR-1's library to demo "breadth."
- **SM-C2**: Latency of Publish — do not optimize below what preserves validation correctness. Publishing fast at the cost of skipping validation defeats Safety. Counterbalances FR-6.

## 8. Open Questions

1. Exact terminal-state naming when end time passes — automatic `Retracted` or dedicated `Expired`? (FR-4)
2. Role lattice — does Publisher imply Author? Does Auditor see Drafts or only state-change history? (FR-6, FR-9, FR-10)
3. Field-level schema for the seed Template(s) — decided by kata team at spec sign-off. (FR-1, FR-2)
4. Specific Reversibility and Observability SLOs — confirm 60s / 30s or adjust. (§5)
5. Audit Log retention policy and access controls — out of v1 product surface, but who owns the back-end policy? (FR-9)
6. Judging rubric breakdown — the source slides say "100 points total" without the split; confirm with Organizer / Sensei. (Kata governance, not a product FR)

## 9. Assumptions Index

- §4.1 — Field-level schema for seed Templates decided by kata team at spec sign-off.
- §4.3 / FR-4 — End-time terminal-state naming (`Retracted` vs. `Expired`) decided by kata team at spec sign-off.
- §4.5 / FR-6 — Role lattice (whether higher roles inherit lower role abilities) decided by kata team at spec sign-off.
- §5 — Reversibility SLO of 60 seconds, Observability latency of 30 seconds — pending confirmation.
- §0 / §1 — This PRD is for the kata Round 1 spec input, not a green-lit production initiative; framing inherited from the brief.
