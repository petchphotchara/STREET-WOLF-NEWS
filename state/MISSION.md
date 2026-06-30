# Mission

## Project Mission

### North Star

Ship Street Wolf v0.1 as a guest-mode AI market intelligence research assistant that lets a user open the app, browse a market dashboard, search a ticker/topic, and receive a readable AI-assisted report with honest fallback behavior when live data is unavailable.

### Why This Exists

Market news is noisy. Street Wolf exists to help a retail investor or market-curious user quickly see higher-signal market information, understand why selected news matters, and avoid digging through low-value headlines manually.

### Target User

- Primary user: retail investor or market-curious user researching stocks, sectors, macro themes, or crypto.
- Secondary user: developer/operator validating the app’s market-data, AI-summary, fallback, and local-state flows.

### Core Problem

Users need a simple way to turn a market query into a useful research view without pretending the app is a production-grade trading terminal. v0.1 should prove the core dashboard/search/report loop works honestly before expanding into real auth, cloud persistence, or hardened provider reliability.

### Current Version

Current Version: v0.1

v0.1 is the active release target.

### Current Phase

VERIFY

### Active Objective

Run runtime verification against the canonical v0.1 docs and classify any SPEC-blocking issues without expanding scope.

### Done When

This version is done when:

- `state/MISSION.md`, `state/MAP.md`, and `docs/SPEC.md` exist and agree on v0.1 scope.
- The app can be described honestly as a guest-mode/demo-first market intelligence research assistant.
- Guest access, dashboard browsing, search/report flow, local-only saved state, settings/watchlists, and fallback behavior are documented as active v0.1 behavior.
- Firebase auth/database/cache, Google login, Vault cache, provider hardening, deployment, and production-grade live-market claims are explicitly out of scope for v0.1.
- Runtime validation has been performed or clearly listed as the next gate: install/build/run, guest login, dashboard load, search/report flow, fallback/empty/error behavior, and local persistence smoke checks.
- Any stale or conflicting docs have been classified as canonical, reference-only, deprecated, or ignored.
- Codex can continue from these docs without guessing whether v0.1 is a demo, live terminal, or production product.

### Non-Goals for Current Version

- Do not turn Street Wolf v0.1 into a live trading terminal.
- Do not promise real-time or production-grade market-data reliability.
- Do not require real user accounts.
- Do not require real cloud persistence.
- Do not require Firebase auth/database/cache.
- Do not require Google login.
- Do not expand the roadmap into detailed v0.2/v1.0 work.

### Forbidden Scope

Do not do these in v0.1 unless Mission is explicitly patched and approved by the human:

- Rebuild or restore Firebase authentication.
- Rebuild or restore Google login.
- Rebuild or restore Firebase/Firestore cache or “Vault” cache as a required feature.
- Add new market/news providers.
- Convert local-only state into cloud persistence.
- Add backend infrastructure.
- Add payment, portfolio brokerage, trade execution, or account linking.
- Claim the app provides financial advice or trading recommendations.
- Claim the app is production-ready or trading-grade.
- Treat stale docs as source of truth when they conflict with current code or these canonical docs.
- Implement features before Mission/MAP/SPEC alignment is complete.

### Anti-Drift Rules

- Mission controls version boundary and Done When.
- MAP controls milestone navigation only.
- SPEC controls current product behavior only.
- SPEC must not expand scope beyond Mission.
- Future ideas must go to Mission Parking Lot or MAP Parking Lot before becoming active.
- Parking Lot items are remembered but inactive.
- Parking Lot items must not affect current Done When.
- Codex may propose Mission changes, but must not silently change Mission, Done When, Forbidden Scope, or active version scope.
- If a repo file contradicts these docs, Codex must report the conflict and propose a small patch before editing.
- If `deprecated/SYSTEM_MANUAL.md` or another old document contains useful logic, extract or preserve the useful truth; do not let obsolete claims override current canonical docs.
- If an out-of-date document has no remaining value, move it to `deprecated/` only after previewing the proposed move for human approval.

