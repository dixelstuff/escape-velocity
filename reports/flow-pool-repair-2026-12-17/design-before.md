# Choosing Word Golf holes

## Source of truth

Read this file from disk before each batch. It is the complete editorial generation brief; do not supplement it with remembered chat preferences, favourite routes or historical instructions. Explicit current user instructions take precedence: incorporate design changes here before generating. AGENTS.md owns current mechanics, saved-rule compatibility, identity, persistence and publishing. Historical reports provide evidence and operational context only.

## Editorial priorities

Aim for **easy to start, interesting to explore, challenging to perfect**, in this order:

1. **Natural forward exploration.** Looking at the tee and dogleg together should suggest several natural words that generally advance towards the dogleg, including useful small setup shots. If many ordinary first-thought choices lead backwards, treat that as a strong warning. Reject clear cases where the player is left trying loosely related words merely to find a hit, despite a passing opening count. The dogleg should remain meaningful to the player's thinking from the start; it need not be obvious or directly reachable.
2. **Worthwhile discovery.** Reward finding connections between the visible words. Clever contextual one-shot arrivals are welcome. Finding a direct arrival should take a little satisfying thought, and the actual landing should leave something worthwhile to explore. Useful setups, related endpoints and quick finishes can all make good holes.
3. **Familiar words with usable associations.** Keep a broad natural mix of everyday vocabulary. Gently favour words with a little character and varied everyday associations. Give greatest weight to the ordinary reading suggested by the visible tee–dogleg pair. Multiple familiar meanings add value when they support satisfying exploration. Treat it as a warning when the ideas naturally suggested by that reading repeatedly miss or offer little useful progress, even if independent tee probes pass or another reading seems promising. Ambiguity remains an opportunity, not a requirement.
4. **Gentle freshness.** Before nomination, refresh and broaden the pool by collecting less-used familiar everyday words with several readily available associations across ordinary activities, places, objects, actions and qualities. Give overfamiliar words and recurring bridge patterns a rest where good alternatives exist. Preserve natural forward openings and avoid obscurity or narrow association families. Use recent and whole-archive endpoint counts, across all three slots and including withdrawn holes, to notice stale repetitions. Opening quality takes priority over unused-word counts. Keep a broad spread within the proposed batch, without fixed reuse limits or novelty quotas.

## Nominate lightly

Randomly combine the pool into tee–dogleg–flag triples using a recorded seed. Use the same broad pool across slots, without grammatical templates or required word types. Let language supply connections; do not plan transitions, dogleg landings, meaning switches or intended solutions.

Apply the checks once and keep combinations that pass both mechanical and editorial review. Reject a failing whole triple and take the next in the original nomination order. Do not tune its slots or move the dogleg towards the tee's category to improve counts. If more candidates are needed, broaden the pool with familiar words and record the addition.

## Editorial rejection checklist

- **Restricted or directionless opening.** Judge the visible tee–dogleg pair as a player would, using the forward-exploration priority above. Ordinary approaches should offer credible progress. Repeated backwards ideas, expected natural hits failing, an arbitrary-feeling dogleg or a single narrow family of associations are warnings. Familiar endpoints and three numerical forward hits do not establish a good opening. Small purposeful setups count; incidental or tiny gains alone do not. A legal arrival that feels inexplicable is a warning, not proof of a clever pivot.
- **Giveaway or hollow chain.** Notice first-thought synonyms, routine categories, trades, stock phrases and everyday bridges suggested by either endpoint, including ones absent from the fixed probes. Reject clearly low-thought direct access and routine onward chains. Consider tee and flag together: an unrelated-looking dogleg does not rescue an obvious generic, material, colour, size or shared-context shortcut. Consider the obvious association family invited by the dogleg. Reject clear cases where a straightforward approach opens a generic ladder (such as size words, praise or superlatives) and a routine onward finish, including after a setup shot. Swapping nearby words within one routine chain does not itself add depth. Judge easy probe arrivals against the flag from their actual landing words; an immediately routine category or soft general finish is grounds for rejection.
- **Restricted onward possibilities.** Reject clear cases where plausible approaches feel unrewarding and the apparent escape is only a vague general connection. Awkward landings, contrasting contexts and hard second legs are not positive selection targets. Do not require proof of a complete route, a meaning switch or a particular golf result.
- **Staleness or vocabulary friction.** Notice recurring easy bridges and repeated endpoints across slots, even in new triples. Avoid forced quirkiness, obscurity and narrow association bottlenecks. TUSK, NOD, LET–FORWARD and POP in QUIT–POWER–POP remain context warnings, not word bans. MATT/MATTE is a spelling-variant issue. Do not ban whole topics, word classes or archive vocabulary.

