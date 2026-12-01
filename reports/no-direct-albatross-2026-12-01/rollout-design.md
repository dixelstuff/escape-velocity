# Hybrid arrival finishing: rollout design

The approved design below is now implemented in the working tree, including the engine, selective migration, design brief, full catalogue and publication checks. See `reports/hybrid-arrival-release/README.md` for implementation/validation status and handoff messages. Deployment is separate; this document is not a claim that the hosted app has already updated.

## Accepted policy to encode

For current-standard tee–dogleg–flag candidates, enumerate every allowed one-word tee shot with the authoritative engine, including spelling equivalence, fixed-destination rescue, contact v3, and credited landing representations. Collect all legal dogleg arrivals. Let M be the maximum flag cosine of the actual scoring representation of those arrivals (null if no arrival exists).

- If M >= 0.50, reject the entire triple. No editorial exemption and no slot editing to rescue it.
- Otherwise assign T = max(0.40, M + 0.01), treating null M as no uplift.
- Store the full-precision T as fixed, versioned hole mechanics. No threshold bucketing or runtime recalculation.
- T gates only auto-finishing on dogleg arrival, regardless of first-leg stroke count. Subsequent second-leg finishing, contact and the 0.12 finish-span rule stay unchanged.
- Independently replay every legal direct arrival with the assigned rule and require zero two-stroke finishes.

The prior research's `maxDirectFinish` omits arrivals that do not auto-finish under the old 0.32 rule. Computing M over *all* legal arrivals is cleaner for a production evaluator and gives the identical T and rejection outcome: any previously omitted connection is below 0.32 and cannot raise the 0.40 floor or reach the 0.50 rejection cutoff.

The existing ordinary validity/direct-leg checks and editorial brief remain in force. This exhaustive one-shot eligibility check is an explicit new mechanical exception to the brief's light probing restrictions. It does not authorize continuation searches, scoring targets, intended routes or difficulty quotas during generation.

## One reusable evaluator, independent final verification

Create one local Node evaluator around `static/engine.mjs`. Generation, full-catalogue audits and publication use its results, not separate Python contact/geometry implementations. Separate policy calculation from the final engine replay assertion so an incorrect derived threshold cannot certify itself.

For each hole, preserve a compact certificate bound to:

- Permanent hole ID and exact tee–dogleg–flag/spelling identities.
- Model/vector and vocabulary-release binding; current fresh-input policy.
- Contact, rescue, spelling and finishing rule versions and relevant settings.
- Policy version, rejection cutoff, baseline and margin.
- M, a maximum witness, assigned T, direct-arrival count and no-albatross verification outcome.

Keep full research evidence offline; the browser only needs the fixed mechanics and compact eligibility metadata. Never download or iterate the complete vocabulary at startup to establish public-hole eligibility. The hole must still render before word packs finish loading.

Relevant vocabulary, input, vector or contact releases invalidate the associated eligibility certificates and require an audit. Recompute authoring eligibility for the intended new mechanics; do not silently change archived shot interpretations or a saved game's threshold.

## Engine and replay

Extend the versioned `dogleg_finish_rule` record with a distinct new rule version and its exact threshold. Retain the v1 interpretation of 0.32 and the semantics of unversioned saved histories. A proposed shape is `{version: 'hybrid-arrival-v2', threshold: T, after: 0}` for fresh certified games; final naming belongs in implementation.

Use one engine accessor for the active arrival policy. Both `finishesFrom` and `finishShortfall` must use it. Preserve deferred-arrival flags and the scoped, contact-checked backwards finishing recovery: do not force an additional word while accidentally removing the existing way to finish from a close lie.

Round-trip rule metadata through state serialization, worker/progressive and non-worker clients, new games, restart, retry prefixes, restore, exports and retained result states. `createBrowserClient` currently stamps the v1 rule on new games and retries, so simply adding a manifest threshold will not work.

The user has explicitly approved a clean one-time migration instead of maintaining old-policy live records. Replay retained standard routes from the tee under the new hole policy. Retain a completed record only if its submitted words remain legal and reproduce the same complete route and stroke count; regenerate its saved engine state with the new mechanics. Delete an incompatible route and its associated scores rather than preserving a historical-best category, adding words or inventing extra strokes. The retained collection then has one current policy per hole and needs no mixed-policy transition for this release.

