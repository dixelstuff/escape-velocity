# MX06 — imported, two useful editorial calls

The editorial calls are now settled: **BACK–FORWARD=2 and STONE–THROW=2**.
Those plus HIGH–HAT=2 and POOL–STICK=2 are permanently excluded from future
controls, repeats and new ungraded work, unless the user explicitly reopens them.
See adjudications.json and reports/pair-grading/editorial-locks.json. The combined
catalogue carries the accepted grades and locks; original model answers, frozen
references and historical test results below remain intact. No live app update
was made. The old suggestions below are historical and not accepted grades.

All 80 assessments pass the frozen short schema without repair. Original bytes,
model label, capture label and source hashes are retained append-only. Sixty new
judgments bring research coverage to **677 pairs**. The live 497 grades / 263
positive weights and all 617 prior research rows remain unchanged. New weights
are unassigned; no app/scorer, gameplay, arrival/contact rights, identity,
storage or deployment changes accompany this intake.

## Editorial shortlist

| Pair | Existing/model grade | Decision to consider |
|---|---:|---|
| BACK–FORWARD | New proposed 5 | The explanation uses ordinary opposed browser buttons. Does that justify maximum specific recognition? This is an explicit new specificity hold. |
| STONE–THROW | Accepted 3, repeated proposed 5 | “A stone's throw” is repeatedly recognised, whereas the old primary considered only physically throwing a stone. This may be an incomplete old reference rather than a new false promotion. Consider separate adjudication. |

No grade has been changed on the user's behalf. BACK–FORWARD lacks direct
recognition support in the frozen lookup, so no active weight follows even
without the hold. STONE–THROW is already a reviewed/live pair, not one of the
60 new additions. Its control answer never overwrites the accepted grade.

HIGH–HAT and POOL–STICK return 4 again. **Keep the user's existing grade 2s**;
no repeated editorial decision is requested.

## Primary high-grade controls

| Measure | Result |
|---|---:|
| High references retained as 4–5 | 12/12 |
| Lower references promoted to 4–5 | 5/8 |
| Proposed highs matching the reference high class | 12/17 (70.6%) |
| Unknown controls | 0 |
| Exact grade among high references | 8/12 |
| Grade-4 references promoted to 5 | 4 |
| Grade-5 references retained exactly | 5/5 |

The five above-reference promotions are HIGH–HAT 2→4, POOL–STICK 2→4,
SCHOOL–DESK 3→4, GARDEN–PATH 3→4 and STONE–THROW 3→5. The first two conflict
with explicit user decisions. SCHOOL–DESK is the repeated category/purpose versus
specific lexical-unit boundary. GARDEN–PATH uses the figurative “down the garden
path” context; preserve the existing reference rather than automatically
transferring a fuller idiom's recognition. STONE–THROW has the reference-quality
caveat above. Labels are diagnostic references, not proof that every discrepancy
is a semantic error.

Four high references move 4→5: RAIN–JACKET, SKIP–ROPE, WASTE–TIME and FUSE–WIRE.
These retain high classification but double the base promotion factor before
recognition support, roles and confidence headroom. The other three grade-4
references stay 4; all five grade-5 references stay 5. NEWS–LEAK now recognises
the noun reading and matches 4. No accepted grade is silently amended.

The reviewer is reliably recognising the high controls in this selected set but
remains permissive at specificity boundaries and 4/5 calibration. Different
controls rotate each batch, so rates must not be read as a controlled trend or
independent accuracy estimate. These results support retaining editorial review,
not publishing model labels automatically. Low-grade exact matches remain secondary.

## Sixty new grades

| Grade | Count |
|---|---:|
| 1 | 6 |
| 2 | 15 |
| 3 | 15 |
| 4 | 9 |
| 5 | 15 |

There are 24 proposed high pairs. None originally carries a model confidence,
name-dependence or unstated-word high-grade hold; BACK–FORWARD adds the explicit
specificity inspection hold. In total 16 new entries retain confidence, weakness,
dependency or editorial flags. No unknown answer was returned in this batch.

All 60 new interpretations and 20 controls were inspected. The new set includes
strong conventional/lexical readings such as BACK–STAGE, BIRTHDAY–SUIT,
SNOW–BANK, BANK–DRAFT, TRAIL–MIX, GREAT–COAT, CROSS–HAIR, POWER–WALK,
STRONG–SUIT, DRILL–PRESS, SPORTS–JACKET and ROAD–KILL. Examples of more modest
readings include GARDEN–SWING 3, BLUNT–NEEDLE 3 and ANIMAL–LEG 2. Low grades are
kept as coverage; no quotas or word-family penalties are inferred.

ELECTRIC–BURN returns 3 with medium confidence and notes the more usual
“electrical burn”; that wording issue remains a flag, not a new high promotion.
Other specialist/regional/ambiguous interpretations and original caveats remain
preserved. No definite new input-word substitution beyond the reviewed concerns
was identified. Recognition provenance remains independent of grade, and missing
norms are not replaced with assumed familiarity.

## Handoff and checks

catalogue-additions.json contains the new 60 only. catalogue-update.json preserves
all 617 baseline rows and appends them for 677 total. The live compiled 497-pair
snapshot remains separately bound; no historical unassigned field is relabelled
as an active live weight. Existing user corrections, including DIRTY–WAR=2,
ELECTRIC–STORM=2, HIGH–HAT=2 and POOL–STICK=2, are intact.

The returned self-label is GPT-6. Requested settings were Astra 6.2 High without
tools, but no new actual timing, tokens, model configuration or tool trace was
supplied. Metadata is recorded as reported, not inferred.

Frozen sample/source/schema regressions pass. Independent actual-response
verification passes via `python3 scripts/verify_mixed_short_results_06_20261207.py`:
original bytes, idempotence, all IDs/grades, independently reproduced high-class
and 4/5 metrics, the editorial annotation, every prior/new row, current live
snapshot and source hashes. No further batch, regrading or release was
commissioned by this intake.
