# Hybrid arrival-finishing release — 2 December 2026

Prepared from the latest published main branch in an isolated release checkout. The selective browser cleanup runs once when this release is opened; tests use temporary profiles and isolated stores only. Unrelated unpublished prototypes, visual changes and research edits are excluded.

## Behavior

- Standard candidate M is the maximum actual scoring-word/flag cosine among every legal one-shot dogleg arrival. Reject the whole triple at M >= 0.50; otherwise fix T = max(0.40, M + 0.01), full precision.
- `hybrid-arrival-v2` stores T in the engine state, with after:0. The legacy strong-arrival-v1 still replays at 0.32.
- Only arrival finishing changes. Subsequent second-leg finishing, contact, span adjustment and scoped deferred-finish recovery remain intact.
- Current public and admin-standard selection accept only certified definitions. Existing archived definitions/IDs stay unchanged. Custom standard authoring uses the worker evaluator; unrelated prototypes remain separate.
- Invalid live routes/results and scores are pruned. A valid alternative route can replace an invalid best. Valid scores stay until revisit, when the existing Cleverness pipeline refreshes them under unchanged formula identity. Migration commits to a new storage batch atomically; old tabs cannot merge invalid results back into that active batch.

## Complete catalogue results

All **1,454 archived definitions** were audited, with **1,427 eligible**. The old public collection had **765** holes; **19** fail and **746 remain**. The entry hole and surviving relative order are preserved. `withdrawals.json` uses **previous** app numbers, since curation renumbers later holes. No previously withdrawn hole is automatically republished.

`static/hybrid-arrival-catalogue.mjs` binds certificates to rule sources, current input/contact/spelling data and actual model/config/vocabulary/vector/hub bytes. Public settings carry each exact threshold. The browser cheaply checks certificate consistency and the loaded model identity; it does not scan the vocabulary at startup.

## Validation

- New `test_hybrid_arrival`, `test_hybrid_migration` and `test_hybrid_collection` checks pass.
- Complete `node scripts/build-hybrid-arrival.mjs --check` passes: **746 public holes**, exact bindings/assigned rules and zero direct albatrosses.
- **166 of 166** release regression scripts pass, including the landscape test using the published research fixture. The earlier mismatch belonged to unrelated unpublished local research edits, which are not part of this release. See `deploy-regressions.json` and `deployment-preparation.json`.
- Temporary-profile Chrome verifies actual IndexedDB migration, invalid route and failing-hole cleanup, retention of an 84-point valid score until visit, real worker recalculation on visit, persistence across reload, desktop scroll stability and mobile focus/blur/navigation. See `browser-checks.json` and screenshots. Mobile checks are emulation, not a physical iPhone.
- `git diff --check` passes. Retained-score, durable-results and admin-UI regressions were rerun after final migration changes.

The clean release preserves the existing published research scripts and fixtures. GitHub Pages reruns the complete regression and exhaustive hybrid eligibility gate before publishing.

## Entry points and handoff

- Engine mechanics: `static/hybrid-arrival-policy.mjs`, `static/engine.mjs`.
- Authoritative authoring/verification: `static/hybrid-arrival-evaluator.mjs`, `scripts/check-hybrid-hole.mjs`, `scripts/build-hybrid-arrival.mjs`.
- Current views: `static/hybrid-arrival-collection.mjs`, public manifest and admin ordering.
- Selective migration: `static/hybrid-arrival-migration.mjs`; existing visit-time score refresh in `static/app.js` and `DailyGame.recordRetainedReport()`.
- Mandatory editorial gate: `LEVEL_DESIGN.md`; release backstop: `.github/workflows/pages.yml`.
- Copy-paste messages: `HANDOFF-HOLE-GENERATION.md`, `HANDOFF-CLEVERNESS.md`.

Normal certificate rebuilds use the current curated view and all current archive definitions. `--initial` exists only to reproduce this rollout's frozen pre-release view; later generation must not use it. `initial-public-ids.json` preserves this first release's 746-hole selection for historical tests without freezing future curation.

The reusable browser script accepts `PLAYWRIGHT_MODULE` and `CHROME_EXECUTABLE` and `HYBRID_TEST_URL` (default local port 8781). It always launches a fresh temporary profile. No test should run the migration against the user's real browser storage.