Revalidate in-progress standard prefixes too: preserve legal exploration under a rebuilt current-policy state; discard incompatible state and resume from the tee. Restoration after the migration uses the saved current policy normally. Keep historical engine support for offline research and older exported fixtures, but do not allow legacy live snapshots to bypass migration. Invalid input, empty focus/blur, retry selection and return to the current lie remain free and must not consume an attempt.

Keep the same permanent hole ID for the same triple. A new mechanics identity is not a replacement triple and does not justify reusing or deleting IDs.

## Cleverness: same measure and formula, new mechanical evidence

The current scorer is not solely a function of successful word-pair cosines. It replays the authoritative engine to establish:

- Completion and actual leg/automatic-stroke counts.
- Legal skippability and whether observed words are removable.
- Dogleg access and continuation roles.
- Whether a subsequent second-leg word genuinely establishes a necessary finishing role.

Relevant executable paths are `static/vector-cleverness/evidence.mjs`, `static/semantic-analysis.mjs`, `static/dogleg-strategy-bonus.mjs`, `static/dogleg-continuation.mjs` and `static/finishing-role.mjs`.

Pass the saved hole policy into every actual and counterfactual replay. A counterfactual landing retains the original hole's fixed T; it must not trigger a new per-landing threshold calculation. Otherwise a supposedly removable word may only appear removable under another game.

No change is proposed to I, S, E, their weights, harmonic formula, stretch, leg factors or specificity treatment. The scorer's existing one-stroke-leg bonus naturally disappears when a 2+1 route becomes 2+2. A newly necessary finishing word should receive existing demonstrated-role treatment when the authoritative proof qualifies; do not add a new compensation bonus.

Scores can change for a new-policy route, even with an unchanged formula, because its legal counterfactuals can change. The user has approved keeping a valid route's existing stored Cleverness until its hole is visited, then recalculating under the new mechanics. Mark the record as needing a mechanics refresh; do not clear its score in advance or treat its old report as fresh evidence for the new state. Old offline/exported reports retain their original rule interpretation. A mechanics release alone does not require renaming `band-free-harmonic-v9-finishing-role82`.

The main state/report keys already serialize the full `dogleg_finish_rule` object or full state. Putting the new threshold inside that record supports separation without changing archived v1 key shapes. Audit all secondary caches: for example `static/simulation-comparison.mjs` currently omits `dogleg_finish_rule`. Also validate exact report/state pairing on delayed reports and cross-tab merges; a matching route alone is not a mechanics certificate.

## Records and statistics: approved clean migration

Current `DailyGame.record` and `mergeDailyRecords` choose fewest strokes by permanent hole ID and stroke count. An old two-stroke best can therefore remain unbeatable forever on a retained hole whose new minimum is three.

The user is essentially the sole player and explicitly permits wiping any route and stored score that no longer satisfies current rules. An accepted hole with no surviving route should look unsolved, ready to play again. No dual historical/current records or migration-specific history interface is wanted.

- Revalidate each retained result independently, including fewest-strokes, highest-Cleverness and pending candidates. Remove invalid routes and their scores. If another known route is valid, keep it and rebuild the relevant best rather than unnecessarily clearing the whole hole.
- Delete incompatible completed journeys, result-recovery references and cached reports from live storage as needed to prevent recovery paths from resurrecting invalid bests. This approval is selective, not permission to clear all browser storage, valid feedback, unrelated custom definitions or experimental progress.
- Keep valid routes, stroke results and their stored Cleverness. Mark only the need to refresh mechanical scoring evidence on that hole's next visit. Valid stored numbers remain available until replaced by that recalculation.
- Rebuild aggregate records so removed routes cannot continue contributing as achievements. A hole with no valid finish has no completed result; do not convert an old finished route into an invented longer finish.
- Use an idempotent, atomic migration with a durable migration marker and stale-snapshot protection. Existing merge functions intentionally favor lower strokes, so deletion alone is not sufficient: old tabs, delayed scoring and fallback imports must not reintroduce an invalid two-stroke record. Test against actual pre-migration snapshots and existing stale-batch protections.

