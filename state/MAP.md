# Project MAP

## Project GPS

### Current Position

Current Version: v0.1 (closed)
Current Milestone: v0.1 Closeout complete
Current Gate: Closed
Next Gate: None; new work requires a new approved version objective

The canonical docs and runtime evidence are aligned. M3 was skipped because no confirmed SPEC blocker existed, and v0.1 is closed.

### Version Path

- v0.1 — Closed release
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

- Phase: CLOSED
- Active Milestone: v0.1 Closeout complete
- Active Task / Gate: Preserve closed scope and evidence
- Next Gate: None

## Critical Path

The shortest path to current Done When:

1. M0 — Recovery Audit identifies repo reality, doc conflicts, and smallest shippable slice.
2. M1 — Canonical Doc Reset locks Mission/MAP/SPEC and doc hierarchy.
3. M2 — Runtime Verification proves install/build/run and core v0.1 workflows.
4. M3 — v0.1 Stabilization fixes only blockers required by SPEC when blockers exist.
5. Close — v0.1 closed with durable validation evidence.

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
├─ M2 Runtime Verification ✅
│  └─ Evidence: build/startup/guest/dashboard/search/fallback checks captured in `state/VALIDATION_REPORT.md`
├─ M3 v0.1 Stabilization skipped
│  └─ Rule: no confirmed SPEC-blocking defects were found, so no blocker-fix code scope was opened
└─ Close v0.1 ✅
   └─ Evidence: final validation report, settings persistence smoke, watchlist persistence smoke, and passing production build
````

Status legend:

* ✅ done
* 🟡 current
* ⛔ blocked
* ⏳ later
* 🅿 parked

## Active Milestone

v0.1 Closeout complete

### Goal

Keep the closed v0.1 boundary and evidence intact.

### Why It Matters

Closed release state prevents residual polish items from being mislabeled as required v0.1 work.

### Acceptance Gate

This milestone is complete when:

* The M2 runtime evidence is recorded durably.
* The blocker list clearly shows whether any confirmed SPEC blocker remains.
* M3 is either justified by a real blocker or explicitly skipped.
* The remaining unknown and non-blocking defects are recorded without reopening scope.

### Evidence Needed

* `state/VALIDATION_REPORT.md`
* Final build/startup status
* Pass/setup/non-blocking/unknown classification for each runtime area
* A close recommendation tied to current Mission/SPEC

## Current Gate

Closed.

Must be true before moving forward:

* Runtime evidence is captured durably and tied to the canonical docs.
* Guest/demo v0.1 scope remains intact.
* Setup problems and non-blocking defects are not mislabeled as release blockers.
* New fixes stay out of scope unless a real SPEC blocker appears.

## Next Gate

No active gate.

If a real SPEC blocker is discovered later, reopen M3 narrowly for that blocker only.

## Blockers

| Blocker                                           | Impact | Needed Decision / Action                                   |
| ------------------------------------------------- | -----: | ---------------------------------------------------------- |
| Saved-article persistence remains unverified | Low | Keep as documented unknown unless a provider-backed article is available for a future bounded smoke |
| Invalid Gemini runtime key causes noisy failures | Low | Treat as setup issue, not a v0.1 blocker                   |
| Duplicate React keys and asset-logo fetch errors remain | Low | Leave as non-blocking unless the human wants polish work   |

## MAP Parking Lot

Execution-level parked items only. These are inactive.

* [ ] Item: Create `docs/ARCHITECTURE.md`

  * Related area: Documentation
  * Why parked: Not required to lock v0.1 behavior; may be useful after SPEC is stable.
  * Revisit when: Runtime verification exposes architecture ambiguity.
  * Activation rule: Do not activate unless Mission or MAP is patched and approved.

* [ ] Item: Create `docs/DECISIONS.md`

  * Related area: Decision tracking
  * Why parked: Useful later, but the current gate is close confirmation, not documentation expansion.
  * Revisit when: A durable technical/product decision must be recorded.
  * Activation rule: Do not activate unless Mission or MAP is patched and approved.

* [ ] Item: Runtime build fixes

  * Related area: Implementation
  * Why parked: v0.1 is closed; residual implementation polish is not release work.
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
