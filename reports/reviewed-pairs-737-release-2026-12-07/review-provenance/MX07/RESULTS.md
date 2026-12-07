# MX07 — reviewed editorial decisions

**User decisions applied, 7 December 2026:** CHIP–OFF is confirmed at **3**.
DARK–NIGHT, HIGH–TABLE and SWEAR–DOWN are locked at **2** and excluded from
future controls, repeats and new grading. This brings the permanent exclusion
registry to seven pairs. CHIP–OFF has no inferred permanent exclusion.

All 80 answers validate without repair. Original model answers, bytes and
provenance remain unchanged. The research catalogue contains **737 pairs**;
new accepted grades are 1:9, 2:18, 3:8, 4:9 and 5:16. The two familiarity holds
are settled by the user decisions; their original review notes remain historical
evidence. Existing CHIP–OFF and DARK–NIGHT reference grades are confirmed.
The pack retains its original four-lock build snapshot, while future packs use
all seven exclusions. Live app data remains 497 pairs / 263 positive weights;
new weights remain unassigned. No live app or gameplay change was made.

## High-grade control outcomes

| Measure | Result |
|---|---:|
| High references retained as 4–5 | 12/12 |
| Lower references promoted to 4–5 | 2/8 |
| High proposals matching reference high class | 12/14 (85.7%) |
| Unknown controls | 0 |
| Exact grade among high references | 7/12 |

The two above-reference promotions are **CHIP–OFF 3→4** and **DARK–NIGHT 2→4**.
The user confirmed CHIP–OFF at 3 and DARK–NIGHT at 2.
These are against existing reference labels, not independently measured errors.

Five reference 4s become 5: WATER–GATE, CAR–HIRE, CROSS–TOWN, MOTHER–MILK and
TAPE–RECORD. WATER–GATE is explicitly name-dependent. The other two grade-4
references remain 4 and all five grade-5 references remain 5. No reference is
silently replaced by a higher repeat answer. The 4/5 changes matter because the
base promotion factor doubles, although no final score deltas were calculated.

Recognition of the high class remains complete in this control sample, while
specificity thresholds and 4-versus-5 calibration remain permissive. Different
controls rotate between packs, so this is not a controlled accuracy trend.
Controls are model-reviewed references rather than independent truth, and can
reveal future editorial promotion/demotion cases. Exact lower-grade differences
remain secondary. No automatic adoption or publication follows.

## Original model assessments

| Grade | Count |
|---|---:|
| 1 | 9 |
| 2 | 16 |
| 3 | 8 |
| 4 | 11 |
| 5 | 16 |

The model proposed **27 grade-4/5 pairs**. The user demoted HIGH–TABLE and
SWEAR–DOWN to 2, leaving **25 accepted provisional grade-4/5 pairs**.
Twenty-one new entries have flags overall, including medium-confidence,
weak/context-dependent, unstated-word and editorial familiarity concerns.
No unknowns or schema failures were returned.

All sixty new and twenty control interpretations were inspected. No definite
new word-form repair comparable to the prior plural/spelling issues was found.
Examples of strong new readings include EXERCISE–BALL, MEMORY–BANK, RECORD–JACKET,
SWEAR–OFF, SPORTS–COAT, WEATHER–MAN, PUSH–BIKE, WAR–PAINT, FIRE–SALE,
CLIP–BOARD, END–STORY, EYE–WASH, WEIGH–STATION and STRESS–BALL. Routine links
receive modest grades. SOFT–LOAN 4 is a concrete specialist lending term with
retained caveat; specialist vocabulary alone is not a reason to demote it.

Recognition provenance and grades remain separate. The forty played and twenty
prospective nominations keep their exact source/norm evidence. Missing direct
recognition never receives assumed familiarity, and source support does not
independently grant scoring weight or mechanics permission.

## Verification and handoff

catalogue-additions.json holds only the new sixty; catalogue-update.json preserves
the earlier evidence and appends these to reach 737, recording the two explicit
baseline confirmations separately. All seven current locks are 2. The original
four exclusions were absent from this frozen pack; the three new locks apply to
future selection. The live compiled snapshot is
separately bound and unchanged. Original responses and editorial source records
remain intact.

The response self-label is GPT-6. Requested settings were Astra 6.2 High with no
tools; no actual timing, tokens, model configuration or tool trace was supplied.
Metadata is not inferred from self-labels.

Frozen source/sample/schema regressions pass. Independent actual-response checks
pass via `python3 scripts/verify_mixed_short_results_07_20261207.py`: exact raw
bytes, immutable/idempotent intake, all IDs/grades and high-class metrics, every
baseline/new row, inspection annotations, live snapshot, locks and source hashes.
See results-verification.json, adjudications.json and content-review.json.
No further batch or live release was commissioned.