The existing visit-time calculation path already exists: `refreshRetainedCleverness()` in `static/app.js` requests `cleverness-vector` for retained results, then `DailyGame.recordRetainedReport()` updates the durable results. `tests/test_cleverness_revisit.mjs` exercises the retained-route/report flow. Reuse this pipeline. Its current skip condition only checks scorer version, so add a mechanics-refresh condition rather than changing scorer identity or clearing every valid stored score. Current stale-score invalidation is not exactly the requested migration: it removes old-version numbers immediately; this release should retain valid numbers until revisit as explicitly requested.

Compact legacy results without a stored state can be tested from their known route under the certified current definition. Keep them only if exact completion and stroke count can be proved; otherwise remove their result/score. Never invent geometry or append a finishing word to make a previous finish legal. Downloaded exports and historical research fixtures need not be modified.

## Brief, existing holes and publication backstops

Update `LEVEL_DESIGN.md` with the mandatory policy above, using exact >= 0.50, the 0.40 floor and the +0.01 margin. Require exhaustive allowed-input evaluation rather than six probes or watch words. Retain random nomination and reject/replace-whole-triple procedure. A new batch should preserve the updated brief hash, analysis binding, maxima, thresholds and rejection reasons. Update `AGENTS.md` to describe the actual deployed mechanics and migration once implemented; do not claim the live engine has changed earlier.

Before release, audit **every current public standard hole**, not only the 180 studied definitions. Produce a dry-run withdrawal list by permanent ID with current displayed number, triple, M and witness. Derive the new curated view from passing IDs while retaining relative order and a valid entry hole. The user authorizes removal of existing failing holes from current app play. Keep permanent archived definitions as identity records, and remove their active results/progress from current collection summaries rather than leaving phantom achievements. Do not automatically republish previously withdrawn holes merely because they pass. Standard/custom authoring and admin experimental scope need explicit routing so unrelated experimental rules are not silently overwritten.

Backstops:

1. **Generation:** an unconditionally failed candidate cannot be accepted by editorial review.
2. **Manifest preparation:** only passing, bound definitions enter current standard public play; assign their exact T.
3. **Independent release check:** fail publication if a public definition has M >= 0.50, a missing/stale certificate, the wrong T, or any direct albatross under the assigned T. Do not silently publish a partially checked collection.
4. **Browser:** a cheap metadata/policy check can exclude an uncertified definition from current-standard selection. This is a fallback, not a complete-vocabulary startup scan or a substitute for CI.

Removal is from current standard selection; no separate historical-results interface is required for this rollout. Selective deletion of incompatible live records is explicitly approved, while wholesale storage deletion and ID reuse are not. Keep archived definitions to prevent identity reuse and support research. Numbers may change after curation; surviving progress follows permanent IDs.

## Acceptance tests and release order

- Exact M rejection boundary, T formula/full precision, no legal two-stroke finish on accepted definitions, including blocked inputs, spelling identities, v3 contact floors and fixed-destination rescue.
- v1/unversioned offline replay; new-policy state round-trip; one-time clean live migration and current-policy retries; rejected input and free selection unchanged.
- Deferred finish with forward and permitted backwards continuations, normal contact/safety intact, automatic stroke counted once, flag-input restriction retained, second-leg 0.12 behavior unchanged.
- Cleverness actual/counterfactual agreement, finishing-role proof and removable-word tests at thresholds bracketing a landing affinity; cache isolation and unchanged old-report identity.
- Selective invalid-result removal, valid-route/score retention, exact compact-result revalidation, idempotent migration, stale-tab and delayed-report resurrection prevention, and visit-time score refresh even under the unchanged scorer version. Preserve export-batch protections; browser tests use isolated stores only.
- Full public manifest audit, entry-hole fallback and preserved IDs/archive prefix; new creation cannot bypass eligibility.
- Mobile/desktop focus, retry, hole change and results/map transitions if the rollout touches these paths. Keep the existing calm interface.
- Affected cache-token graphs updated for browser/assessment workers; no scorer rename solely for asset caching.

Implementation order: evaluator/certificates and versioned engine; scoring/cache propagation; explicit saved-record migration; full-catalogue dry run; generation brief/reference and publication gates; isolated playtest and full Pages checks; then publish the coherent release. The app's storage and public collection remain unchanged until that release is implemented.
