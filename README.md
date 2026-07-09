# Street Wolf

Street Wolf is a guest-mode AI market intelligence research assistant.

v0.1 is closed as a small, honest research tool: dashboard browse, ticker/topic search, AI-assisted report generation when available, and clear fallback behavior when live data or AI fails.

## Canonical Docs

Read these in order:

1. `state/MISSION.md` - release boundary, Done When, forbidden scope
2. `state/MAP.md` - current milestone, gate, blockers, next step
3. `docs/SPEC.md` - active v0.1 product behavior

## Legacy Docs

- `deprecated/SYSTEM_MANUAL.md` is preserved as reference-only material.
- It contains useful implementation notes, but it is not a source of truth and may overclaim Firebase/Vault behavior.

## Current v0.1 Truth

- Guest mode is the active access path.
- Dashboard, search/report flow, settings, watchlists, saved items, and local persistence are in scope.
- Firebase auth/database/cache and Google login are not active v0.1 requirements.
- Live provider data and Gemini are opportunistic integrations, not guaranteed production-grade services.

## Run Locally

Prerequisite: Node.js

1. Install dependencies: `npm install`
2. Configure keys as needed:
   `GEMINI_API_KEY` in `.env.local`
   optional provider keys through runtime env or `API.env`
3. Start the app: `npm run dev`

## Release Status

- v0.1 is closed. M2 runtime verification passed; M3 was not opened because no confirmed SPEC blocker was found.
- Guest session, settings, and watchlist local persistence were verified through a save-and-reload smoke test.
- Saved-article persistence remains unproven when no provider-backed article is available; this is recorded in `state/VALIDATION_REPORT.md` and is not a v0.1 blocker.
- Residual Gemini key noise, duplicate React keys, missing favicon, and logo-fetch errors remain non-blocking deferred polish.
