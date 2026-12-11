# Word Golf — development reference

Current context: 7 December 2026. Prefer the executable live paths below over historical reports or old mode names. Update this reference when a deliberate product decision changes; it is not a development diary.

## Product and architecture

- Standard Word Golf is a collection of numbered, three-word **Par 5 dogleg holes**, with unlimited strokes and attempts. Players explore and improve independently recorded fewest strokes and highest Cleverness. There are no standard-mode course submissions, attempt locks, golf-result score caps or leaderboards.
- Public players and `?admin=1` share the curated active collection and choose-hole selector. Archive-only and custom holes are no longer added to app selection; older lab bookmarks open standard curated play. Public/admin play shares persistence. Permanent archive definitions and offline experimental implementations remain preserved.
- The deployed application is static: `static/index.html`, `static/app.js`, `static/style.css`. GitHub Pages publishes `static/` at <https://dixelstuff.github.io/escape-velocity/> through `.github/workflows/pages.yml`.
- **`static/engine.mjs` is the authoritative game engine**, including `Game` and the browser client. Python/offline research implementations are not the authority for live mechanics.
- `static/progressive-model.mjs` loads the existing GloVe vocabulary/vectors progressively from `static/model/`. Render the hole before word data finishes loading; fetch missing chunks and reuse caches. Keep gameplay and Cleverness standalone in the browser, without live dictionary APIs, LLM or scoring-server dependencies.

## Gameplay invariants

- Approved on 7 December 2026: standard Par 5 distance play uses saved `gentle-flag-contact-v1` (`flag_contact_curve`, with an `after` activation boundary). Forward submitted second-leg contact retains the original curve through 65% of the whole leg, then 87.5% of its original slope: subtract `(launch_max-launch_min) * max(0, trip_fraction-0.65) * 0.125` before existing contact adjustments. Standard .095–.215 full-distance base becomes .20975 (maximum reduction .00525). Preserve hub surcharge, raw vectors, dogleg contact, arrival/autofinish qualification, automatic stroke, backwards-shot costs, word-form rescue and scoring identity. Fresh browser games activate at zero; restored games adopt only on the next valid committed shot, never restore/retry selection. Offline/historical replay requires the explicit saved rule. Cache/evidence keys include it. B (narrower word-form rescue) was declined; keep existing rescue unchanged. Implementation: `static/flag-contact-curve.mjs`; release checks: `reports/gentle-flag-contact-release-2026-12-07/README.md`.

- The played word's connection to the **ball word** determines contact; its connection to the **target word** determines advancement. Longer shots require stronger contact. Useful small setup shots are intentional, not inherently inefficient mistakes.
- Initially target the dogleg. Any legal word landing within its shaded region can satisfy it; the literal dogleg word is optional. Then target the flag, anchoring the second leg to the **actual landing word**. Choosing a landing should affect onward possibilities.
- The flag word may be played as a first-leg setup, but cannot bypass the dogleg. Existing rules allow reuse across legs; preserve their distinction from same-leg repeat restrictions. Separate occurrences of a word need separate lie/label identities.
- Tapping an earlier landed word or tee selects a retry prefix. Selecting/changing that prefix is free; committing the next shot starts the new attempt. Returning to the current lie must not inflate attempts. A miss ends that attempt and resumes exploration from the last lie. Typing a previous word is not a special backward-shot mechanic.
- Focusing and leaving an empty input must preserve the route and previous labels. Returning to an existing dogleg lie must not replay its shot or announce a new dogleg arrival.
- Automatic completion adds a finishing stroke. Current standard holes use certified **`hybrid-arrival-v2`**: reject a triple if its maximum legal direct-arrival flag connection **M ≥ 0.50**; otherwise fix its arrival threshold at **max(0.40, M + 0.01)** with full precision. `static/hybrid-arrival-policy.mjs`, `hybrid-arrival-evaluator.mjs` and `hybrid-arrival-catalogue.mjs` define, evaluate and bind this policy. V1 retains `DOGLEG_FINISH_RULE='strong-arrival-v1'` and **0.32** for historical replay/experiments. `SECOND_LEG_FINISH_SPAN=0.12` still applies only after a subsequent second-leg shot. Preserve scoped deferred-finish/contact/direction rules; a counterfactual uses the same hole threshold, never a recalculated one.
- First-leg rescue geometry is `fixed-destination-v1`: a word's semantic destination and dogleg inclusion must be consistent regardless of its preceding lie or contact outcome. Contact rescue must not move a word into/out of the dogleg.
- Standard Par 5 distance play uses saved `short-leg-finishing-recovery-v1` (`short_leg_recovery`, with an `after` activation boundary). While still on the actual dogleg landing, before any successful second-leg shot, a contact-qualified word that already qualifies for automatic finishing may recover backwards. Setting C uses `gap = green threshold - actual landing/flag cosine` and allowance `0.01 + 0.065 * clip(1 - max(0, gap)/0.05, 0, 1)`, measured below `min(best progress, green threshold)`. Existing legal shots remain legal; the extra recovery applies only at gap < 0.05. Keep the separate automatic stroke, destinations, contact, arrival thresholds and scoring identity unchanged. Fresh browser games activate at zero; restored histories adopt on the next valid committed submission, never on restore or retry selection. Offline games require the explicit saved rule. Experiments retain their own mechanics.
- The frozen contact baseline (`frequency-phrases-v1` and `frequency-phrases-v2`) uses: rarity allowance `0.038 * clip((4-Zipf)/1.5,0,1)`; frequency surcharge `0.005 * clip(Zipf-5,0,1)`; exact incoming phrase allowance **0.130**; exact outgoing phrase allowance `0.040 * clip((ball/played cosine-0.10)/0.15,0,1)`. Add these to ordinary contact only, retaining hub correction and a zero required-contact floor. Standard new exploration now uses `frequency-phrases-v3`: the explicitly approved supplement additionally supplies a minimum effective contact of **0.18** as described below. No suffix penalty, slang boost or special phrase frequency exemption. Destinations, safety, dogleg/flag thresholds and automatic finishing requirements stay unchanged.
- Contact dictionary evidence is a compact, uniformly extracted exact two-word/hyphenated pair union from Princeton WordNet 3.0, Open English Wordnet 2025 and the complete Wiktionary/Kaikki phrase-POS subset; it is not the old targeted Wiktionary prototype. Curated spelling variants share maximum frequency and phrase identity. See `static/CONTACT-SOURCES.md` and `reports/contact-live/`. Freeze this rule’s data; future data changes require a preserved new version. Fresh standard games activate at `after:0`; old prefixes remain under old mechanics, with new contact rules adopted on the next committed shot or retry suffix. Offline/historical `Game` construction never silently adopts them. Experimental bunkers, headwind, alternate-vector and legacy modes keep their existing rules.
- Preserve saved rule versions and activation boundaries when replaying older histories. The explicitly approved hybrid live migration replays standard routes under certified current rules and selectively discards incompatible routes/scores; offline histories retain original mechanics. See the approved migration below.
- `static/spelling-equivalence.mjs` gives curated UK/US variants a shared semantic representation, including endpoint words, while preserving entered spelling for display and preventing repeat exploits. Existing plural/word-family rescue is deliberately limited to boundary cases; do not replace it with universal stemming or broaden it casually.

## Vocabulary extension compatibility

- Current model: **38,128 words**, including the 1,822-word `play-vocabulary-v2` extension. Preserve the original 36,306 IDs/rows and existing input policy. The separately proposed 50 old-word removals are not deployed.
- `static/vocabulary-release.mjs` records the frozen reference boundary. Old-word rescue and spelling choices must not acquire new representations merely because words were appended. No universal stemming or new phrase credits are implied.
- All-original-word live scoring uses the frozen original reference; routes containing appended words use the expanded model and appended profiles. Keep old numeric scores and the scorer identity stable. See `reports/vocabulary-expansion/README.md` for build, profile, cache and report-key compatibility details.

## Live Cleverness

Standard, default-vector dogleg holes now use **`combined-swow-monotone-target-norm-v4`**.
`static/active-cleverness.mjs` owns application score/report identities and exact state keys;
`static/combined-cleverness/release.mjs` binds the fixed model, catalogue and geometry hashes.
`static/combined-cleverness/index.mjs` first rebuilds native mechanical evidence with the
saved rules, then applies the recommended cumulative scorer. It includes revised ingenuity
(sqrt endpoint gap and complete compatible moment/stage selection), full SWOW association
features and role-owned reviewed expression support. The 69-feature fixed monotone head
operates within ±10 × the native leg factor of the revised-ingenuity anchor, bounded by
the unchanged native leg ceiling. Expression coefficients cannot be negative.

