# Word Golf — development reference

Current context: 26 December 2026. Prefer the executable live paths below over historical reports or old mode names. Update this reference when a deliberate product decision changes; it is not a development diary.

## Product and architecture

- Approved compound-data release,28 December2026: `reports/compound-v3-app-release-2026-12-28/` integrates exactly622 approved compounds,35 owner control rulings and60 membership exclusions from the final v3 handoff. Current contact19/unified11/arrival12/entry10/scorer19 preserve all prior readers and activation boundaries; fixed models, weights, formulas, thresholds, vocabulary, dogleg placement and flag-hold bindings remain unchanged. Owner explicitly withdrew former #928 CLIP–WIND–WOOD (`daily-2032-04-03`) after WIND–WOOD5 failed its authoring endpoint gate; keep its permanent definition and saved results. Active953 public/983 admin/2346 permanent definitions/953 same-word examples/162 owner picks;48 example scores refresh for the approved data. A necessary UK/US replay compatibility correction preserves hash-bound saved rule objects during score canonicalisation and compares placement endpoints using existing spelling identity, retaining exact hole/threshold/hash validation. Do not roll back to a reader-blind old tree: retain contact19/data11/arrival12/entry10 and both placement/flag readers. Exact candidate, checks and publication state are recorded in the release report/STATUS.json; this paragraph does not assert an unverified deployment.

- Approved flag-finish runtime,26 December2026: fresh certified browser holes save `very-poor-flag-finish-v1`, bound to permanent hole ID, exact endpoints, threshold and frozen word list. Reused assessed-bank-only data contains2352 canonical very-poor word–flag pairs across138 targets for940 active holes; unknown and poor pairs remain normal. A listed successful native finish keeps its hit, destination and progress but requires another player hit before the usual separate automatic finishing stroke. A held dogleg-entry finish keeps the actual turn position; a subsequent held flag finish uses the shared waypoint renderer with at least three rendered ball diameters of clear edge-to-cup space, consistently for ball, preview, missed ghost and opening view. Only the required follow-up can additionally recover at raw contact≥0.10 when its normal flag-finishing qualification is met and it is not listed. Native legal hits stay legal. Old histories remain unchanged on restore/retry selection and adopt only on a valid new suffix; retained affected prefixes freeze their saved list. No scoring formulas, grades, vocabulary, thresholds or first-leg lists change. Evidence: `reports/flag-finish-release-2026-12-26/`; candidate source `/private/tmp/wg-flag-finish-release-20261226`. Publication/check state is recorded in the adjacent `STATUS.json` and `deployment/`. A future rollback must retain this saved-rule reader for extra-hit histories.

- Published dogleg placement, 26 December 2026, app commit `b1548ad477cd6347b98a09bc8795ce9668d4a572` / publication commit `f78168c768d946ce6a063d872c543a8452398626`: fresh standard browser exploration uses saved `hole-specific-outside-dogleg-v1` plus `capped-lie-dogleg-recovery-v1`. The compact permanent-ID catalogue binds all 914 active selections to exact endpoints/thresholds (555 nonempty lists; 10,231 canonical word/hole entries, covering 10,233 eligible input spellings). Poor and very-poor ratings both seed future review selection; only very-poor ratings for the specific hole affect first-leg arrival. Successful listed arrivals land at dogleg threshold minus 0.00001, including a small backward step from an advanced setup. From that moved lie only, native-dogleg destinations additionally recover at raw contact ≥0.10; native legal hits remain legal and a second listed word stays outside. This is not an input ban, normal-progress trim, second-leg filter or global pair-grade change. Ball, preview, missed ghost and lightweight opening view use the existing shared waypoint/boundary renderer; failed shots preserve native evidence and save their intended map projection. UK/US spellings share one decision; REALIZE/REALISE–INTEREST both remain normal because that identity has a FINE reading. Rule-free old saves remain unchanged on restore and adopt only on a valid new suffix; retained affected prefixes keep their exact saved list. The scorer/model/formulas remain v18, and option-count scoring stays shelved. All 221 CI checks, complete collection/placement certifications and 884 fixed example routes passed. All 81 checked live assets matched; isolated public desktop/mobile-emulated plays and admin old-save/activation/recovery checks passed. Pages run 51871049761 succeeded. Physical iPhone Safari and rendered/deployed rollback remain untested; native compatible-reader rollback passed. Use clean source `/private/tmp/wg-dogleg-app-release-20261226` and `reports/dogleg-app-integration-2026-12-26/deployment/STATUS.json` / `REPORT.md`. The shared research checkout still has stale runtime/archive files and must not be bulk-published.

