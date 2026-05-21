---
stepsCompleted: [1, 2, 3, 4]
inputDocuments:
  - _bmad-output/planning-artifacts/prds/prd-sdd-kata-copilot-2026-05-20/prd.md
  - _bmad-output/planning-artifacts/briefs/brief-sdd-kata-copilot-2026-05-20/brief.md
  - _bmad-output/planning-artifacts/briefs/brief-sdd-kata-copilot-2026-05-20/addendum.md
  - _bmad-output/planning-artifacts/architecture.md
  - docs/bridge-bar-self-service-announcements-presentation.md
workflowType: 'ux-design'
project_name: 'Bridge Bar Self-Service Announcements'
user_name: 'Ramesh_Rajwar'
date: '2026-05-20'
---

# UX Design Specification — Bridge Bar Self-Service Announcements

**Author:** Ramesh_Rajwar
**Date:** 2026-05-20

---

<!-- UX design content will be appended sequentially through collaborative workflow steps -->

## Executive Summary

### Project Vision

Bridge Bar Self-Service Announcements is a desktop web application that gives Marketing and Product Readiness direct authority to author, schedule, publish, pause, and retract Bridge Bar announcements — eliminating the engineering-ticket bottleneck that previously caused out-of-band content edits and trust erosion. The UX must make the Preview indistinguishable from the live Bridge Bar render, make state at-a-glance, and make retraction reachable within seconds of a problem being noticed.

### Target Users

- **Maya — Marketing Manager (Author + Publisher).** Time-pressured during launches; drafts and ships announcements end-to-end. Needs fast draft → preview → publish, with strong confidence the preview reflects reality.
- **Raj — Product Readiness (Author).** Drafts regional/regulatory notices; correctness-first; will spend extra seconds verifying targeting and copy.
- **Sam — Publisher / Ops.** The retraction owner. Often under stress. Critical-path user for the kill switch; needs to locate and retract a live announcement in well under 60 seconds.
- **Ali — Auditor.** Read-only; reconstructs "who did what when" per Announcement; tolerates depth but not friction in finding the right object.
- **Pat — Approver.** Exists in the role lattice for v2 gating; no dedicated surface in v1 (acknowledged, not designed).

**Devices & context:** Desktop only, modern evergreen browsers. Office hours and occasional incident-response sessions. Synthetic users for the kata demo; no real PII or external integration.

### Key Design Challenges

1. **The sub-60-second retract.** Sam's Live Inventory path must be the most discoverable, fewest-click flow in the product. Every UI element competes with that primary task.
2. **Preview parity literacy.** Users will only trust the system if the Preview visibly *is* the Bridge Bar — not a "styled approximation." Architecture mandates a shared render module; UX must surface this so it reads as authentic.
3. **State machine intelligibility.** Six states (Draft, Scheduled, Live, Paused, Retracted, Expired) must be distinguishable at a glance via color + label + supporting context, not buried in a text column.
4. **Template-as-form ergonomics.** Form fields are constrained by Zod schemas, not free text. Constraint messaging must feel helpful (real-time, specific, actionable) rather than bureaucratic.
5. **Audit timeline reconstruction.** Ali needs a per-Announcement timeline — who, what, when, from-state, to-state — that reads as narrative, not as a database dump.

### Design Opportunities

1. **Status-first Live Inventory.** Visual primary axis is *state*, not name. Color band + label + "Live for 14m" relative time. Optimized for Sam's emergency-retract scan path.
2. **Preview *is* the Bridge Bar.** The Preview pane embeds the exact `shared/render` HTML output. Visual parity becomes structural truth, not UI promise.
3. **Action gating by absence, not by greying.** Role × state determines which actions render at all. Screens stay clean for any single role. Disabled buttons are an anti-pattern here.
4. **Relative time as default, absolute on demand.** "Goes live in 12m" / "Live for 14m" / "Expired 3h ago" by default; absolute ISO timestamp on hover and in the Audit Log.
5. **Single-Announcement audit timeline view.** Per-Announcement chronological scroll of transitions with actor, action, from→to states, and payload diff — read as story, not as table.

## Core User Experience

### Defining Experience

The product has two equally critical core flows in MVP:

1. **Publish a correct announcement** (Author/Publisher primary loop): pick a Template → fill fields → see Preview-as-Bridge-Bar → schedule or publish → confirm Live. This is the reason the product exists.
2. **Retract a live announcement** (Publisher emergency loop): land on Live Inventory → identify the announcement → retract with single confirmation → confirm Retracted. This is the license the product needs to keep operating.

All other surfaces (Drafts list, Audit Log, Template picker) deliberately support these two flows and are styled plainer.

### Platform Strategy

- **Desktop web only**, evergreen Chrome / Edge / Firefox.
- **Mouse + keyboard primary**; only built-in keyboard behaviors in MVP (`Esc` closes modals, `Enter` submits forms).
- **Online-only**, polling-based freshness — no offline, no real-time push.
- **No native device capabilities** (notifications, clipboard, file system).
- **Viewport target:** 1280×800 minimum, designed at 1440 width. No responsive breakpoints in MVP.

### Effortless Interactions