Otherwise, let the hole through. Player feedback decides which holes merit keeping; early routes do not establish their full potential. No stroke/difficulty quotas, required setup strokes, maximal-distance targets, landing maps, simulations, Cleverness analysis or route searches are authorised.

## Mandatory authoring checks

These checks retain their existing force. Mechanical eligibility is separate from editorial quality. Use the authoritative standard engine and exact current released rule/data settings referenced by AGENTS.md; never grant new permission from unreleased research grades. The current release uses `frequency-phrases-v10` contact, `graded-recognised-arrival-v8` and the separately scoped `setup-earned-entry-v6`. Keep historical readers, rule versions, activation boundaries and retained thresholds unchanged.

### Fixed opening evidence

Nominate six familiar tee associations **independently of the dogleg** and check each once. Keep the six fixed; do not substitute pair-guided guesses to improve their count. Fewer than three legal forward moves is grounds to replace the candidate. Record successes, misses and direction as well as the count. Evaluate whether the successful moves are useful setups and whether the visible pair invites natural forward thinking; a passing count does not waive editorial rejection.

The paired opening judgment is editorial and does not authorise a new probe sweep or solution search. The bounded checks below and exhaustive certification are the only permitted additional probing; reuse duplicate shots.

### Mandatory hybrid arrival gate — no editorial exceptions

Use `static/hybrid-arrival-evaluator.mjs` with the authoritative current standard engine and the complete allowed vocabulary, not only the six ideas or watch words. Enumerate every legal direct tee-to-dogleg arrival, including current contact rules, spelling equivalence, fixed-destination rescue and the released graded recognised-pair arrival allowance. Let **M** be the highest connection from the actual scoring representation of those landings to the flag. **Reject the whole triple if M ≥ 0.50.** Otherwise freeze its dogleg-arrival auto-finish threshold at **max(0.40, M + 0.01)**, retaining full precision; no arrivals means 0.40. Preserve that certified threshold on the hole. The separately released setup-earned-entry rule applies only in its approved scope; use its current saved settings from AGENTS.md and the authoritative engine. Subsequent second-leg finishing uses its ordinary span-adjusted boundary, with the frozen 0.025 allowance only for an eligible reviewed target pair; the separate automatic finishing stroke remains. Independently replay all direct arrivals using the assigned rule and require zero albatrosses. Record the evaluator certificate, model/rule bindings, M/witness and exact assigned threshold. `node scripts/check-hybrid-hole.mjs TEE DOGLEG FLAG IDEA1 IDEA2 IDEA3 IDEA4 IDEA5 IDEA6 --synonyms SYNONYM1 SYNONYM2 SYNONYM3` performs the shared full-game authoring check with the six fixed tee ideas; `node scripts/build-hybrid-arrival.mjs --check` is the full public release backstop.

### Invalid

Reject candidates with unsupported or blocked endpoints, repeated identities within a triple, an existing duplicate triple, or failure of the current engine's direct-leg rules. Use UK/US spelling equivalence and the current live settings. Validate literal endpoint shots through the actual dogleg game with its saved contact and finishing rules; a simplified straight-leg surrogate is insufficient. Preserve both independent endpoint screens: tee → literal dogleg and literal dogleg → flag. Always evaluate the second connection, even when the first fails. Screen its underlying shot physics from an explicitly hypothetical literal-dogleg lie with the full saved rule context; the runtime prohibition on typing the flag is not evidence that this editorial screen passes. This does not assert a reachable route to that lie.

### Obvious dogleg-synonym opening

Choose up to three familiar, first-thought synonyms or near-synonyms of the dogleg without reference to the tee, and check each once from the tee. Reject the whole triple if any reaches the dogleg directly, even when its onward connection is interesting: the opening should reward finding a connection between the tee and dogleg, rather than simply trying the dogleg’s closest synonym. Record the fixed choices and results; do not stretch for obscure synonyms when fewer natural choices exist. Keep these separate from the six independent tee associations, reusing duplicate shots. This is a bounded opening check, not a synonym-dictionary sweep or continuation search. Clever one-shot arrivals that depend on the tee’s context remain welcome.

### Bounded literal-dogleg follow-up

For each distinct legal direct arrival found by the six fixed tee ideas or either fixed watch list below, replay that arrival under the assigned certified threshold and current live rules, then submit the literal dogleg word once. Reject the whole triple if that legal shot completes the hole, including its automatic finishing stroke. Record the results and reuse duplicate arrivals. Apart from the bounded colour follow-ups below, this is the only additional continuation probe; do not expand it into a search for finishing words.

### Direct-arrival watch list