- Authoring collection,27 December2026: `reports/dec27-top600-thirty/` records12 owner-rated withdrawals,18 accepted fours mixed at18–596 with actual owner feedback routes (including the preferred former #951 route), and30 new review-only playtests #955–984 using the current brief and1054-word pool. Current954 public/984 admin/2346 permanent definitions/954 examples/162 durable owner picks. First10, prior definitions/thresholds, all974 old dogleg rows and970 old flag bindings including empty lists and per-hole hashes, saved identities and achievements remain exact. Thirty rows append to each catalogue;13 nonempty new dogleg lists contain249 canonical entries. Thirty-two additional flag pairs across four targets reuse only the frozen88770-record published bank, bringing148 flag targets/2460 assessed pairs. Dogleg review reuses90072 prior records and19 completed pools, then adds1611 explicit score-free judgments under the frozen pooled15% selection; no retraining or Cleverness changes. Contact17/scorer18, vocabulary and mechanics/save readers are unchanged. Complete984×38128 certifications, archive/entry/placement/flag gates,954 example finishes,30 bound receipts and the current workflow are required; actual local/deployed status is recorded in `reports/dec27-top600-thirty/STATUS.json`. Clean source `/private/tmp/wg-dec27-top600-thirty`; root authoring records carry final publication identifiers. Flag assessment source remains `reports/dec26-top500-thirty/assessment-cache.json`, hash68fe84e20b25fe27e54b86ec229e3fa5e98835155c1070f41b696208fd19768a; do not silently substitute a newer dogleg cache. The shared research runtime/archive remain stale and must not be bulk-published. Read this file and LEVEL_DESIGN.md afresh before every batch.

- Authoring collection,26 December2026: `reports/dec26-top600-thirty/` records four owner-rated withdrawals,26 accepted holes mixed at18–593 with actual owner examples, and30 new review-only playtests #937–966 using the current brief and1050-word pool. There are936 approved public holes,966 admin selections,2316 permanent definitions,936 examples and144 durable owner picks. First10, prior definitions/thresholds, all944 old dogleg rows and940 old flag bindings (including empty lists and per-hole hashes), saved identities and achievements remain exact. Thirty new rows extend each catalogue;13 nonempty dogleg lists contain325 canonical entries, while76 new flag pairs across six targets reuse only the frozen88770-record published assessment bank. The144 flag targets contain2428 assessed pairs. New dogleg review uses unchanged frozen15% selection and1302 explicit cached judgments, with no retraining or Cleverness changes. Contact17/scorer18, vocabulary and all mechanics/save readers remain unchanged. Complete966×38128 certifications, archive/entry/placement/flag gates,936 example finishes,30 bound receipts and the current workflow are required; actual local/deployed status is recorded in `reports/dec26-top600-thirty/STATUS.json`. Clean source `/private/tmp/wg-dec26-top600-thirty`; root authoring records carry final publication identifiers. This supersedes collection counts in preceding releases. For future flag lists, the frozen assessment source remains `reports/dec26-top500-thirty/assessment-cache.json`, hash68fe84e20b25fe27e54b86ec229e3fa5e98835155c1070f41b696208fd19768a; do not silently substitute a newer dogleg cache. The shared research runtime/archive remain stale and must not be bulk-published. Read this file and LEVEL_DESIGN.md afresh before every future batch.

- Prior owner-selected examples, 23 December 2026: use the six exact owner routes for holes 9, 239, 396, 589, 743 and 763 in `scripts/example-route-picks.json`; there are now 20 durable picks. The other 816 compiled examples are preserved. Example selection must favor clear, familiar semantic links as well as mechanical validity; raw vector arrival alone does not establish a good example. No mechanics, pair grades, scorer, holes or save behavior changed. Evidence: `reports/owner-example-picks-2026-12-23/`.

- Published 23 December 2026: Your stats appears above Recent finishes. Both cards remain hidden without reserved space until an eligible first finish. Recent finishes contains the latest nine distinct completed holes; overall stats uses all eligible completed holes. There is no all-completed switch. That release had822 public approved holes and858 admin holes; the current collection above supersedes those counts. Agent play is evidence, not approval.

- Standard Word Golf is a collection of numbered, three-word **Par 5 dogleg holes**, with unlimited strokes and attempts. Players explore and improve independently recorded fewest strokes and highest Cleverness. There are no standard-mode course submissions, attempt locks, golf-result score caps or leaderboards.
- Public players choose from approved holes. `?admin=1` also shows the current playtests awaiting approval and enables local hole ratings on completed holes. Ratings do not approve holes. Public scorecards show a collapsed Example route from verified play. When approving another hole, update `static/hole-review-queue.mjs` and regenerate `static/example-routes.mjs` with `scripts/build-example-routes.mjs`. Keep owner selections in `scripts/example-route-picks.json`. The comparison uses fewest strokes first and Cleverness on a route at that stroke count to break ties. Public and admin share play persistence. Archive-only and custom holes do not appear in either selector. The query flag controls the interface, not access to static assets.
- The deployed application is static: `static/index.html`, `static/app.js`, `static/style.css`. GitHub Pages publishes `static/` at <https://dixelstuff.github.io/escape-velocity/> through `.github/workflows/pages.yml`.
- **`static/engine.mjs` is the authoritative game engine**, including `Game` and the browser client. Python/offline research implementations are not the authority for live mechanics.
- `static/progressive-model.mjs` loads the existing GloVe vocabulary/vectors progressively from `static/model/`. Render the hole before word data finishes loading; fetch missing chunks and reuse caches. Keep gameplay and Cleverness standalone in the browser, without live dictionary APIs, LLM or scoring-server dependencies.

## Gameplay invariants

- Published combined runtime, 23 December 2026, commit `ebc1292ca0463470f58ca0a776e35fab7942c993`: fresh standard browser exploration uses saved contact `frequency-phrases-v17` with unified pair data v10. Retain the existing selective outgoing cut, then multiply outgoing help by `1 - smoothstep(clip((p-1/3)/(2/3),0,1)) * (0.425 + 0.10*h)`, where `p` is forward whole-leg advancement to the normal shaded boundary and `h` is the played word's existing hub score. Short advances and backward/recovery assistance are unchanged; medium/long assistance tapers continuously. Existing hub/breadth correction, geometry and thresholds remain. Exactly the approved 146 pair exclusions apply in both directions across effective gameplay and Cleverness readers; preserve the 209 retained cases, all outside identities, raw grades/locks/norms and historical readers. Contact v15 remains frozen on data v9; v17 uses matching uncut benchmark v16, arrival v11 and entry v9. Fresh games activate at zero; restore/retry selection preserves historical rules and only a valid committed suffix adopts current rules. Cleverness v18 changes recognition data and version bindings, preserving scoring formulas/coefficients. Published evidence: `reports/combined-outgoing-stats-pair-cleanup-2026-12-23/`. Earlier standalone `55ea31b` is superseded for this combined request; do not publish it as the combined update.

- Certified standard Par 5 exploration saves the outgoing pair contact rule as `frequency-phrases-v12`. On either leg, reduce the outgoing allowance by 25% only when the entered word has a frozen authored-reach cutoff for that leg and its raw link to the active target is at or below that cutoff. Exact grade 4–5 links to that target retain the full allowance. This alters the submitted contact threshold only. Keep the direct-access proof for setup-earned entry on the frozen v11 contact baseline. New browser games activate at zero and older saves adopt on their next valid committed shot. Completed histories replay the original rules.

- Approved on 18 December 2026 for release: standard certified Par 5 exploration can save `breadth_eligibility` (`authored-breadth-v1`). Above .80 model breadth, extra contact pressure tops out at .030 or .0335 for the 326 profiled spelling identities, tapers over the incoming link and scales with trip fraction. Dogleg arrival and subsequent automatic range finishes retain the .030 breadth cap and can additionally apply the frozen authored-reach margins (.005 dogleg, .0075 for 188 flag profiles, .005 for 71 additional flag profiles). The margin applies at or below the played word’s median training connection for that role. Exact recognised v7 pairs protect only the relevant incoming or target connection. Native rescue picks the destination before these checks. Arrivals denied by the new checks still land at that destination. Fresh standard games activate at zero. Restoring or selecting a retry preserves its saved rule and the next valid committed shot adopts the new rule for the new suffix. Historical replay requires the explicit saved rule, and report keys include it. Implementation is in `static/breadth-eligibility.mjs` and `static/breadth-profiles-v1.mjs`.

- Approved on 7 December 2026: standard Par 5 distance play uses saved `gentle-flag-contact-v1` (`flag_contact_curve`, with an `after` activation boundary). Forward submitted second-leg contact retains the original curve through 65% of the whole leg, then 87.5% of its original slope: subtract `(launch_max-launch_min) * max(0, trip_fraction-0.65) * 0.125` before existing contact adjustments. Standard .095–.215 full-distance base becomes .20975 (maximum reduction .00525). Preserve hub surcharge, raw vectors, dogleg contact, arrival/autofinish qualification, automatic stroke, backwards-shot costs, word-form rescue and scoring identity. Fresh browser games activate at zero; restored games adopt only on the next valid committed shot, never restore/retry selection. Offline/historical replay requires the explicit saved rule. Cache/evidence keys include it. B (narrower word-form rescue) was declined; keep existing rescue unchanged. Implementation: `static/flag-contact-curve.mjs`; release checks: `reports/gentle-flag-contact-release-2026-12-07/README.md`.

- The played word's connection to the **ball word** determines contact; its connection to the **target word** determines advancement. Longer shots require stronger contact. Useful small setup shots are intentional, not inherently inefficient mistakes.
- Initially target the dogleg. Any legal word landing within its shaded region can satisfy it; the literal dogleg word is optional. Then target the flag, anchoring the second leg to the **actual landing word**. Choosing a landing should affect onward possibilities.
- The flag word may be played as a first-leg setup, but cannot bypass the dogleg. Existing rules allow reuse across legs; preserve their distinction from same-leg repeat restrictions. Separate occurrences of a word need separate lie/label identities.
- Tapping an earlier landed word or tee selects a retry prefix. Selecting/changing that prefix is free; committing the next shot starts the new attempt. Returning to the current lie must not inflate attempts. A miss ends that attempt and resumes exploration from the last lie. Typing a previous word is not a special backward-shot mechanic.
- Focusing and leaving an empty input must preserve the route and previous labels. Returning to an existing dogleg lie must not replay its shot or announce a new dogleg arrival.
- Automatic completion adds a finishing stroke. Current standard holes use certified **`hybrid-arrival-v2`**: reject a triple if its maximum legal direct-arrival flag connection **M ≥ 0.50**; otherwise fix its arrival threshold at **max(0.40, M + 0.01)** with full precision. `static/hybrid-arrival-policy.mjs`, `hybrid-arrival-evaluator.mjs` and `hybrid-arrival-catalogue.mjs` define, evaluate and bind this policy. V1 retains `DOGLEG_FINISH_RULE='strong-arrival-v1'` and **0.32** for historical replay/experiments. `SECOND_LEG_FINISH_SPAN=0.12` still applies only after a subsequent second-leg shot. Preserve scoped deferred-finish/contact/direction rules; a counterfactual uses the same hole threshold, never a recalculated one.
- First-leg rescue geometry is `fixed-destination-v1`: a word's semantic destination and dogleg inclusion must be consistent regardless of its preceding lie or contact outcome. Contact rescue must not move a word into/out of the dogleg.
- The frozen contact baseline (`frequency-phrases-v1` and `frequency-phrases-v2`) uses: rarity allowance `0.038 * clip((4-Zipf)/1.5,0,1)`; frequency surcharge `0.005 * clip(Zipf-5,0,1)`; exact incoming phrase allowance **0.130**; exact outgoing phrase allowance `0.040 * clip((ball/played cosine-0.10)/0.15,0,1)`. Add these to ordinary contact only, retaining hub correction and a zero required-contact floor. Standard new exploration now uses `frequency-phrases-v3`: the explicitly approved supplement additionally supplies a minimum effective contact of **0.18** as described below. No suffix penalty, slang boost or special phrase frequency exemption. Destinations, safety, dogleg/flag thresholds and automatic finishing requirements stay unchanged.
- Contact dictionary evidence is a compact, uniformly extracted exact two-word/hyphenated pair union from Princeton WordNet 3.0, Open English Wordnet 2025 and the complete Wiktionary/Kaikki phrase-POS subset; it is not the old targeted Wiktionary prototype. Curated spelling variants share maximum frequency and phrase identity. See `static/CONTACT-SOURCES.md` and `reports/contact-live/`. Freeze this rule’s data; future data changes require a preserved new version. Fresh standard games activate at `after:0`; old prefixes remain under old mechanics, with new contact rules adopted on the next committed shot or retry suffix. Offline/historical `Game` construction never silently adopts them. Experimental bunkers, headwind, alternate-vector and legacy modes keep their existing rules.
- Preserve saved rule versions and activation boundaries when replaying older histories. The explicitly approved hybrid live migration replays standard routes under certified current rules and selectively discards incompatible routes/scores; offline histories retain original mechanics. See the approved migration below.
- `static/spelling-equivalence.mjs` gives curated UK/US variants a shared semantic representation, including endpoint words, while preserving entered spelling for display and preventing repeat exploits. Existing plural/word-family rescue is deliberately limited to boundary cases; do not replace it with universal stemming or broaden it casually.

- Standard Par 5 distance play uses saved `short-leg-finishing-recovery-v1` (`short_leg_recovery`, with an `after` activation boundary). While still on the actual dogleg landing, before any successful second-leg shot, a contact-qualified word that already qualifies for automatic finishing may recover backwards. Setting C uses `gap = green threshold - actual landing/flag cosine` and allowance `0.01 + 0.065 * clip(1 - max(0, gap)/0.05, 0, 1)`, measured below `min(best progress, green threshold)`. Existing legal shots remain legal; the extra recovery applies only at gap < 0.05. Keep the separate automatic stroke, destinations, contact, arrival thresholds and scoring identity unchanged. Fresh browser games activate at zero; restored histories adopt on the next valid committed submission, never on restore or retry selection. Offline games require the explicit saved rule. Experiments retain their own mechanics.

## Vocabulary extension compatibility

- Approved 25 December 2026: the exact 99-word fresh-input cleanup, including BENJAMIN, adds to the original 20 exclusions (119 total; 38,009 fresh-allowed spellings). All 38,128 model rows remain intact. `static/playable-vocabulary.mjs` freezes the original 20-word proof/replay predicate separately, preserving certified direct-access identities and old saved routes; fresh submissions and new endpoint definitions use the expanded exact list. Existing holes/examples, pair grades, contact v17 and scorer v18 are unchanged. Evidence and release gates: `reports/vocabulary-app-release-2026-12-25/`. Clean release source: `/private/tmp/wg-vocabulary-final-20261225`, based on the complete published December 25 collection. Per-hole semantic landing changes remain unpublished and separate.

- Current model: **38,128 words**, including the 1,822-word `play-vocabulary-v2` extension. Preserve the original 36,306 IDs/rows and existing input policy. The earlier 50-word removal proposal is historical; only the exact 99-word fresh-input cleanup above is approved in this release.
- `static/vocabulary-release.mjs` records the frozen reference boundary. Old-word rescue and spelling choices must not acquire new representations merely because words were appended. No universal stemming or new phrase credits are implied.
- All-original-word live scoring uses the frozen original reference; routes containing appended words use the expanded model and appended profiles. Keep old numeric scores and the scorer identity stable. See `reports/vocabulary-expansion/README.md` for build, profile, cache and report-key compatibility details.

## Live Cleverness

Published baseline for this preparation is `696ec356f8a1ed9645f691cd0828edc15edfc887`, scorer v17. The combined prepared candidate binds scorer/report v18 to the exact approved 146 pair exclusions; the fixed model, weights and formulas are unchanged. Current source and release pointers govern; older candidate notes below are historical.

The combined Cleverness v16 candidate uses 50% predicted familiarity support before the existing grade multiplier. Measured recognition takes priority. Verified removable shots carry the 90 ceiling and a one-displayed-point margin beneath each verified shorter finish. The hash-bound scoring overlay combines 660 exact pair decisions alongside the pinned 37 PR02 approvals. The gameplay pair catalogue and saved rules retain their published identities. See `reports/cleverness-v16-combined-2026-12-20/README.md`.

The prepared Cleverness v15 release combines two scoring-only rules. A successful manual word repeated across legs costs 4 points at a base score of 75 or below, rising linearly to 10 points at 95. Playing the original named dogleg on leg two adds 4 points. Each pattern is charged once, using the original combined score for the taper. The common-pivot adjustment trims only learned positive credit above both 90 and the revised-ingenuity anchor. It protects recognised incoming, active-target and immediately onward pairs for the credited pivot. See `reports/cleverness-v15-release-2026-12-19/README.md` for verification and release status.

The 19 December joint release uses scorer and report v13. An unrecognised route-adjacent pair with a single SWOW R123 response earns half presence credit. Recognised pairs and those with two or more responses retain full presence credit. See `reports/combined-swow-outgoing-release-2026-12-19/README.md`.


The 18 December pair refresh uses scorer/report identity v12 with unified pairs v8, contact v11, arrival v9 and entry v7. It adds the 120 approved CC09, CC10R and CC11 grades and applies eight control locks. The 727-hole selection and the watched-word Cleverness formula retain their existing rules. See `reports/cc09-cc11-live-pairs-2026-12-18/README.md`.


The approved joint release is **combined-swow-monotone-target-norm-v11** (16 December 2026). Its **28 watched words** are BIG LARGE SMALL LONG SHORT HIGH LOW RED BLUE GREEN YELLOW BLACK WHITE BROWN GRAY GOOD BAD HAPPY SAD GREAT BASIC KIND MORE SIMPLE NICE FULL HARD HOT. Usual incoming/active-named-target/immediate-onward recognised-pair protection remains. Unprotected manual occurrences use the existing bounded route-level generic-risk cost of at most .08; no point-per-word stacking. Tee and automatic occurrences are excluded. The revised-ingenuity anchor is corrected while the learned head's original evidence definitions remain fixed. The existing active-target moment competition and soft-six positive adjustment remain unchanged. EMPTY, SOFT and COLD were reviewed and left out; NEW, OLD, DIFFERENT and LITTLE are also not added. The proposed supplied-endpoint cosine exemption was rejected.

The joint NR02 bundle contains exactly HOT–PIPE2, COLD–PIPE2, SOFT–DRINK5, SOFT–PLASTIC3 (specialist fishing-lure sense) and SOFT–PLASTICS4 (Australian recycling). Singular/plural readings remain distinct. Only SOFT–DRINK has existing exact human recognition support and obtains weight through the unchanged norm recipe; no norms invented. Runtime counts: 50,605 basic / 4,867 high-tier / 8,735 reviewed / 6,651 positive. Unified pairs v7/contact v10/arrival v8/entry v6 retain every older data version. Old histories adopt current pair mechanics only on the next valid committed suffix. Native identity, 69-feature model, vectors, vocabulary, hole definitions and stroke formulas remain unchanged. Evidence: `reports/watched28-nr02-release-2026-12-16/`. This supersedes the following historical live-version statements; the rejected 150-pair prototype remains rejected and unpublished.

Standard, default-vector dogleg holes now use **`combined-swow-monotone-target-norm-v5`**.
`static/active-cleverness.mjs` owns application score/report identities and exact state keys;
`static/combined-cleverness/release.mjs` binds the fixed model, catalogue and geometry hashes.
`static/combined-cleverness/index.mjs` first rebuilds native mechanical evidence with the
saved rules, then applies the recommended cumulative scorer. It includes revised ingenuity
(sqrt endpoint gap and complete compatible moment/stage selection), full SWOW association
features and role-owned reviewed expression support. The 69-feature fixed monotone head
operates within ±10 × the native leg factor of the revised-ingenuity anchor, bounded by
the unchanged native leg ceiling. Expression coefficients cannot be negative.

The current release contains 846 reviewed pairs (all known grades), 635 with positive norm-backed/inherited weights. The approved source filter retains 666 exact dataset pairs and 180 explicitly allowed outside-dataset grade-4/5 exceptions. It removes 299 former live entries, including seven positive weights, and adds 408 reviewed entries. Accepted user corrections are preserved; unresolved review flags and missing direct norms do not acquire new positive weights.
Promotion is separate from contact/arrival permission: no hit, distance, threshold,
finishing or arrival rule changes accompany this release. SWOW publication permission was
confirmed by the user on 6 December 2026. Sources, build, attribution and checks are in
`reports/cleverness-release-2026-12-06/README.md`, `reports/reviewed-pairs-497-release-2026-12-06/`, `reports/reviewed-pairs-737-release-2026-12-07/`, `reports/reviewed-pairs-846-release-2026-12-08/` and `static/combined-cleverness/DATA-SOURCES.md`.
Data loads lazily at completion; geometry warming does not fetch linguistic evidence.
No runtime LLM, dictionary API or scoring service is used. Missing/corrupt data fails with
a retryable error; never label a native fallback as a combined score.

The native v9 identity and formula below remain frozen for mechanical anchors, historical
research and unsupported experimental play (straight/Par 3, alternate vectors, headwind,
bunkers and non-distance rules). Application consumers must use `scoreVersionFor(state)`;
do not replace the native `BAND_FREE_VERSION` constant with the combined identity.
Old combined-incompatible scores are invalidated with the existing visit-time recalculation;
retain stroke achievements, routes and exact saved state. Future graded-pair additions
require a reviewed, versioned rebuild, a new application score identity/cache tokens and
replay/monotonicity checks. No further meaning tagging or broad model search is implied.
`static/cleverness-storage-upgrade.mjs` fences off old cached scoring tabs once per
release: move the four history/result/backup records byte for byte into a new
internal namespace, preserving journey IDs and original dates. This is not a
history clear. Use the existing atomic transaction and stale-batch guards; an
origin lock serialises simultaneous startup upgrades. The proposed pair arrival
bonus remains a separate mechanics release.

The frozen native identity is **`band-free-harmonic-v9-finishing-role82`**, defined in `static/cleverness-score-config.mjs`. The underlying relaxed-leg operator retains its v4 name. Entry points are `static/vector-cleverness/index.mjs`, `band-free.mjs`, `static/score-stretch.mjs` and the dogleg evidence modules.

- Entirely vector-based. Preserve semantic ingenuity **I**, strategic effectiveness **S**, route elegance **E**, legal skippability and strongest meaningful sequence selection. A useful setup or outstanding pivot can matter without every word being exceptional. No morphology penalty, golf-result bands or player-percentile interpretation.
- Opportunity factor: `1 / (1 + 0.08 * max(0, N - 1))`, using the existing opportunity count. Foundation: `H = 2IS/(I+S)` with the implementation's zero guard; `Q = clip(0.5 + 1.3*(H-0.5) + 0.4*(E-0.5), 0, 1)`.
- Actual leg factors: **1–2 strokes: 1.00; 3: 0.92; 4: 0.80; 5: 0.60; longer: `0.60 * 0.65**(strokes-5)`**. Multiply the two factors to obtain `L`; respect authoritative automatic-stroke counts.
- Base raw score: `min(100 * Q**(2/3) * L + bonus, 100 * L)`. One-stroke bonus is **`2 * Q * L` once per route** if either actual leg took one stroke, never twice for 1+1. Use unrounded values through final calculation.
- The final monotone cubic Hermite stretch uses raw/display knots (0,0), (77.73883076690672,82), (100,100), with slopes 1/2/1. The centre preserves the point previously displaying 82, not a target average. Transform the ceiling consistently; historical scorer versions retain their original curve.
- A replay-proven, nonremovable subsequent second-leg finisher receives the existing full demonstrated-role treatment in both I and S, retaining specificity attenuation. Immediate dogleg finishes, legal flag bypasses and unrelated errors do not establish this role. `static/finishing-role.mjs` supplies route-bound evidence; incomplete old reports cannot acquire the new score identity.
- Old stored Cleverness numbers are invalidated while route/state and stroke achievements remain intact. Recalculate retained routes only when their hole is visited. Your game counts, lists and averages include only holes with a current-version score for their retained fewest-strokes route; unvisited old holes do not count. The overall averages use the fewest strokes and highest Cleverness per counted hole, even if those bests came from different routes.
- The live pipeline also includes bounded dogleg strategic-access credit and continuation correction. Counterfactuals replay the observed route with the authoritative engine, not a search for all alternatives. Merely replacing a landing with a later word is not proof of redundancy: check actual strokes saved and whether the finish remains possible. Avoid stacking relevance, geometry and elegance deductions for the same removable landing.
- Exact adjustment definitions and controls: `reports/dogleg-strategy-bonus/README.md` and `reports/dogleg-continuation/README.md`. The retained v8 incoming-access correction is defined in `reports/incoming-dogleg-credit/README.md`: only arrivals after two or more first-leg strokes qualify; one-shot arrivals retain their existing score. Restore demonstrated incoming relevance within S, deduct overlap with the existing incoming bonus, and preserve its original outgoing budget. These later reports supersede the earlier live-version labels. Keep UI, saved summaries, comparisons and exports on the same final scorer/version; insufficient old evidence requires reanalysis, not relabelling.
- Full finishing-role and curve/migration specification: `reports/finishing-role-live82/README.md`.
- Never tune scoring to guarantee a particular golf-result distribution. A clever par can outscore an ordinary birdie. Preserve skippability based on legal shots, not word resemblance.

## Graded recognised-pair arrival release

- `static/arrival-pairs.mjs` defines `graded-recognised-arrival-v1`, a separate mechanics release from combined Cleverness. Its frozen shared-catalogue view contains 138 eligible reviewed grade-4/5 pairs; preserve existing unresolved review flags and unstated-word/name exclusions. Both grades receive the same maximum 0.025 raw shortfall allowance, with no stacking. Positive Cleverness weights, contact membership, dictionary phrases and SWOW do not independently grant arrival permission. `scripts/build-arrival-pairs.mjs --check` verifies all 217 catalogue entries and the exact frozen view/provenance.
- Apply only after ordinary contact and safety. First-leg assistance records qualification without changing destination and anchors the second leg to the actual word. Subsequent second-leg assistance uses the ordinary span-adjusted finishing requirement, retains the automatic stroke and never applies on the dogleg-entry shot. Existing word-form rescue wins first; do not infer arrival permission for derivatives.
- Save `pair_arrival` version/data/allowance/activation plus event evidence. Fresh browser games activate at zero; restored histories remain unchanged until a valid committed shot adopts the suffix. Retry selection alone does not adopt. The independent saved `no-direct-completion-v1` safeguard defers one-submitted-word/two-stroke completion using retained route accounting, without inventing a stroke. Historical offline histories retain their original guard and thresholds.
- New authoring uses `pairHybridSettings` and `hybrid-arrival-policy-v2-pairs` certificates with the same M >= 0.50 rejection and max(0.40, M+0.01) threshold assignment. Retained v1 certificates/thresholds are preserved; `scripts/verify-arrival-release.mjs --check` verifies their additive complete pair-arrival coverage. Do not rerun the original selective migration for this release. Score formula/model/native identity remain unchanged; rebuild mechanical evidence and include saved arrival rules in cache identities.
- Review and verification: `reports/recognised-pair-arrival-release-2026-12-06/README.md`. Public deployment was explicitly approved on 6 December 2026.

## Live contact-pair allowances

- Standard new exploration uses **`frequency-phrases-v3`**, retaining the 32,297 unordered v2 reviewed/dictionary-supported pairs and their existing allowances. `static/contact-pair-table.mjs` is built from `reports/contact-pairs-v2/selection.json` by `scripts/build-contact-pairs-v2.mjs`, using existing model word IDs. Preserve its model/vocabulary binding.
- Keep the established contact-only recipe: rarity maximum **0.038**, frequency penalty maximum **0.005**, incoming pair allowance **0.130**, outgoing allowance **0.040** tapered by raw ball/played cosine from **0.10 to 0.25**. `static/contact-recognized-pairs.mjs`, built from frozen `reports/contact-pairs-v3/selection.json`, adds 605 explicitly approved pairs (564 modern associations and 41 phrases). Of these, 604 get incoming effective contact `max(raw + 0.130, 0.18)`; DATA–CENTRE is outgoing-only. Count the incoming allowance exactly once, removing it from the requirement side for floor shots. Preserve raw `launch` and store separate `effective_contact`/`contact_floor` fields. Existing unreviewed/rejected phrase membership gains no floor; its old allowance stays unchanged. Destinations, safety, finishing requirements, scoring formula/identity and raw vectors stay unchanged. Details: `reports/contact-pairs-v3/README.md`.
- Preserve exact v1/v2 membership/frequencies and unversioned histories. V3 adoption occurs on the next valid new shot; nested `contact_adjustment.previous` retains earlier v2/v1 boundaries. Restore/result display must not upgrade it. Retried prefixes preserve their original policies; only the new suffix adopts v3. No progress or score resets accompany a data update.
- Incoming v2 role omissions do not imply outgoing irrelevance. The v2 role certificate covers base contact <=0.25 and plural tolerance <=0.025; wider custom settings use complete original-plus-added membership. Approved v3 incoming roles are explicit and do not reuse this certificate for floor eligibility. Details and release checks: `reports/contact-pairs-v2/README.md` and `static/CONTACT-SOURCES.md`.

## Hole selection and generation

- The current offline checker is `full-game-authoring-v7-water-watch`, including WATER, TIME and RIGHT/LEFT. New batches also reproduce the bounded original-tee follow-up from every distinct actual contextual landing; see the current design brief and release proof. Preserve historical validators and receipts.
- **Read `LEVEL_DESIGN.md` from disk before every batch. It is the single editorial generation brief.** Do not reconstruct a second brief from chat history, favourite routes, historical reports or this reference. Explicit current user instructions take precedence; incorporate design changes into that file before generation.
- The current shared nomination data is `authoring/word-pool.json`. `scripts/authoring-pool.mjs` prepares its active records and gentle freshness weights from an explicitly supplied complete current permanent archive, including withdrawn holes and spelling-equivalent counts. Preserve historical batch pools/receipts; do not silently inherit their superseded pool or weights. Reserve records remain revisitable nomination rests and playable words. This bank is editorial data, separate from the runtime vocabulary; `LEVEL_DESIGN.md` remains the sole editorial brief.
- Follow its light random nomination and rejection process, and record the design-file hash, candidate pool/seed/order and rejection reasons. Do not tune triples to pass opening checks or engineer intended routes, landings or scores.
- New batches require an explicit editorial receipt from `scripts/authoring-editorial-review.mjs` in addition to the mechanical authoring receipt. Freeze the first-thought plan before looking at contact or route results, save the bound live probes and judgments, and reproduce both receipts from the release sources before publishing. `tests/test_authoring_editorial_review.mjs` covers the known publication misses and a passing control.
- Post-play curation groups enjoyment ratings 1–3 for removal and 4–5 for retention/promotion; leave unrated holes for an explicit decision.
- Never spoil upcoming holes in chat. Refer to holes Andrew has yet to play by number and omit their words, routes and hints from chat messages.
- Follow the requested publishing order. Reviewed promotions go early in the app; append new playtest batches after all retained public holes, preserving their relative order. `static/public-manifest.mjs` is the curated view, `static/daily-manifest.mjs` the permanent archive and `static/admin-hole-order.mjs` the admin ordering. Preserve definitions, IDs and progress; public withdrawal alone does not retire a hole globally.

## Identity, persistence and exports

- **A hole ID is permanent identity, not its displayed number. Never reuse an existing ID for a different triple.** Reordering can change numbers without losing progress. Give replacements new IDs and preserve prior archive records unless explicitly authorised otherwise.
- Durable bests, retained route geometry and play records use IndexedDB through `static/play-archive.mjs`; batch metadata remains in localStorage. Related modules: `personal-play-storage.mjs`, `play-record-merge.mjs`, `daily-game.mjs`, `flight-log.mjs`, `reset-personal-play.mjs`.
- Preserve atomic writes, cross-tab merge/batch protections and fallback migration guarantees. An older snapshot must not overwrite better scores or newer journeys. Do not split public/admin storage again or introduce large duplicate localStorage backups.
- Exportable research history and durable player statistics serve different purposes. Clearing play history starts a fresh export batch **while retaining personal bests, result routes, stats and custom definitions**. Old batches must not leak into later exports. Export omission of durable best summaries does not mean local results are absent.
- Optional post-hole feedback (enjoyment, opening, transitions and note) lives in the current export batch as `play.holeFeedback`; style-trial definitions carry `editorial_style`, exported for played holes as `holeStyles`. Preserve ratings across refresh/merges, but do not leak them into a cleared research batch or alter bests/scoring.
- Fewest-strokes route ties use highest Cleverness within that stroke count. Highest Cleverness is also retained separately. Show an additional route only when it adds genuinely different information, not the same route twice.
- Approved hybrid migration: selectively remove live routes/results and associated scores that do not replay legally under the certified policy, and remove failing holes from current standard play. Keep valid routes and stored Cleverness; `clevernessNeedsRefresh` reuses visit-time recalculation even when the scorer version is unchanged. No separate historical/current bests interface is wanted. Migration rotates the storage batch atomically to block stale snapshots; do not wipe unrelated storage or reuse permanent IDs. Historical offline replay remains supported; tests use isolated stores. Implementation: `static/hybrid-arrival-migration.mjs`; design: `reports/no-direct-albatross-2026-12-01/rollout-design.md`.
- **Never reset or mutate the user's real browser storage to test a feature.** Use isolated browser profiles, test stores or copied fixtures. Treat reported missing progress as a data-integrity bug, not automatically as a second-tab issue.

## Vocabulary policy

- `static/playable-vocabulary.mjs` is the fresh-input boundary; see `PLAYABLE_VOCABULARY.md`. Currently blocked exact words: YES, YEAH, BUT, ACTUALLY, INDEED, REALLY, HOWEVER, PERHAPS, VERY, ALSO, MAYBE, SOMEONE, USE, USED, USES, USING, LIKE, SAME, THING, THINGS.
- **STUFF stays allowed.** Do not infer extra derivatives or semantic-neighbour bans. Reject with **“Word not allowed. Try another.”** before fetching packs or mutating play state.
- Keep raw vectors and historical engine replay intact so old routes containing subsequently blocked words remain reproducible. Fresh-input policy and archived replay tests are deliberately separate.

## Interface safeguards

- Keep the calm golf aesthetic and concise feedback. Standard UI uses the Word golf # header with cart navigation; trophy opens recorded results; How to play is a page modal. Do not reintroduce removed stroke menus, verbose diagnostics or attempt-limit messaging into normal play.
- Preserve reliable result reopening and in-progress retry state. The trophy reviews results; tapping the map from results returns to play. Best-route labels must survive history clearing. Chip-in-range code remains available internally but has no normal player toggle and must not turn itself on after a miss/refresh.
- Mobile input/keyboard/scroll behaviour is especially regression-prone on iPhone Chrome. Keep active/inactive map size, header margins and input positioning stable. Preserve the distinction between navigation/results returning to page top and within-hole transitions anchoring at the hole header. Desktop input/shots must not move the viewport. Test focus, blur, retry selection, hole changes and result transitions together when touching this code.
- Keep word labels upright despite map rotation, consistent between replay states, and individually keyed across legs. Natural scene variation is welcome; stripes belong only on fairway, and scenery/controls must not interfere with labels or play.

## Optional experiments and development workflow

- The **semantic bunker prototype is implemented but opt-in/admin-only**, not automatic level generation. It labels an existing bunker and catches only otherwise successful shots. Configurations support exact-only or adjustable similarity; saved first-leg-only and current both-leg versions must replay correctly. Keep prototype IDs separate from ordinary hole progress. See `reports/semantic-bunker/README.md`.
- Solution landscapes, simulations, WordNet/grammar/LLM investigations and older scoring proposals are research, not live requirements. Do not import targeted lexical evidence or reinstate experimental penalties merely because a report exists.
- Run relevant Node regression tests; `.github/workflows/pages.yml` lists deployment checks. Key areas include scoring, dogleg continuation/finish/geometry, spelling/input policy, persistence/reset, public ordering and mobile UI. For documentation-only changes, inspect references and diffs rather than running expensive research searches.
- A simple preview is `python3 -m http.server 8767 --directory static` (use a free port if already running). Module imports use explicit `?v=` cache tokens: invalidate affected entry/worker import graphs when changing browser modules; do not rename scorer identities merely for asset caching.
- Preserve unrelated working-tree changes and research files. Stage only intended files; never sweep the repository into a commit or reset unrelated work. Do not alter gameplay, thresholds, scoring or saved identities as incidental cleanup.

## Unified recognised-pair release (9 December 2026)

The current versioned implementation and verification are documented in
`reports/unified-pairs-release-2026-12-09/README.md`. This section supersedes older
live pair catalogue/contact/arrival counts above; their saved versions and frozen
historical evidence remain available for replay. The release freeze binds the
3,968-row accepted research view, current master membership, 308 locks and 761
holds. No further grading is authorised.

One symmetric membership view supplies basic contact (incoming .130, outgoing up
to .040); eligible effective grades4/5 additionally receive the existing .18
contact floor and maximum .025 arrival shortfall. Explicit grade locks override
stale editorial flags. Unresolved holds and existing name/unstated-word exclusions
remain withheld from larger permission. SWOW/recognition grant no mechanical
permission. `frequency-phrases-v4` and `graded-recognised-arrival-v2` bind the same
data ID. Original v1/v2/v3 contact and v1 arrival tables stay frozen. Restored games
retain old prefixes; new rules adopt only on a committed suffix, never free retry
selection or invalid input. No raw vectors, numeric thresholds, rescue, geometry,
safety or automatic-stroke rules changed.

The compact catalogue has 50,367 basic pairs and 2,163 eligible high pairs.
Cleverness v5 contains 3,983 reviewed entries (2,651 positive weights) from the same
effective grades; the fixed model, geometry and native identity remain unchanged.
Complete source evidence stays offline in the hash-bound release freeze; gameplay
loads compact generated data only. Preserve current/history/backup records and
saved rule readers on future updates or rollback.

Andrew removed MILK–FINISH–MAN and QUIT–POWER–POP from fresh hole selection,
retaining definitions, saved history and achievements. COMMAND–PITCH–SEAT remains.
SEAT–PITCH is permanently removed from active pair membership and future new,
control or repeat grading; no numerical grade was assigned. See
`reports/pair-mechanics-removals-2026-12-09/user-decisions.json` and
`reports/pair-grading/pair-membership-exclusions.json`. Historical evidence is not
deleted or retroactively changed. Default public/admin selection excludes the two
withdrawn IDs; `includeWithdrawn:true` exists for frozen historical/offline checks.
Do not expose it as a player control.

Full certification covers 927 public plus 680 additional playable admin-only
holes against all 38,128 words. `scripts/check-unified-pairs-release.mjs` is the
publication gate. Preserve all certified hole thresholds; never raise them or
remove pair assistance merely to pass certification. Andrew authorised deployment
once the complete release gates pass; do not publish failed or stale certification.


## Approved selection cleanup (11 December 2026)

Active play is 583 holes: 537 effective enjoyment-4/5 holes, sixteen retained
missed-rating gaps, and the latest unreviewed thirty (#554–583). Public and admin
share exactly this selection; the admin archive/custom creation affordances no
longer add playable entries. `static/hole-selection-policy.mjs` is the versioned
active-ID/triple authority, bound to `static/public-manifest.mjs`. Future batches
must explicitly update that policy; unreviewed additions need deliberate approval.
The thirty remain at the end; default entry is `daily-2031-06-10`, BIT–ARROW–STRANGE.
All 1,724 permanent archive definitions remain unchanged in daily-manifest.mjs.
All custom holes, including unknown device-local entries, are hidden from app
selection/creation. Older lab bookmarks open curated standard play; offline
legacy engines remain available. Do not reintroduce retired entries through admin
ordering, custom merging, restore, saved-hole recovery or personal result buttons.
This is selection-only: no deletion of personal histories, bests, custom arrays,
saved rule versions or stats; no scoring/physics/input change or storage reset.
Raw exports and the complete local hole-library snapshot stay in the original
workspace data/ folder, not public static assets. A phone reload is required;
older running tabs cannot be remotely updated by static deployment.
Specification/evidence: reports/selection-cleanup-2026-12-11/.
Regression: node tests/test_selection_cleanup.mjs.


## Setup-earned dogleg-entry finishing (11 December 2026)

Implementation candidate, not deployed: saved `setup-earned-entry-v1` (`dogleg_entry`, data-bound, suffix `after`). On standard certified Par 5 distance holes, after at least two successful first-leg strokes, a landing unavailable directly from the tee uses .34 for automatic flag qualification. The frozen 66-word penalty tier uses max(.50, its original certified threshold), rescued to .38 by an eligible exact effective grade2/3 flag pair and .34 by grade4/5. FORM and TAKEN are explicitly excluded from the tier. Use both entered and actual scoring identities; do not apply universal stemming or infer pair grades for derivatives. Contact, destinations, safety, dogleg qualification, mid-leg/span finishing, pair-arrival allowances and the finishing stroke remain unchanged.

Direct reachability is exhaustive under the landing shot’s active saved first-leg rules rebased to the tee, over the full allowed vocabulary, including spelling, fixed-destination and contact/arrival rescue. Another entered form scoring as that lie also excludes the setup exception. Memoise only complete evidence with exact mechanical/model identity. Progressive browser play completes missing word packs only before a relevant setup entry needs that proof; render and ordinary play remain progressive. Frozen scoring-reference vocabulary retains a separate full mechanical model for this check.

Fresh browser games activate at zero. Restore, display, invalid input and free retry selection never adopt. Restored games adopt on the next valid committed suffix. Offline Game construction requires the explicit saved rule. Saved rule and entry evidence bind caches; older routes/numbers/records are preserved, and no selection or storage reset is performed. The score formula/native/application scorer identities stay fixed.

The original M≥.50 authoring rejection and max(.40,M+.01) certified thresholds remain unchanged, as does the independent one-retained-word guard. No holes or certificates are rewritten. Entry rescues use a frozen entry-only view of the published catalogue plus explicit current user numerical locks/removals, not unreviewed research model promotions; contact, mid-leg and Cleverness pair tables stay frozen. Rule, list/data and validation: `static/dogleg-entry.mjs`, `static/dogleg-entry-data.mjs`, `reports/setup-earned-entry-release-2026-12-11/`. New word-list/data changes require a new preserved version.


## Graded-pair refresh and setup-earned entry release (11 December 2026)

Andrew authorised deployment of setup-earned-entry-v1 together with all current
graded research pairs through BP56 and explicit user adjudications. The frozen
release is reports/graded-pairs-refresh-2026-12-11/. It contains 6,772 in-scope
graded/unknown records (6,763 numerical grades, nine preserved unknowns), including
fifteen historical-only low grades; 32 research records are explicit membership
exclusions. All 815 locks, 33 membership exclusions and 762 pending holds are
preserved. New runtime unified-pairs-v2 has 50,335 basic memberships and 3,641
eligible grade4/5 larger-assistance pairs. Unresolved flags/name/unstated-word
caveats do not gain new high assistance or positive promotion weight.

New browser suffixes use frequency-phrases-v5 and graded-recognised-arrival-v3;
all allowance sizes and mid-leg finishing calculations remain unchanged. The
old unified-pairs-v1 data, contact-v4, arrival-v2 and combined score-v5 release
remain readable and frozen for saved histories. Restore/invalid input/free retry
selection do not adopt new rules; next valid committed suffix does.

Current application Cleverness becomes combined-swow-monotone-target-norm-v6
with 5,209 positive norm-backed/inherited weights. Formula/model/geometry/native
v9 unchanged; exact saved mechanics are replayed, old numeric scores recalculate
on visit, existing namespace backup/stale-tab fences preserve player records.

The previously unpublished setup-earned-entry-v1 now binds this same current
grade view for exact pair rescues: 6,222 eligible grade2–5 pairs. Its 66-word
penalty list remains unchanged; FORM/TAKEN excluded. Entry thresholds .34 ordinary,
.50 listed without rescue, .38 eligible grade2/3, .34 eligible grade4/5. Only after
at least two successful first-leg submissions and full-vocabulary proof that
entered/scoring landing identity cannot arrive directly from the tee. Direct
thresholds, M veto, independent no-direct guard and automatic stroke retained.
No hole generation, selection/order/certificate edits or player storage reset.


## Approved dogleg-synonym opening screen (11 December 2026)

LEVEL_DESIGN.md now separately rejects direct dogleg access through up to three
fixed first-thought synonyms/near-synonyms chosen without reference to the tee,
even if the onward leg is interesting. Preserve clever contextual one-shot
arrivals. New authoring v5 requires explicit, hash-bound synonym nominations;
historical receipts/fixtures remain separate from current approval.

Exactly three of17 unattempted latest-batch holes are replaced in place:
#574 YELLOW–ACTOR–STEADY becomes AUTHOR–BUSINESS–STONE (daily-2031-07-10),
#575 WARN–EARLY–CELL becomes MASS–CHEST–ALBUM (daily-2031-07-11), and
#583 DISTANCE–CHAIR–COLLAR becomes FUND–LEG–LAY (daily-2031-07-12).
All13 attempted holes and14 other unattempted holes remain exact; public/admin
selection stays583. All1724 previous archive definitions/certificates survive;
archive count is1727. Progress/storage/mechanics/scorer/pair data are unchanged.
The current latest-thirty definitions follow reports/december-eleven-thirty/current-batch.json;
original new-holes.json is frozen historical evidence. Current complete audit
pointer is reports/hole-certification/current.json; original release audits remain
preserved. Implementation source: /private/tmp/wg-synonym-opening-20261211.
Publication/evidence: reports/synonym-opening-refresh-2026-12-11/README.md.


## Fresh batch and top300 curation (11 December 2026)

This published batch used the11 December freshness wording archived in its
report. Current editorial instructions are solely in LEVEL_DESIGN.md; the
12 December consolidation supersedes that wording. Engine and numerical
settings are unchanged by the editorial consolidation.

The completed batch has23 enjoyment4 promotions mixed at10..296; six ratings1–3
withdrawn from active public/admin selection, with all definitions/progress kept.
Unrated TRUST–FLOOR–MEMORY stays available, now#577. New30 appended#578–607,
permanent dates2031-07-13..2031-08-11;607 active,1757 permanently archived.
All1727 previous definitions/certificates and retained thresholds remain exact.
New batch pointer: reports/fresh-top300-thirty-2026-12-11/current-batch.json.
Current full audit pointer: reports/hole-certification/current.json. Earlier
reports/pointers remain historical. Default entry is the first new hole.
Implementation source: /private/tmp/wg-fresh-top300-thirty-20261211.
Publication/evidence: reports/fresh-top300-thirty-2026-12-11/README.md.


## Forward-opening replacement batch (12 December 2026)

Current generation uses only LEVEL_DESIGN.md, consolidated on12 December:
natural, useful forward exploration first; familiar words and gentle freshness
secondary. Passing three opening probes alone does not establish editorial quality.
Both independent literal endpoint screens, fixed dogleg synonyms, bounded watch/
colour checks, full-vocabulary M certification and independent replay are retained.
No mechanics or numerical settings changed.

The user withdrew the entire previous#578–607 batch (permanent dates2031-07-13
through2031-08-11). All30 remain in the permanent archive with exact definitions,
certificates and saved achievements preserved. TRUST–FLOOR–MEMORY
(daily-2031-06-13) is explicitly enjoyment4 and promoted from577 to150, retaining
its original identity/definition. All other retained definitions/relative order stay
exact. Replacements have new permanent IDs/dates2031-08-12..2031-09-10 and
append#578–607 after577 retained holes. Public/admin selection607; archive1787.
New batch pointer: reports/forward-opening-thirty-2026-12-12/current-batch.json.
Current complete audit pointer: reports/hole-certification/current.json.
Source: /private/tmp/wg-forward-thirty-20261212.
Evidence: reports/forward-opening-thirty-2026-12-12/README.md.
Earlier batch reports/pointers are historical. Player storage and live mechanics,
scorer, model and pair data are unchanged.

## Pair-data-only update (12 December 2026)

The current reviewed data release is `combined-swow-monotone-target-norm-v7`,
with `unified-pairs-v3`, `frequency-phrases-v6`,
`graded-recognised-arrival-v4` and `setup-earned-entry-v2`.
Shared pair catalogue: `6ee95a0e784131b0d4b973248ba08ad15742b49a465bbd7f67c2163f6863d2fa`.
It contains 50,292 basic recognised pairs, 8,358 numerical reviewed records,
4,521 eligible grade-4/5 permissions and 6,623 positive existing-formula
Cleverness weights. Setup-entry uses 7,777 eligible grade-2–5 records.
Accepted source bindings cover BP77–BP84, 1,057 locks, 76 exclusions and 762
older holds. Full raw evidence remains offline; unknowns are not promotions.
Preserve the existing basic .130 contact allowance, outgoing taper up to .040,
grade-4/5 .180 contact floor and .025 arrival shortfall, all setup-entry
thresholds/66 penalty words, model coefficients, geometry and native scorer.
All 607 public/admin holes and 1,787 archive definitions are unchanged.
Complete-vocabulary certification preserves every retained arrival threshold.
Older data tables/readers stay frozen; valid committed suffixes adopt the new
versions. Restoring or freely selecting a retry does not adopt new rules.
The existing scorer-version upgrade recalculates old scores when visited and
preserves routes, strokes and backups. Emergency rollback must retain v7
readers/tables; do not hard-revert to an engine that rejects newer saves.
Build, exact diff, tests and compatible rollback evidence:
`reports/pair-data-release-2026-12-12/README.md`.


## Familiar-forward thirty and reviewed mix (13 December 2026)

Current LEVEL_DESIGN.md strengthens active collection of less-used familiar
words, usable meanings in the visible starting context, predictable dogleg
association ladders including after setups, and mixing reviewed results by
observed strokes/thought feedback. Natural forward exploration remains first.
Numerical gates and bounded probing are unchanged. Current release labels in
the brief align with deployedv7: contactv6, arrivalv4 and setup-entryv2.

Twenty-three enjoyment4 holes from the completed#578–607 batch are mixed
at10..296. Seven1–3 holes (old578,584,589,594,598,603,604) are withdrawn only
from active selection. All1787 prior definitions/certificates, retained rules/
thresholds, explicit ratings, manual overrides and progress remain preserved.
The explicitly easy old599/600/601 are spaced at62/179/296. Other retained
relative order stays exact; the earlier unrated MIXTURE–REPLY–HOB remains.
Thirty fresh IDs/dates2031-09-11..2031-10-10 append#601–630 after600 retained.
Public/admin630; archive1817. Default entry is the first new hole.
New batch pointer: reports/familiar-forward-thirty-2026-12-13/current-batch.json.
Current audit pointer: reports/hole-certification/current.json.
Source: /private/tmp/wg-familiar-forward-thirty-20261213.
Evidence: reports/familiar-forward-thirty-2026-12-13/README.md.
The deployeda09cd815 v7 engine, model, score formula, pair data and storage
behavior remain unchanged. Unrelated original research workspace is preserved.


## Settled GP pair-data update (13 December 2026)

The current pair-data release is `combined-swow-monotone-target-norm-v8`,
`unified-pairs-v4`, contact `frequency-phrases-v7`, arrival
`graded-recognised-arrival-v5` and `setup-earned-entry-v3`.
Only the settled GP01/GP02 user decisions and STORAGE–SHED4 are added:
51 numerical locks (49 newly graded records, two unchanged existing grades)
and seven membership removals, including one formerly graded record.
Current views contain50,285 basic pairs,8,406 numeric reviewed records,
4,544 eligible grade4/5 pairs,6,652 positive existing-formula weights and7,825
eligible setup-entry pairs. All1,754 zero-weight rows remain; no compaction.
Existing grades/weights outside the58 decisions are exact. The1108 locks,
83 exclusions,762 older holds,raw nulls and historical evidence are preserved.
All630 public/admin holes,1817 archive definitions,thresholds,model/geometry,
scoring formula,UI and persistence behavior remain unchanged. Old v7 and earlier
saved-rule tables/readers are frozen; valid committed suffixes adopt current data.
STORAGE–SHED's recorded GRAVEL→GRAIN→STORAGE witness uses its archived
hole settings; it does not reintroduce that hole into the active selector.
Full vocabulary certification, saved-game checks and compatible v7 rollback:
`reports/gp-pair-data-release-2026-12-13/README.md`.

## Current-design thirty and reviewed mix (14 December 2026)

Current standard public/admin selection has654 holes:624 retained rated4/5
plus30 new unreviewed holes appended at#625–654. The latest24 keeps (23 fours
and one five) are mixed at8..284 using observed results/ease feedback; six1–2
are withdrawn from selection only. Permanent archive now1847, all1817 previous
definitions/certificates exact. IDs, progress and unrelated retained order stay
unchanged. New IDs run daily-2031-10-11 through daily-2031-11-09.

