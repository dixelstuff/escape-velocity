# Exact 146-pair runtime cleanup

Prepared locally on smooth-support candidate `55ea31ba2ec60e2b2ee455b60fb65bf59878e432`; no publication, no shared-checkout edits. Clone: `/tmp/wg-pair-cleanup-integration-20261223`.

Approved whitelist SHA256: `44a628bf8a1f4997c295ef3bb231ca4cca588b94d127c83749b9a453bf9c4608`. Canonical packet remains `reports/pair-cleanup-app-handoff-2026-12-23/` in the original research checkout. Its self-test and exact subtraction verifier passed.

## Active and historical bindings

- New unified-pairs-v10: `8c34ee5c8b0a2b2369d5331196ddf68346f1e911067632944626fe8dcbde72c3`, 50,800 basic / 5,175 high, exactly 146 / 8 fewer. Data-v9 is preserved byte-for-byte.
- New contact: uncut v16 and smooth v17. Both use data-v10; v17 retains the approved smooth distance/hub multiplier and selective cut unchanged. Old v15 still uses data-v9 and uncut proof v13. PREVIOUS remains literal v14. Retry-chain selection now retains the appropriate modern rule at each historical link, including at the tee; latest rules adopt on committed suffixes.
- New arrival v11 and entry v9 (entry-data-v9), 8,475 entry rows, exactly 19 fewer. Every old table remains readable.
- New scorer/report v18, same model/coefficients/formulas and recognition shares. Effective reviewed promotions 8,855→8,832 and positive source weights 6,651→6,650. Its outgoing metadata states active v17. Frozen release-v17 is preserved byte-for-byte.
- The raw 9,798-row prediction sidecar and all raw norms, numerical grades/locks and source evidence stay unchanged. New release-aware readers filter exact excluded identities; old pair-v9 scorers retain them. Prediction caches are keyed by pair-data version. Verified variant sources resolve against the frozen raw catalogue before effective lookup filtering, preserving outside identities.
- Contact fallback/source-mask paths, human/dictionary Cleverness features, expression promotions, prediction lookup, and frozen-v7 breadth exemptions are guarded only for data-v10 or later. Raw cosine, rarity/frequency and SWOW association features remain intact.

## Evidence

`direct-probes.json` records actual-reader checks for all 146 identities in both orders, including 8,176 incoming/outgoing/floor probes across masks1–7, standard/wider contexts and both new contact versions; uppercase prediction lookup, historical readers and three-level retry chains are checked too. The packet verifier confirms all 209 retained cases and every outside-whitelist effective record unchanged.

`export-summary.json` gives map paths, hashes and counts. Complete maps remain offline at `/tmp/pair-cleanup-before.json` and `/tmp/pair-cleanup-after.json`; they are deliberately not copied into this report. They cover the complete finite union of runtime packed membership/contact/breadth/entry tables, every prediction row, expression row, and every non-SWOW evidence shard record. Actual readers produce the values; no export post-filter removes keys. The export does not claim to enumerate every possible vocabulary pair: raw cosine/SWOW-only associations remain valid on demand and are not recognised-pair permissions. Direct guards separately prove all146 exclusions through the effective APIs.

Reproduce exports with `node scripts/export-active-pair-readers.mjs <checkout> <output.json>`; use untouched candidate55ea for before and this candidate for after. Run the packet's `verify.py --before <before.json> --after <after.json>` from the original research checkout. `exact-subtraction-verification.json` is the successful verifier receipt. `source-hashes.json` binds scoped source files.

Targeted suites passed: pair-cleanup146, pair-cleanup entry provenance, contact adjustments, arrival pairs, setup-earned entry, breadth eligibility, predicted recognition, and historical linguistic Cleverness; both release/entry source binding checks passed. The release coordinator owns combined full certification, saved-game/browser/cache checks, scope pointer, release gate and publication. This commit does not update combined certification pointers or cache URL graph.

## Intentional route consequence

For #140 BROKER→THRUST→MEAN, removing PUSH–THRUST removes direct access to PUSH under the uncut direct-entry benchmark. BROKER→DEAL→PUSH therefore changes `direct_equivalent:true→false`. Existing threshold .4 and constants remain unchanged; the existing unlisted setup-earned finishing criterion .34 now applies. PUSH–MEAN raw .3518210916281532 qualifies, giving BROKER→DEAL→PUSH→MEAN in three strokes instead of the old four-stroke example. Launch .43567965088686833 and destination .3176062827824353 are unchanged. `test_pair_cleanup_entry_provenance.mjs` pins this data-only consequence. The coordinator independently reproduced it and will agent-play/update the example.

## Frozen assertion updates owned by coordinator

- `test_external_pair_gameplay_release.mjs` asserts prior approved-external intake ID equals the active catalogue; that fixture now needs explicit historical v9 binding.
- `test_outgoing_contact.mjs:52` compares historical v14→v13 entry proof with current v16 proof and fails the cross-data equality. Historical HOME-pass examples must remain literal v14; compare matching data versions for proof invariants.
- The old smooth release gate is intentionally v15/F624-specific; it was left untouched. The coordinator will create the combined gate and refresh the shared module URL graph, including catalogue.mjs and the exclusion module, before publication.
