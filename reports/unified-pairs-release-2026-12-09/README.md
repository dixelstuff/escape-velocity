# Unified recognised-pair release — 9 December 2026

The full release gates pass. Andrew authorised publication after final checks, including his explicit hole/pair removals. No grading run was launched. Deployment status and live verification are recorded in the working workspace handoff after publication.

Release checkout: `/private/tmp/word-golf-unified-pairs-release-20261209`, branch `codex/unified-pairs-20261209`. Baseline/rollback reference: `1db2378a895fc2e8d67400691a4ed9abcca2b125`. Research workspace/source grades remain separate and preserved.

## Shared catalogue

`freeze.json` binds 3,968 current research rows, 51,503 master evidence records, 308 locks, 761 holds, historical reviews, recognition evidence, source policy and the new user-removal registry. Source files were rechecked against the research workspace. Full evidence stays outside `static/`; gameplay uses compact generated views.

- 50,367 active, playable unordered memberships supply basic contact.
- 2,163 eligible effective grade-4/5 pairs receive larger assistance.
- 104 high records remain withheld from larger help by unresolved holds/review flags or existing name/unstated-word exclusions. Locks resolve obsolete editorial flags; no locked high is blocked by a stale flag.
- 3,983 scoring entries share the same effective grades: current research plus fifteen historical-only in-scope low-grade records. Those fifteen receive no new positive weight. There are 2,651 positive norm-backed/inherited weights.

`scripts/build-unified-pairs-release.mjs` reads the frozen inputs, generates `static/unified-pair-data.mjs` and scoring promotion shards, and binds the shared data ID into both. It preserves the fixed learned model, geometry, native scorer and all nonpromotion SWOW/human/dictionary evidence streams. An identical rebuild is recorded in `reproducibility.json`.

## Mechanics and saved play

New browser exploration uses `frequency-phrases-v4` and `graded-recognised-arrival-v2`. Listed pairs receive incoming 0.130 and outgoing `0.040 * clip((raw ball/played cosine - 0.10)/0.15,0,1)` in either role/order. Eligible effective grades4/5 additionally receive the existing 0.18 incoming effective-contact floor and maximum 0.025 raw arrival shortfall. Incoming credit is counted once. SWOW/recognition never independently grant mechanical permissions.

Raw vectors, geometry, destinations, safety/backward checks, contact curves, word-form rescue, hole thresholds, span-adjusted finishing and the automatic stroke are unchanged. Contact v1/v2/v3 and arrival v1 data remain frozen. Restore/invalid input/free retry selection do not adopt new rules. Valid committed suffixes adopt new rules while retaining earlier versions and activation boundaries. Offline Game construction never silently adopts live rules.

Scoring is `combined-swow-monotone-target-norm-v5`; native identity remains `band-free-harmonic-v9-finishing-role82`. Old scores recalculate on visit using exact retained mechanical history. The existing storage namespace upgrade preserves all current/history/backup records and fences off stale scoring tabs. The original selective hybrid migration is not rerun.

## Explicit removals

Andrew removed MILK → FINISH → MAN (`daily-2030-12-06`) and QUIT → POWER → POP (`daily-2031-01-15`) from fresh public/admin selection. Their permanent definitions, saved histories and achievements remain. Selection withdrawal is separate from global retirement, so visible achievements are retained. Historical/offline curation checks explicitly use `includeWithdrawn:true`; the player UI does not expose it.

Andrew removed SEAT–PITCH (`pitch|seat`) from membership entirely, without assigning a grade. The current offline master preserves its original evidence but marks it excluded; future new/control/repeat grading guards also reject it. Current mechanics/scoring promotion membership omit it in both orders and roles. Historical raw evidence and versioned rules remain unchanged. COMMAND → PITCH → SEAT stays selectable and passes the direct-leg check after this removal. Decisions: `reports/pair-mechanics-removals-2026-12-09/user-decisions.json`.

## Verification

All **191 workflow checks** pass, including `scripts/check-unified-pairs-release.mjs`. Final results: `checks/final-results.json`.

Complete-vocabulary certification covers **927 public + 680 additional playable admin-only holes**, all **38,128 words**, **61,271,696** combinations. `certification.json` and `certification-archive.json` have zero arrival-limit conflicts and zero newly direct endpoint connections. Thresholds are preserved. Every possible arrival is submitted to the authoritative engine; exact fixed-destination rejection is independently cross-checked by submitting all words for the first three holes in each scope. Blocked/same-lie words are accounted for. Existing credited word forms qualify arrival, while onward anchoring remains the actual entered word. The independent direct-completion guard holds throughout. Both literal endpoint connections are separately checked before/after with full engine physics; these hypothetical authoring screens are not observed-route claims.

`unified-tests.json` verifies every membership in both orders/roles, all runtime grades/weights, locks, eligibility boundaries, missing norms, model binding, historical suffix replay/adoption, invalid input, retries, score/cache identities, 25 route replays and separate addition/removal monotonicity. `tests/test_unified_removals.mjs` verifies selection removal, original definition/save/achievement retention, complete SEAT–PITCH removal and the retained COMMAND hole. The root-workspace membership test additionally verifies every other master row/evidence record is unchanged.

Fresh temporary Chrome contexts cover public desktop and admin/iPhone-13 emulation: completed route, v5 score, lazy linguistic evidence, empty focus/blur, reload and best-route reopening. Separate browser checks verify the removals and retained COMMAND hole. A seeded old v4 save preserves exact route, old mechanical rules, threshold, strokes and backup bytes while recalculating Cleverness under v5. No personal Chrome profile or real player storage is used. Physical iPhone/Safari keyboard behavior is not covered by Chrome emulation.

Reproduce:

```
node scripts/build-unified-pairs-release.mjs
node tests/test_unified_pair_release.mjs
node tests/test_unified_removals.mjs
node scripts/certify-unified-pair-holes.mjs
node scripts/certify-unified-pair-holes.mjs --archive-only
node scripts/check-unified-pairs-release.mjs
```

## Rollback

The preceding deployed commit is retained as the rollback reference above; original rule tables, scoring release/assets and full source evidence remain available. Preserve the new contact/arrival readers and data when rolling back a browser already used under this release: a bare re-publication of an older engine cannot parse new-version saved suffixes. A safe scoring rollback may select the retained v4 release with current replay readers; existing tests exercise that historical analyser and reject its reports as current v5. Never clear player storage or rerun the original selective hybrid migration to roll back. Backups remain intact and byte-preservation/stale-tab/transaction-rollback checks pass.