Only on-disk LEVEL_DESIGN.md governed nomination/editorial review. Its gentle
praise/superlative warning remains; only stale released-rule labels were corrected
to contact-v7/arrival-v5/setup-entry-v3. Frozen v8 mechanics, pair data and scorer
remain exact. Authoring preflight includes independent endpoint screens and
SIGHT–TRUST–STAKE, synonym, direction, colour and negative mutation controls.
All654 holes have current complete certification and setup-entry audits; new30
also have independent whole-vocabulary Game replays. Current batch and release
evidence: reports/superlative-thirty-2026-12-14/. Original research runtime stays
untouched; future releases must start from actual production rather than its
older local runtime. No pair grading, mechanic change or historic migration.

## Visible-reading thirty and reviewed mix (16 December 2026)

Current public/admin selection is677:647 retained rated4/5 plus30 new unreviewed
holes appended#648–677. The latest23 fours are mixed at8..294; four observed
eagles are spread and hard keeps650/651 are separated at99/255. Seven1–2 holes
are withdrawn from selection only. All1847 old archive definitions/certificates,
IDs, progress and unrelated retained order remain exact; archive now1877.
New permanent IDs run daily-2031-11-10 through daily-2031-12-09.

Only current LEVEL_DESIGN.md governs generation, including the approved warning
about the ordinary reading suggested by the visible pair. Stale rule labels were
aligned to the already-released contact-v10/arrival-v8/entry-v6. Official v11
Cleverness,28-word policy,pair tables,models,vocabulary and mechanics stay frozen.
Authoring preflight includes independent endpoint screens,SIGHT–TRUST–STAKE,
synonym/direction/colour controls and negative mutations. Full677-hole current
certification/setup-entry audits and30 independent Game enumerations are bound
in reports/visible-reading-thirty-2026-12-16/. Use actual deployed source for
future work; the original dirty research runtime remains untouched. No grading,
new mechanic/scoring release or historical migration accompanies this collection.