1. **Live Preview as you type.** Preview pane re-renders on every form change. No "Save to preview" step.
2. **State is the column, not in the column.** Live Inventory leads with a state-colored badge; users scan by color, not by reading.
3. **Verb buttons appear only when valid.** Action buttons (`Publish`, `Pause`, `Retract`) render only when role × state permits. No greyed-out controls.
4. **Single-confirm destructive actions.** Retract uses one confirmation modal showing the rendered announcement; no typed-name confirmation, no double confirm.
5. **Inline field validation.** Zod errors render under each field on blur; submit stays disabled until the form is valid.

### Critical Success Moments

| Moment | Why it matters |
|---|---|
| Author opens Preview and recognizes the Bridge Bar | Establishes trust in the system |
| Publisher reaches Live Inventory under stress | Sub-2s load with state visible above the fold |
| Publisher confirms Retract and sees state flip | Validates the kill switch the organization is buying |
| First state badge a new user sees | Sets expectation that state is the primary axis |
| Auditor opens a per-Announcement timeline | The auditor's whole job is per-object reconstruction |

### Experience Principles

1. **Two flows are first-class; everything else is supporting.** Publish and Retract receive every optimization. Drafts list, Audit Log, and Template picker remain deliberately plainer.
2. **The Preview *is* the Bridge Bar.** Same HTML, same CSS, same render module. Visual parity is structural, not stylistic.
3. **State is the primary visual axis.** On any list, state-color reads before name; on any detail page, the state badge sits above the fold.
4. **Show what's relevant; hide what isn't.** Role × state determines what renders. Disabled controls are an anti-pattern.
5. **Relative time by default; absolute on demand.** "Goes live in 12m" / "Live for 14m" everywhere except the Audit Log, where ISO 8601 forensic precision wins.

### Explicit MVP Non-Goals (for UX discipline)

To keep MVP scope honest, the following are explicitly out of scope and will not be designed in the remaining steps:

- Approval gating UI (no Approver surface in v1)
- Notifications, email, or webhook triggers
- Keyboard shortcut palette / command bar
- Theming, dark mode, density toggles
- Bulk operations on inventory
- Saved filters, search, saved views
- Mobile / tablet / responsive design below 1280px
- Real-time push (polling only)
- Internationalization / RTL
- Onboarding flow / tutorial empty states

## Desired Emotional Response

### Primary Emotional Goals

**Calm confidence under pressure.** This is an internal B2B tool used during launches and incident response, not a consumer product. The emotional target is *trust*, not delight. A user describing this product to a colleague should say "it's predictable" — not "it's clever" or "it's beautiful." Predictability is the brand.

### Emotional Journey Mapping

| Stage | Desired feeling | Failure feeling to avoid |
|---|---|---|
| Login / first land | "I'm in the right place." | "Did I miss something?" |
| Picking a Template | "The constraint helps me." | "Why can't I just type free text?" |
| Filling fields | "It's catching mistakes for me." | "Why is it red? What did I do?" |
| Watching the Preview update | "That's the actual Bridge Bar." | "Will the real one look the same?" |
| Hitting Publish | "Confident, recoverable." | "Did it actually work?" |
| Seeing it go Live | "Exactly what I expected." | "Is it really live? Where do I check?" |
| Spotting a problem (Publisher) | "I know exactly where to go." | "Where is the retract control?" |
| Hitting Retract | "One confirmation, then gone." | "Did the click register?" |
| Post-incident review (Auditor) | "I can reconstruct what happened." | "I have to grep a log file." |

### Micro-Emotions

**Critical to evoke:** Trust, Confidence, Predictability.
**Important to support:** Calm, Accomplishment.
**Explicitly to avoid:** Surprise, delight-via-novelty, anxiety, confusion, second-guessing.

Surprise is a *negative* in this product. Animations, easter eggs, clever microcopy, and "delightful" empty states reduce trust here.

### Design Implications

| Emotion | UX move |
|---|---|
| Trust | Preview *is* the Bridge Bar render. Confirmation modals show the exact rendered announcement. Audit Log is plain and complete. |
| Confidence | Inline validation per field. Submit disabled until valid. State color + label above the fold on every page. |
| Calm | Generous whitespace. Single primary action per screen. Persistent banners for system state instead of toasts. |
| Predictability | Same layout grammar on every page. Same state colors everywhere. Same modal shape for every confirmation. Polling refresh, never live-jumping content. |
| Accomplishment | Quiet inline success banner; state badge flips; page stays on the announcement. No celebration, no redirect. |
| Recovery (after Retract) | Same quiet pattern: inline confirmation visible on the same page; Audit Log entry reachable without navigation. |

### Emotional Design Principles

1. **Boring is the brand.** No animations beyond functional transitions. No celebratory micro-interactions. No clever copy. Predictable beats memorable.
2. **Confirm by showing, not by asking.** Confirmation modals render the actual Announcement preview, not a textual summary. Users approve what they see.
3. **Quiet success, quiet failure.** Both use the same inline-banner pattern near the action site. No toasts. No modal "Success!" dialogs.
4. **State is emotional.** State color does the heaviest emotional work. Live = steady green. Paused = amber (caution, not warning). Retracted = muted red (resolved, not bleeding). Expired = grey (over, not failed).
