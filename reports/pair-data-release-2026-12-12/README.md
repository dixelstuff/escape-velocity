# Approved pair-data update — 12 December 2026

This updates the established shared runtime pair views and existing Cleverness promotion data from the accepted BP77–BP84 offline master. It starts from actual published commit `3b74e55d9c14ae87b35d8ea5b3943e188c17de71` in an isolated checkout. The shared working checkout, grading evidence and in-flight Cleverness work are untouched. No new grading was run.

| Runtime view | Published v6 | Candidate v7 |
| --- | ---: | ---: |
| Basic recognised pair membership | 50,335 | 50,292 |
| Eligible grade-4/5 permissions | 3,641 | 4,521 |
| Reviewed promotion records | 6,772 (9 unknown) | 8,358 (all numeric) |
| Positive existing-formula weights | 5,209 | 6,623 |
| Eligible setup-entry grade-2–5 pairs | 6,222 | 7,777 |

Promotion diff: 1,603 additions, 17 removals (9 former unknown zero-weight rows and 8 explicitly removed pairs), 29 changed grades and 28 changed weights. Basic membership has zero additions and 43 removals; 1,632 retained membership rows have changed grade/permission flags. These categories overlap. Full keys/before/after values are in `diff.json`.

The bound accepted sources contain 51,503 master records, 8,427 research records, 1,057 numerical locks, 76 membership exclusions and 762 older holds. Of the research records, 75 are outside current membership and nine are unknown; 15 prior accepted numeric, zero-weight master records outside that research view are retained. The resulting runtime promotion view is 8,358 records. Unresolved hold/review/name restrictions retain the preceding release's exclusion recipe: 116 otherwise-high pairs receive no high permissions. No unknown gets a promotion. Basic recognised membership preserves the approved ungraded fallback. See `filters.json` and `source-bindings.json`; overlapping exclusion-reason counts are in `diff.json`.

## Unchanged gameplay and scoring

All current 607 public/admin holes, 1,787 archive definitions, thresholds, geometry, model coefficients, native scorer, selection, UI behavior, workflow and storage behavior remain unchanged. Listed pairs retain .130 contact assistance and the existing outgoing taper up to .040; eligible grade 4/5 pairs retain the .180 contact floor and .025 arrival allowance. Setup-entry retains .34/.38/.50 and its exact 66 penalty words. Existing norms/weights are inherited where appropriate; new weights use the unchanged grade-factor/norm recipe. All nonpromotion WGC1 evidence and profile streams are byte identical to v6.

The data/scoring versions are `unified-pairs-v3`, `frequency-phrases-v6`, `graded-recognised-arrival-v4`, `setup-earned-entry-v2` and `combined-swow-monotone-target-norm-v7`. Pair identity is `6ee95a0e784131b0d4b973248ba08ad15742b49a465bbd7f67c2163f6863d2fa`; entry data identity is `153be490b990a90f19c9e1dcd1bd11b6091cc78dd46c880407927ddb272d4847`. Necessary version readers and cache import tokens are the only executable changes. One canonical contact-rule field order prevents a cross-version cache-key mismatch on restore; rule values are unchanged.

Existing saves retain original rules and boundaries. A valid committed suffix adopts the new versions; restore, invalid words and free retry selection do not. Older scorer numbers follow the existing visit-time recalculation path. No player storage is cleared. New runtime data contains only compact membership/grade/weight permissions; the full raw master, LLM readings, recognition tuples and other private source artifacts remain offline.

## Validation

- Complete retained-hole certification: all 607 × 38,128 = 23,143,696 word/hole combinations; zero arrival conflicts or new direct endpoint connections; no threshold changes. The exact fixed-destination filter is cross-checked by full submission for the first three holes. See `certification.json`.
- Separate setup-entry audit over the complete vocabulary, with the one-word completion safeguard disabled: 392,022 direct probes, zero direct finishes. See `complete-audit.json`. No personal play export was supplied to that audit; saved-game compatibility is tested separately.
- Complete current and frozen-v6 membership checks in both orders/roles, all effective grades/removals, every promotion weight, unchanged evidence streams/model/geometry/native scores, 25 monotone scoring replays and commit-only adoption. See `unified-tests.json`.
- All 202 commands in the unchanged Pages workflow pass, with the original run and corrected metadata/historical-binding reruns retained in `regressions/`. Historical curation tests still validate their original published bindings; the new release has independent current full certification.
- Clean-profile Chrome checks through `index.html`, public desktop and admin iPhone 13 emulation: same 607 selector entries, new OUT–PILE grade-4 arrival rescue on CATCH → PILE → ADJUSTMENT, SWEET–CUP absent in both orders, a complete three-stroke POT → PLANT → HOME → MOVING finish, lazy scoring, reload/report reuse and best-route reopening. A saved v6 completion retains exact state and backup bytes while its score recalculates to v7. See `browser/results.json` and screenshots. Physical iPhone and Safari are untested.
- Fresh private source projections and 1,032 generated outputs reproduce byte for byte. `scope-check.json` binds the exact runtime diff; old data tables and releases are archived byte for byte.

## Reproduce and compatible rollback

From this checkout, with access to the accepted offline repository:

```sh
node scripts/project-pair-data-source.mjs /path/to/offline/repository /new/private/projection
WORD_GOLF_PAIR_SOURCE=/new/private/projection node scripts/build-pair-data-update.mjs
node scripts/build-dogleg-entry-data.mjs --check
node tests/test_unified_pair_release.mjs
node scripts/check-unified-pairs-release.mjs
node scripts/check-cleverness-release-assets.mjs
```

Emergency data/scoring fallback target is the published v6 catalogue at commit `3b74e55d9c14ae87b35d8ea5b3943e188c17de71`. Do not hard-revert the engine after v7 saves exist. `node scripts/prepare-pair-data-rollback.mjs /new/isolated/rollback` prepares v6 default data/scorer selection with a fresh cache token while retaining v7 tables and readers. Recreate the certification and setup-entry audit in that checkout and update its certification pointer before publishing.

The isolated rehearsal restores all five v6/v7 fixtures exactly, continues a v7 partial game without downgrading its saved rules, and uses v6 defaults for fresh play. It passed complete 607-hole certification, the safeguard-disabled setup-entry audit, existing publication gate and entry-data build check. See `rollback-proof.json`, `rollback-tests.json` and the bound `rollback-*.json` audits. Nothing in the rehearsal touches player storage or the live site.
