# Release automation correction

Andrew directly authorized publication of app build92ce971dc53d. Final preflight found that the existing current-certification comparison still required every pair row and every scorer coverage count to be unchanged. That assertion contradicts the approved OFF purge; no push had been attempted.

The follow-up changes only the workflow, its native-data comparator, negative-control tests and offline evidence. The entire `static/` tree is byte-identical to approved92ce971dc53d (all8020 files checked). It does not change the engine, data, examples, scorer, thresholds, models or browser behavior. Publication still packages the approved app payload.

The corrected gate compares actual original live85e9030 data to the candidate and requires precisely447 primary OFF removals,93 entry removals,447 incoming/outgoing contact removals,65 arrivals,451 scoring evidence entries,one generic exemption and99 recognition predictions. All non-OFF identities, permissions, weights and15 named recognition supports must match exactly. Coverage counts are pinned to the approved native export. Negative controls reject a retained OFF pair, a changed grade/weight, an unrelated addition/deletion and substring overreach. The existing512-shard evidence comparison independently verifies other profile masses/neighbors/source evidence.

`native-approved-delta.log` and `approved-permission-delta.json` contain the reproducible result and frozen expectations. The prior failing assertion output remains local only. Re-run the exact current-certification export/comparison commands in Pages before deployment. The additional test is `node tests/test_off_permission_comparator.mjs`.
