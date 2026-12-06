# Restored independent endpoint screening — 7 December 2026

This correction supersedes the readiness conclusion in the earlier authoring repair. That repair wrongly skipped literal dogleg → flag screening when the dogleg could not be submitted directly from the tee, and wrongly treated the runtime flag-entry prohibition as a passing screen. It also included an incorrect toy regression expecting that second-leg rejection to disappear. Those were policy regressions, not authorised design changes.

`scripts/authoring-checks.mjs` now preserves **both original independent rejection requirements**:

1. Submit the literal dogleg from the tee in the actual full dogleg `Game`, with current saved rules.
2. Independently screen the literal dogleg → flag connection, whether or not step 1 succeeds. Construct a separate full dogleg `Game` with the same rule context and explicitly place its analysis lie at the literal dogleg. Use the engine's `pluralShot` physics before `submit` applies its flag-entry restriction. Contact, safety, spelling, word-form and pair rules remain engine-owned. A successful endpoint shot rejects the triple.

The second context is labelled `independent-endpoint-connection` and `hypothetical_lie: true`; it is not a claimed reachable route, recorded shot or finishing history. Neither the input prohibition nor a completion guard waives the endpoint connection screen. No route to the dogleg is searched or fabricated. The existing bounded literal-dogleg follow-up check remains separate and unchanged.

`LEVEL_DESIGN.md` now makes this existing two-leg policy explicit. No weakening of the second-leg requirement is proposed or implemented. `AUTHORING_VERSION` is now `full-game-authoring-v2-independent-legs`, invalidating the prior version's receipts as well as changed code/data/settings bindings. Historical `waypointLegAccess`, historical batch scripts, certificate defaults, engine mechanics and stored histories are retained separately and unchanged.

## Independent evidence

`tests/test_authoring_direct_legs.mjs` tests the authoritative engine independently of the validator's answer:

- **SIGHT–TRUST–STAKE:** submitting TRUST from SIGHT fails. TRUST–STAKE cosine is `0.32107696887032944`, already above the `0.27` final green threshold. The independent endpoint swing requires `0.095` contact and succeeds. Typing STAKE still throws `Play another word to reach the flag.`; the test explicitly proves that restriction is distinct. The validator reports two screens, `[false, true]`, and rejects the triple.
- **CAT–DOG–PUPPY:** both endpoint connections are rejected, even though leg one succeeds and the runtime still prohibits typing the flag.
- **MONEY–BOX–UPSET:** `[true, false]`; the current contact allowance still detects the first-leg failure missed by the old surrogate.
- **CAMP–AFFAIR–TICKET** and **QUIT–POWER–POP:** `[false, false]` passing controls.

The main authoring regression also checks SIGHT's rejection through the shared exhaustive-evaluator hook, retains ROOF–TILES–PATTERN finishing coverage, and reverses the previous toy's incorrect second-leg-pass expectation. `mutation-checks.json` records three isolated negative runs: the actual prior repair, conditioning the second screen on first-leg arrival, and treating the flag-entry error as failure of the endpoint shot. All fail specifically on the SIGHT independent-screen assertion; the repaired code passes. Mutations run only in the disposable publication checkout and are restored immediately.

`bounded-batch-review.json` repeats only the existing 30-hole batch's permitted fixed probes under retained thresholds. Its review list remains #825, #835, #837, #842, #843, #845 and #852. No hole or certificate is altered by that audit.

## Verification and publication

The isolated checkout starts at current live `0d8ddfb795ab2118807bcdfe58e4a2d8a52bd891`. This repair changes offline authoring code, tests, the test workflow and operational/editorial clarification only. No file in `static/` changes; engine, live assets, scorer identities, permanent definitions, archive, public order, historical certificates and persistence remain byte-identical. Tests access model files and isolated memory-only games, never real player storage. Unrelated workspace edits and experiments are excluded from publication.

`publication-checks.json` and `publication-checks.log` record every required local publication command. `deployment.json` records the final published commit, successful GitHub workflow/Pages deployment and live-asset byte verification. No holes are generated, promoted, reordered or withdrawn in this task. Future generation must use the corrected shared authoring path and still apply the editorial judgments in the current `LEVEL_DESIGN.md`.
