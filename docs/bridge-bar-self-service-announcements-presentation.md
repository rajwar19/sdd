# Bridge Bar Self-Service Announcements Presentation

## Slide 1: 
- Engineering Kata
- Bridge Bar Self-Service Announcements
- Empowering Marketing & Product Readiness to Publish Announcements Without Engineering
- Theme: AI-accelerated delivery - Spec-Driven Development (SDD)
- Date: May 20, 2026   |   2:00 PM – 5:00 PM
- Organizer: Vijaya Kanuparthi
- Sensei / Moderator: Samuel Polavarapu

## Slide 2: 
- Welcome & Objectives
- A 3-hour, hands-on engineering kata
- Understand the principles of Spec-Driven Development (SDD).
- Translate a real-world business problem into a formal, testable specification.
- Collaboratively design a self-service announcement experience for non-engineering users.
- Build, test, and demo a functional prototype within the time-box.
- Practice making independent technical choices that flow naturally from a strong spec.
- Engineering Kata · Bridge Bar Self-Service Announcements · May 20, 2026
- 2 / 16

## Slide 3: 
- The Business Problem
- Today, every Bridge Bar announcement is an engineering ticket
- 📝  File a request and wait in an engineering backlog.
- 👩‍💻  Depend on a developer to hand-craft the announcement.
- 🚀  Schedule a deployment window to publish it.
- 🔁  Repeat for every edit, audience change, or rollback.
- ⏳  Lose days of time-to-market for time-sensitive messaging.
- Engineering Kata · Bridge Bar Self-Service Announcements · May 20, 2026
- 3 / 16

## Slide 4: 
- The Vision
- One UI. One workflow. Zero engineering tickets.
- “Announce the new dashboard rollout to dealers in TX”
- Self-Service Announcements UX  ·  Authoring · Targeting · Scheduling
- Announcement reaches the right users, at the right time, on the Bridge Bar.
- Engineering Kata · Bridge Bar Self-Service Announcements · May 20, 2026
- 4 / 16

## Slide 5: 
- Problem Statement (For the Teams)
- Deliver a self-service capability that enables Marketing and Product Readiness teams to independently create and publish Bridge Bar announcements — without involving engineering on a per-announcement basis.
- Template Library — reusable announcement formats curated by the business.
- Targeting Configuration — define who sees the announcement.
- Scheduling — define when the announcement appears and disappears.
- Preview — see exactly what end users will see before publishing.
- Lifecycle Controls — draft, review, publish, pause, retract, audit.
- Engineering Kata · Bridge Bar Self-Service Announcements · May 20, 2026
- 5 / 16

## Slide 6: 
- What is Spec-Driven Development?
- The specification is the source of truth
- IDEA
- SPEC
- DESIGN
- CODE
- TESTS
- DEMO
- Clarity — everyone argues about the spec, not the code.
- Traceability — every implementation choice maps back to a requirement.
- Testability — specs naturally produce acceptance criteria.
- Optionality — a clean spec leaves the how open; teams innovate on the solution.
- Engineering Kata · Bridge Bar Self-Service Announcements · May 20, 2026
- 6 / 16

## Slide 7: 
- Kata Format & Agenda
- Teams of 3–4 · roles: spec-keeper, driver, navigator, tester
- Engineering Kata · Bridge Bar Self-Service Announcements · May 20, 2026
- 7 / 16

## Slide 8: 
- The Spec Template
- Round 1 Deliverable — one-page formal spec
- Personas & Use Cases — who uses this, and to do what?
- Functional Requirements — numbered, testable (FR-1, FR-2, …).
- Non-Functional Requirements — performance, security, accessibility, observability.
- Inputs & Outputs — shape of an “announcement” and actions performed on it.
- Workflow & States — lifecycle (draft → published → retracted).
- Roles & Permissions — author, approver, publisher, auditor.
- Acceptance Criteria — Gherkin-style Given / When / Then.
- Out of Scope — explicit non-goals.
- Rule of the Kata:  No code is written until the spec is signed off by the Sensei.
- Engineering Kata · Bridge Bar Self-Service Announcements · May 20, 2026
- 8 / 16

