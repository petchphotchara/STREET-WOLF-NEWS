# SPEC

## Product Specification

### Product Overview

Street Wolf v0.1 is a guest-mode AI market intelligence research assistant.

It provides a market dashboard, search/report flow, local-only saved state, configurable settings/watchlists, and fallback behavior when live data or AI flows are unavailable. It may use live market/news providers and Gemini when configured, but v0.1 must not claim production-grade live reliability.

### In Scope

Current version behavior only:

- Guest-mode app access.
- Dashboard view with market widgets/news-style intelligence cards as currently implemented.
- User search for ticker, crypto, company, sector, macro theme, or natural-language market topic.
- Basic intent handling for ticker-like vs general/ambiguous searches.
- Ambiguity modal or user-facing clarification flow when the system cannot safely resolve a query.
- Market/news fetching through currently implemented provider logic when keys/runtime allow.
- Gemini-assisted query expansion and report synthesis when key/runtime allow.
- Fallback/static data behavior when live providers fail.
- User-facing warning/error/empty states for disrupted live feed, empty results, or AI failure.
- Report view with AI-assisted summary/news interpretation when available.
- Local-only saved articles, watchlists, settings, and guest session persistence.
- Settings that tune existing behavior only where already implemented.
- Manual env/key setup as an operational requirement, not product scope expansion.

### Out of Scope

These are not v0.1 requirements:

- Real Firebase authentication.
- Google login.
- Real Firebase/Firestore database persistence.
- Real Firebase/Firestore report cache.
- Required “Vault” cache behavior.
- Backend infrastructure.
- Cloud user accounts.
- Production deployment.
- New provider integrations.
- Provider hardening beyond current implemented behavior.
- Real-time trading terminal behavior.
- Financial advice, trade execution, broker integration, portfolio management, or account linking.
- Guaranteed live/current/complete market data.
- Compliance-grade auditability.
- Paid subscription, billing, or user management.
- Future roadmap features not required by current Mission.

### Users

| Actor | Goal |
|---|---|
| Guest user | Open the app, browse dashboard information, search a market topic, and read a useful report without creating an account. |
| Developer/operator | Verify that v0.1 behavior matches repo reality and does not overclaim disabled systems. |
| Future maintainer | Use Mission/MAP/SPEC to avoid reintroducing stale Firebase/cache/live-terminal scope accidentally. |

### Core Workflows

#### Workflow 1 — Guest access

```text
User opens app
  ↓
User chooses guest access / guest session is restored
  ↓
App enters main dashboard
  ↓
User can browse dashboard, search, adjust settings, or manage local saved state
````

#### Workflow 2 — Dashboard browse

```text
Guest user enters dashboard
  ↓
App attempts to load market/news/dashboard data through current implemented services
  ↓
If live data works, dashboard displays live/provider-backed information
  ↓
If live data fails, dashboard displays fallback/static data with honest disruption state where implemented
```

#### Workflow 3 — Search and report

```text
User enters ticker/topic/search term
  ↓
System classifies intent as specific ticker/asset or general/ambiguous query
  ↓
If ambiguous, system asks user to clarify
  ↓
System fetches market/news data when available
  ↓
System uses Gemini for query expansion/report synthesis when available
  ↓
System displays report, ranked items, summary, or fallback/error state
```

#### Workflow 4 — Local saved state

```text
User saves item, edits watchlist, or changes settings
  ↓
System stores state locally in browser storage
  ↓
User returns in same browser context
  ↓
