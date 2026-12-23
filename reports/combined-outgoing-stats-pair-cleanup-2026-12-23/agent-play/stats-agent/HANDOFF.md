# Combined candidate: stats agent verification

Runtime: `/tmp/wg-combined-outgoing-stats-pairs-20261223`, normal admin entry at `http://127.0.0.1:8798/escape-velocity/?admin=1`.

Completed all 18 assigned admin-review holes #841–858 by selecting the normal picker and typing each route in isolated Chrome. Every route won, produced the current worker score, and has its actual dogleg landing, full saved events/state and screenshot. All actual routes/strokes/landings exactly match the final-data native preflight. These are offline review witnesses, not public approvals or example-route additions. No source, grade, pair, threshold or hole edits were made.

Frozen identities verified: `frequency-phrases-v17`; pair catalogue `8c34ee5c8b0a2b2369d5331196ddf68346f1e911067632944626fe8dcbde72c3`; `combined-swow-monotone-target-norm-v18`; scorer hash `19d95e393d1e9a38024474d7ef08cfc07d6f68925d2cb82fb499df9836c1a904`. App/engine/contact/scorer file hashes remained unchanged throughout play.

Files:

- `verification.json`: 18-hole integrity receipt and exact source hashes.
- `ACTUAL_PLAY.md` / `actual-play-summary.json`: actual routes, permanent IDs, dogleg landings, strokes and worker scores.
- `SEMANTIC_REVIEW.md`: specific route meanings and limitations. CAMP→CARE (#853) is a broad caretaking association, recorded honestly as review-only; other weak beam witnesses were replaced with natural alternatives (notably #848 and #857).
- `final-browser/play-evidence.json`: complete typed submissions, archived states/events/reports, screenshot paths and all console errors.
- `final-browser/agent-play-export.json`: exportable `play.journeys` for these 18 actual plays.
- `final-browser/archive-records.json`: raw temporary-profile archive snapshot.
- `final-browser/841-attempt-1.png` through `858-attempt-1.png`: inspected won-state screenshots.
- `native-preflight.json`, `native-tested-plans.json`, `browser-play-plan.json`: native planning evidence and final typed plan. Native-only unsuccessful alternatives are not claimed as browser plays.

The raw browser console has 36 identical SVG NaN/-Infinity viewBox warnings (two per played hole), no other console errors and zero JavaScript page errors. The coordinator independently reproduced the same warnings on published baseline 696ec356; all final screenshots render normally. Do not describe this run as console-clean or collapse the 36 warnings into two. The final read-only DOM map and all SVG viewBoxes are finite.

Stats checks on this combined runtime passed:

- `node tests/test_personal_completed_ui.mjs`
- `node tests/test_personal_daily.mjs`
- `node tests/test_admin_ui_work.mjs`
- Desktop and iPhone 13-emulated normal public entry: empty/opening/unfinished cards hidden with zero height; actual first finish reveals Your stats and one Recent finishes row; no alternate view; zero page errors. Receipt/screenshots/helper: `ui-checks/results.json`, `desktop.png`, `mobile.png`, `check.mjs`.
- Authorized read-only reopen of the same generated profile after all 18 plays: actual admin policy counts 18 eligible completions, recent list is exactly #858–850 (nine), averages 4.2 strokes and 79 Cleverness match all 18 worker reports. All SVG viewBoxes finite after the 38,128-word model is ready. Archived submitted histories remained identical and no new shot/approval was entered. Machine receipt `ui-checks/post-play-stats.json`; screenshot `ui-checks/post-play-stats.png`; helper `ui-checks/post-play-stats.mjs`.

Both temporary browser runs have closed. No personal browser profile, physical iPhone Safari, public deployment or rollback browser test was used here. The only remaining long-running process owned by this agent is the earlier optional stats-only local preview server on port 8806; it is not the final combined preview.
