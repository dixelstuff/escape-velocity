# Settled GP pair-data release — 13 December 2026

Approved scope: settled GP01, GP02, the final thirteen GP02 approvals, and the direct STORAGE–SHED grade4 lock. No grading dispatch, provisional pilot imports, compaction, new scoring formula, changed thresholds or holes.

The verified published baseline is `4e9626b4cdb875fe1957c5cee7a0cc47c8ef9a3f`, Pages run49028136975. That release already contained the630-hole collection and frozen v7 pair data. This candidate preserves that newer work; it does not publish the dirty shared research tree. Actual public `index.html` and `combined-cleverness/release.mjs` matched that baseline. The prior manifest hash is `b4dfa49bdfbda717efe9c3dd962b66522db853c29e4e182163603935e5584805`.

## Exact data delta

There are58 approved identities:51 numerical locks and seven removals. Forty-nine records gain their first published grade; HOT–LIST3 and SAFE–PERIOD3 keep their existing grades. Seven identities leave basic membership: ADVANCE–PATTERNED, ANGEL–FOOD, BANG–DISEASE, BELL–STINK, BUMPS–ROYAL, COMMONPLACE–BOOK and POOR–FISH. Only COMMONPLACE–BOOK had a prior graded promotion row. No other existing numerical grade or weight changes.

| View | Live v7 baseline | Updated v8 |
| --- | ---: | ---: |
| Basic recognised pairs | 50,292 | 50,285 |
| Numerical promotion records | 8,358 | 8,406 |
| Eligible grade4/5 permissions | 4,521 | 4,544 |
| Positive existing-formula weights | 6,623 | 6,652 |
| Setup-entry grade2–5 pairs | 7,777 | 7,825 |

All1,754 zero-weight records remain in the scoring view. Forty changed evidence shards have new filenames;472 byte-identical shards are reused. Every nonpromotion profile/SWOW/norm/dictionary stream is byte-identical. All old data/assets remain available. This is ordinary versioned packaging; the positive-only compaction prototype is not used.

The current master pointer was hash-verified at `reports/storage-shed-user-adjudication-2026-12-13/master/catalogue.json`, SHA256 `31cc21579f87a1fe2a823e1b9fbc7683b462ad8387c9c3884a4f8e689a9bb51e`. The1108 locks,83 exclusions and762 older holds are preserved. Only the58 approved identities may differ from the actual v7 runtime catalogue. All other catalogue rows are compared exactly. See `approved-decisions.json`, `source-bindings.json` and `diff.json`. Full raw evidence and private source projections remain offline; no provisional/null pilot assessment becomes a runtime grade.

## Preserved behavior and verification

Data versions are `unified-pairs-v4`, `frequency-phrases-v7`, `graded-recognised-arrival-v5`, `setup-earned-entry-v3`, and `combined-swow-monotone-target-norm-v8`. Pair identity is `89c366180dd9546f5ca2c612959f15f447b049a3ec4d6e74dd9637fe19b9f5ab`. No numerical allowance, penalty word, geometry, model coefficient, formula, UI, selection or storage behavior changes. Saved old rules remain explicit; only a valid committed suffix adopts new data. Frozen prior tables support old histories. The existing scorer-version upgrade preserves history/strokes/backups and recalculates scores when visited.

Complete certification enumerated630 ×38,128 =24,020,640 word/hole combinations with no arrival or direct-endpoint conflicts, preserving every threshold. A separate full setup-entry audit disabled the one-word completion safeguard and found no direct completions. All public/admin selectors stay630; permanent archive definitions stay1817. See `certification.json`, `complete-audit.json` and `scope-check.json`.

All current and frozen-v7 pair permissions are checked in both orders/roles; all approved removals and grades, every runtime promotion weight, immutable nonpromotion streams/model/geometry,25 monotone scoring replays, saved-version adoption and exact v7 snapshot restoration pass. The unchanged Pages workflow has204 commands; original logs and the passing historical-receipt rerun are retained in `regressions/`. New complete certification binds current v8 data; original authoring receipts retain their original v7 bindings.

The approved recorded STORAGE–SHED witness is GRAVEL→GRAIN→STORAGE on archived GRAVEL–SHED–SLICE. Both engines keep the same safe destination0.25733601423780783 against dogleg0.265. Grade4 now qualifies the dogleg with raw shortfall0.0076639857621921825; no automatic stroke or completion is created. Both native replay and the browser-client path verify this. The archived hole remains absent from selection. Public/admin UI smoke checks use current retained holes, verify removals in both directions, complete POT→PLANT→HOME→MOVING in three strokes, and test lazy scoring, reload and result reopening.

Browser compatibility uses a completion produced by the untouched v7 browser client, its real public hole identity and a matching v7 report. Routes, strokes, saved rules and backup bytes must remain exact while the score moves to v8. Fixture/server diagnostics and corrected-case results are retained; no product change is made to accommodate the fixture. Physical iPhone and Safari are untested; Chrome iPhone emulation is used.

## Reproduction and compatible rollback

With access to the accepted offline sources:

```sh
node scripts/project-gp-pair-source.mjs /path/to/offline/repository /new/private/projection
WORD_GOLF_PAIR_SOURCE=/new/private/projection node scripts/build-gp-pair-data.mjs
node scripts/build-dogleg-entry-data.mjs --check
node tests/test_unified_pair_release.mjs
node scripts/check-unified-pairs-release.mjs
node scripts/check-cleverness-release-assets.mjs
```

Rollback target is the frozen v7 catalogue/data/scorer at `4e9626b4cdb875fe1957c5cee7a0cc47c8ef9a3f`. Do not hard-revert the engine after v8 histories exist. `python3 scripts/prepare-gp-pair-rollback.py /new/isolated/checkout` prepares v7 default selection with a fresh cache token while retaining v8 tables/readers. In that checkout rerun `scripts/certify-gp-pair-data.mjs` (normal and `--archive-only`) with `--out reports/gp-pair-data-release-2026-12-13/rollback-audits`, run `scripts/verify-setup-entry-release.mjs` with the same `--out`, then `scripts/check-gp-pair-scope.mjs`, the normal publication gate and entry-data build check. Run the unchanged workflow checks before any rollback deployment.

The explicit rollback activation exists only in that separate rehearsal checkout. Its gate requires the exact frozen v7 release/tables, binds all current reader/audit bytes, restores all seven v7/v8 fixtures exactly—including a new STORAGE–SHED arrival—and continues a v8 partial game without downgrading its saved rules. It passed complete630-hole certification, safeguard-disabled setup-entry audit and normal publication/entry-data gates. Evidence: `rollback-rehearsal/`. No player storage is read or cleared by that rehearsal.
