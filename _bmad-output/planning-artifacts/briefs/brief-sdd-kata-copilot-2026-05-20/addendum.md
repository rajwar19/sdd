---
title: "Addendum: Bridge Bar Self-Service Announcements"
status: draft
created: 2026-05-20
updated: 2026-05-20
---

# Addendum

Material extracted from the source presentation that belongs in downstream documents (PRD, architecture, kata spec) but does not earn space in the 1–2 page brief.

## Kata Context (source: presentation, May 20, 2026)

- Format: 3-hour, hands-on engineering kata, 2:00 PM – 5:00 PM.
- Theme: AI-accelerated delivery — Spec-Driven Development (SDD).
- Organizer: Vijaya Kanuparthi. Sensei / Moderator: Samuel Polavarapu.
- Team structure: 3–4 people. Roles: spec-keeper, driver, navigator, tester.
- Hard rule: no code is written until the spec is signed off by the Sensei.

## Spec Template (Round 1 Deliverable — one-page formal spec)

The kata expects the spec to include:

- **Personas & Use Cases** — who uses this, and to do what.
- **Functional Requirements** — numbered, testable (FR-1, FR-2, …).
- **Non-Functional Requirements** — performance, security, accessibility, observability.
- **Inputs & Outputs** — shape of an "announcement" and actions performed on it.
- **Workflow & States** — lifecycle (draft → published → retracted).
- **Roles & Permissions** — author, approver, publisher, auditor.
- **Acceptance Criteria** — Gherkin Given / When / Then. Every FR has at least one scenario.
- **Out of Scope** — explicit non-goals.

## Example Acceptance Criterion (from source)

```gherkin
Feature: Self-service announcement publishing

Scenario: Marketing publishes a regional announcement
  Given a Marketing user is authenticated with the "Author" role
    And a template "Product Launch" exists in the library
  When they select the template, target users in "TX",
    and schedule it for tomorrow 9:00 AM
    And they preview the announcement and click "Publish"
  Then the announcement is saved in "Scheduled" state
    And only targeted users see it on the Bridge Bar at the scheduled time
    And the action is recorded in the audit log with the user's identity
```

## Stretch Goals (parked — out of scope for v1 / kata round)

- Multilingual authoring with per-locale previews.
- A/B variants of the same announcement.
- Smart targeting — by role, region, product, or behavior.
- Calendar view of upcoming and past announcements.
- Impression and engagement metrics surfaced in the UI.
- AI-assisted drafting of announcement copy from a short brief.
- Approval workflow with reviewer comments.

## Kata Ground Rules (process constraints, not product requirements)

1. Spec first, code second — no keyboards before spec sign-off.
2. Marketing is the user — if a non-engineer cannot use it, it does not count.
3. Tests are not optional — every FR ships with at least one automated check.
4. Time-box ruthlessly — working > perfect.
5. No real customer data — synthetic users and content only.
6. Document decisions — a short ADR per major choice.
7. Have fun — learning kata, not a graded exam.

## Learning Outcomes (intent of the kata, not product requirements)

- Write specs that any team can build from the first time.
- Separate *what* from *how* with discipline.
- Apply acceptance-test-driven development to enterprise problems.
- Recognize when an "engineering ticket" is really a self-service product opportunity.
- Bring SDD back to day-to-day team work.

## Tech-Choice Posture

Per the source: the kata is deliberately technology-agnostic. Teams pick their own stack. Judging is on outcomes and spec quality, not on technology choices. This implies the PRD and downstream architecture should be written so that stack decisions are deferred and reversible.

## Judging Rubric

Source states "100 points total" but does not enumerate the breakdown in the slides provided. [GAP] Rubric detail not in source — confirm with Organizer / Sensei before finalizing spec evaluation criteria.
