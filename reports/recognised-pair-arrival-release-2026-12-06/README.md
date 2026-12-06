# Graded recognised-pair arrival — review package

Prepared and approved for deployment on 6 December 2026. No real browser progress was read, reset or changed. Existing working-tree/research work is retained.

## Frozen policy and data

`graded-recognised-arrival-v1` permits a maximum **0.025** raw semantic shortfall, equally for promotion grades **4 and 5**. It uses resolved recognition judgments in the shared reviewed catalogue, preserving its existing unresolved-review flags and unstated-word/name exclusions. No dictionary, contact, SWOW or scoring-weight membership independently qualifies. Strongest-direction judgments are retained as unordered curated-spelling identities. No new derivatives, longer-expression projections, linguistic reviews or fitted coefficients were introduced.

The compiled view has **138 eligible pairs out of 217 reviewed**, distinct from the 168 positive scoring weights. The one grade-4/5 entry excluded by the existing review flags is **BIG–SLEEP** (`best_interpretation_not_high_confidence`). The five eligible zero-weight entries are deliberately eligible by their resolved review, rather than by scoring weight. Full inclusion/exclusion decisions and source records/hashes are in [membership.json](membership.json).

Data identity: `d49ddced910f8fa727474c6a23211b733f61a9427b5fd7799729fb58f5865276`.
The compiler checks every grade and weight against the actual deployed shared catalogue's 217-row promotion asset. The compact eager permission module does not load lazy Cleverness, recognition shards or SWOW data.

HOME–PLATE (5), TONIC–WATER (5) and POWER–SOCKET (4) qualify. GIVE–TIP (3), TREE–FARMER (2), BANK–BUILDING (2), missing grades and unreviewed pairs do not. **LEAD–GLASS and GAS–BAG are absent from the shared graded catalogue**, so the recorded examples receive no exemption. Adding either would require a separately reviewed and versioned catalogue/permission rebuild. BIG–SLEEP remains excluded unless its recorded review flag is resolved; no new policy choice is required to retain that exclusion.

## Engine, saved rules and visuals

Ordinary submitted contact, safety, raw vectors, semantic destinations, advancement, thresholds and contact allowances are unchanged. The existing word-form rescue is evaluated first with pair finishing disabled; assistance is applied only to a successful ordinary result and its original submitted-word/target raw gap. It cannot stack a boosted representation with another arrival margin. Existing word-form arrivals win without additional pair evidence.

Dogleg qualification is independent of the incoming lie. HOME still has destination `0.24346633137633944` against PLATE's saved `0.265`; it qualifies with gap `0.021533668623660573`, and the second leg starts at **HOME**, with HOME–CHARGE as its exact baseline.

Subsequent second-leg finishing uses `min(green threshold, ordinary finishRequirement(word, raw, false).required)`. That calculation retains the existing 0.12 span rule; it does not reduce a nominal green threshold. The shared predicates, submission and replay use the same permission. No pair finishing is allowed on the dogleg-entry shot. Automatic closing strokes remain explicit.

The independent saved `no-direct-completion-v1` guard blocks automatic completion after one retained submitted landing, regardless of pair membership or lifetime attempts. It retains that arrival without adding a stroke. Its activation boundary is saved separately. Fresh standard Par 5 games use it; unsupported experiments and explicit historical replay retain their original settings.

Saved `pair_arrival` contains version, exact data identity, allowance and activation index. Assisted events retain kind, pair, grade, raw cosine, ordinary boundary and gap. Unknown versions/data fail rather than silently receiving current membership. New browser games activate at zero. Restore/display do not adopt. A valid committed new shot adopts at the existing history length; an invalid input leaves state unchanged. A retry before the activation point retains the old prefix and adopts at the newly committed suffix. There is no player-data migration, score reset or threshold recalculation in this release.

The waypoint mapper derives placement from saved event evidence. Assisted dogleg arrivals use the existing inside-zone mapper; assisted flag finishers move an additional small display fraction toward the flag before the normal closing animation. Preview, landed positions, retained results and replay share that mapper. Semantic state contains no display coordinates. Existing occurrence keys and upright label transforms are retained. Browser/worker import graphs use `pair-arrival-v1` cache tokens; scorer identities do not change.

## Certification and scoring

New authoring uses `pairHybridSettings` and `hybrid-arrival-policy-v2-pairs`, binds the exact pair rule/data, enumerates the complete allowed vocabulary, rejects M >= 0.50 and assigns max(0.40, M + 0.01) at full precision. The old selective hybrid migration explicitly uses historical certification and does not adopt pair permission while viewing/restoring histories.

All **852 existing public definitions** retain their saved thresholds and original complete-vocabulary certificates. The additive audit replays every possible additional eligible target pair, including spelling aliases, through the authoritative engine. All other direct arrivals are covered by the frozen ordinary certificates, whose model/contact/input dependencies are checked unchanged. It found two additional legal arrivals: BALANCE toward BEAM and WEB toward SPIDER. Neither changes its hole's maximum M or assigned threshold; no retained hole fails the new M gate. The runtime direct-completion guard remains independent. Details/bindings: [retained-certification.json](retained-certification.json). The existing release check delegates to this additive audit while the retained catalogue is v1; a newly generated v2 catalogue uses the ordinary full rebuild/check.

