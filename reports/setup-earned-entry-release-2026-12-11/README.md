# Setup-earned dogleg-entry implementation

Initial implementation was tested locally before publication. The final combined grade-refresh release is documented in `reports/graded-pairs-refresh-2026-12-11/README.md`; it supersedes the initial grade view below. Source branch `feature/setup-earned-entry-v1` in `/tmp/wg-dogleg-entry-implementation-20261211`, based on deployed `e92713982334f232498b2cd3a3e139c6bb9c7585`. The original research working tree is preserved. No holes were generated, no definitions/order/certificates were edited, and no user storage was accessed or migrated.

## Result

Standard certified Par 5 distance play gains saved `setup-earned-entry-v1`, with a frozen data identity and `after` activation boundary. After at least two successful first-leg shots, a landing unavailable directly from the tee uses the following entry-only finishing boundaries:

| Landing | Exact recognised flag-pair status | Boundary |
|---|---|---:|
| Outside the frozen 66-word penalty tier | Any grade or ungraded | .34 |
| In the tier | Ungraded, grade1, excluded/unresolved or otherwise ineligible | max(.50, original certified threshold) |
| In the tier | Eligible effective grade2–3 | .38 |
| In the tier | Eligible effective grade4–5 | .34 |

FORM and TAKEN are explicitly absent from the tier. The frozen list is `approved-penalty-words.json` and exported from `static/dogleg-entry.mjs`. No additional words were added.

Pair rescue uses the **exact entered word**, with curated UK/US identity, rather than inheriting a grade from a rescued derivative. Both entered and actual scoring identities are checked for penalty membership and direct-access exclusion. Raw/scoring representation still determines actual flag cosine. Ordinary finishing, contact, safety and legal dogleg qualification must pass; the finishing stroke remains separate.

The new saved rule is eligible only for current standard certified `hybrid-arrival-v2` Par 5 distance settings. Offline construction/old histories do not silently acquire it. Fresh browser games use after0. A restored game adopts on its next valid committed submission, with the old prefix unchanged. Invalid/duplicate input, passive checks and free retry selection do not adopt. Retrying before an activation boundary preserves that prefix; the next commit adopts on the new suffix.

## Direct access and progressive loading

Direct access is computed over the entire allowed vocabulary under the landing shot's **active first-leg policies rebased to the tee**, not the prefix's earlier contact rule. The authoritative engine submits every possible arrival; fixed-destination geometry rejects only impossible arrivals. A different entered form scoring as the same lie also excludes relief. Exact complete results are memoised by mechanical model and full settings, with a 64-context bound.

The .34 exception is never granted to a directly accessible landing. Original certified thresholds, the M≥.50 authoring rejection and the independent one-retained-word safeguard remain intact.

Progressive browser play is preserved: the hole and ordinary setup shot can run with only needed packs. Before committing a setup-earned dogleg entry, the browser completes missing word packs to establish exact full-vocabulary direct access. It stages adoption/shot evaluation on isolated copies, so download or validation failures cannot partially commit progress. Restoring a relevant new-rule entry also prepares complete vocabulary, even if cached event evidence is missing; replay rebuilds that evidence. Caches are reused.

The frozen original-vocabulary scoring reference keeps a separate full mechanical model for direct-access proof. This prevents appended words from disappearing from the proof without changing old-word score geometry or representation.

## Data and scoring

The final entry-only grade view contains 6,222 eligible grade2–5 pairs from the **current published research refresh through BP56**, with explicit user locks/removals taking precedence. The current eligibility preserves unresolved holds, review flags and name/unstated-word exclusions. The original 3,911-pair candidate view remains in commit569da18; it was not deployed. Current frozen sources are in the combined grade-refresh release.

`static/dogleg-entry-data.mjs` is about120 KB and carries data identity `678f0e93bdf947ae0ed7b21dc180d3c4f0ead34e169a5539430dc672a3a25c81`. `node scripts/build-dogleg-entry-data.mjs --check` reproduces it exactly. Future list/grade changes require a new preserved version; do not replace this reader/data in place while retaining its identity.

The final combined release deliberately refreshes the contact, recognised-arrival and Cleverness pair grades under new preserved rule/data versions. Mid-leg `finishRequirement`, span handling, pair shortfall, short-leg recovery and contact curve remain unchanged. The native identity and formula/model/geometry remain unchanged; the combined pair refresh uses application v6 and its updated reviewed promotion weights. Explicit mechanical cache keys now include `dogleg_entry`; full-state keys already bind it and the replay evidence. Old routes/reports do not get relabelled. Browser import edges use `pairs-refresh-v2` to keep the updated engine/worker/key graph coherent. Most modified static files are cache-query changes only.