## Slide 9: 
- Example Acceptance Criteria
- Every functional requirement must have at least one Gherkin scenario
- Feature: Self-service announcement publishing
- Scenario: Marketing publishes a regional announcement
- Given a Marketing user is authenticated with the "Author" role
- And a template "Product Launch" exists in the library
- When they select the template, target users in "TX",
- and schedule it for tomorrow 9:00 AM
- And they preview the announcement and click "Publish"
- Then the announcement is saved in "Scheduled" state
- And only targeted users see it on the Bridge Bar at the scheduled time
- And the action is recorded in the audit log with the user's identity
- Engineering Kata · Bridge Bar Self-Service Announcements · May 20, 2026
- 9 / 16

## Slide 10: 
- Solution Constraints
- Guardrails, not a design — how you meet them is up to you
- 🔒  Safety — bad input cannot break the Bridge Bar for end users.
- 👀  Preview parity — what the author sees is what end users see.
- 🧾  Auditability — every create, edit, publish, retract is logged (who, when, why).
- 🛂  Role separation — author, approver, and publisher roles are enforceable.
- ⏪  Reversibility — any published announcement can be retracted quickly.
- 📈  Observability — operators can answer “what is live right now?” at a glance.
- ♿  Accessibility — the authoring UX meets WCAG AA basics.
- Engineering Kata · Bridge Bar Self-Service Announcements · May 20, 2026
- 10 / 16

## Slide 11: 
- Tech Choices Are Yours
- This Kata is deliberately technology-agnostic
- Judging is on outcomes and the quality of the spec — not on the stack you pick.
- Engineering Kata · Bridge Bar Self-Service Announcements · May 20, 2026
- 11 / 16

## Slide 12: 
- Judging Rubric
- 100 points total
- Engineering Kata · Bridge Bar Self-Service Announcements · May 20, 2026
- 12 / 16

## Slide 13: 
- Stretch Goals
- For teams moving fast
- 🌍  Multilingual authoring with per-locale previews.
- 🧪  A/B variants of the same announcement.
- 🧭  Smart targeting — by role, region, product, or behavior.
- 📅  Calendar view of upcoming and past announcements.
- 📊  Impression & engagement metrics surfaced in the UI.
- 🤖  AI-assisted drafting of announcement copy from a short brief.
- 🔁  Approval workflow with reviewer comments.
- Engineering Kata · Bridge Bar Self-Service Announcements · May 20, 2026
- 13 / 16

## Slide 14: 
- Ground Rules
- 1.  Spec first, code second — no keyboards before spec sign-off.
- 2.  Marketing is the user — if a non-engineer cannot use it, it does not count.
- 3.  Tests are not optional — every FR ships with at least one automated check.
- 4.  Time-box ruthlessly — working > perfect.
- 5.  No real customer data — use synthetic users and content only.
- 6.  Document your decisions — a short ADR per major choice goes a long way.
- 7.  Have fun — this is a learning kata, not a graded exam.
- Engineering Kata · Bridge Bar Self-Service Announcements · May 20, 2026
- 14 / 16

## Slide 15: 
- What You Will Take Away
- Write specs that any team can build from the first time.
- Separate what from how with discipline.
- Apply acceptance-test-driven development to enterprise problems.
- Recognize when an “engineering ticket” is really a self-service product opportunity.
- Bring Spec-Driven Development back to your day-to-day team.
- Engineering Kata · Bridge Bar Self-Service Announcements · May 20, 2026
- 15 / 16

## Slide 16: 
- Q&A and Kick-off
- Let’s give Marketing and Product Readiness the keys — one spec at a time.
- “Great products, like great announcements, start with a great spec.”
- Sensei / Moderator: Samuel Polavarapu
- Organizer: Vijaya Kanuparthi
- Date: May 20, 2026   |   2:00 PM – 5:00 PM