The current score identity remains `combined-swow-monotone-target-norm-v1`; the frozen native identity, model, 69 coefficients, formula and curve are unchanged. Mechanical evidence is rebuilt with saved pair rules and boundaries. Semantic/hole caches now distinguish the new rules; complete state keys already include event evidence. The known forbidden recorded flag stroke is treated as proven failed continuation under the new guard, not unavailable counterfactual evidence. Old histories retain their original evidence handling.

The ten supplied handoff fixtures reproduce unchanged contact, safety, requirement and destination values, with graded exclusions applied. Full combined evidence was rebuilt for TONIC–WATER, POWER–SOCKET and the HOME–PLATE route, including legal omissions, continuation/access, finishing role and automatic stroke counts. Results are in [mechanical-evidence.json](mechanical-evidence.json). Their scores are outputs of the existing model, not tuning targets or arrival bonuses.

## Verification

Reproducible checks:

```sh
node scripts/build-arrival-pairs.mjs --check
node tests/test_arrival_pairs.mjs
node tests/test_arrival_cleverness.mjs
node scripts/build-hybrid-arrival.mjs --check
node tests/test_combined_cleverness.mjs
node tests/test_contact_pairs_v3.mjs
node tests/test_waypoint_contact_geometry.mjs
node tests/test_strong_dogleg_finish.mjs
node tests/test_waypoint.mjs
node tests/test_hybrid_arrival.mjs
node tests/test_hybrid_collection.mjs
node tests/test_hybrid_migration.mjs
node tests/test_play_archive.mjs
node tests/test_durable_results.mjs
node tests/test_result_map_retry.mjs
node tests/test_personal_completed_ui.mjs
```

The new suite checks exact 0.025 edges and just-outside values, equal grades 4/5, all 217 membership decisions, lower/missing grades, generic controls, no inferred derivatives, failed contact/unsafe shots, fixed destination across lies, landing-word anchoring, span-adjusted flag boundaries, separate automatic strokes, direct-completion blocking without pair membership, passive/restore behavior, invalid-input adoption, retry suffixes, exact cache separation, map placement and certification data binding. RAIN→COAT and RAIN→JACKET controls remain failed contact even with destinations inside BADGE's region.

Historical tests that explicitly demonstrate old two-stroke completion now opt into their historical guard settings. The waypoint ghost-cache assertion follows the new shared mapper token. No historical gameplay expectation was relabelled as current play.

A separately run historical research test, `tests/test_finishing_role_input_repair.mjs`, fails its old numerical candidate/reference assertion at line 20. The same failure reproduces with the new engine arrival/direct-completion layer removed by an isolated source loader. It is not part of the deployment workflow and was left unchanged. Current combined release fixtures and the new full mechanical-evidence tests pass.

Browser verification uses `scripts/test-arrival-browser.mjs`, a fresh temporary profile per desktop/mobile run and synthetic custom definitions. Run a local preview, then set `WORD_GOLF_PLAYWRIGHT` to the installed Playwright module if it is not available by package name; optional `WORD_GOLF_CHROME` and `WORD_GOLF_PREVIEW` override the browser and preview URL. It covers empty focus/blur label preservation, both assisted arrival kinds, completion, reload, retained results and trophy reopening. Both desktop and iPhone-emulated runs passed, including assisted flag finishing, retained result reload and trophy reopening, with zero page errors. Screenshots and outcomes are saved under [browser/](browser/); [verification.json](verification.json) lists the checks run. Mobile is Chrome iPhone emulation, not a physical iPhone keyboard test.

Public deployment was explicitly authorised after review on 6 December 2026. No memberships or margins were broadened to make examples qualify.

## Exported played-history impact

A subsequent read-only audit of all 48 available play exports found 11 histories changed by pair permission (nine shots on nine holes), plus 12 separate historical two-stroke completions affected by the independent guard in hypothetical replay. One completed history shortens; all 12,426 original histories replay without mismatch. See [PLAYED-IMPACT.md](PLAYED-IMPACT.md) for counts, examples and scope. Historical saved records are not rewritten.

## Deployment preparation

The production candidate is based on live commit `696ab73c4b1cff9fb95e2677409077bd14de293e`, with only the arrival release, cache-token updates, documentation and required fixture compatibility updates applied. Undeployed daily-three and Par 3 bunker experiments in the development workspace are excluded. All **177** commands in the production Pages workflow pass; initial fixture assumptions and their explicit historical-rule corrections are recorded in [deployment-checks.json](deployment-checks.json). Existing hole definitions, thresholds, model assets, scorer coefficients and CSS are byte-for-byte unchanged from the live baseline.