Check LIGHT, MONEY, LOVE, RIGHT, LEFT and common size, extent and feeling words LONG, SHORT, HIGH, LOW, BIG, LARGE, SMALL, GOOD, BAD, HAPPY and SAD once each from the tee, reusing any result from the six independent opening probes. Minimise routine one-shot dogleg access through these words. If one reaches the dogleg directly from the tee, retain the candidate only when the second leg still offers a meaningful challenge from that actual word; reject an obvious or soft general finish. A watched word reached after a useful setup is not itself a concern. An accessible second leg can be satisfying when reaching its actual landing required a worthwhile discovery. Judge the onward connection editorially, with only the bounded literal-dogleg and colour follow-ups and no route searches. Record a brief actual-landing judgment when retaining such an arrival; passing the numerical gate is not a reason to accept it. These are watched bridges, not input bans; replace weak triples rather than tuning their endpoints.

### Basic-colour patterns

Also check RED, BLUE, GREEN, YELLOW, BLACK, WHITE, BROWN and GREY once each from the tee, reusing any existing probe and treating GREY/GRAY as one spelling-equivalent identity. Record successful opening replacements and which reach the dogleg. For each distinct direct dogleg arrival from this set, replay that arrival under the assigned certified threshold and current saved rules, then try each other basic colour once as the next shot; reuse any duplicate literal-dogleg follow-up. Record legal completion including its automatic finishing stroke. Reject clear colour shortcuts: an easy basic-colour arrival followed by another basic-colour finish, or broadly interchangeable access through many basic colours. Judge the pattern rather than rejecting a hole merely because one colour works. These are bounded checks, not permission to search other finishing words or further continuations. Colour words remain playable; this is not a blanket rejection of colour-related discoveries such as GOLDEN.

### Finishing safeguards and permission

The maximum0.025 reviewed-pair arrival shortfall applies to eligible effective grades4–5 on first-leg arrival and subsequent second-leg flag finishing, retaining released exclusions. Basic contact membership, SWOW evidence or a positive Cleverness weight alone does not grant arrival assistance. Preserve the stricter dogleg-entry scope: subsequent-shot finishing permission cannot be applied to the entry shot. The second-leg finishing span and separate automatic stroke remain unchanged.

The independent `no-direct-completion-v1` guard prevents standard Par5 completion after one submitted word plus an automatic stroke. Preserve the successful arrival and actual landing, defer completion and require further legal play without inventing a stroke. This applies in restore, retries, passive checks and counterfactual replay. It never waives certification, its M cutoff or exact threshold assignment.

The released setup-earned-entry exception and its direct-access proof, penalty-word list, grade rescues, numerical settings and saved-rule activation remain governed by AGENTS.md and the authoritative modules. Do not replace the certified per-hole threshold or recalculate it for a counterfactual. More eagles can follow approved mechanics; never tune mechanics or selection to guarantee a golf-result distribution.

## Record and verify

Use `scripts/authoring-checks.mjs`. Record this file's hash, pool, recent/whole-archive endpoint counts, seed, original candidate order and rejection reasons, plus the bound receipts: both full-game endpoint screens, exhaustive certificate, six fixed tee probes, fixed dogleg synonyms, watch words, bounded follow-ups and colour evidence. Record the forward-opening editorial judgment and actual-landing judgments where required above.

Before generation, independently verify:

- MONEY–BOX direct-shot rejection, ROOF–TILES–PATTERN follow-up rejection and SIGHT–TRUST–STAKE independent second-leg rejection, with passing controls.
- Obvious dogleg-synonym direct-arrival rejection despite an interesting onward leg, with a passing contextual one-shot control.
- RIGHT/LEFT watch coverage, colour-to-colour and interchangeable-colour checks, with passing controls. Older receipts do not establish coverage for later checks.

Bind cached results to exact executable engine/checker code, model/rule/data hashes, settings, fixed ideas and this brief; discard stale evidence. Historical surrogate checks and frozen receipts are replay evidence, not current authoring approval. Passing numbers alone do not establish a satisfying opening or challenging eagle.

Refresh `static/hybrid-arrival-catalogue.mjs` for new permanent definitions and publish only passing holes with their exact certified rules. Missing/stale certificates, wrong thresholds or a surviving direct albatross fail the release gate. Keep retained historical thresholds and definitions exact. Follow AGENTS.md for deployment checks and progress preservation: promotions go early, new playtests append after retained public holes, and cross-leg reuse remains legal. When mixing reviewed holes, distribute observed eagle, birdie and longer results, also considering feedback about the thought required. Avoid runs of quickly solved, low-thought holes or clusters of similar difficulty. No historical migration, hole withdrawal or gameplay change is implied by editing this brief.
