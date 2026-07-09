# Street Wolf v0.1 Validation Report

Date: 2026-07-10
Scope: v0.1 runtime reconstruction, close-gate evidence, and bounded persistence smoke
Decision summary: No confirmed SPEC-blocking defects were found. M3 was skipped and v0.1 is closed.

## Commands And Checks Run

- `npm run build`
- Local startup check at `http://127.0.0.1:3002`
- Browser smoke for:
  - guest login
  - guest-session restore after reload
  - dashboard load
  - ticker-like search with `NVDA`
  - general query fallback with `AI`
  - ambiguity flow with `Apple`
  - settings save and reload (`65` to `66` strictness value)
  - watchlist creation and reload (`Closeout Smoke` list)

## Validation Matrix

| Area | Result | Evidence | Classification |
| --- | --- | --- | --- |
| Dependency and package-manager state | pass | `package-lock.json`, `node_modules`, and working `npm` scripts were present | pass |
| Build result | pass | `npm run build` completed successfully | pass |
| Startup result | pass | Vite app served successfully at `http://127.0.0.1:5173` | pass |
| Guest access | pass | Guest login worked and restored a guest session on reload | pass |
| Dashboard load | pass | Dashboard rendered for guest mode and continued with fallback-style values | pass |
| Ticker search and report | pass | `NVDA` produced a report view with no-signal fallback instead of a crash | pass |
| General query behavior | pass | `AI` degraded to a no-signal result instead of crashing | pass |
| Ambiguity flow | pass | `Apple` opened the local ambiguity modal with explicit options | pass |
| Provider/Gemini failure behavior | pass with residual noise | Invalid Gemini key produced repeated `400 API_KEY_INVALID` responses, but the app degraded without crashing | non-blocking defect |
| Empty/fallback/error behavior | pass | Empty/no-signal states rendered in dashboard/search flows | pass |
| Guest-session persistence | pass | Guest session restored after reload in the same browser context | pass |
| Settings persistence | pass | Changed the strictness value from `65` to `66`, saved through the UI, reloaded, and observed `66` restored | pass |
| Watchlist persistence | pass | Created `Closeout Smoke`, reloaded the same browser context, and observed the list restored | pass |
| Saved-article persistence | unknown | No provider-backed article was available to bookmark during the close smoke | unknown |
| Browser console/runtime errors | pass with residual noise | Repeated Gemini failures, duplicate React keys, missing `favicon.ico`, and Clearbit logo failure were observed without blocking v0.1 workflows | non-blocking defect |

## Non-Blocking Defects

- Repeated Gemini 400 errors create noisy console and network activity when the runtime key is invalid.
- Duplicate React child keys appear during search-status rendering.
- `favicon.ico` is missing.
- At least one Clearbit logo request fails for asset branding.

## Setup Issues

- The current runtime Gemini key path is invalid.

## Confirmed SPEC-Blocking Defects

- None

## Close Decision

- v0.1 closed on 2026-07-10.
- M3 implementation was skipped because no confirmed SPEC blocker existed.
- Keep the saved-article persistence unknown and all residual non-blocking defects out of scope unless a future version explicitly activates them.
