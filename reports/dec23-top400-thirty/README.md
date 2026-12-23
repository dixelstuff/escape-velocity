# Owner curation and thirty playtests

Authorised request: remove rejected holes, mix accepted holes into the top400 with their actual owner routes as examples, refresh the pool under the current design brief, and publish30 new playtests.

Base production commit: `a18549bbfe530049b222912a25db411bfc2a86e2`. This clean release checkout is `/private/tmp/wg-dec23-top400-thirty`; the shared research checkout's older runtime/archive is not the release source.

## Curation and examples

The13 still-active rejected identities are withdrawn from both selectors. All33 accepted identities from the last50 playtests are retained and mixed within400, with the earlier approved first10 preserved. One keeper stays at5; the other32 use alternating shuffled observed short/long results at16,28,…,388. `curation.json` binds the previous and new numbers. Previously withdrawn definitions stay withdrawn and permanent archive entries are untouched.

`owner-played-routes.json` matches all76 indexed exports by permanent ID and retains source export/journey IDs plus the earlier played alternative needed for compatibility. Only route words are copied; complete private exports remain in the local play archive. `owner-example-verification.json` replays33 actual owner finishes under current native rules and scores only these specifically requested examples with v18. The former829's best historical3-stroke route is incompatible with current contact, so its earlier actually played4-stroke finish is used. Saved achievements are not rewritten. All812 other examples and20 prior durable picks remain unchanged;845 accepted holes now have examples and the picks file contains53 owner selections.

The existing review policy remains:845 approved public holes, plus30 new review-only holes in the admin playtest selector, numbered846–875. No example routes are invented for unplayed holes.

## Pool and authoring

The current `LEVEL_DESIGN.md` and `AGENTS.md` were read before nomination. `design-brief.md` and `word-pool.snapshot.json` freeze the sources. The refreshed pool has1052 active words:14 weak words rest from nomination after independent placement/fresh-guess review; POCKET and BUTTON were admitted after the same breadth review. PLUCK remains owner-excluded. PRIME/YIELD/TEND keep the agreed0.25 nomination factor. The sampler applies gentle archive/recent use and effective owner-enjoyment feedback from the2166-definition permanent archive, including withdrawn outcomes. `feedback-catalogue.snapshot.json` binds the exact pre-batch feedback; the current catalogue separately records this curation and30 unrated additions.

Seed2026122303 freezes10000 random triples from one shared weighted pool, without slot templates or tuning. `nominations.json` preserves order; `nomination-decisions.json` records the checks and editorial whole-triple rejections examined. Plans are frozen before their individual contact outcomes. Dogleg guesses use earlier independent dogleg-only notes or the independently frozen six-idea bank, with case normalisation only. Stage numbers describe execution chunks, not a reordered nominee list. Mechanical and editorial approvals are considered in original nomination order.

The16 preflight controls pass. Each new hole has fixed tee ideas, independent dogleg guesses/placements, closest-synonym rejection, both literal endpoint screens, watches/colours and bounded follow-ups, up to3 contextual branches, every second-word tee comparison (also when skipped), actual onward results and a specific positive interest judgment. `interest-decisions.json`, `easiest-onward-*-results.json` and the publication receipts record the actual landings honestly. Extra easier comparisons exposed several generic finishes which were rejected. Approval does not claim that every alternative landing has a completed route; the frozen most obvious contextual branch is judged first, and additional misses are retained as evidence.

The shared certificate evaluator uses its released base contact-v16 interface; every new hole additionally passes full native38128-word enumeration with actual active outgoing contact-v17. Both must support the identical exact assigned threshold, and M must remain below0.50. The independently replayed active-rule proof runs with the direct-finish guard disabled and requires zero direct finishes. No mechanics, scorer, pair memberships/grades, model, vocabulary or saved-rule boundaries change.

No new-hole Cleverness analysis, continuation search, simulated route generation, stroke quota or required complete-route proof was used. The unchanged setup-earned-entry rule may complete a deliberately earned two-shot entry; that is recorded without fabricating an onward submission. The30 new permanent dates append2032-09-24 through2032-10-23, leaving all2166 earlier definitions/certificates exact.

## Release checks

`release.mjs --verify` reproduces30 bound publication receipts. The current release gate replays845 fixed accepted example routes and checks30 bounded authoring proofs; it does not search for routes on new holes. The previous combined and owner-example releases retain their exact historical checks in frozen CI checkouts. This keeps the previous858-route evidence intact while respecting the current brief's prohibition on new-hole route search.

The current full-vocabulary legacy, setup-entry, live breadth, previous outgoing-v15 and active outgoing-v17 audits cover all875 selected holes. `runtime-scope.json` separates authorised data edits from import-cache query updates and unchanged runtime modules. `breadth-proof.json` and the certification pointer bind the exact source. The isolated selection regression checks byte-preserved saved records, hidden/custom fencing, stale merges and backup restores. Browser evidence uses fresh isolated storage, desktop/mobile emulation and exact ID/number/word mappings; it never reads the owner's personal browser storage. Physical iPhone Safari is not tested.

Final test/deployment/live status is recorded in `STATUS.json` and `release-source.json` when completed.