The previous frozen v4 release contains 846 reviewed pairs (all known grades), 635 with positive norm-backed/inherited weights. The source-filtered release removes 299 former live entries, adds 408 reviewed entries, and preserves the 666 dataset members plus 180 explicit outside-dataset grade-4/5 exceptions. Accepted user corrections are preserved; unresolved review flags and missing direct norms do not acquire new positive weights.
Pair-grading editorial locks live in `reports/pair-grading/editorial-locks.json`.
BACK–FORWARD, STONE–THROW, HIGH–HAT, POOL–STICK, DARK–NIGHT, HIGH–TABLE,
SWEAR–DOWN, AXE–WOOD and COUPLE–DIVORCE are locked at grade 2 and must
never be selected as future controls, repeats or new ungraded work unless the
user explicitly reopens them. FILM–MOVIE and SPEAK–SPEECH are locked at 1;
PRICE–VALUE and DECIDE–RULE are locked at 2, with the same exclusions. The
registry now has 815 permanent numerical locks: the previous767 plus48
BP52–BP56 numerical decisions in
`reports/bp52-56-user-adjudications-2026-12-10/adjudications.json`.
All52 run cases settled:14 retained grades,15 explicit assignments,19 unmarked
new proposals set to3,and four permanent pair removals ABOUT–HEDGE,
ACCESS–PROFILE,APPLE–BELL and GIANT–WATER. Membership exclusions now total33.
All762 older pending holds,including BLINK–AWAY3,preserved unchanged.
The previous767 comprise the previous706 plus61
BP47–BP51 decisions in
`reports/bp47-51-user-adjudications-2026-12-10/adjudications.json`.
All63 run cases settled:26 keeps,six explicit assignments,29 unmarked entries
set to3,and two permanent pair removals(CITIZENSHIP–DAY,SACRED–WRITING).
Membership exclusions now total29. All762 older pending holds,including
BLINK–AWAY3,preserved unchanged. The previous706 comprise the previous602 plus104
BP37–BP46 decisions in
`reports/bp37-46-user-adjudications-2026-12-10/adjudications.json`.
All112 run cases settled:49 keeps,14 explicit grade assignments,41 unmarked
entries set to3,and8 permanent pair membership exclusions. Membership exclusions
now total27. All762 older pending holds,including BLINK–AWAY3,preserved unchanged.
The previous602 comprise the previous469 plus133 BP27–BP36 decisions in
`reports/bp27-36-user-adjudications-2026-12-09/adjudications.json`.
137 cases settled; BLINK–AWAY3 remains held. Membership exclusions now total19.
The previous469 comprise409 plus60 BP21–BP26 decisions in
`reports/bp21-26-user-adjudications-2026-12-09/adjudications.json`.
The previous409 comprise the previous361 plus48
BP16–BP20 decisions in
`reports/bp16-20-user-adjudications-2026-12-09/adjudications.json`.
PROFIT–CENTER,PUBLIC–BODY,TARGET–LANGUAGE,WEAPONS–PLATFORM,LIFE–CLASS,
REDUCED–CIRCUMSTANCES,SUN–HELMET,SUN–WORSHIPPER,WINE–WAITER and LEAN–BACK
are explicitly3;the other38 numerical decisions retain current grades. All48
permanently locked. CHICKEN–LITTLE,PLAY–READING,MINORITY–REPORT,KISS–FOOT and
BELL–SEAT are permanently excluded from membership/new/control/repeat grading,
with original grades/null and raw provenance retained;no numerical removal grade
invented. All53 BP16–BP20 cases settled;membership exclusions now total10.
The previous361 numerical locks comprise the previous308 plus all53
BP10–BP15 numerical decisions in
`reports/bp10-15-user-adjudications-2026-12-09/adjudications.json`.
Sixteen new highs remain4,twenty-three become3,seven existing high controls and
five other existing grades are retained,and FULL–BLOOD / UNION–CARD become2.
All57 run cases are settled. COUNCIL–BAND,CUSTOMER–MAN,JUMP–LIST and
PEAK–PRODUCT are permanently removed from pair membership/new/control/repeat
grading without invented numerical grades;their historical evidence remains.
Those decisions formed the previous5 membership exclusions including SEAT–PITCH. The previous308 comprise
the previous277 plus fourteen BP06–BP09
keeps and seventeen explicit grade3 demotions in
`reports/bp06-09-keep14-user-adjudications-2026-12-09/adjudications.json` and
`reports/bp06-09-demote17-user-adjudications-2026-12-09/adjudications.json`.
All thirty-one permanently locked; six already-lower-grade run cases remain pending.
The previous 277 comprise the previous 258 plus nineteen BP
random-audit confirmations in `reports/bp-audit-feedback-2026-12-09/adjudications.json`.
DIRECT–ELECTIONS is held for editorial removal from accepted highs; original4
retained, suggested3 not applied or locked. The previous 258 comprise
the previous 228 plus thirty BP-run
editorial decisions in `reports/bp-run-user-adjudications-2026-12-09/adjudications.json`.
Eight BP high-grade cases are retained, twenty-two demoted below4 to contextual3;
all thirty permanently locked. Twelve lower-grade BP holds remain unresolved.
The previous 228 comprise the previous 208 plus twenty MI-run
editorial decisions in `reports/mi-run-user-adjudications-2026-12-09/adjudications.json`.
Eleven named cases are demoted to contextual grade3; nine4-versus5 disagreements
are confirmed at current grades. All twenty permanently locked; other22 high cases
remain pending. The previous 208 comprise the previous 207 plus HAPPY–FAMILIES,
explicitly assigned grade 3 and permanently locked in
`reports/happy-families-user-adjudication-2026-12-09/adjudication.json`.
The previous 207 comprise the previous 189 plus eighteen
MP random-audit confirmations recorded in
`reports/master-pilot-audit-feedback-2026-12-09/adjudications.json`.
SPRING–BALANCE remains unadjudicated at 4, held pending confirmation; its proposed
grade 3 is coordinator-inferred only and is not applied or locked. The previous 189 comprise the previous 163 plus all 26
MP01–MP03 editorial decisions in
`reports/master-priority-pilot-user-adjudications-2026-12-09/adjudications.json`.
FILE–FORMAT and FACE–PAINT remain at 5; CONVENTION–CENTER, AUTOMATIC–PISTOL,
MACHO–MAN and BEER–KEG at 4; COMPUTER–MENU remains at 3. The other nineteen
listed cases are now 3. All 26 are permanently locked. The previous 163 include
the previous 162 plus the permanent
grade-2 lock in `reports/pair-mechanics-alignment-2026-12-09/user-decisions.json`.
Do not resurface that settled pair for grading, controls or editorial discussion
unless Andrew explicitly reopens it. The previous 162 include the prior 97 plus
all 65 supplement shortlist decisions approved on 9 December 2026. IRON–FILING, FROST–OVER,
VIRAL–VIDEO, BIRD–TWEET and TOXIC–RELATIONSHIP are locked at 4; the other sixty
supplement shortlist cases are locked at 3. See
`reports/supplement-run-user-adjudications-2026-12-09/adjudications.json`.
The previous 97 comprise the original fifty-six, thirty-five DS15–DS24 shortlist
cases and six subsequent audit cases demoted to 2 on 9 December 2026. The six audit cases are FLOATING–VOTER,
SCHOOL–RIDING, OUT–WAIT, CHERRY–WILD, BOUQUET–BRIDE and BLOCK–BRAKE; see
`reports/ds15-24-audit50-user-adjudications-2026-12-09/adjudications.json`.
Andrew’s standing instruction is to permanently lock his explicit pair-grade
decisions by default unless he expressly says otherwise. Qualitative feedback
without a decided grade remains pending. Do not retroactively relabel historical
decisions. See `reports/ds15-24-user-adjudications-2026-12-09/adjudications.json`.
DRAW–INFERENCES, CELEBRITY–CHEF, PORTRAIT–PAINTER and WETTING–AGENT are confirmed
at 4; EMERALD–ISLE and UNITED–KINGDOM at 5, without new permanent locks. The 22 cases in
`reports/dot-pair-grading-mx18-22-2026-12-08/adjudications.json` are also locked:
SLIP–OVER and HUSH–QUIET at 4, the other twenty at 2, with the same
new/control/repeat exclusions. The nineteen MX23–MX27 shortlist cases and audit
DRESS–CLOTHES / SEND–DOWN are locked at 2; see
`reports/dot-pair-grading-mx23-27-2026-12-08/adjudications.json` and
`reports/high-grade-random-spot-audit-mx27-2026-12-08/adjudications.json`.
MILK–GLASS is adjudicated at 3; the other seventeen audit grades are confirmed,
without additional permanent locks. Future batch builders must apply
`scripts/pair-grading-editorial-policy.mjs` and bind the registry hash. Preserve
historical frozen controls/results. Use rotating controls to check fresh 4–5
calibration and discover unresolved promotion/demotion cases for editorial locking,
rather than repeatedly revisiting settled locked pairs.
Prefer rotating model-reviewed cases that could merit a new editorial decision;
do not routinely seed every batch with the same settled user decisions.
New ungraded pairs must come from the large dataset pair list, not a pool restricted
to personal played routes. Apply `reports/pair-grading/new-pair-source-policy.json`;
played history is not an eligibility requirement or a fallback source. Additional
exact pairs may enter only when Andrew explicitly submits them; do not mine routes
automatically. Future batch design is 60 dataset-new + 40 blind controls, excluding
locked cases. See `reports/pair-grading/FUTURE-PROCESS.md` for confirmed rules,
recommended defaults, provenance and validation requirements. Preserve
all previous grades, locks, holds and historical batch provenance.
Current grading instructions use the hash-bound `short-pair-rubric-v4-established-term-identity`
in `reports/pair-grading/future-process-config.json`. Genuine compounds/fixed
expressions can merit 4–5 despite literal, predictable or somewhat specialised
meanings; generic templates or dictionary inclusion alone do not establish lexical
identity. An established term is eligible for a high grade, but does not automatically
deserve one. Consider whether the exact pairing carries a particularly distinctive
shared identity. Conventional labels and productive combinations can remain grade 3,
even when familiar and valid. Do not add a transparency penalty or tighten
familiarity requirements.
Keep historical rubric versions and frozen batch answers unchanged; no existing
grade changes are implied by this clarification.
For new pair batches, follow `reports/pair-grading/current-reviewed-catalogue.json`
to the current research baseline, including post-pilot user adjudications. Frozen
batch handoffs remain historical and must not overwrite the current user grades.
The current research view has 6,789 source records after completed BP56: 5,801 exact-two-token dataset
members, 180 explicitly retained outside-dataset grade-4/5 exceptions and 577
explicitly approved supplement additions plus 231 master-contact additions. It includes
current user adjudications. The historical reviewed-key exclusion ledger has 7,880
keys; there are 762 pending holds and 815 permanent numerical locks. Follow the current pointer
and source policy rather than the frozen initial consolidation. See
`reports/supplement-run-user-adjudications-2026-12-09/README.md`. The published 846-row view remains frozen.
See `reports/dataset-filtered-pair-catalogue-2026-12-08/`. The full historical
review exclusion catalogue in `new-pair-source-policy.json` must also be applied;
removed pairs are not ungraded. All 815 locks and prior user decisions remain
preserved in the registries/original catalogue even when absent from the active view.
The approved filter is now published in the 846-row live catalogue; weights and release checks are frozen in `reports/reviewed-pairs-846-release-2026-12-08/`.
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
`static/cleverness-storage-upgrade.mjs` preserves all four history/result/backup records byte for byte in a new internal namespace once per release, fencing off older scoring tabs without clearing history; origin locks serialise simultaneous startup upgrades. The graded recognised-pair arrival allowance is a separate mechanics release; see below.

The frozen native identity is **`band-free-harmonic-v9-finishing-role82`**, defined in `static/cleverness-score-config.mjs`. The underlying relaxed-leg operator retains its v4 name. Entry points are `static/vector-cleverness/index.mjs`, `band-free.mjs`, `static/score-stretch.mjs` and the dogleg evidence modules.

- Entirely vector-based. Preserve semantic ingenuity **I**, strategic effectiveness **S**, route elegance **E**, legal skippability and strongest meaningful sequence selection. A useful setup or outstanding pivot can matter without every word being exceptional. No morphology penalty, golf-result bands or player-percentile interpretation.
- Opportunity factor: `1 / (1 + 0.08 * max(0, N - 1))`, using the existing opportunity count. Foundation: `H = 2IS/(I+S)` with the implementation's zero guard; `Q = clip(0.5 + 1.3*(H-0.5) + 0.4*(E-0.5), 0, 1)`.
- Actual leg factors: **1–2 strokes: 1.00; 3: 0.92; 4: 0.80; 5: 0.60; longer: `0.60 * 0.65**(strokes-5)`**. Multiply the two factors to obtain `L`; respect authoritative automatic-stroke counts.
- Base raw score: `min(100 * Q**(2/3) * L + bonus, 100 * L)`. One-stroke bonus is **`2 * Q * L` once per route** if either actual leg took one stroke, never twice for 1+1. Use unrounded values through final calculation.
- The final monotone cubic Hermite stretch uses raw/display knots (0,0), (77.73883076690672,82), (100,100), with slopes 1/2/1. The centre preserves the point previously displaying 82, not a target average. Transform the ceiling consistently; historical scorer versions retain their original curve.
- A replay-proven, nonremovable subsequent second-leg finisher receives the existing full demonstrated-role treatment in both I and S, retaining specificity attenuation. Immediate dogleg finishes, legal flag bypasses and unrelated errors do not establish this role. `static/finishing-role.mjs` supplies route-bound evidence; incomplete old reports cannot acquire the new score identity.
- Old stored Cleverness numbers are invalidated while route/state and stroke achievements remain intact. Recalculate retained routes only when their hole is visited. Your game counts, lists and averages include only holes with a current-version score for their retained fewest-strokes route; unvisited old holes do not count.
- The live pipeline also includes bounded dogleg strategic-access credit and continuation correction. Counterfactuals replay the observed route with the authoritative engine, not a search for all alternatives. Merely replacing a landing with a later word is not proof of redundancy: check actual strokes saved and whether the finish remains possible. Avoid stacking relevance, geometry and elegance deductions for the same removable landing.
- Exact adjustment definitions and controls: `reports/dogleg-strategy-bonus/README.md` and `reports/dogleg-continuation/README.md`. The retained v8 incoming-access correction is defined in `reports/incoming-dogleg-credit/README.md`: only arrivals after two or more first-leg strokes qualify; one-shot arrivals retain their existing score. Restore demonstrated incoming relevance within S, deduct overlap with the existing incoming bonus, and preserve its original outgoing budget. These later reports supersede the earlier live-version labels. Keep UI, saved summaries, comparisons and exports on the same final scorer/version; insufficient old evidence requires reanalysis, not relabelling.
- Full finishing-role and curve/migration specification: `reports/finishing-role-live82/README.md`.
- Never tune scoring to guarantee a particular golf-result distribution. A clever par can outscore an ordinary birdie. Preserve skippability based on legal shots, not word resemblance.

## Graded recognised-pair arrival release

- `static/arrival-pairs.mjs` defines `graded-recognised-arrival-v1`, a separate mechanics release from combined Cleverness. Its frozen shared-catalogue view contains 138 eligible reviewed grade-4/5 pairs; preserve existing unresolved review flags and unstated-word/name exclusions. Both grades receive the same maximum 0.025 raw shortfall allowance, with no stacking. Positive Cleverness weights, contact membership, dictionary phrases and SWOW do not independently grant arrival permission. `scripts/build-arrival-pairs.mjs --check` verifies all 217 catalogue entries and the exact frozen view/provenance.
- Apply only after ordinary contact and safety. First-leg assistance records qualification without changing destination and anchors the second leg to the actual word. Subsequent second-leg assistance uses the ordinary span-adjusted finishing requirement, retains the automatic stroke and never applies on the dogleg-entry shot. Existing word-form rescue wins first; do not infer arrival permission for derivatives.
- Save `pair_arrival` version/data/allowance/activation plus event evidence. Fresh browser games activate at zero; restored histories remain unchanged until a valid committed shot adopts the suffix. Retry selection alone does not adopt. The independent saved `no-direct-completion-v1` safeguard defers one-submitted-word/two-stroke completion using retained route accounting, without inventing a stroke. Historical offline histories retain their original guard and thresholds.
- New authoring uses `pairHybridSettings` and `hybrid-arrival-policy-v2-pairs` certificates with the same M >= 0.50 rejection and max(0.40, M+0.01) threshold assignment. Retained v1 certificates/thresholds are preserved; `scripts/verify-arrival-release.mjs --check` verifies their additive complete pair-arrival coverage. Do not rerun the original selective migration for this release. Score formula/model/native identity remain unchanged; rebuild mechanical evidence and include saved arrival rules in cache identities.
- Review and verification: `reports/recognised-pair-arrival-release-2026-12-06/README.md`. Deployed on 6 December 2026 as `5c842c4`; both the authoring certification and independent runtime guard are retained.

## Live contact-pair allowances

- Latest assistance-tier clarification (9 December 2026): one pair list supplies modest basic help to listed pairs: existing incoming allowance 0.130 and outgoing allowance up to 0.040. Basic assistance is based on pair membership, without a separate high-grade cutoff. Larger assistance—the existing 0.18 effective-contact floor and maximum 0.025 arrival shortfall—is reserved for effective grades 4–5, with explicit user decisions/locks taking precedence. Use the same pair membership in both contact roles; keep their existing numerical calculations. SWOW/human recognition prioritise review only. This supersedes the earlier unresolved question about a minimum grade for basic contact assistance; do not introduce a second independently maintained pair list. Preserve raw vectors, geometry, safety, automatic finishing stroke and historical saved rules. Decision: `reports/pair-mechanics-alignment-2026-12-09/assistance-tiers.json`. This is the intended versioned design; the live tables have not yet changed.

- Mechanical grade clarification (9 December 2026): the intended 0.18 effective-contact floor and maximum 0.025 arrival shortfall are for grades 4–5. Preserve the existing 0.130 ordinary incoming allowance and up-to-0.040 outgoing allowance sizes. The baseline contact grade cutoff is not newly specified by the user’s question; do not assume every master candidate receives contact assistance. See `reports/pair-mechanics-alignment-2026-12-09/user-decisions.json`. Runtime remains unchanged until the unified versioned release.