## Verification

- **583 active holes × 38,128 vocabulary candidates = 22,228,624 considered words.** All complete direct-arrival maxima remain below .50 and below their exact saved thresholds with the .01 margin. 377,897 possible-shot submissions with the runtime guard disabled produce **zero direct albatrosses**. Definitions, selection and certificates remain byte-identical.
- **5,722 deduplicated compatible saved histories** from55 local exports replay under their original saved rules with zero route/completion/stroke mismatches. The original export files are read-only research inputs, not copied into public assets.
- **234 recorded 1+2 eagle histories** retain identical shot events, routes and automatic strokes: 181 with the new rule enabled; 53 historical other-rule routes preserved unchanged.
- The new mechanics suite covers all seven actually played .34 setup finishes; direct/padding exclusion; another entered form sharing the scoring identity; UK/US spelling identity; full-vocabulary proof from a truncated scoring reference; grade2, grade3, grade4/5 and penalty boundaries; no derivative-inherited pair credit; FORM/TAKEN exclusions; lifetime misses; restore/retry/adoption; exact cache identities and automatic-stroke accounting.
- **15 targeted regression suites pass**, including contact/arrival/recovery, progressive model, hybrid policy/migration, selection, storage, vocabulary and authoring checks. The selection test still enforces exact IDs/order/definitions/archive and byte-preserved records; historical engine/design hashes are retained as frozen release evidence rather than incorrectly freezing all later authorised mechanics.
- **Desktop and iPhone-sized Chrome emulation pass**: POT → PLANT → HOME → MOVING is an eagle in3 with a combined score; ONLY can legally arrive at INJURY but does not automatically finish at NAME; reloads preserve both outcomes; cached score is reused; empty input focus preserves labels; no page errors. Physical iPhone/Safari was not tested.
- A cold progressive client has7,308/38,128 rows at fresh game and after PLANT; it completes all rows before HOME's exact entry proof. A new-rule restore with its event evidence removed also completes vocabulary and rebuilds the correct three-stroke result.
- `git diff --check` and frozen entry-data reproducibility pass.

Machine-readable evidence: `complete-audit.json`, `played-regressions.json`, `regressions.json`, `browser-checks.json`, `deployed-baseline.json`, `cache-graph.json`. The two screenshots show desktop/mobile-emulated 2+1 completion.

Reproduce from this checkout:

```
node scripts/build-dogleg-entry-data.mjs --check
node tests/test_setup_earned_entry.mjs
node scripts/verify-setup-entry-release.mjs '/Users/andrew/Documents/Codex/escape velocity/data/play-exports'
node scripts/verify-entry-played-regressions.mjs '/Users/andrew/Documents/Codex/escape velocity/reports/arrival-floor-research-2026-12-11/extraction.json'
```

For browser checks, serve `static/` on localhost8896 and run `node scripts/test-setup-entry-browser.mjs` in an environment able to launch the configured temporary-profile headless Chrome. This uses local test storage only. `--progressive-only` repeats the cold-loading checks while preserving the existing UI results.

## Additional words

GET, FIRST, LATER and GIVEN are the strongest **next review candidates**, based on weak finishing cases in the earlier fixed-setup enumeration. GET and GIVEN are general verbs/participles; FIRST and LATER are broad ordinal/temporal bridges. All also have meaningful standalone uses, so they were **not automatically added**. The proposed rescue would protect only exact eligible reviewed pairs, leaving a possible coverage cost for ungraded meaningful uses.

`additional-word-review.json` records five cases across those four words and the effect if added. FORM and TAKEN stay explicitly excluded. No broad frequency/POS rule is recommended: the earlier grammar investigation showed meaningful false positives, and ordinary content words such as CHANGE and PROBLEM are also vector-broad.

## Deployment and compatibility

Publication status is recorded in the combined release handoff. The initial standalone candidate was never deployed. A release should publish this tested coherent module graph and retain its frozen saved-rule readers/data. Older open tabs cannot be remotely replaced by a static deployment; reload is required to use the new code. No history reset or retrospective threshold/score migration is part of this implementation.
