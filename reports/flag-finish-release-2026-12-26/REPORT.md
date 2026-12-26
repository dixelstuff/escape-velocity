# Flag autofinish permission release — 26 December 2026

Owner approval: “All let’s get this into the live app please.” This releases the agreed three-ball-width flag treatment. Publication state is recorded in `STATUS.json` and `deployment/`.

## Behaviour

Only an assessed, non-held **very poor** word–flag pair withholds a native automatic finish. A successful hit keeps its native contact, destination, progress and turn. Poor and unknown pairs remain normal. The hole's fixed finish/arrival thresholds are unchanged. The pair is not an input ban, a global grade change or a first-leg placement edit.

If the finish would occur on dogleg entry, the actual turn position stays put. If a subsequent second-leg word would finish, the shared waypoint renderer leaves at least three rendered ball diameters of **clear edge-to-cup space**. Ball, preview, missed-shot ghost, restored route and lightweight opening view use that same renderer. Semantic destination/progress do not move.

Only the required follow-up gains permissive recovery: it must qualify for the normal flag finish, not be listed itself, and have raw contact at least0.10 to the held word. Native legal hits remain legal, including those below that special floor. A valid follow-up then receives the usual separate automatic finishing stroke. The below-floor negative control is in `tests/test_flag_finish_hold.mjs`.

Each fresh certified hole saves `very-poor-flag-finish-v1`, exact permanent identity/endpoints/threshold, canonical words, hash, geometry/contact constants and activation boundary. Restoring/selecting a retry does not adopt. A valid committed suffix adopts at its history boundary; a retained affected prefix keeps its saved policy. Tee resets can adopt a later catalogue. Saved `tee` avoids accidental recursive spelling-field rewrites; endpoint comparisons allow established spelling equivalence.

## Scope and data

Pinned published source: `2819338bbde61211f2cb0c93ba1936a7652dd537`. All910 public and940 admin selections,2286 historical definitions,910 fixed example routes,118 durable owner picks and944 existing dogleg-placement rows remain unchanged.

The existing88770-record assessment bank contributes2352 canonical very-poor pairs across138 of783 distinct current flag identities. The138 represented targets cover183 current holes with3037 word–hole entries. These are **reused exact target judgments**, not new flag-pool grading. This is an incremental assessed-bank-only release; it does not claim full coverage of every flag-finishing word or target. Unreviewed words remain normal. Full selected source records and hashes are preserved in `selected-records.json`, `data-provenance.json`, the frozen owner ledger and the shipped catalogue. Any contrary spelling-alias assessment/hold protects the identity. Owner allowances and PROVIDE–CAPITAL, REALIZE/REALISE–INTEREST, GROUP–INTEREST and WELL–CORE remain normal. No retained recognised grade≥3 conflicts were found.

Scorer v18, its frozen model/reference, coefficients and formulas remain unchanged. Cache and saved mechanical evidence include the new rule. Full mechanical vocabulary validates saved lists even while the official original-word scorer uses its frozen analytical reference vocabulary. Existing numeric recognition fixtures explicitly retain pre-flag saved mechanics rather than changing their expected scores. Option-count scoring remains shelved.

## Concrete play

| Permanent hole ID | Current display | Original automatic finish | New extra player hit |
|---|---:|---|---|
| daily-2032-06-09 |2| FACE → FRONT → THERE → automatic FLIGHT | THERE is held; WAR finishes, then automatic FLIGHT |
| daily-2032-08-05 |5| SAUCE → SQUEEZE → PULL → MUST → automatic ESCAPE | MUST is held; FREE finishes, then automatic ESCAPE |
| daily-2031-02-15 |see selector| GAP → YEAR → ARE → automatic FREE | ARE is held; TIME finishes, then automatic FREE |
| daily-2032-10-09 |see selector| PRESS → DOWN → ARE → automatic NUMBER | ARE is held; LOW finishes, then automatic NUMBER |

The immediate-entry DAMAGED–FIRE case is a **synthetic mechanical control only**; it does not add that semantic exclusion. FACE → FRONT → SON → THERE is the real missed-shot ghost comparison against the held THERE lie.

## Verification

All224 regressions and all seven legacy/current collection certificates passed. The new flag certificate passed35497168 vocabulary considerations,2783061 exact shot comparisons,1469 reachable holds with1469 actual finishing witnesses and5876 geometry checks. All910 fresh-rule examples, two public UI contexts and two admin/save contexts passed. `regressions.json`, `certifications.json`, `audits/`, `examples.json`, `browser.json`, `browser-entry.json`, `scorer-smoke.log`, `scope-check.log` and `flag-unit-final.log` contain the results. The initial exploratory failures are retained under `initial-regressions/`; they exposed a changed-during-run binding, an intentionally frozen historical receipt and a recognition fixture that needed explicit historical mechanics. Their original assertions remain, including a separate frozen-baseline CI checkout.

The new flag certificate considers the complete vocabulary from one real legal entry per active hole, scanning all words for unfinished entry witnesses and reporting already-finished native entries separately. It compares every potentially finishing/rescued or listed shot, plus complete-word controls on three holes. Reachable held words get restore, four map layouts and actual finishing-follow-up witnesses. This is **not an all-lies proof or a semantic-completeness claim**. Separate existing exhaustive collection/entry/placement certificates still run on all940 holes and38128 model words.

Isolated Chrome desktop/mobile-emulated public plays check real miss/ball alignment, the three-width gap, reload/opening-view consistency, extra hit, normal automatic stroke and official65/100 result. Separate admin entry checks verify old completed/partial saves, invalid/cancelled retry, valid suffix activation and recovery through the actual browser client. Personal player storage is not accessed. Physical iPhone Safari and rendered/deployed rollback are untested. Any rollback must retain the new saved-rule reader; replacing it with a pre-feature engine cannot replay the extra-hit histories.