- Selection/mechanics separation (9 December 2026): Andrew explicitly wants SWOW strength and human recognition to select/prioritise master-list pairs for LLM grading; ultimately the effective LLM grade, overridden by his explicit decisions/locks, is the shared authority for mechanical pair assistance. Raw SWOW/recognition evidence remains preserved but must not independently grant mechanical pair allowances in that intended unified design. Vector geometry and existing numeric mechanical settings remain intact. Selection cutoffs/ranking, grade-to-permission mappings and the transition for ungraded live pairs are not yet specified; no numerical policy or new grading run is inferred. See `reports/recognised-pair-unification-2026-12-09/master/selection-and-mechanics-direction.json`.

- Grade-based contact direction (9 December 2026): Andrew clarified that earlier pair approvals were effectively informal grading, and the future connection mechanism should use the master catalogue's effective grade for recognised-pair contact eligibility. Preserve existing numeric thresholds/allowance sizes and raw vector contact; retain original informal approvals as evidence without inventing numerical grades. The grade-to-contact eligibility mapping and treatment of still-ungraded live pairs remain to be specified; no cutoff, automatic removal of support or runtime change is implied. Decision: `reports/recognised-pair-unification-2026-12-09/master/grade-contact-direction.json`.

- Master-list follow-up (9 December 2026): `reports/pair-grading/master-pair-catalogue.json` is the current offline master pointer, built by `scripts/build-master-pair-evidence.mjs`. All existing active contact pairs, including the 12,305 formerly outside the dataset/additions scope, are admitted to the progressive grading pool; a separate admission decision is no longer required. This is prospective grading intake, not automatic recognition permission or a live change. Preserve exact MWE human recognition records, dictionary evidence, directional USF/EAT data, existing SWOW tuples/profile references, original LLM/user reviews and all missingness/locks/holds. `master/grading-backlog.json` and `master/grading-policy.json` under the consolidation report define new-pair eligibility and read UP reservations. Future master-pool batches may use the dataset, existing active contact pairs and approved additions; historical DS policies remain frozen, and arbitrary route/association-graph mining is not authorised. The original first-consolidation files remain historical snapshots. Supplement pack sizes/status follow their separate bound `grading/run-config.json`; preserve those packs and never redraw them incidentally.

- Approved consolidation direction (9 December 2026): one recognised-pair catalogue and one effective grade per unordered spelling-equivalent pair, shared by contact, arrival and Cleverness. Pair membership must not depend on incoming/outgoing role; remove legacy role restrictions, including DATA–CENTRE's outgoing-only exception, in the future versioned release. Preserve existing thresholds/allowance sizes, user decisions, locks and historical replay. The offline candidate catalogue and source reconciliation are built by `scripts/consolidate-recognised-pairs.mjs` in `reports/recognised-pair-unification-2026-12-09/`; this is not a live release. The 605-pair GloVe supplement review is complete: 602 new reviews (601 numerical grades, one preserved unknown) and three preserved existing grade-5 cases. `scripts/prepare-unified-pair-grading.mjs` prepares only the first blind supplement pack (UP01: 60 new + 20 controls; five per grade 2–5); it does not run a grader. Andrew authorised all 602 supplement pairs: the frozen `grading/run-config.json` under that report specifies UP01–UP10 at 60/20 and UP11 at 2/20. UP01–UP11 are imported and independently verified; the full 602-key queue is exhausted. The run is closed in `grading/run-completion.json`. No further batch or audit is authorised. The 65-case specificity shortlist is now adjudicated: five at4, sixty at3, all permanently locked. The other22 new holds and62 control disagreements are unchanged. Frozen run results are in `reports/supplement-run-up01-11-2026-12-09/`; current decisions and offline unified candidate are in `reports/supplement-run-user-adjudications-2026-12-09/`. Use `scripts/intake_unified_pair_grading.py`, not the DS-only intake/filter, and independently verify frozen returns/publication with the UP verifiers; `scripts/verify_completed_unified_pair_run.py` audits the completed run. The superseded ungraded 60/40 pack is archived with its original new draw preserved. This explicitly requested supplement intake is separate from ordinary dataset-new DS batches. Legacy contact entries outside the approved source dataset/additions remain pending reconciliation, not automatically approved or deleted. All existing live lists/rules below remain historical/current runtime inputs until the unified release passes grading, reconciliation and gameplay checks.

- Standard new exploration uses **`frequency-phrases-v3`**, retaining the 32,297 unordered v2 reviewed/dictionary-supported pairs and their existing allowances. `static/contact-pair-table.mjs` is built from `reports/contact-pairs-v2/selection.json` by `scripts/build-contact-pairs-v2.mjs`, using existing model word IDs. Preserve its model/vocabulary binding.
- Keep the established contact-only recipe: rarity maximum **0.038**, frequency penalty maximum **0.005**, incoming pair allowance **0.130**, outgoing allowance **0.040** tapered by raw ball/played cosine from **0.10 to 0.25**. `static/contact-recognized-pairs.mjs`, built from frozen `reports/contact-pairs-v3/selection.json`, adds 605 explicitly approved pairs (564 modern associations and 41 phrases). Of these, 604 get incoming effective contact `max(raw + 0.130, 0.18)`; DATA–CENTRE is outgoing-only. Count the incoming allowance exactly once, removing it from the requirement side for floor shots. Preserve raw `launch` and store separate `effective_contact`/`contact_floor` fields. Existing unreviewed/rejected phrase membership gains no floor; its old allowance stays unchanged. Destinations, safety, finishing requirements, scoring formula/identity and raw vectors stay unchanged. Details: `reports/contact-pairs-v3/README.md`.
- Preserve exact v1/v2 membership/frequencies and unversioned histories. V3 adoption occurs on the next valid new shot; nested `contact_adjustment.previous` retains earlier v2/v1 boundaries. Restore/result display must not upgrade it. Retried prefixes preserve their original policies; only the new suffix adopts v3. No progress or score resets accompany a data update.
- Incoming v2 role omissions do not imply outgoing irrelevance. The v2 role certificate covers base contact <=0.25 and plural tolerance <=0.025; wider custom settings use complete original-plus-added membership. Approved v3 incoming roles are explicit and do not reuse this certificate for floor eligibility. Details and release checks: `reports/contact-pairs-v2/README.md` and `static/CONTACT-SOURCES.md`.

## Hole selection and generation

- **Read `LEVEL_DESIGN.md` from disk before every batch. It is the single editorial generation brief.** Do not reconstruct a second brief from chat history, favourite routes, historical reports or this reference. Explicit current user instructions take precedence; incorporate design changes into that file before generation.
- Follow its light random nomination and rejection process, and record the design-file hash, candidate pool/seed/order and rejection reasons. Do not tune triples to pass opening checks or engineer intended routes, landings or scores.
- Post-play curation groups enjoyment ratings 1–3 for removal and 4–5 for retention/promotion; leave unrated holes for an explicit decision.
- Follow the requested publishing order. Reviewed promotions go early in the app; append new playtest batches after all retained public holes, preserving their relative order. `static/public-manifest.mjs` is the curated view, `static/daily-manifest.mjs` the permanent archive and `static/admin-hole-order.mjs` the admin ordering. Preserve definitions, IDs and progress; public withdrawal alone does not retire a hole globally.

## Identity, persistence and exports

- **A hole ID is permanent identity, not its displayed number. Never reuse an existing ID for a different triple.** Reordering can change numbers without losing progress. Give replacements new IDs and preserve prior archive records unless explicitly authorised otherwise.
- Durable bests, retained route geometry and play records use IndexedDB through `static/play-archive.mjs`; batch metadata remains in localStorage. Related modules: `personal-play-storage.mjs`, `play-record-merge.mjs`, `daily-game.mjs`, `flight-log.mjs`, `reset-personal-play.mjs`.
- Preserve atomic writes, cross-tab merge/batch protections and fallback migration guarantees. An older snapshot must not overwrite better scores or newer journeys. Do not split public/admin storage again or introduce large duplicate localStorage backups.
- Exportable research history and durable player statistics serve different purposes. Clearing play history starts a fresh export batch **while retaining personal bests, result routes, stats and custom definitions**. Old batches must not leak into later exports. Export omission of durable best summaries does not mean local results are absent.
- Personal play-export files are collected in `data/play-exports/` (Git-ignored), with file hashes and export dates in `index.json`. Check this folder first for play-history research; copy newly supplied Downloads exports into it without changing their contents or deleting the originals. Do not infer the latest available play date from Downloads alone.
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

- The daily three-hole mockup is opt-in at `?admin=1&mode=daily-three` (`&date=YYYY-MM-DD` previews another UTC day). Three Par 5 holes, unlimited improvement, no submission lock or unfinished-hole defaults. Comparison requires three actual finishes and current-version route scores; rank by total strokes then unrounded mean Cleverness from the fewest-strokes routes. Mock opponents are labelled sample data. Six fixed sample courses rotate; separate per-day mock IndexedDB and metadata preserve ordinary progress. This is a prototype, not a live shared leaderboard.
- The Par 3 two-bunker playtest is opt-in at `?admin=1&mode=par3-bunkers`: 20 fixed two-word holes, two labelled greenside bunker words, inclusive raw-vector similarity threshold **0.35**, catch only otherwise successful submitted shots, and ordinary last-lie retry after a catch. Unlimited strokes/attempts; no golden-route bonus. Permanent separate hole IDs and isolated playtest IndexedDB/metadata preserve standard progress. See `reports/par3-two-bunkers/README.md`.
- The **semantic bunker prototype is implemented but opt-in/admin-only**, not automatic level generation. It labels an existing bunker and catches only otherwise successful shots. Configurations support exact-only or adjustable similarity; saved first-leg-only and current both-leg versions must replay correctly. Keep prototype IDs separate from ordinary hole progress. See `reports/semantic-bunker/README.md`.
- Solution landscapes, simulations, WordNet/grammar/LLM investigations and older scoring proposals are research, not live requirements. Do not import targeted lexical evidence or reinstate experimental penalties merely because a report exists.
- Run relevant Node regression tests; `.github/workflows/pages.yml` lists deployment checks. Key areas include scoring, dogleg continuation/finish/geometry, spelling/input policy, persistence/reset, public ordering and mobile UI. For documentation-only changes, inspect references and diffs rather than running expensive research searches.
- A simple preview is `python3 -m http.server 8767 --directory static` (use a free port if already running). Module imports use explicit `?v=` cache tokens: invalidate affected entry/worker import graphs when changing browser modules; do not rename scorer identities merely for asset caching.
- Preserve unrelated working-tree changes and research files. Stage only intended files; never sweep the repository into a commit or reset unrelated work. Do not alter gameplay, thresholds, scoring or saved identities as incidental cleanup.


## Completed ranked-master grading pilot (9 December 2026)

Andrew authorised a bounded 180-new pilot from the refreshed 47,392-key master
queue: MP01–MP03, sixty new plus twenty blind controls each, five references per
grade2–5. This explicit run overrides the ordinary dataset-only/supplement-only
source restrictions and the prioritisation report’s suggested forty controls
only for its frozen first180 ranks. Use
`reports/master-priority-pilot-mp01-03-2026-12-09/run-config.json` and its hash-bound
rank plan. No rank replacement, skipping or quota relaxation without a documented
eligibility decision; stop on a newly excluded rank rather than silently drawing
another. Ranking, strongest-direction SWOW and raw recognition are scheduling and
provenance only, never a grade, weight or mechanical benefit.

MP01–MP03 are imported and independently verified. All180 frozen ranks were
reviewed without replacements; no active reservations remain. The run is closed
in `run-completion.json` under the pilot report. No MP04, audit or live release
is authorised. Await the26 editorial decisions before considering another tranche. Overlay
`reports/pair-grading/active-master-grading-reservations.json` on every frozen
master eligibility view. Historical reviewed reservations are not pending work;
active reservations must still exclude both new/control collisions. Frozen master
and ranking files describe the pre-pilot baseline and must not be rebuilt or
relabelled to hide reservations. No route mining or association-graph expansion.

Preparation: `scripts/prepare_next_master_priority_pilot.mjs --batch MP03 --check`.
Independent preflight: `python3 scripts/verify_next_master_priority_pilot.py --batch MP03 --check`.
Intake: `scripts/intake_master_priority_pilot.py`, strict eighty answers,
immutable raw first response, exact recognition/source records and all grades/null.
The master-specific staged filter admits authorised existing-contact additions at
all grades, not just old outside-dataset grade4/5 exceptions. Controls never update
grades. No automatic publication; inspect high grades and control crossings,
preserve all locks/holds/user decisions, then separately validate versioned research
publication. Seven synthetic intake/publication tests pass. End-of-pilot reporting must group raw
grades and actual held/user-adjudicated outcomes by lane and existing-contact
status. MP01–MP03 were graded by coordinating Dot and imported here; no grader was launched by this thread, and no live, scorer, contact or storage change occurred. See `reports/master-priority-pilot-mp01-03-2026-12-09/CONSOLIDATED-REVIEW.md`.