## Current Truth

### Known / Confirmed

- Street Wolf is an AI-assisted market/news intelligence dashboard.
- Current smallest honest v0.1 is guest-mode/demo-first.
- The app appears to have a React/Vite UI shell.
- Guest login/local session behavior exists.
- Dashboard/search/report UI exists.
- Saved articles, watchlists, settings, chat panel, ambiguity modal, and local persistence appear to exist.
- Market/news provider orchestration appears to exist.
- Gemini-assisted query expansion/report synthesis appears to exist.
- Fallback/static data behavior appears to exist.
- Firebase is mocked/disabled for v0.1 truth.
- Google login is not an active v0.1 requirement.
- Firebase/Vault cache is not an active v0.1 requirement.
- Existing docs may contain useful reference material but are not automatically canonical.

### Assumptions

- v0.1 is accepted as a guest/demo investor research assistant.
- Live provider data may work when keys are configured, but v0.1 must remain honest when live data is unavailable.
- Browser localStorage is acceptable for v0.1 saved state.
- Fallback/static behavior is acceptable for demo continuity if clearly disclosed.
- Runtime validation has not yet been proven in the current local environment.

### Unknowns / Risks

- Current build status is unknown.
- Dependency install state is unknown.
- Validity of provider API keys is unknown.
- Gemini end-to-end behavior is unknown until runtime validation.
- Some UI components may have compile/runtime issues not captured by the recovery packet.
- `deprecated/SYSTEM_MANUAL.md` contains useful preserved reference material mixed with stale or overclaimed behavior.
- Some old docs may be stale, out of scope, non-standard, or still contain valuable recoverable product truth.

## Mission Parking Lot

High-level future version candidates only. These are inactive.

- [ ] Idea: Real Firebase auth/database restoration
  - Possible version: v0.2+
  - Why parked: Not required for guest/demo v0.1 and currently conflicts with mocked repo reality.
  - Revisit when: v0.1 core flow is validated and human wants real accounts/persistence.

- [ ] Idea: Google login
  - Possible version: v0.2+
  - Why parked: Current v0.1 uses guest access and does not require account onboarding.
  - Revisit when: real auth is approved.

- [ ] Idea: Real cloud report cache / Vault cache
  - Possible version: v0.2+
  - Why parked: Current cache claims are not active product truth for v0.1.
  - Revisit when: cloud persistence becomes part of an approved version boundary.

- [ ] Idea: Provider hardening and minimum provider contract
  - Possible version: v0.2+
  - Why parked: v0.1 may use live data opportunistically but should not become a provider reliability project.
  - Revisit when: v0.1 runtime flow is stable.

- [ ] Idea: Deployment/ops documentation
  - Possible version: v0.2+
  - Why parked: v0.1 recovery first needs truthful docs and local validation.
  - Revisit when: app builds/runs locally and human wants deployment.

- [ ] Idea: Production market terminal positioning
  - Possible version: v1.0+
  - Why parked: Requires much higher reliability, data accuracy, compliance, and UX bar than v0.1.
  - Revisit when: demo research assistant is already shipped and validated.

## Next Human Decision

Approve runtime verification work in a repo that currently has no lockfile, no dependency install state, and no Git history available in this folder.

## Next Agent Action

Codex should perform M2 runtime verification: inspect install state, choose the package manager convention for this repo, install dependencies if approved, run build or startup checks, and classify failures as setup issues or SPEC-blocking issues.

## Read First

1. `state/MISSION.md`
2. `state/MAP.md`
3. `docs/SPEC.md`
4. `deprecated/SYSTEM_MANUAL.md`
5. `README.md`
6. `package.json`
7. `App.tsx`
8. `hooks/useAuth.ts`
9. `hooks/useMarketEngine.ts`
10. `services/firebase.ts`
11. `services/cacheService.ts`
12. `services/configService.ts`
13. `services/marketService.ts`
14. `services/geminiService.ts`
15. `services/fallbackData.ts`