## Flow replacement thirty (17 December 2026)

The user withdrew the entire prior #648–677 batch from active selection only.
All 30 definitions, certificates, IDs and saved achievements remain intact in
the permanent archive. The first 647 active holes keep exact order and settings.
Thirty replacements using the current `LEVEL_DESIGN.md` and shared authoring
bank append as #648–677, with new IDs `daily-2031-12-10` through
`daily-2032-01-08`. There are 677 active holes and 1,907 archive definitions.

Reports and current batch pointer: `reports/flow-replacement-thirty-2026-12-17/`.
The revised brief prioritises usable breadth and ordinary room to change
context while retaining all authoring checks. v11 mechanics, scorer, model,
pair data and player storage behaviour are unchanged. No unrelated promotions
or reordering accompany this replacement. Use the actual published source,
not the older research runtime, for any future release.

## Breadth replacement thirty (17 December 2026)

The user withdrew all thirty previous playtest holes from active selection.
The archive retains those definitions, certificates and saved identities.
The first 647 active holes keep their existing order and settings. Thirty
replacements from the current `LEVEL_DESIGN.md` and shared authoring bank occupy
#648–677 with new IDs `daily-2032-01-09` through `daily-2032-02-07`.
There are 677 active holes and 1,937 archive definitions.

The current batch and verification records are under
`reports/breadth-replacement-thirty-2026-12-17/`. The editorial review applies
usable breadth at tee and dogleg and allows narrower flags when earlier choices
give players room to approach them. Authoring checks and the published v11
engine, model, scoring, storage and reviewed-pair rules carry forward.

## Top 400 mix and thirty new playtests (18 December 2026)

The selection has 702 active holes. Twenty-five reviewed keeps are spread
across #11–394 using observed difficulty. The five withdrawn holes retain
their archive definitions, certificates, IDs and progress. Thirty new holes
append at #673–702 using the current `LEVEL_DESIGN.md`. RAMBLE is excluded
from future authoring in every endpoint position. Current batch and release
evidence are under `reports/top400-thirty-2026-12-18/`. The existing mechanics,
Cleverness, historical definitions and storage behavior carry forward.

## Top 450 mix and thirty new playtests (18 December 2026)

The active selection has 727 holes. Twenty-five reviewed keeps are spread
through #13–447. Five withdrawals preserve archive definitions and saved IDs.
Thirty new playtests append at #698–727 from the current `LEVEL_DESIGN.md`.
The shared authoring pool contains 1,063 words after 28 reviewed additions and
the removal of CARVE from nomination. Authoring receipts include both the
original screens and an exhaustive replay under the deployed breadth rule.
See `reports/top450-thirty-2026-12-18/` for the current batch and release proof.