Master-pilot completion:125 provisional model4/5 out of180, no new human approvals.
Controls52/60 exact; grade strata15/15,13/15,12/15,12/15 for references2–5. Three
4→3 boundary demotions, no boundary promotions; all discrepancies held. All125 high
grades inspected;26 editorial holds comprise15 specificity questions, two name
cases, one unstated-word low grade and eight control disagreements. Corroborated
lanes75/90 model highs; recognition without SWOW30/45; SWOW-only16/30; neither4/15.
These are selected model outcomes, not validated human yield or evidence of causal
lane superiority. Preserve mixed/missing-evidence coverage; adjudicate before
changing allocation or authorising more. Verify current completion with
`scripts/verify_completed_master_priority_pilot.py`; preparation checks are now
historical. Full grade distributions/contact outcomes and pair/grade/reason list:
`reports/master-priority-pilot-mp01-03-2026-12-09/CONSOLIDATED-REVIEW.md` and
`EDITORIAL-HOLDS.md` there.47,212 fresh master keys remain; no exhaustive run implied.


Current grading run: `reports/mechanics-priority-run-mi01-06-2026-12-09/run-config.json`
freezes six batches MI01–MI06 at60new/20controls from the mechanics-first ranked
queue, preserving .75/.25 weighting and exploration slots. All MI01–MI06 returns are imported and
independently verified; the run is closed, awaiting editorial decisions. Model grades are
provisional; five high-specificity questions, three control disagreements and one
unknown from MI01 stay held for consolidated editorial review. Source/mechanical
signals schedule review only and remain hidden from graders. Live unchanged.

MI02 checkpoint:36 provisional highs inspected; three specificity questions, one
name-dependent case, one unknown and four control disagreements stay held. Controls
16/20 exact with no3/4 crossings. Proceed to MI03 only; no live changes.

MI03 checkpoint:35 provisional highs inspected; six editorial concerns and four
control disagreements stay held. Controls16/20 exact; one4→3 and one3→4 crossing,
two5→4 shifts. No grades changed; proceed to MI04 only, live unchanged.

MI04 checkpoint:33 provisional highs inspected; four specificity concerns and
FIRE–INSURANCE3→4 control disagreement stay held. Controls19/20 exact. No grades
changed; proceed to MI05 only, live unchanged.

MI05 checkpoint:39 provisional highs inspected; four specificity questions, RED–DOG
name dependence and six control disagreements stay held. Controls14/20 exact,
all within one grade, one3→4 and one4→3 crossing. Lower agreement is recorded;
proceed to final authorised MI06 only. No grades changed or live changes.

MI01–MI06 is complete and independently audited:360 new,120 controls,208 provisional
model highs (57.8%),97/120 exact controls (80.8%). Ten3/4 crossings (six promotions,
four demotions), three4→5 and six5→4 shifts; all disagreements held. All208 new
highs inspected;54 unique new held cases include37 of the360 new pairs and17 other
control references. No new grade was human-adjudicated or locked; old208 locks
unchanged. Final research3428, history4519, holds762. No active reservations;
46852 fresh master keys remain. `run-completion.json`, `CONSOLIDATED-REVIEW.md`,
`EDITORIAL-HOLDS.md` and independent completion verification under the MI run
preserve source/recognition evidence, raw returns and all previous decisions.
No MI07, new audit, further grading or live release is authorised.


Andrew removed POX–WATER from further editorial review on 9 December 2026.
Preserve its original unknown assessment and historical/pending hold evidence;
no numerical grade was supplied or invented. It remains excluded from new grading,
controls and repeats and must not be resurfaced editorially unless Andrew reopens it.
The permanent qualitative exclusion and current human review subset are bound in
`reports/pair-grading/current-editorial-review.json`; original completed-run lists
remain frozen. No numeric lock-registry count or live change follows this removal.


Latest MI editorial decision: PARISH–CLERK, FIRE–CODE, CONTRAST–MATERIAL,
COPY–OUT, GRAIN–SEED, PAN–GRAVY, LED–LIGHT, ROAD–MANAGER, TRAINING–SHIP,
BERLIN–WALL and RED–DOG now effective3. BRONCHIAL–TUBES, GRAVITATIONAL–FIELD,
GENITAL–HERPES confirmed4; AGE–BRACKET, YOUNG–BUCK, DRIED–FRUIT,
ISCHEMIC–STROKE, SHOULDER–JOINT, STARTER–KIT confirmed5. All20 permanently locked.
Current research/master pointers include these overlays; current editorial pointer
retains33 remaining MI cases,22 at4/5. Raw answers and frozen run unchanged.
Current locks228, pending holds742. No further grades or live changes implied.

## Future pair-grading deferrals

Andrew subsequently approved a bounded future workload of 5,000–10,000 pairs.
Use `reports/pair-grading/current-review-portfolio.json` and
`scripts/pair-review-portfolio-policy.mjs` after existing eligibility and impact
deferral checks. Default new selection is limited to the initial 5,000; the next
5,000 are optional reserves requiring a deliberate recorded expansion. Other
26,981 ready keys are parked alongside 9,871 existing impact deferrals. Retain all
master evidence, membership and ungraded status. Exact requests may reopen a
scheduling deferral without bypassing permanent locks. Do not silently backfill
from reserves or admit newly added keys without refreshing the bounded plan.
This is offline scheduling, not authority to launch grading or prepare packs.
Controls and historical/frozen plans remain separate and unchanged. Details:
`reports/bounded-pair-review-2026-12-09/README.md`.

Andrew endorsed offline computational screening to reduce unnecessary grading,
accepting small uncertainty around a 1.5-point Cleverness tolerance. Apply
`reports/pair-grading/current-grading-deferrals.json` to future **unfrozen new-pair**
selection, after current/historical review, unknown, lock, hold and reservation
checks. Use `scripts/pair-grading-deferral-policy.mjs`; validate its bound numerical
and recognition-data hashes and stop for revalidation if they change. The initial
version defers 9,871 still-ungraded pairs: 9,243 exact-zero under the frozen
contracts and 628 approximate low-impact cases. The empirical group passed
pair-held-out scoring-template stress tests; it is not a universal 1.5-point
bound or a calibrated 99% future-play guarantee. See
`reports/pair-grading-impact-screen-2026-12-09/` for the selection rule and results.
This is a reversible workload deferral, never an invented numerical grade or a
permanent editorial lock. Explicit exact-pair requests can reopen a deferral,
while existing grade locks still require explicit reopening. Preserve all pair
membership, basic help, SWOW/norm evidence, original grades/decisions and player
data. Do not apply the filter retrospectively to frozen DS/UP/MP/MI plans,
controls or results; do not redraw a run or start another grader automatically.
Runtime mechanics, scorer and published assets remain unchanged.


Current bounded grading tranche: `reports/bounded-priority-run-bp01-05-2026-12-09/run-config.json`
freezes exactly300 new portfolio ranks and100 separate controls across BP01–BP05.
All BP01–BP05 returns imported and independently verified; the tranche is closed.
BP01 controls17/20 exact, two3→4 crossings held; all32 new highs inspected, twelve
new holds without grade changes. All prior228 locks/MI adjudications preserved;
33 prior MI cases (22 high) remain unresolved. Frozen bounded-policy snapshots
preserve original authorisation after deliberate research/reservation publication;
ordinary current eligibility and numerical dependencies still fail closed. Controls
are disjoint across BP batches and exclude all300 new tranche keys. No live change.

BP02 checkpoint:34 provisional highs inspected; four specificity questions, one
original name-dependent case and four control disagreements held. Controls16/20
exact, two downward3/4 crossings including WEDDING–CEREMONY5→3 two-grade outlier.
References unchanged; outlier held diagnostically, no batch-wide integrity failure.
Proceed to BP03 only; live unchanged. Existing MI decisions/33 unresolved MI cases
remain intact. Current research3548, history4639, locks228, holds763.

BP03 checkpoint:35 provisional highs inspected; three specificity questions, one
name-dependent case and four control disagreements held. Controls16/20 exact,
two3→4 crossings, one4→5 and one3→2; all within one grade. No grade changes;
proceed to BP04 only. Existing228 locks/MI decisions and33 unresolved MI cases
preserved. Current research3608, history4699, holds771; live unchanged.

BP04 checkpoint:32 provisional highs inspected; DAY–CENTER, MILITARY–SCIENCE and
PRIMARY–INDUSTRY specificity questions plus three control disagreements held.
Controls17/20 exact, one3→4 crossing, one5→4 and one3→2 shift. No grade changes;
proceed to final BP05 only. Current research3668, history4759, locks228, holds777.
Prior MI adjudications/33 unresolved cases intact; no live changes. After BP05,
stop and consolidate; no BP06 or new audit authorised.


BP01–BP05 is closed:300 exact frozen new ranks,100 distinct controls disjoint from
all300 new pairs.169 provisional highs (56.3%) all inspected;84/100 exact controls
(84%), seven3/4 crossings (five up,two down), one5→3 outlier. All16 control differences
held; no model/reference grades changed and no human acceptance inferred.42 new
unique holds (26 new run pairs,16 references), including30 current4/5 cases. Prior
MI33 remaining cases/22 highs remain unresolved; latest MI locks preserved.
Current research3728, history4819, locks228 unchanged, holds784. Zero active
reservations;46552 fresh master keys, including4700 of the original initial5000.
Optional reserves/parked/deferrals unchanged. Frozen authorised policy proofs are
retained; refresh bound inputs before new unfrozen selection. Completed reports:
`reports/bounded-priority-run-bp01-05-2026-12-09/CONSOLIDATED-REVIEW.md`,
`EDITORIAL-HOLDS.md`, `QUESTIONABLE-GRADE45.md` and independent completion verifier.
No BP06, new tranche/audit, grader dispatch or live release authorised.

BP shortlist adjudication (9 December 2026): ANT–COLONY and WEDDING–CEREMONY
retained at5; BEACH–CHAIR, WEATHER–CHART, CLOUD–SERVER, FISH–SCALE,
PRIMARY–INDUSTRY and WEAK–SPOT retained at4. Other22 current4/5 BP shortlist
cases are now contextual3 (Andrew specified below4); all30 permanently locked.
Current research/master overlays: `reports/bp-run-user-adjudications-2026-12-09/`.
Original raw results/control references and frozen reports unchanged. Pending
holds754, locks258; twelve BP holds and prior33 MI cases/22 highs remain pending.
No new batch, audit, rubric or live change. Verify with
`python3 scripts/verify_bp_run_adjudications_20261209.py`.

BP random audit feedback: nineteen current grades confirmed and permanently locked;
DIRECT–ELECTIONS held for editorial removal, original4 preserved and recommended3
not applied. Current overlays: `reports/bp-audit-feedback-2026-12-09/`. Locks277,
holds755. The next initial-portfolio ranks301–360 pass ordinary current eligibility;
4700 initial keys remain. Portfolio current-master bindings require revalidation
before a new frozen tranche; numerical impact-deferral guard passes. No new
batch, reserve, audit, rubric or live change authorised by this feedback.

Authorised next bounded tranche (9 December 2026): exactly BP06–BP15,600 new
original ranks301–900 and200 independent rotated blind controls (five each2–5
per batch). Run: `reports/bounded-priority-run-bp06-15-2026-12-09/run-config.json`.
Portfolio rebound to current post-audit research; original rows/ranking and all
numerical evidence unchanged. Only BP06 prepared, ranks301–360. Prior BP controls
and all600 tranche-new keys excluded from controls; no within-tranche duplicate
controls. Later packs require verified predecessor publication and inspection.
Current277 locks/755 holds preserved. Canonical preflight:
`python3 scripts/verify_bounded_priority_batch.py --batch BP06 --check`.
New return gate: `scripts/intake_bounded_priority_bp06_15.py`, six synthetic tests
passed. Wait for independent raw grader JSON; no grader dispatch/live changes.

Latest shortened authorization supersedes the original BP06–BP15 ten-batch plan:
ONLY BP06–BP09,240 new ranks301–540 plus80 controls. Controlling overlay:
`reports/bounded-priority-run-bp06-15-2026-12-09/authorisation-amendment.json`.
Original config/600-rank plan and BP06 pack remain unchanged. BP10–BP15/ranks541–900
unprepared and unreserved, available for later separately authorised work. BP06
imported/verified:31/60 high proposals, controls15/20 exact,one3→4 crossing,four4/5
shifts. Six specificity highs,two name-dependent lows and five control differences
held; no grades adjudicated. Current3788 research,4879 history,277 locks,768 holds.
Only BP07 prepared, ranks361–420,60/20; no repeated controls. Canonical verifier
`python3 scripts/verify_bounded_priority_batch.py --batch BP07 --check`. Stop
after BP09. No grader dispatch, audit or live changes.

BP07 imported and independently verified:60 new,40 provisional4/5(66.67%)all
inspected. Five specificity questions and BOX–BEAM reference4→3 diagnostic held;
controls19/20 exact,no4/5 shifts,all within1. Current3848 research/4939 historical,
277 locks unchanged,774 holds. Only BP08 prepared, exact ranks421–480,60/20,
no substitutions or repeated controls. Verify with
`python3 scripts/verify_bounded_priority_batch.py --batch BP08 --check`.
Shortened BP06–BP09 authorization still controls; STOP after BP09. No audit,
grader dispatch or live changes.

BP08 imported and independently verified:40/60 provisional highs(66.67%)all
inspected; five specificity questions and one named-agency case held. Controls
16/20 exact,19 within1; MARCHING–SEASON4→3 and MUSIC–PROGRAMME2→4 boundary
diagnostics plus VICE–PRESIDENTIAL5→4 and RAIL–WORKER2→3 held without adopting
returns. Music-programme outlier uses a different word-order/sense reading; both
original assessments preserved. Current3908 research/4999 history,277 locks,784
holds. Only final BP09 prepared, exact481–540,60/20,no substitutions or repeated
controls. Verify `python3 scripts/verify_bounded_priority_batch.py --batch BP09 --check`.
STOP after BP09 import/consolidation; no grader dispatch/audit/live changes.

