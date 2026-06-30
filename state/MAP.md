# Project MAP

## Project GPS

### Current Position

Current Version: v0.1  
Current Milestone: M2 — Runtime Verification  
Current Gate: Runtime verification against SPEC  
Next Gate: Stabilization or close decision based on runtime evidence

The canonical docs now exist. The next step is to verify the runtime honestly and keep any fixes limited to SPEC-blocking issues.

### Version Path

- v0.1 — Active release target
  - M0 — Recovery Audit
  - M1 — Canonical Doc Reset
  - M2 — Runtime Verification
  - M3 — v0.1 Stabilization / Close

- v0.2 — Future candidate, do not expand yet
  - Possible themes: real auth, cloud persistence, provider hardening, deployment.

- v1.0 — Long-term candidate, do not expand yet
  - Possible theme: reliable production market research product.

Rules:

- A version/release is what we are trying to ship.
- A milestone is a checkpoint inside a version.
- v0.1 may contain multiple milestones.
- Future versions must stay shallow.
- Only the active milestone may expand one level deeper.
- MAP is navigation, not implementation sequencing.
- MAP does not replace `state/PLAN.md`.

## Destination

Ship Street Wolf v0.1 as a small, honest, guest-mode AI market intelligence research assistant with dashboard/search/report/local-state/fallback behavior validated against current repo reality.

## Current Location

- Phase: VERIFY
- Active Milestone: M2 — Runtime Verification
- Active Task / Gate: Validate install, build, startup, guest flow, search flow, fallback behavior, and local persistence against SPEC
- Next Gate: Decide whether v0.1 can close or needs M3 stabilization

## Critical Path

The shortest path to current Done When:

1. M0 — Recovery Audit identifies repo reality, doc conflicts, and smallest shippable slice.
2. M1 — Canonical Doc Reset locks Mission/MAP/SPEC and doc hierarchy.
3. M2 — Runtime Verification proves install/build/run and core v0.1 workflows.
4. M3 — v0.1 Stabilization fixes only blockers required by SPEC.
5. Close — Human reviews validation evidence and confirms v0.1 is ready.

## Milestone Tree

```text
Mission: Street Wolf v0.1 guest/demo research assistant
├─ M0 Recovery Audit ✅
│  └─ Evidence: Recovery packet identified implemented, broken, unknown, stale, and parked scope.
├─ M1 Canonical Doc Reset ✅
│  ├─ T1 Human approves v0.1 guest/demo boundary ✅
│  ├─ T2 Create/patch state/MISSION.md ✅
│  ├─ T3 Create/patch state/MAP.md ✅
│  ├─ T4 Create/patch docs/SPEC.md ✅
│  ├─ T5 Classify legacy docs, rewrite README, preserve legacy manual ✅
│  └─ Evidence: canonical docs exist and legacy source-of-truth conflicts are downgraded
├─ M2 Runtime Verification 🟡
│  └─ Evidence needed: install/build/run plus guest/dashboard/search/report/fallback/local-state smoke checks
├─ M3 v0.1 Stabilization ⏳
│  └─ Rule: fix only SPEC-blocking issues; do not add parked features
└─ Close v0.1 ⏳
   └─ Evidence needed: final validation report and no active blocker against Done When
````

Status legend:

* ✅ done
* 🟡 current
* ⛔ blocked
* ⏳ later
* 🅿 parked

## Active Milestone

M2 — Runtime Verification

### Goal

Prove whether the current repo can satisfy the v0.1 SPEC in a real local runtime, and classify any failures without widening scope.

### Why It Matters

Without runtime proof, the repo can still look aligned on paper while hiding install, build, startup, search, fallback, or persistence failures that block v0.1.

### Acceptance Gate

This milestone is complete when:

* Dependency and package-manager state are reported.
* Build or startup commands have been attempted where safe.
* Guest access, dashboard load, search/report flow, fallback behavior, and local persistence have been checked or explicitly marked unknown with reason.
* Failures are classified as setup issues, unknowns, or SPEC-blocking implementation issues.
* No parked features are pulled into scope during verification.

### Evidence Needed

* Report on dependency install state and package scripts.
* Build/startup command results.
* Manual or observed results for guest/dashboard/search/report/fallback/local-state checks.
* A blocker list split into setup issues versus SPEC-blocking issues.

## Current Gate

Pass the Runtime Verification gate.

Must be true before moving forward:

* Verification work is run against the canonical docs, not against stale legacy docs.
* Guest/demo v0.1 scope remains intact.
* Setup problems are not mislabeled as product features.
* New fixes stay out of scope until blockers are classified.

## Next Gate

Stabilization or close decision.

After runtime verification:

* If no SPEC-blocking failures are found, prepare a closeout recommendation for v0.1.
* If SPEC-blocking failures are found, enter M3 and fix only the blockers required by SPEC.

## Blockers

| Blocker                                           | Impact | Needed Decision / Action                                   |
| ------------------------------------------------- | -----: | ---------------------------------------------------------- |
| Current build status unknown                      |   High | Verify during M2 after docs are aligned                    |
| Dependency install state unknown                  |   High | Inspect package manager/lockfile and report before install |
| No lockfile or package-manager baseline           |   High | Choose and document the working package-manager path       |
| Provider API key validity unknown                 | Medium | Treat live data as optional until verified                 |
| Gemini runtime behavior unknown                   | Medium | Verify during M2                                           |
| No Git repo reported in recovery packet           | Medium | Proceed carefully and report file changes explicitly       |

## MAP Parking Lot

Execution-level parked items only. These are inactive.

* [ ] Item: Create `docs/ARCHITECTURE.md`

  * Related area: Documentation
  * Why parked: Not required to lock v0.1 behavior; may be useful after SPEC is stable.
  * Revisit when: Runtime verification exposes architecture ambiguity.
  * Activation rule: Do not activate unless Mission or MAP is patched and approved.

* [ ] Item: Create `docs/DECISIONS.md`

  * Related area: Decision tracking
  * Why parked: Useful later, but current gate is Mission/MAP/SPEC reset only.
  * Revisit when: A durable technical/product decision must be recorded.
  * Activation rule: Do not activate unless Mission or MAP is patched and approved.

* [ ] Item: Runtime build fixes

  * Related area: Implementation
  * Why parked: Current milestone is doc reset, not code repair.
  * Revisit when: M2 Runtime Verification identifies SPEC-blocking failures.
  * Activation rule: Do not activate unless MAP moves to M2/M3 and human approves.

* [ ] Item: Provider reliability improvements

  * Related area: Market data
  * Why parked: Not required for smallest honest v0.1.
  * Revisit when: v0.1 core flow is validated.
  * Activation rule: Do not activate unless Mission or MAP is patched and approved.

## Navigation Rules

* MAP is navigation, not implementation sequencing.
* MAP must not replace `state/PLAN.md`.
* MAP must not expand future versions into detailed backlogs.
* Only the active milestone may expand one level deeper.
* MAP Parking Lot items are not active work.
* If a parked item becomes important, propose a Mission/MAP patch first.
* If MAP conflicts with Mission, Mission wins and Codex must propose a patch.
* Codex must preview mini patches before editing when reconciling docs with repo truth.
* Codex must not move docs to `deprecated/` without first explaining:

  * what the doc is
  * why it is stale/out-of-scope/out-of-standard
  * whether it contains valuable data
  * what will be preserved, if anything
  * exact target path
