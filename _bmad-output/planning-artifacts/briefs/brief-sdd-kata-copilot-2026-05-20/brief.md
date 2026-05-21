---
title: "Product Brief: Bridge Bar Self-Service Announcements"
status: draft
created: 2026-05-20
updated: 2026-05-20
---

# Product Brief: Bridge Bar Self-Service Announcements

## Executive Summary

Bridge Bar Self-Service Announcements gives Marketing and Product Readiness teams a single UI to author, target, schedule, preview, and publish announcements on the Bridge Bar — without filing an engineering ticket or waiting on a deployment. Today every announcement is a hand-crafted, developer-built artifact pushed through a release window; tomorrow it is a templated, role-governed publishing flow that respects the same safety, audit, and accessibility bars engineering owns today.

This brief frames the product for the Engineering Kata on May 20, 2026 — a 3-hour, hands-on exercise in Spec-Driven Development (SDD). The kata uses this product as the working problem: teams translate the business need into a formal, testable spec, then build a prototype within the time-box. [ASSUMPTION] The brief is scoped to inform the kata's spec-writing round and downstream PRD; it is not (yet) a green-lit production initiative.

Why now: announcement velocity is a recurring drag on time-to-market for time-sensitive messaging, and the broader theme — AI-accelerated, spec-driven delivery — makes this exactly the kind of "engineering ticket that is really a self-service product opportunity" the org wants to recognize and unblock.

## The Problem

Every Bridge Bar announcement today moves through engineering:

- A business stakeholder files a request and waits in the engineering backlog.
- A developer hand-crafts the announcement payload and integration.
- A deployment window is scheduled to publish it.
- Any edit, audience change, or rollback repeats the loop.

The cost shows up as days of lost time-to-market on messaging that is, by definition, time-sensitive: launches, regional rollouts, compliance notices, incident comms. The business owns the *message* but does not own the *channel*, so engineering becomes an unintended bottleneck on routine communication work — and the business loses the muscle to iterate on tone, targeting, and timing.

## The Solution

One UI. One workflow. Zero engineering tickets per announcement.

A self-service authoring experience that lets a non-engineer:

- Pick a **template** from a curated library of approved announcement formats.
- Configure **targeting** — who should see this (e.g., dealers in TX, a role, a product segment).
- Set a **schedule** — when it appears and when it disappears.
- **Preview** exactly what the end user will see, in parity with production rendering.
- Move the announcement through its **lifecycle**: draft → review → publish → pause → retract, with a full audit trail.

The shift is not "give marketing a CMS." It is: codify the announcement as a structured artifact with a defined lifecycle, then expose authoring, governance, and observability as a product surface owned by the business.

## What Makes This Different

- **Spec-first artifact.** The announcement is a typed, versioned object — not free-form HTML pasted into a ticket. That is what makes safety, preview parity, and rollback tractable.
- **Role separation is enforceable, not aspirational.** Author, approver, publisher, and auditor are distinct; the system enforces them, so governance does not depend on team etiquette.
- **Reversibility as a first-class capability.** Anything published can be retracted quickly. This is the property engineering ownership currently provides implicitly; the product makes it explicit.
- **Preview parity.** What the author sees is what end users see — closing the gap that today gets bridged by a developer eyeballing staging.

Honest note on moat: the differentiator here is *organizational* (removing the engineering bottleneck on a recurring workflow), not technical. There is no novel algorithm. The win is taking a class of work out of the ticket queue.

## Who This Serves

**Primary users**

- **Marketing authors** — need to ship campaign and launch messaging on their own cadence; success looks like publishing a targeted, scheduled announcement end-to-end without engineering involvement.
- **Product Readiness authors** — need to communicate rollout, training, and change-management messages to specific dealer/user segments; success looks like predictable, auditable delivery to the right audience.

**Secondary users**

- **Approvers / reviewers** — gate publishing for compliance-sensitive or high-reach announcements.
- **Operators / auditors** — need to answer "what is live right now?" and "who published what, when, why?" at a glance.
- **End users on Bridge Bar** — the audience; success is that announcements are relevant, accessible, and never broken.

## Success Criteria

User-facing signals

- A Marketing or Product Readiness user can author, preview, schedule, and publish a targeted announcement end-to-end without an engineering ticket.
- Time from "we need to announce X" to "X is live for the right audience" drops from days to minutes for routine announcements. [ASSUMPTION] Exact baseline and target need instrumentation; current state is qualitative ("days").
- Retraction of a live announcement completes within the time the business considers "quick" — order of minutes, not a deployment cycle. [ASSUMPTION] Specific SLO TBD.

Governance and safety signals

- 100% of create / edit / publish / retract actions are captured in the audit log with actor identity and timestamp.
- No announcement reaches end users without passing the system's validation (no input can break the Bridge Bar for end users).
- Authoring UX meets WCAG AA basics.

Kata-specific signals (for May 20, 2026)

- A signed-off, testable spec exists before code is written.
- Every functional requirement has at least one Gherkin acceptance scenario and at least one automated check.
- A working prototype demos the end-to-end happy path within the time-box.

## Scope

**In scope (first version / kata round)**

- Template library — selecting from curated, business-owned formats.
- Targeting configuration — defining the audience for an announcement.
- Scheduling — start and end times.
- Preview — parity with end-user rendering.
- Lifecycle controls — draft, review, publish, pause, retract.
- Role separation — author, approver, publisher, auditor.
- Audit log — who did what, when.

**Explicitly out of scope (for first version)**

- Template *authoring* by the business — templates remain curated. (Authors pick from the library; they do not design new templates.)
- Multilingual authoring, A/B variants, behavior-based targeting, calendar view, impression/engagement analytics, AI-assisted drafting, reviewer-comment approval workflow — these are stretch goals captured in the addendum for future consideration.
- Integration with real customer data — synthetic users and content only for the kata.
- Choice of stack / hosting / framework — deliberately left to implementing teams; judged on outcomes and spec quality, not technology.

## Constraints (Guardrails)

The following are non-negotiable properties any implementation must satisfy:

- **Safety** — malformed input cannot break the Bridge Bar for end users.
- **Preview parity** — author preview matches end-user rendering.
- **Auditability** — every create, edit, publish, retract logged with actor, time, and reason where applicable.
- **Role separation** — author, approver, and publisher roles enforceable by the system.
- **Reversibility** — any published announcement can be retracted quickly.
- **Observability** — operators can answer "what is live right now?" at a glance.
- **Accessibility** — authoring UX meets WCAG AA basics.

## Vision

Two to three years out, "publish an announcement" is no longer a phrase that means "open a ticket." It is a routine, governed business action — like sending an email campaign — and the Bridge Bar is the first of several internal surfaces operating under the same self-service, spec-driven publishing model. The pattern generalizes: any communication or configuration change that today routes through engineering because the *artifact* lacks structure becomes a candidate for the same treatment.

The deeper organizational outcome the kata is rehearsing: teams learn to recognize when an "engineering ticket" is actually a self-service product opportunity, and to build the spec-first muscle to convert it.

## Open Questions

- What is the current measured baseline for announcement lead-time, and what target are we committing to?
- Who owns the template library curation, and what is the template-change governance process?
- Does the approval workflow need to be in v1, or can role-separated publish (without explicit reviewer comments) suffice for the kata round?
- What is the canonical source of truth for targeting attributes (region, role, product, dealer segment)?
- What retention and access controls apply to the audit log?