BP06–BP09 CLOSED:240 exact new ranks301–540 and80 distinct controls imported and
independently verified,no substitutions.148 provisional highs(61.67%),all inspected;
22 held new highs. Raw1–5 grades2/26/64/78/70,unknown0. Controls67/80 exact,79 within1;
strata18/20,18/20,15/20,16/20. Six high-boundary crossings(3up/3down),two4→5 and
four5→4 shifts;all13 differences held,reference grades unchanged.37 unique new
holds(24 new/13 controls),31 current4/5;older pending cases separate. Current3968
research/5059 history,277 locks preserved,792 holds. Zero active reservations.
46312 master fresh,4460 original initial keys remain. Original ten-batch config/
600-rank plan and BP06 pack unchanged;360 unprepared ranks541–900 unreviewed/
unreserved. No BP10,next pack,audit or live release authorised. Final report and
shortlists under `reports/bounded-priority-run-bp06-15-2026-12-09/`;use completion
verifier `python3 scripts/verify_completed_bounded_priority_bp06_09.py`,not historical
prepared-pack checks after import. No new user grades inferred or live changes.

BP06–BP09 human shortlist decisions: fourteen named cases retained at current
reference grades; seventeen remaining4/5
cases explicitly demoted to3. All31 permanently locked. Keeps comprise eleven4
and three5: BANK–RESERVE,BOOSTER–CABLE,PRESIDENTIAL–VICE stay5; other eleven named
keeps stay4,including IMPACTED–TOOTH at reference4 (not diagnostic5). Six already
lower-grade BP cases unchanged/pending. Current308 locks/761 holds,research3968/
historical5059 unchanged. Current research/master pointers follow
`reports/bp06-09-demote17-user-adjudications-2026-12-09/`; original raw and frozen
reports preserved. Verify `python3 scripts/verify_bp06_09_combined_adjudications_20261209.py`.
No new grading batch,audit or live changes.

## App review removals (9 December 2026)

Andrew explicitly removed MILK–FINISH–MAN and QUIT–POWER–POP from hole selection,
and SEAT–PITCH from pair membership entirely. Record:
`reports/pair-mechanics-removals-2026-12-09/user-decisions.json`.
`reports/pair-grading/pair-membership-exclusions.json` permanently excludes
PITCH–SEAT from the active master membership, new grading, controls and repeats;
no numerical grade was assigned. Original evidence, frozen runs, grades, locks and
holds remain preserved. The current master pointer includes this removal overlay.
Future master builds and unfrozen batch guards must apply
`scripts/pair-membership-policy.mjs`. Existing bound review plans need ordinary
revalidation against the changed master before future work; no new grading or
publication is authorised. The app preview must retain the two hole definitions,
saved histories and achievements while hiding them from fresh selection. Preserve
all numerical settings and historical versioned replay. No deployment yet.

## Published unified-pair app release (9 December 2026)

The live site now runs `f4ac7f514bfbc408c779f383857fbdf6b750e219`, with
`combined-swow-monotone-target-norm-v5`, `frequency-phrases-v4` and
`graded-recognised-arrival-v2`. This supersedes earlier statements above that the
unified tables are offline-only or the live scorer is v4. One symmetric catalogue
supplies 50,367 basic memberships; 2,163 eligible effective grade4/5 pairs receive
the existing larger contact/arrival help. Cleverness has 3,983 reviewed records
and 2,651 positive weights; the accepted research view remains 3,968 rows, with
308 locks and 761 holds unchanged. Explicit locks resolve stale review flags;
unresolved holds/name/unstated-word exclusions do not gain larger assistance.
SEAT–PITCH is entirely excluded from active membership and future new/control/
repeat grading, with original evidence retained and no grade invented.

MILK–FINISH–MAN and QUIT–POWER–POP are excluded from fresh selection, with
definitions/history/achievements preserved. COMMAND–PITCH–SEAT stays selectable.
No numerical thresholds, geometry, safety, rescue or automatic-stroke rules changed.
Historical contact/arrival readers and tables remain; browser adoption occurs on a
valid committed suffix only. Current/history/backup bytes are preserved.

191 checks and complete certification of 927 public plus 680 additional playable
admin-only holes against all 38,128 words pass, with no conflicts. GitHub Pages
workflow 48231751930 succeeded. Live assets, public scoring/reload/best-route,
public/admin removals and a seeded legacy-save upgrade were independently verified
in fresh browser contexts. Physical iPhone/Safari was not verified. No new grading
is authorised. The live implementation remains in the isolated release checkout
`/private/tmp/word-golf-unified-pairs-release-20261209`; this research working tree
and unrelated changes remain preserved. Handoff and source/cache identities:
`reports/unified-pairs-app-update-2026-12-09/README.md`. The prior release/rollback
reference is `1db2378a895fc2e8d67400691a4ed9abcca2b125`; any rollback must retain
the new saved-rule readers/data and must not clear player storage.

Next authorised grading tranche (9 December 2026): EXACTLY BP10–BP15,six60/20
batches,360 new original ranks541–900 and120 blind controls. Config and current
revalidation: `reports/bounded-priority-run-bp10-15-2026-12-09/`. This separately
reopens only the360 previously unprepared released ranks; older packs/configs
and source evidence remain unchanged. Only BP10 prepared,ranks541–600. Current
308 locks/761 holds and SEAT–PITCH membership/new/control/repeat exclusion bound
and independently verified. Rebound unchanged portfolio/rank evidence; numerical
deferrals pass. Keep published v5/contact-v4/arrival-v2 release unchanged. Controls
five each2–5,exclude prior BP controls and360 tranche-new keys,rotate least-exposed
eligible model references,no within-tranche duplicates. No source/grade leaks.
Preflight `python3 scripts/verify_bounded_priority_batch.py --batch BP10 --check`;
return gate `scripts/intake_bounded_priority_bp10_15.py`,eight synthetic tests pass.
Wait for independent raw JSON; later packs require verified predecessor import/
inspection. Stop after BP15,no seventh batch/audit/live changes.

BP10 review received/archived but STOPPED before accepted-catalogue import or
BP11 preparation. Semantic eligibility gap: NOTE–PROGRAMME returned4 for
“programme note”,same concert/performance explanatory-text reading as already
user-locked NOTE–PROGRAM3 (“program note”). Current spellingIdentity keys differ.
Do not infer a new grade/alias,change live spelling identity,silently replace the
frozen rank or advance. Current research3968/history5059/308 locks/761 holds and
published v5 pointer unchanged. Raw archive/strict80 IDs verified;all38 high
proposals and five control differences inspected,staged flags only. Detailed
`reports/bounded-priority-run-bp10-15-2026-12-09/BP10/intake/integrity-stop.json`.
Finalizer blocks unresolved integrity stop. Verify preservation with
`python3 scripts/verify_bp10_integrity_stop_20261209.py`; no BP11 prepared/live changes.

BP10 identity resolution approved: grading-only expression alias NOTE–PROGRAMME
→NOTE–PROGRAM inherits existing3/lock. `reports/pair-grading/expression-identities.json`
and `scripts/pair-grading-expression-identity.mjs` apply only to offline grading.
Do NOT merge program/programme globally or change live word identity. Original
raw4/source IDs/recognition preserved;effective3 linked to approved user decision.
BP10 imported59 fresh identities+one inherited record;current4028 source rows
(4027 grading identities),5119 historical source keys,308 lock decisions,770 holds.
Quota repair is one independently graded pair at next initial rank901 ACTIVIST–JUDGE
as a BP10 addendum,not a seventh main batch;all frozen packs/ranks/answers remain.
Repair upload and controlling details under BP10/identity-resolution/README.md in
the BP10–15 run. Pending repair JSON:do not prepare BP11 or count duplicate as fresh.
All300 remaining ranks601–900 revalidated unchanged. Registry/guard exclude verified
expression aliases from fresh work and inherited locks from controls/repeats;distinct
meanings stay separate. Verify `python3 scripts/verify_bp10_identity_resolution.py`.
Current live v5 and all numerical settings unchanged;no grader dispatched.

BP10 quota repair completed:independent one-pair raw JSON archived/imported,
ACTIVIST–JUDGE model4 held for editorial review. BP10 now60 fresh+20 controls+one
inherited repeat(81 raw assessments across unchanged original80 and separate1).
NOTE–PROGRAMME raw4/effective3 and all prior locks preserved. Current4029 source
records(4028 grading identities),5120 historical source keys,308 lock decisions,
771 holds. Published-v5 fields/live unchanged. Master repair changes only the new
pair;quota completion independently verified. Only BP11 prepared,ranks601–660,
60/20,five refs per grade,no repeated controls/aliases. Verify repair with
`python3 scripts/verify_bp10_repair_import.py`;next pack with
`python3 scripts/verify_bounded_priority_batch.py --batch BP11 --check`.
Eight intake/publication tests and alias tests pass. No grader dispatch;stop BP15.

BP11 imported/independently verified:60 fresh,42 provisional highs(70%)inspected;
seven specificity questions and DIG–AROUND4→3 control diagnostic held. Controls
19/20 exact,all within1,no4/5 shifts. Raw/control references unchanged,no user
grades inferred. Current4089 source records(4088 grading identities),5180 history,
308 numerical locks,779 holds. BP10 quota60/20+one inherited record and raw4/
effective3 alias preserved;v5/live unchanged. Only BP12 prepared,exact661–720,
60/20,no substitutions or repeated controls/aliases. Verify
`python3 scripts/verify_bounded_priority_batch.py --batch BP12 --check`.
No grader dispatch;stop BP15,no extra main batch/audit/live changes.

BP12 imported/verified:60 fresh first reviews,31 provisional highs(51.67%)
inspected,one PEAK–PRODUCT null preserved. Five high cases held(including
original Oxford Street name caveat),one missing-word grade1 and the unknown
held. Controls20/20 exact,zero crossings/shifts,not human approval. Current4149
source records(4148 grading identities),5240 history,308 locks,786 holds. BP10
repair quota and inherited3/raw4 alias preserved,v5 unchanged. Only BP13 prepared,
exact721–780,60/20,no substitutions/repeated controls or alias cases. Verify
`python3 scripts/verify_bounded_priority_batch.py --batch BP13 --check`.
No grader dispatch/audit/live changes;stop after BP15.

BP13 imported/independently verified:60 fresh,35 provisional highs(58.33%),all
inspected;nine high questions and four control differences held. Controls16/20
exact(80%),strata5/5,3/5,4/5,4/5;two upward3→4 crossings,two4/5 shifts,
all within1. No human adjudications inferred;proceed. Current4209 source rows
(4208 identities),5300 history,308 locks,799 holds. BP10 quota/alias and
published-v5 fields preserved. Only BP14 prepared,exact781–840,60/20,
independently verified with no substitution/control overlap/alias cases.
Preflight `python3 scripts/verify_bounded_priority_batch.py --batch BP14 --check`.
No grader dispatch/audit/live changes;stop after BP15.

BP14 imported/independently verified:60 fresh,32 provisional highs(53.33%),all
inspected;five high questions,three control differences and two original
lower-grade caveats held. Controls17/20 exact(85%),strata4/5,4/5,4/5,5/5;
two opposite-direction3/4 crossings,no4/5 shifts,all within1. No human decisions
inferred;proceed. Current4269 source records(4268 identities),5360 history,
308 locks,809 holds. BP10 quota/alias and published-v5 fields preserved.
Only BP15 prepared,exact841–900,60/20,independently verified,no substitutions,
control overlaps or aliases. Preflight:
`python3 scripts/verify_bounded_priority_batch.py --batch BP15 --check`.
No grader dispatch/audit/live changes;BP15 is final authorised batch,no BP16.

BP10–BP15 six-batch run complete/independently verified;stop,no new pack/audit.
360 fresh reviews+120 unique controls+one inherited locked alias=481 raw
assessments. BP10 original rank574 NOTE–PROGRAMME raw4/effective3 receives no
fresh credit;explicit rank901 ACTIVIST–JUDGE repair supplies the60th fresh
BP10 review,not a seventh main batch. Frozen ranks541–900/packs preserved.
Fresh grades1/2/3/4/5/unknown:3/45/100/110/101/1.211 provisional highs(58.61%),
all inspected;39 new high holds,172 unheld model highs,none newly human-approved.
Controls106/120 exact(88.33%),all within1;seven3/4 crossings(5up,2down),five
4/5 shifts(2up,3down).57 unique run cases remain held,46 current4/5;earlier
holds/locks/provenance remain untouched. Current4329 source rows(4328 identities),
5420 historical keys,308 locks,818 holds;no active reservations. PEAK–PRODUCT
null remains unknown. Published-v5 fields/live unchanged. Report and narrow
questionable4/5 list in `reports/bounded-priority-run-bp10-15-2026-12-09/`.
Completion gate: `python3 scripts/verify_completed_bounded_priority_bp10_15.py`.
No BP16 or audit authorised;await Andrew’s editorial decisions.

