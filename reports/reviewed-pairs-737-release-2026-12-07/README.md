# Reviewed-pair release — 7 December 2026

Updates the app from 497 to **737 reviewed pairs**, including 735 known grades,
two unknown grades and **349 positive weights**. Adds the 240 new MX04–MX07
reviews, including 86 norm-backed positive weights. This implements the user's
request to update the app with the current reviewed pairs for playtesting.

The fixed model, geometry, native scorer and score formula are unchanged.
The application score identity is `combined-swow-monotone-target-norm-v3`;
`live-combined-cleverness-v3` and versioned asset URLs prevent stale report reuse.
Existing byte-preserving storage upgrades retain routes, personal best records,
stroke achievements and history; Cleverness recalculates when a hole is visited.
Tests use isolated storage and browser profiles.

All accepted user grades take precedence. STONE–THROW changes from 3 to 2,
with its inherited recognition strength retained and grade factor reduced.
The other 496 existing live weights remain exact. CHIP–OFF stays 3. All seven
permanent locks are 2. Returned model answers remain immutable; source hashes,
editorial decisions and earlier review flags are preserved separately.

New weights use the established grade factors 0/.125/.25/.5/1 times
`max(0, 2*beta11_mean - 1)`, requiring exact direct recognition norms and at least
eight respondents. Unresolved flags, name/unstated-word readings, missing norms
and unknown grades stay neutral. Recognition evidence cannot assign a grade.

This is a Cleverness release. Contact/arrival permissions, finishing rules,
thresholds, raw vectors, hole definitions/order and gameplay remain unchanged.
The frozen 217-entry arrival source/138 eligible pairs are retained. Rechecked
arrival certification has identical outcomes, with cache-only input hash updates.

`catalogue.json` freezes compiled grades and weights; `source-reviewed-catalogue.json`
retains the full research handoff. `review-provenance/` archives exact MX04–MX07
returned JSON and editorial decisions, verified in `provenance-verification.json`.
`build.json`, `cache-verification.json`, `replay-monotonicity.json`,
`regressions.json` and `browser/results.json` record the release checks.
The 13 observed-route comparisons cover 15 newly weighted links plus the demoted
pair. Additions are tested independently for monotonicity; the accepted demotion
may lower a score. Strategy, stroke factors, native anchors and ceilings stay fixed.

The latest thirty holes also have fresh strict authoring receipts under the new
source hashes. Every complete result matches its original receipt exactly;
original receipts, definitions and certificates are preserved.

All **185 deployment regressions passed**, including successful rechecks after
the two conservative source-hash invalidations. Desktop and iPhone-emulated
browser runs passed finishing, report persistence/reload and best-route reopening.