State is restored if localStorage remains available
```

### Functional Requirements

#### FR1 — Guest-mode access

Description:

* The app must allow a user to use v0.1 without creating an account.
* Guest mode is the canonical v0.1 access path.

Acceptance criteria:

* Given a new user opens the app, when they choose guest access, then they can enter the main app.
* Given the app is in guest mode, when the user logs out or clears guest session state, then guest session behavior resets according to current implementation.
* The UI must not imply that Google login or real Firebase auth is required for v0.1.

Validation:

* Manual browser smoke test.
* Inspect `hooks/useAuth.ts` behavior.
* Confirm no SPEC wording requires real auth.

#### FR2 — Dashboard display

Description:

* The app must show a usable dashboard view for a guest user.
* Dashboard data may be live/provider-backed or fallback/static depending on runtime conditions.

Acceptance criteria:

* Given a guest user enters the app, when the dashboard loads, then market/news/dashboard sections render without requiring user auth.
* Given live providers fail or keys are missing, when fallback behavior is triggered, then the app should avoid crashing and show fallback/disrupted/empty state according to current implementation.
* Dashboard wording must not guarantee live/current data unless verified at runtime.

Validation:

* Manual dashboard load.
* Provider-failure/fallback observation where feasible.
* Inspect dashboard and market service behavior.

#### FR3 — Search input and intent handling

Description:

* The app must accept a market query such as a ticker, company, crypto asset, sector, macro theme, or natural-language topic.
* The app should avoid unsafe false positives for short or ambiguous terms.

Acceptance criteria:

* Given a ticker-like query such as `NVDA` or `AAPL`, when the user searches, then the app treats it as a specific market query where current implementation supports that.
* Given a short or ambiguous query such as `AI`, `F`, `N`, or `Apple`, when ambiguity is detected, then the app should clarify or route through general query handling according to current implementation.
* The app must not silently claim certainty when intent is ambiguous.

Validation:

* Manual search tests with at least:

  * one ticker-like query
  * one general topic
  * one ambiguous query
* Inspect `hooks/useMarketEngine.ts` and Gemini expansion/ambiguity behavior.

#### FR4 — Market/news fetch and filtering

Description:

* The app should use currently implemented provider orchestration to fetch market/news data when runtime keys and provider availability allow.
* The app should filter obvious low-signal noise where current implementation supports it.

Acceptance criteria:

* Given provider keys/runtime are valid, when a query runs, then the app attempts to fetch relevant market/news data.
* Given provider calls fail or timeout, when fallback behavior exists, then the app should use fallback/static behavior instead of crashing.
* The SPEC must not require new providers or stronger reliability than currently implemented.

Validation:

* Inspect `services/configService.ts`, `services/marketService.ts`, and `services/fallbackData.ts`.
* Runtime test with configured keys if available.
* Runtime test or simulated observation for provider failure if feasible.

#### FR5 — Gemini-assisted expansion and report synthesis

Description:

* The app may use Gemini for query expansion, ambiguity handling, live-search fallback, chat/session behavior, and report synthesis where currently implemented and configured.
* Gemini is an active integration path, but v0.1 must handle missing/failing Gemini honestly.

Acceptance criteria:

* Given Gemini key/runtime are valid, when a query needs expansion or report synthesis, then the app attempts Gemini-assisted behavior.
* Given Gemini fails or returns unusable output, when recovery logic exists, then the app should show fallback/raw/error behavior rather than crash.
* The app must not require Gemini to always succeed for basic fallback/demo continuity unless Codex verifies that this is the actual current behavior.

Validation:

* Inspect `services/geminiService.ts`.
* Manual test with one query that uses AI synthesis.
* Observe AI failure fallback if feasible.

#### FR6 — Report display

Description:

* The app must display a readable result after search when enough data or fallback information exists.
* Reports should focus on market research context, not financial advice.

Acceptance criteria:

* Given a successful search, when processing completes, then the user sees a report/result view.
* Report output may include summary, ranked news, “what/why/watch” style framing, or equivalent current UI behavior.
* Report language must not instruct the user to buy/sell/hold or imply professional financial advice.

Validation:

* Manual search/report flow.
* Inspect `components/ReportView.tsx` and report-related state flow.

#### FR7 — Local-only saved state

Description:

* Saved items, watchlists, settings, and guest session state are local-only for v0.1.

Acceptance criteria:

* Given a guest user saves an item or changes a setting, when they remain in the same browser context, then local state should persist according to current implementation.
* Given the user switches browser/device or clears localStorage, then v0.1 does not guarantee persistence.
* The app and docs must not claim cloud sync or account-based persistence for v0.1.

Validation:

* Manual localStorage persistence test.
* Inspect `services/settingsService.ts` and local saved/watchlist behavior.

#### FR8 — Settings behavior

Description:

* The app may expose settings for data strategy, scoring weights, thresholds, fetch limits, or similar behavior already implemented.
* Settings must tune existing behavior only.

Acceptance criteria:

* Given settings UI exists, when a user changes supported settings, then the app applies or stores them according to current implementation.
* Settings must not imply unavailable backend, Firebase, or production system behavior.
* “Flush cache” or similar wording must be checked against actual cache behavior and corrected if overclaiming.

Validation:

* Manual settings test.
* Inspect settings service and settings UI behavior.

#### FR9 — Error, empty, and fallback states

Description:

* The app must handle common failure paths gracefully enough for demo use.

Acceptance criteria:

* Given provider/API failure, then the app should show fallback/disrupted/empty state rather than crash.
* Given Gemini failure or malformed AI output, then the app should show raw/fallback/error behavior where implemented.
* Given a query returns no meaningful data, then the app should show a no-results/empty state rather than breaking.

Validation:

* Manual tests where feasible.
* Inspect error handling in market/Gemini/dashboard/report flows.

#### FR10 — Documentation truth boundary

Description:

* Mission/MAP/SPEC are the canonical v0.1 docs.
* Older docs may be reference-only, stale, deprecated, or ignored.

Acceptance criteria:

* Given an older doc claims Firebase/Vault/Google login are active, when it conflicts with current Mission/SPEC, then Mission/SPEC win.
* Given old docs contain valuable logic, when Codex proposes cleanup, then useful information should be extracted or preserved before deprecation.
* Given an old doc has no valuable remaining content, Codex may propose moving it to `deprecated/`, but must preview before editing.

Validation:

* Doc inventory and classification report.
* No silent deprecation or deletion.

## Inputs

| Input                      | Source                           |      Required? | Notes                                                                                     |
| -------------------------- | -------------------------------- | -------------: | ----------------------------------------------------------------------------------------- |
| Search query               | User UI                          |            Yes | Ticker, company, crypto, sector, macro theme, or natural-language topic.                  |
| Guest login action/session | User/browser localStorage        |            Yes | Canonical v0.1 access path.                                                               |
| Provider API keys          | Env / `API.env` / runtime config |             No | Needed only for live provider behavior; not guaranteed for v0.1 demo continuity.          |
| Gemini API key             | Env / runtime config             | No/Conditional | Needed for Gemini-assisted behavior; fallback/error behavior should be honest if missing. |
| Settings                   | User UI/localStorage             |             No | Tune current implemented behavior only.                                                   |
| Saved articles/watchlists  | User UI/localStorage             |             No | Local-only persistence.                                                                   |
| Fallback/static data       | App code                         |    Conditional | Used when live providers fail or are unavailable.                                         |

## Outputs

| Output                     | Format               | Consumer           | Notes                                                      |
| -------------------------- | -------------------- | ------------------ | ---------------------------------------------------------- |
| Dashboard                  | UI                   | Guest user         | May be live/provider-backed or fallback/static.            |
| Market/news cards          | UI                   | Guest user         | Should avoid overclaiming freshness when fallback is used. |
| Ambiguity prompt/modal     | UI                   | Guest user         | Used when query intent is unclear.                         |
| Search report              | UI                   | Guest user         | AI-assisted when available; fallback/raw behavior allowed. |
| Error/fallback/empty state | UI                   | Guest user         | Must avoid crashes and misleading confidence.              |
| Local saved state          | localStorage/browser | App/user           | Not cloud synced.                                          |
| Console logs               | Browser console      | Developer/operator | Useful for debugging only; not product output.             |

## Business / Product Rules

* v0.1 is a research/demo assistant, not a trading terminal.
* v0.1 must not provide financial advice.
* Live data is opportunistic unless runtime validation proves otherwise.
* Fallback/static data must not be presented as guaranteed current live data.
* Guest mode is the active access path.
* Browser localStorage is the only guaranteed persistence layer for v0.1.
* Firebase auth/database/cache are not v0.1 requirements.
* Google login is not a v0.1 requirement.
* Old docs are not canonical if they conflict with Mission/MAP/SPEC.
* New feature ideas must not enter SPEC unless Mission/MAP are patched and approved.

## Edge Cases

| Case                                       | Expected Behavior                                                                      |
| ------------------------------------------ | -------------------------------------------------------------------------------------- |
| Missing provider keys                      | App still runs where possible; live data may fail; fallback/error state should appear. |
| Provider timeout/failure                   | App uses fallback/static behavior or shows disruption/empty state.                     |
| Missing Gemini key                         | Gemini-assisted features may fail or be unavailable; app should avoid crashing.        |
| Gemini returns malformed JSON              | Recovery/fallback/raw behavior should be used where implemented.                       |
| Ambiguous query such as `Apple`            | App should ask clarification or route safely according to current implementation.      |
| Very short query such as `F`, `N`, or `AI` | App should avoid unsafe ticker assumption unless current logic supports it safely.     |
| Empty search results                       | App shows empty/no-significant-signals style state rather than crash.                  |
| localStorage unavailable/cleared           | Local saved state/session/settings may be lost; cloud recovery is not expected.        |
| Old doc says Firebase/Vault is active      | Treat as stale unless current code verifies active behavior.                           |
| Fallback data is date-stale                | App/docs must not claim fallback output is current live market truth.                  |

## Error Handling

| Error                    | User/System Response                                                 |
| ------------------------ | -------------------------------------------------------------------- |
| Provider API failure     | Show fallback/disrupted/empty state where implemented; do not crash. |
| Provider keys missing    | Warn/log where implemented; continue with fallback where possible.   |
| Gemini failure           | Show fallback/raw/error behavior where implemented.                  |
| Ambiguous search         | Pause or clarify before report generation where implemented.         |
| No results               | Show empty state instead of breaking UI.                             |
| Local storage failure    | App may lose persistence; should not claim cloud persistence.        |
| Firebase unavailable     | App must not block v0.1 guest mode on Firebase.                      |
| Google login unavailable | App must not make Google login required for v0.1.                    |

## Validation Plan

Minimum proof that this SPEC is satisfied:

Close status (2026-07-10): v0.1 is closed. Build, startup, guest/dashboard/search/fallback flows, guest-session persistence, settings persistence, and watchlist persistence have runtime evidence in `state/VALIDATION_REPORT.md`. Saved-article persistence remains an explicitly documented unknown because no provider-backed article was available to bookmark during the close smoke.

1. Documentation validation

   * Confirm `state/MISSION.md`, `state/MAP.md`, and `docs/SPEC.md` exist.
   * Confirm Mission, MAP, and SPEC agree on v0.1 scope.
   * Confirm SPEC has no Parking Lot section.
   * Confirm Firebase auth/cache, Google login, Vault cache, and production live-terminal behavior are out of scope.

2. Repo/doc hygiene validation

   * Inspect old docs and classify them as canonical, reference-only, stale/out-of-date, out-of-scope, out-of-standard, ignore, or deprecated candidate.
   * Preserve useful content before proposing deprecation.
   * Preview any doc move/edit before applying.

3. Runtime validation

   * Inspect package scripts.
   * Install dependencies only if human approves or repo workflow clearly expects it.
   * Run available build/test/lint commands only when safe.
   * Start app locally if possible.
   * Verify guest access.
   * Verify dashboard load.
   * Verify at least one ticker-like search.
   * Verify at least one general/ambiguous search.
   * Verify report display.
   * Verify fallback/empty/error behavior where feasible.
   * Verify local settings/watchlist/saved state behavior.

4. Evidence report

   * Codex must report commands/manual checks run.
   * Codex must report pass/fail/unknown for each validation area.
   * Codex must report whether failures are doc mismatch, runtime setup issue, or SPEC-blocking implementation issue.

## Open Questions

* Saved-article persistence has not been manually exercised against a provider-backed article.
* Which old docs contain valuable recoverable product truth?
* Does `deprecated/SYSTEM_MANUAL.md` still need a smaller extracted reference summary after v0.1 closeout?

## Constraints

* Do not inspect or expose secret values from `.env`, `.env.local`, or `API.env`.
* Do not implement features during doc reset.
* Do not move or delete documents without preview and approval.
* Do not use stale docs to expand active v0.1 scope.
* Keep future versions shallow.
* Keep SPEC limited to current active v0.1 behavior.
* Treat financial content as research context, not advice.

## Risks and Assumptions

### Risks

* The app may not currently build.
* Live data may fail due to missing/invalid provider keys.
* Gemini may fail due to missing/invalid key or malformed output.
* Older docs may mislead Codex into rebuilding Firebase/cache too early.
* Fallback data may look like live data unless warnings/wording are clear.
* No Git repo or weak version-control state increases patch risk.

### Assumptions

* Human accepts v0.1 as guest/demo-first.
* Local-only persistence is acceptable for v0.1.
* Fallback behavior is acceptable if honest.
* Firebase/auth/cache can wait until a later version.
* Runtime verification comes after canonical docs are trusted.

## Codex Implementation Notes

* Read Mission first, MAP second, SPEC third.
* Do not implement from `deprecated/SYSTEM_MANUAL.md` directly if it conflicts with Mission/MAP/SPEC.
* Treat `deprecated/SYSTEM_MANUAL.md` as useful reference, not canonical truth.
* If code reality disagrees with these docs, preview a mini patch before editing.
* Mini patches are allowed only after preview and approval.
* During doc reset, prefer doc alignment over code changes.
* During runtime verification, report unknowns instead of silently expanding scope.
* Any behavior that changes user-visible product scope requires Mission/MAP patch approval first.
* SPEC must not get a Parking Lot section.
* If a future idea appears while working, put it in Mission Parking Lot or MAP Parking Lot, not SPEC.