BP10–BP15 all57 editorial cases explicitly resolved by Andrew. Keep means
previous/current grade,not fresh control grade.16 new highs retained4;23 other
new highs explicitly3;seven high controls retain current4/5. FULL–BLOOD and
UNION–CARD assigned2;HOUND–DOG,HOME–SWEET,LINE–OFFICER and SYMMETRIC–POLYNOMIAL
retain3;RAIL–PLATE retains2. All53 numerical decisions permanently locked under
the standing instruction. COUNCIL–BAND,CUSTOMER–MAN,JUMP–LIST and PEAK–PRODUCT
permanently excluded from pair membership/new/control/repeat,without invented
grades. Four removals plus SEAT–PITCH=5 membership exclusions.361 numerical locks,
761 older pending holds preserved;no unresolved cases from this run. All original
research/history rows,raw answers and frozen packs retained. Research4329 source
records(4328 grading identities),history5420. Current research/master follow
`reports/bp10-15-user-adjudications-2026-12-09/`;verification:
`python3 scripts/verify_bp10_15_adjudications_20261209.py`.
Published-v5 fields/live unchanged. No next batch/audit authorised. Frozen run
completion evidence remains historical;future work must rebind current policy.

Andrew authorised exactly five further60/20 batches BP16–BP20:300 fresh and100
rotated blind controls. Current frozen original rank windows902–961,962–1021,
1022–1081,1082–1141,1142–1201. Rank901 ACTIVIST–JUDGE was already graded as
BP10 repair and is now user-locked3;explicitly skipped as reviewed,no overlap
or substitution. All300 current eligibility/source checks pass. Original56/2/2
slots preserved;shifted boundaries carry DOWN3 times in BP17 and OFF3 in BP18,
explicitly documented without reranking;other endpoint maxima2. Only BP16
prepared/reserved;no grader dispatched/import.361 locks,761 holds,five membership
exclusions and expression identities bound;prior decisions/raw provenance and
published-v5 fields/live preserved. Folder:
`reports/bounded-priority-run-bp16-20-2026-12-09/`. Preflight:
`python3 scripts/verify_bounded_priority_batch.py --batch BP16 --check`.
New intake: `scripts/intake_bounded_priority_bp16_20.py`;seven synthetic tests
pass in temporary outputs only. Dot returns independent projectless Astra High
raw JSON before import/next pack. Stop after BP20;no additional batch/audit/live
change authorised. Preserve all current holds and the BP10 repair provenance.

BP16 imported/independently verified:60 fresh,31 provisional highs(51.67%),
all inspected;six high questions and three control differences held. Controls
17/20 exact(85%),strata3/5,5/5,5/5,4/5;19/20 within1. EXECUTION–STYLE2→5
is the single three-grade upward boundary outlier:old generic manner-of-execution
reading versus fresh fixed killing-expression reading. Both raw senses preserved,
reference2 unchanged,held;isolated discrepancy,no systemic calibration/integrity
stop. WHEEL–ROUND2→3 and SUN–WORSHIPPER5→4 held too. No human grades inferred.
Current4389 source records(4388 identities),5480 history,361 locks,five membership
exclusions,770 holds. Prior user decisions,BP10 repair/alias and published-v5
fields/live unchanged. Only BP17 prepared,exact962–1021,60/20,independently
verified with no substitution/control overlap/alias. DOWN3 under documented
boundary carry;original56/2/2 slots retained. Preflight:
`python3 scripts/verify_bounded_priority_batch.py --batch BP17 --check`.
New return/publication/master gates use `_bp16_20.py`;eight synthetic gate tests
pass in temporary outputs(7 intake+1 publication). No grader dispatch/audit/live
changes;only five-batch BP16–BP20 authorisation,stop after BP20.

BP17 imported/independently verified:60 fresh,41 provisional highs(68.33%),
all inspected;nine specificity questions plus two original name-dependent
readings(MINORITY–REPORT,CHICKEN–LITTLE) held. Controls15/20 exact(75%),
strata4/5,4/5,3/5,4/5;all within1. HOUSE–MANAGER3→4 upward crossing;
three4/5 shifts(two up,one down),LEAN–BACK2→3. Allfive differences held,
references unchanged,no human decisions inferred. Proceed,no material issue.
Current4449 source rows(4448 identities),5540 historical keys,361 locks,
five membership exclusions,786 holds. All prior decisions,BP16 outlier,BP10
repair/alias and published-v5 fields/live preserved. Only BP18 prepared,
exact1022–1081,60/20,independently verified,no substitutions/control overlap/
aliases. OFF3 under documented boundary carry;original56/2/2 slots retained.
Preflight `python3 scripts/verify_bounded_priority_batch.py --batch BP18 --check`.
No grader dispatch/audit/live change;stop after BP20.

BP18 imported/independently verified:60 fresh,40 provisional highs(66.67%),
all inspected;five specificity questions held. Controls19/20 exact(95%),
strata4/5,5/5,5/5,5/5;all within1. Only DROP–OPEN2→3 differs,held with
reference2 unchanged. Zero3/4 crossings/4/5 shifts,no human decisions inferred.
Proceed,no material issue. Current4509 source rows(4508 identities),5600
historical keys,361 locks,five membership exclusions,792 holds. Prior decisions,
pending cases,BP10 repair/alias and published-v5 fields/live preserved. Only
BP19 prepared,exact1082–1141,60/20,independently verified,no substitutions,
control overlaps or aliases;original56/2/2 slots,endpoint maximum2 retained.
Preflight `python3 scripts/verify_bounded_priority_batch.py --batch BP19 --check`.
No grader dispatch/audit/live change;stop after BP20.

BP19 imported/independently verified:60 fresh,41 provisional highs(68.33%),
all inspected;eight specificity questions held. Controls16/20 exact(80%),
strata4/5,5/5,4/5,3/5;all within1. Zero3/4 crossings;three4/5 shifts(one up,
two down),LEARNED–REACTION2→3. Allfour differences held,references unchanged,
no human decisions inferred. Proceed,no material issue. Current4569 source rows
(4568 identities),5660 historical keys,361 locks,five membership exclusions,
804 holds. All prior decisions,pending cases,BP10 repair/alias and published-v5
fields/live preserved. Only BP20 prepared,exact1142–1201,60/20,independently
verified,no substitutions,control overlaps or aliases;56/2/2 slots,endpoint
maximum2 retained. Preflight:
`python3 scripts/verify_bounded_priority_batch.py --batch BP20 --check`.
No grader dispatch/audit/live change;BP20 is final authorised batch,stop there.

BP16–BP20 five-batch run complete/independently verified;stop,no further pack/audit.
300 fresh ranks902–1201+100 unique controls=400 exact raw assessments. Rank901
was previously completed BP10 repair,explicitly excluded. All56/2/2 slots and
recorded boundary carry preserved. Fresh grades1/2/3/4/5/unknown:
4/31/72/97/95/1.192 provisional highs(64%),all inspected;35 new highs held,
157 unheld model highs(52.33%),none newly human approved. BELL–SEAT null remains
unknown/held. Controls83/100 exact(83%),99 within1;four high-boundary crossings
(3up,1down),including sole three-grade EXECUTION–STYLE2→5 sense-selection
outlier,retained/held. Adjacent3/4 crossings3;4/5 shifts8(3up,5down). Reference
strata2/3/4/5:19/25,23/25,21/25,20/25.53 unique run holds,44 current4/5;
all earlier761 pending holds preserved. Current4629 source rows(4628 identities),
5720 historical keys,361 locks,five membership exclusions,814 global holds.
All old decisions,BP10 repair/alias,raw answers and published-v5 fields/live
unchanged. No active reservations,next batch or audit. Report folder:
`reports/bounded-priority-run-bp16-20-2026-12-09/`. Completion gate:
`python3 scripts/verify_completed_bounded_priority_bp16_20.py`.
Await Andrew’s editorial decisions;no BP21 authorised.

Andrew resolved all53 BP16–BP20 cases. Remove CHICKEN–LITTLE,PLAY–READING,
MINORITY–REPORT,KISS–FOOT and BELL–SEAT from membership/new/control/repeat;
preserve original grades/null and raw evidence,no numerical grade invented.
Assign3 to PROFIT–CENTER,PUBLIC–BODY,TARGET–LANGUAGE,WEAPONS–PLATFORM,
LIFE–CLASS,REDUCED–CIRCUMSTANCES,SUN–HELMET,SUN–WORSHIPPER,WINE–WAITER and
LEAN–BACK(nine demotions,one promotion). All other38 unresolved keep displayed
current grades,not fresh control returns;in particular EXECUTION–STYLE remains2,
HOUSE–MANAGER and LEFT–INVERSE remain3. All48 numerical decisions permanently
locked under standing policy. Exact wording/interpretation notes/source hashes:
`reports/bp16-20-user-adjudications-2026-12-09/adjudications.json`.
Current research/master follow that folder.409 numerical locks,10 membership
exclusions,761 older holds preserved;no pending cases from this run. Research4629
source records(4628 grading identities),history5720 conserved;old raw assessments,
source/recognition evidence,frozen packs and BP10 repair/alias retained.
Current verification `python3 scripts/verify_bp16_20_adjudications_20261209.py`.
Frozen run completion reports describe historical pre-adjudication state;future
work must bind the current pointers/policies. Published-v5 fields/live unchanged.
No new batch,audit or live change authorised.

Andrew authorised exactly six further60/20 batches BP21–BP26:360 fresh+120
rotated blind controls. Frozen windows1202–1261,1262–1321,1322–1381,1382–1441,
1442–1501,1502–1561. All360 currently eligible,exact next ranks,no gaps/overlap/
substitutions. All earlier grading,user decisions,409 locks,761 holds,10 membership
exclusions,grading identity/alias policy and BP10 rank901 repair preserved.
Original56/2/2 slots retained;documented shifted-boundary carry CARD3(BP21),
WORKER3(BP23),RANGE3(BP24),other endpoint maxima2. Frozen ranking/evidence and
numerical deferral guards retained;current portfolio policy inputs revalidated.
Only BP21 prepared/reserved,no grader dispatch/import/live change. Folder:
`reports/bounded-priority-run-bp21-26-2026-12-09/`. Preflight:
`python3 scripts/verify_bounded_priority_batch.py --batch BP21 --check`.
Intake `scripts/intake_bounded_priority_bp21_26.py`;seven synthetic tests passed
in temporary outputs only. Dot returns independent projectless Astra High raw
JSON before verified import/next preparation. Stop after BP26,no further batch/
audit/live change authorised. Consolidate editorial questions after these six.

BP21 imported/independently verified:60 fresh,33 provisional highs(55%),all
inspected;five specificity/name/brand-generic questions and DOG–HOOK unknown
held. Controls14/20 exact(70%),strata3/5,2/5,4/5,5/5;19/20 within1. Five
high-boundary crossings(4up,1down),no4/5 shifts. RACK–CARD2→4:old card-rack
holder/display versus fresh promotional rack-card reading,both preserved,
reference2 unchanged. Allsix control differences held. Elevated grade3/boundary
movement explicitly watched at BP22 checkpoint;one batch of rotating model refs
is not human ground truth or established systemic calibration failure. Proceed
only BP22,no regrade/redraw/rubric/eligibility change. Current4689 source rows
(4688 identities),5780 historical keys,409 locks,10 membership exclusions,773
holds. Prior decisions/pending cases,BP10 repair/alias and published-v5 fields/
live preserved. Only BP22 prepared,exact1262–1321,60/20,independently verified,
no substitutions/control overlap/aliases;56/2/2 slots,endpoint maximum2.
Preflight `python3 scripts/verify_bounded_priority_batch.py --batch BP22 --check`.
Return/publication/master gates use `_bp21_26.py`;eight synthetic gate tests
passed in temporary outputs. No grader dispatch/audit/live change;stop BP26.

BP22 imported/independently verified:60 fresh,39 provisional highs(65%),all
inspected;eight specificity questions and OLD–TALK null unknown held. Controls
19/20 exact(95%),strata4/5,5/5,5/5,5/5;all within1. Only MUNICIPAL–CENTER2→3
held,reference2 unchanged. Zero high-boundary crossings/4/5 shifts. BP21 watch
explicitly reviewed:elevated boundary movement did not repeat,grade3 controls
5/5 here;old six disagreements remain held. Two-batch model agreement33/40,
not human accuracy. Proceed,no material issue. Current4749 source rows(4748
identities),5840 historical keys,409 locks,10 membership exclusions,783 holds.
Prior user decisions/pending cases,BP10 repair/alias and published-v5 fields/
live preserved. Only BP23 prepared,exact1322–1381,60/20,independently verified,
no substitutions/control overlap/aliases;56/2/2 slots,recorded WORKER3 retained.
Preflight `python3 scripts/verify_bounded_priority_batch.py --batch BP23 --check`.
No grader dispatch/audit/live change;stop after BP26.

BP23 imported/independently verified:60 fresh,37 provisional highs(61.67%),all
inspected;five specificity questions plus original STREET–FIGHTER and GENERAL–
HOSPITAL named-title readings held. Controls19/20 exact(95%),strata5/5,5/5,
5/5,4/5;all within1. Only POPCORN–BALL5→4 degree difference held,reference5
unchanged. Zero high-boundary crossings;BP21 elevated movement has not repeated
in BP22/BP23. Old cases remain held;three-batch model agreement52/60,not human
accuracy. Proceed,no material issue. Current4809 source rows(4808 identities),
5900 historical keys,409 locks,10 membership exclusions,791 holds. Prior user
decisions/pending cases,BP10 repair/alias and published-v5 fields/live preserved.
Only BP24 prepared,exact1382–1441,60/20,independently verified,no substitutions,
control overlaps or aliases;56/2/2 slots,recorded RANGE3 retained. Preflight:
`python3 scripts/verify_bounded_priority_batch.py --batch BP24 --check`.
No grader dispatch/audit/live change;stop after BP26.

BP24 imported/independently verified:60 fresh,36 provisional highs(60%),all
inspected;seven exact-identity/specificity questions held,including SAD–BLUES
ordinary mood association without a joint expression. ROUND–WEAR original1/
requires_unstated_word caveat retained/held. Controls18/20 exact(90%),strata
5/5,5/5,3/5,5/5;all within1. COIN–BOX4→3 downward boundary and BREAKDOWN–
TRUCK4→5 held,references unchanged. Grade3 controls5/5 again;four-batch model
agreement70/80,not human accuracy. Proceed,no material issue. Current4869
source rows(4868 identities),5960 historical keys,409 locks,10 membership
exclusions,801 holds. Prior decisions/pending cases,BP10 repair/alias and
published-v5 fields/live preserved. Only BP25 prepared,exact1442–1501,60/20,
independently verified,no substitutions/control overlaps/aliases;56/2/2 slots,
endpoint maximum2 retained. Preflight:
`python3 scripts/verify_bounded_priority_batch.py --batch BP25 --check`.
No grader dispatch/audit/live change;stop after BP26.

BP25 imported/independently verified:60 fresh,28 provisional highs(46.67%),all
inspected;six specificity questions plus original BAT–CAVE named reading held.
FAMILY–CREDIT3/name_dependent and FAT–LADY3/requires_unstated_word retained/
held,no alternate reading or grade correction. Controls16/20 exact(80%),strata
5/5,4/5,3/5,4/5;all within1. HARD–WHEAT3→4 upward boundary,three4/5 shifts
(two up,one down),allfour held/references unchanged. Five-batch model agreement
86/100,not human accuracy. Proceed,no material issue. Current4929 source rows
(4928 identities),6020 historical keys,409 locks,10 membership exclusions,814
holds. Prior decisions/pending cases,BP10 repair/alias and published-v5 fields/
live preserved. Only BP26 prepared,exact1502–1561,60/20,independently verified,
no substitutions/control overlaps/aliases;56/2/2 slots,endpoint maximum2.
Preflight `python3 scripts/verify_bounded_priority_batch.py --batch BP26 --check`.
No grader dispatch/audit/live change;BP26 is final authorised batch,stop there.

BP21–BP26 six-batch run complete/independently verified;stop,no new pack/audit.
360 fresh ranks1202–1561+120 unique controls=480 exact raw assessments. Earlier
rank901/BP10 repair and inherited NOTE–PROGRAMME lock separately preserved,
no new quota credit. No substitutions/gaps;original56/2/2 slots and recorded
boundary carry retained. Fresh grades1/2/3/4/5/unknown:6/51/87/92/122/2.
214 provisional highs(59.44%),all inspected;45 new highs held,169 unheld model
highs(46.94%),none newly human approved. DOG–HOOK/OLD–TALK unknowns preserved;
ROUND–WEAR1 and FAMILY–CREDIT3/FAT–LADY3 original caveats retained/held.
Controls105/120 exact(87.5%),119 within1;seven high-boundary crossings(5up,2down),
six adjacent3/4 plus RACK–CARD2→4 sense-selection outlier,both raw readings
preserved/reference2 unchanged. Five4/5 shifts(3up,2down). All15 differences
held. BP21 elevated movement reviewed/not persistent;model agreement,not human
accuracy.65 unique run holds,52 current4/5;all older761 holds preserved.
Current4989 source rows(4988 identities),6080 historical keys,409 locks,
10 membership exclusions,826 global holds. All prior decisions,raw/source/
recognition evidence,BP10 repair/alias and published-v5 fields/live unchanged.
No active reservations,next batch or audit. Folder:
`reports/bounded-priority-run-bp21-26-2026-12-09/`. Completion gate:
`python3 scripts/verify_completed_bounded_priority_bp21_26.py`.
Await Andrew’s editorial decisions;no BP27 authorised.

BP21–BP26 editorial adjudications are complete: all65 run cases resolved in
`reports/bp21-26-user-adjudications-2026-12-09/adjudications.json`.
Eighteen named new cases retain current grades;15 other cases receive explicit
numeric grades. Of27 delegated choices,SAD–BLUES becomes2 and the other26 become3.
All60 numerical decisions are permanently locked. DOG–HOOK,OLD–TALK,ROUND–WEAR,
FAMILY–CREDIT and FAT–LADY are permanently excluded from pair membership and
new/control/repeat grading;original grades/null and vocabulary words preserved.
Current research remains4989 source records(4988 identities),6080 historical keys;
469 numerical locks,15 membership exclusions,761 older pending holds.
Raw assessments,frozen packs/prior decisions,NOTE–PROGRAMME inheritance and
published-v5 fields/live unchanged. No next batch or audit authorised.
Verifier: `python3 scripts/verify_bp21_26_adjudications_20261209.py`.

BP27–BP36 authorised: exactly ten sequential60/20 batches,600 fresh ranks1562–2161
and200 blind controls,five per reference2–5. Unchanged bounded priority ranking,
main/exploration slots and all current469 locks/15 membership exclusions/761 holds
preserved. No skips/substitutions;prior rank901 BP10 repair separately excluded.
Only BP27 prepared/reserved,rank1562–1621,independently verified and seed-reproduced;
seven synthetic temporary intake tests passed. BP28–BP36 frozen plans only,no packs
or control reservations. Await coordinator's exact tool-free independent Astra High
raw JSON;archive original bytes,validate/import,inspect highs/control crossings and
verify publication before preparing only the next batch. Stop after BP36,no live
change/audit/extra batch. Frozen run: reports/bounded-priority-run-bp27-36-2026-12-09/.
Preflight: `python3 scripts/verify_bounded_priority_batch.py --batch BP27 --check`.

BP27 imported,all80 exact raw answers independently verified;60 fresh ranks1562–1621,
no substitutions/overlaps. Raw grades1/2/3/4/5:3/7/16/14/20;34 provisional highs
(56.67%),all inspected,ten narrow new specificity cases held. Controls17/20 exact
(85%),all within1;strata3/5,5/5,4/5,5/5,no3/4 boundaries,one4→5 degree shift.
Allthree disagreements held,including preserved alternate ATTENDANCE–PAY readings;
no reference/model grades changed. Proceed,no material integrity/calibration issue.
Research5049 source rows(5048 identities):4161 dataset,180 exceptions,577 supplement,
131 master-contact;historical6140 keys,469 locks,15 membership exclusions,774 holds.
Previous decisions/raw evidence,NOTE–PROGRAMME alias/BP10 repair and published-v5
fields/live preserved. Only BP28 prepared,exact1622–1681,60/20,seed-reproduced and
independently verified;no later packs/control reservations. Wait for coordinator's
independent raw JSON,no dispatch/audit/live changes. Stop after BP36.
Preflight: `python3 scripts/verify_bounded_priority_batch.py --batch BP28 --check`.
Publication: `python3 scripts/verify_bounded_priority_publication_bp27_36.py --batch BP27`.

BP27–BP36 editorial update:137 of138 run cases settled by Andrew in
`reports/bp27-36-user-adjudications-2026-12-09/adjudications.json`.
49 named new highs retain current grades,the other59 become3;15 high-control
and ten other numeric assignments applied. All133 numerical decisions locked.
CRESCENT–MOON and FLUSH–TOILET both5;seven unnamed high controls4.
ATTENDANCE–PAY,BRAIN–TRAFFIC,COUNT–FLEET and ENGAGE–OVER permanently excluded
from membership/new/control/repeat grading;raw grades/null and provenance retained,
no invented removal grades or vocabulary removals. BLINK–AWAY was not included in
the separate unresolved-case decisions;its original3 and hold remain unchanged.
Current5589 research source rows(5588 identities),6680 historical exclusion keys,
602 locks,19 membership exclusions,762 pending holds(761 older plus BLINK–AWAY).
All prior decisions,raw/source/recognition evidence,NOTE–PROGRAMME inheritance/
BP10 repair and published-v5 fields/live preserved. Frozen ten-batch completion
reports remain historical model outcomes,not the new adjudicated research pointer.
No new batch,audit,grader dispatch or live release. Verifier:
`python3 scripts/verify_bp27_36_adjudications_20261209.py`.

BP37–BP46 authorised:exactly ten sequential60/20 batches,600 fresh ranks2162–2761
and200 blind controls,five per reference2–5. Unchanged bounded priority ranking and
56/2/2 slots;SIGN endpoint carry3 in BP40 explicitly retained,no reranking.
All600 current source/history/lock/hold/reservation/membership/identity/portfolio/
deferral gates passed,no skips/substitutions. Current602 locks,19 exclusions,762
holds including unresolved BLINK–AWAY3,and prior rank901 BP10 repair preserved.
Only BP37 prepared/reserved,exact2162–2221,independently verified,seed-reproduced;
seven synthetic temporary intake tests passed. BP38–BP46 frozen plans only,no
packs/control reservations. Coordinator owns independent projectless tool-free
Astra High grading;await exact raw JSON,archive/validate/inspect/verify publication
before preparing only the next batch. Stop BP46,no extra batch/audit/live change.
Folder: reports/bounded-priority-run-bp37-46-2026-12-09/.
Preflight: `python3 scripts/verify_bounded_priority_batch.py --batch BP37 --check`.

BP37–BP46 completed on 10 December: exactly600 fresh ranks2162–2761 and200
separate blind controls,800 exact raw assessments across ten batches. All returns
archived and independently validated;seeded selections/source evidence conserved,
no substitutions/overlaps. Fresh grades1/2/3/4/5/unknown:7/61/172/160/199/1
(1.17/10.17/28.67/26.67/33.17/0.17%). There are359 provisional highs (59.83%):
73 held new highs,286 unheld model highs,none newly human approved. IRON–TREE
remains unknown/null. All original caveats,including name-dependent and unstated
readings,retained. Controls166/200 exact (83%),allwithin1;ref2–5 strata39/50,
42/50,38/50,47/50 (78/84/76/94%). Twelve3/4 boundaries balanced six down/six up;
six4→5 and three5→4 degree shifts. All34 disagreements held,references unchanged.
No material integrity issue or persistent directional calibration failure found;
model-reference agreement is not accuracy. Run complete,STOP;no next batch/audit.
112 unique run holds:73 new questionable highs,15 existing high-control cases,
24 other lower-grade/unknown cases. All old holds/decisions/locks/raw provenance
preserved,including BLINK–AWAY3,NOTE–PROGRAMME inheritance and BP10 rank901 repair.
Current research6189 source rows (6188 identities):5239 dataset,180 exceptions,
577 supplement,193 master-contact. Historical exclusions7280,602 numerical locks,
19 membership exclusions,874 pending holds;zero active reservations. Published-v5
fields,live gameplay/scorer/static remain unchanged. Full grade distributions,
evidence-lane/mechanical/opportunity/contact yields and review reasons:
`reports/bounded-priority-run-bp37-46-2026-12-09/COMPLETED-REPORT.md`,
`EDITORIAL-REVIEW.md`, `CONTROL-DIAGNOSTICS.md` and machine-readable summary/ledgers.
Independent verification passed42,290 protected hash checks plus exact selections,
source/recognition/raw bytes,first-response/schema,prior rows/holds/locks and seed
reproduction. Command:
`python3 scripts/verify_completed_bounded_priority_bp37_46.py`.
Await Andrew's adjudications;no inferred numerical decisions or new locks.

BP37–BP46 editorial update on 10 December: Andrew covered all112 run review
cases exactly once;none missing/duplicate/unmatched.49 keeps retain displayed
current/reference grades,14 explicit assignments applied,and41 unmarked table
entries become3. All104 numerical decisions permanently locked. Eight pairs
permanently excluded from membership/new/control/repeat grading: BELL–BOOK,
COFFEE–TALK,COFFEE–WILD,DIVIDE–OFF,GOVERNMENT–MAN,IRON–TREE,PREGNANCY–SCHOOL,
SCALE–WIND. No invented numerical removal grade or vocabulary removal;IRON–TREE
original unknown/null and all other raw model grades/readings/evidence retained.
All112 run cases settled;762 older holds including BLINK–AWAY3 unchanged.
Current706 numerical locks,27 membership exclusions,6189 research source rows
(6188 identities),7280 historical reviewed keys. NOTE–PROGRAMME inherited lock,
BP10 rank901 repair,all prior user decisions/resolved cases and source/recognition
provenance preserved. Frozen BP37–BP46 completion reports remain historical model
outcomes;current research/master/source-policy pointers bind these adjudications.
Published-v5 fields/live gameplay/scorer/static unchanged. No new batch/audit.
Record: `reports/bp37-46-user-adjudications-2026-12-10/adjudications.json`.
Independent verifier: `python3 scripts/verify_bp37_46_adjudications_20261210.py`.

BP47–BP51 authorised on 10 December: exactly five sequential60/20 batches,
300 fresh ranks2762–3061 and100 rotating blind controls,five per reference2–5.
Current research/master/portfolio/deferral bindings revalidated after all112
BP37–BP46 adjudications;706 numerical locks,27 membership exclusions and762
older holds preserved,including BLINK–AWAY3 and NOTE–PROGRAMME inherited lock.
Rank901 BP10 repair remains already reviewed,no fresh credit. All300 exact
next ranks pass current eligibility with no gaps/substitutions;original75/25
ranking and56/2/2 slots retained. Shifted first window has OFF three times,
explicitly documented;no reranking. Rank windows:BP47 2762–2821,BP48 2822–2881,
BP49 2882–2941,BP50 2942–3001,BP51 3002–3061.
Only BP47 prepared/reserved,60new+20controls;exclude every prior BP01–BP46
control and all300 planned new keys. Least-exposed seeded control rotation,
DS/MX/UP/MP/MI exposure evidence preserved;no settled/locked/held/excluded/alias
cases. Unchanged hash-bound v4 established-term-identity rubric;no rank/source
or control leaks in the strict80-ID blind upload. Independent preflight,
seed reproduction and current intake checks passed. Eight synthetic temporary
intake/publication tests passed,no actual ratings created or imported.
Coordinator owns independent projectless tool-free Astra High grading. Await
exact raw JSON,then archive/validate/inspect/revalidate publication before
preparing only the next authorised batch. BP48–BP51 frozen plans only,no packs
or control reservations. Stop after BP51;no further batch/audit/live changes.
Folder: `reports/bounded-priority-run-bp47-51-2026-12-10/`.
Preflight: `python3 scripts/verify_bounded_priority_batch.py --batch BP47 --check`.
Return gate: `scripts/intake_bounded_priority_bp47_51.py`.

BP47–BP51 completed on 10 December: exactly300 fresh ranks2762–3061 and100
separate blind controls,400 exact raw assessments across five batches. All raw
returns archived and independently validated;exact source/recognition evidence,
seeded controls,word orientation and frozen rank/slot order conserved,no overlaps
or substitutions. Raw fresh grades1/2/3/4/5:6/35/79/95/85 (2/11.67/26.33/31.67/
28.33%);no unknowns.180 provisional highs (60%):45 held new highs,135 unheld model
highs,none newly human approved. Controls86/100 exact (86%),allwithin1;ref2–5
strata20/25,23/25,20/25,23/25 (80/92/80/92%). Four3/4 boundaries:one up,three down;
two4→5 and two5→4 degree shifts. All14 differences held,reference grades unchanged.
BP51 final return13/20 exact (65%) merits calibration review before any further
tranche. CRASH–PROGRAM changes from intensive accelerated crash program to software
program crash;LIMITED–REVIEW changes from financial examination to broad restricted
scope. Preserve both readings;do not interpret sense changes as direct original
term demotion evidence. No material source/integrity failure or persistent
directional calibration collapse established. Run complete,STOP;no next batch/audit.
63 unique run holds:45 questionable new highs,seven existing high-control cases,
eleven other cases. All762 older holds/decisions/locks/raw/source evidence
preserved,including BLINK–AWAY3,NOTE–PROGRAMME inheritance and BP10 rank901 repair.
Current research6489 source rows (6488 identities):5523 dataset,180 exceptions,
577 supplement,209 master-contact. Historical7580 reviewed keys,706 locks,27
membership exclusions,825 pending holds;zero active reservations. Published-v5
fields,live gameplay/scorer/static unchanged. Full grade and evidence-lane/
mechanical/opportunity/contact yields and all exact review reasons:
`reports/bounded-priority-run-bp47-51-2026-12-10/COMPLETED-REPORT.md`,
`EDITORIAL-REVIEW.md`, `CONTROL-DIAGNOSTICS.md` and machine-readable summary/ledgers.
Independent completion passed21,145 per-publication protected hash checks plus
all prior protected-state checks,source/recognition/raw bytes,first-response/schema,
conservation of every older row/hold/lock and seed/control reproduction. Command:
`python3 scripts/verify_completed_bounded_priority_bp47_51.py`.
Await Andrew's adjudications;no new numeric decisions or locks inferred,no BP52.

BP47–BP51 editorial update on 10 December: all63 run review cases covered
exactly once;none missing/duplicate/unmatched.26 keeps retain displayed current/
reference grades,six explicit assignments applied,and29 unmarked new-high table
entries become3 under Andrew's previously confirmed default. All61 numerical
decisions permanently locked. CITIZENSHIP–DAY and SACRED–WRITING permanently
excluded from membership/new/control/repeat grading;original grades and raw
provenance retained,no invented removal grades or vocabulary removal. All63 run
holds settled;762 older holds including BLINK–AWAY3 unchanged. Current767 numerical
locks,29 membership exclusions,6489 research source rows (6488 identities),7580
historical reviewed keys. CRASH–PROGRAM3 preserves both original crash program
and program crash readings;no raw interpretation rewrite. NOTE–PROGRAMME inherited
lock,BP10 rank901 repair,all prior user decisions/resolved cases and source/
recognition evidence retained. Current research/master/source-policy pointers
bind these decisions;frozen BP47–BP51 completion reports remain historical model
outcomes. Published-v5/live gameplay/scorer/static unchanged. No new batch/audit.
Record: `reports/bp47-51-user-adjudications-2026-12-10/adjudications.json`.
Independent verifier: `python3 scripts/verify_bp47_51_adjudications_20261210.py`.

BP52–BP56 authorised on 10 December: exactly five sequential60/20 batches,
300 fresh ranks3062–3361 and100 rotating blind controls,five per reference2–5.
Current research/master/portfolio/deferral bindings revalidated after all63
BP47–BP51 adjudications;767 numerical locks,29 membership exclusions and762 older
holds preserved,including BLINK–AWAY3 and NOTE–PROGRAMME inherited lock. Rank901
BP10 repair remains already reviewed,no fresh credit. All300 exact next ranks
pass current eligibility,no gaps/substitutions. Original75/25 ranking and56/2/2
slots retained. Shifted BP55 window has WAR three times,explicitly documented;
no reranking. Rank windows:BP52 3062–3121,BP53 3122–3181,BP54 3182–3241,
BP55 3242–3301,BP56 3302–3361.
Only BP52 prepared/reserved,60new+20controls;exclude every prior BP01–BP51
control and all300 planned new keys. Least-exposed seeded control rotation,
DS/MX/UP/MP/MI exposure evidence preserved;no settled/locked/held/excluded/alias
cases. Unchanged hash-bound v4 established-term-identity rubric;strict80-ID blind
upload contains no rank/source or control leaks. Independent preflight,seed
reproduction and current intake checks passed. Eight synthetic temporary intake/
publication tests passed;no actual ratings created or imported. Coordinator owns
independent projectless tool-free Astra High grading. Await exact raw JSON,then
archive/validate/inspect/revalidate publication before preparing only the next
batch. BP53–BP56 frozen plans only,no packs or control reservations. Stop BP56;
no further batch,audit or live changes. Prior lower BP51 agreement and alternate
readings remain preserved in frozen diagnostics;all its63 editorial cases were
explicitly settled before this run,without rubric/source relaxation.
Folder: `reports/bounded-priority-run-bp52-56-2026-12-10/`.
Preflight: `python3 scripts/verify_bounded_priority_batch.py --batch BP52 --check`.
Return gate: `scripts/intake_bounded_priority_bp52_56.py`.

BP52–BP56 completed on 10 December: 300 fresh reviews at exact ranks3062–3361,
100 distinct rotated controls and400 archived raw assessments. No overlaps or
silent substitutions. All five returns,source eligibility,seeded controls,raw
bytes,current research/master/history and protected state independently verified.
Fresh grades1/2/3/4/5/unknown:5/29/74/82/108/2 (1.67/9.67/24.67/27.33/36.00/0.67%).
190 provisional highs (63.33%):31 held new highs and159 unheld model highs,
not newly human approved. GIANT–WATER and BELL–APPLE remain null/unknown held.
Controls82/100 exact (82%),allwithin1;reference2/3/4/5 strata19/25,21/25,20/25,22/25.
One upward3/4 crossing (CONTROL–ACCOUNT),no downward high boundaries;five4→5
andthree5→4 degree shifts. All18 disagreements held,original references/readings
unchanged. SWITCH–HORSES agrees at3 but a fresh requires_unstated_word caveat is
separately held;targeted synthetic temporary publication test passed for this edge.
52 unique run holds:31 new highs,eight existing high controls and13 other cases.
All762 older holds,767 numerical locks,29 membership exclusions,prior adjudications,
NOTE–PROGRAMME inheritance,BP10 rank901 repair and source/recognition provenance
preserved. Current research6789 source rows (6788 identities):5801 dataset,
180 exceptions,577 supplement,231 master-contact. Historical7880 keys;814 pending
holds;zero active reservations. Published-v5/live/static unchanged.
Initial lower exact agreement did not persist;lastthree batches54/60 exact (90%),
no material source/calibration failure. Run stopped at authorised scope: no BP57,
new audit,grader dispatch or live release. Await editorial decisions.
Folder: `reports/bounded-priority-run-bp52-56-2026-12-10/`.
Review: `EDITORIAL-REVIEW.md`;full metrics: `COMPLETED-REPORT.md`.
Verification: `python3 scripts/verify_completed_bounded_priority_bp52_56.py`.

BP52–BP56 editorial decisions applied on 10 December: all52 run cases settled,
48 numerical decisions permanently locked and four permanent membership exclusions.
19 unmarked new proposals become3 under the standing default;BROADCAST–OUTSIDE
and DISH–OUT retain reference4 under the unchanged-control heading. Other keeps
and explicit assignments follow Andrew’s exact table. All original grades/nulls,
readings,recognition/source evidence,raw responses and frozen reports preserved.
Research6789 rows/history7880 keys retained;815 numerical locks,33 membership
exclusions,762 older pending holds unchanged (including BLINK–AWAY3). Independent
full mapping/conservation and scoped master verification passed. No missing or
unresolved run cases;no live changes,new batch or audit authorised.
Record: `reports/bp52-56-user-adjudications-2026-12-10/README.md`.
Verification: `python3 scripts/verify_bp52_56_adjudications_20261210.py`.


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

Published as `e92713982334f232498b2cd3a3e139c6bb9c7585`; Pages run48663967896 succeeded.
Implementation source is `/private/tmp/word-golf-selection-cleanup-20261211`; the
original research working tree and unrelated unpublished changes remain preserved.


## Current hole enjoyment corrections (11 December 2026)

For hole assessment/curation use `reports/hole-enjoyment/current-catalogue.json`
and its `user-overrides.json` registry before older exports/frozen release grades.
Andrew explicitly assigned enjoyment4 to fifteen retained missed-rating cases:
current#523–528,#536–537,#546,and#548–553. The corrected exception is#547
MIXTURE–REPLY–HOB (`daily-2029-10-20`), left unrated and available to play.
#457 was a corrected typo, not a rating instruction. No opening/transition,
completion, stroke or Cleverness judgment is inferred. Existing explicit fours
for SPEED–DECLARE–SHARP and BRIGHT–SOLVE–SHADOW remain preserved.
The current editorial split is552 enjoyment4/5 +one missing rating +the latest30
unreviewed; exact583 active IDs/order are unchanged. The deployed cleanup
report’s537/16/30 remains historical release evidence. No new app release or
remote phone-storage edit occurred. Preserve original exports and histories.


## Published setup-entry and current pair refresh (11 December 2026)

Live commit `b03e97af0449dd6a9fd3d936ba1cb08116570723`; Pages run48683152674
succeeded and hosted files/browser were verified. This supersedes older live
labels above. Standard setup-earned dogleg entry uses .34 after at least two
successful first-leg shots only when neither entered nor scoring landing identity
is directly available from the tee under full-vocabulary authoritative replay.
The approved66-word penalty list is unchanged (FORM/TAKEN excluded): listed
words require .50 without eligible rescue, .38 for exact eligible grade2–3
flag pairs, .34 for grade4–5. Ordinary finishing must qualify; direct-arrival
thresholds, M veto, no-direct guard and the automatic stroke are retained.
Subsequent second-leg finishing calculations/numerical allowances are unchanged.

All current in-scope graded research through BP56/user decisions is published
under unified-pairs-v2, contact frequency-phrases-v5, arrival
graded-recognised-arrival-v3 and combined Cleverness
combined-swow-monotone-target-norm-v6. There are6,772 graded/unknown entries
(6,763 numerical,nine unknown),5,209 positive weights,50,335 basic memberships,
3,641 eligible high-assistance pairs and6,222 eligible entry-rescue pairs.
All815 user locks,33 membership exclusions,762 pending holds and eligibility
caveats remain preserved. Old saved rule tables/readers and scoring assets
remain available; restore/retry selection does not adopt new mechanics, the
next valid committed suffix does. Player storage/strokes/routes are preserved;
old Cleverness numbers recalculate on visit. Formula/model/geometry/nativev9
unchanged. No hole definitions/order/certificates were changed or holes generated.

Source is isolated checkout `/tmp/wg-dogleg-entry-implementation-20261211`;
original research runtime/unpublished experiments remain untouched. Current
publication handoff: `reports/graded-pairs-app-update-2026-12-11/README.md`.
Current-reviewed pointer retains the exact research path/hash and updates only
published metadata/reason. No new grading run or additional penalty word implied.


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

Published 5b9ddf478a5607ffcacbabef365e2e045e5ce5c6; Pages run48723859574 succeeded; hosted bytes and isolated public/admin/mobile checks verified.


## Fresh batch and top300 curation (11 December 2026)

Current authoring follows the refreshed LEVEL_DESIGN.md: broaden beyond old
nomination lists, favour familiar words used less often, and record recent/full
archive endpoint counts across roles and withdrawn definitions. No quotas or
mechanics changes accompany that editorial update.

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

Published 40f6ea4a05cf89cca25855e69caa34d6541ad86e; Pages run48784891605 succeeded, with hosted bytes and isolated desktop/mobile/admin verification.
