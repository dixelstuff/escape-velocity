# MX04 received — high-grade-first analysis

User adjudication: **DIRTY–WAR = 2; ELECTRIC–STORM = 2**. These exact grades are
recorded in adjudications.json and both catalogue files. Original model grades
of 4 and the intake statistics below remain preserved as provenance. There are
now 29 accepted provisional high-grade new pairs, rather than 31 model proposals.
Neither alternative wording receives a grade from this decision. Live data is
unchanged; actual-response verification passes with both grade-2 decisions.

All 80 assessments validate without normalization; original response bytes are
preserved append-only. Source hashes and exact IDs pass. The 60 new assessments
bring research coverage to **557 pairs**, including two unknowns across the full
catalogue. The live app remains at **497 reviewed pairs / 263 positive weights**.
All live grades, source-review rows and user adjudications remain unchanged.
No scorer, gameplay, arrival/contact rights, identities, storage or deployment
change accompanies this intake. New weights remain unassigned.

## Primary high-grade controls

These are comparisons with current accepted references, not independently
measured human accuracy. The controls deliberately sample useful boundaries.

| Measure | Result |
|---|---:|
| Grade-4/5 references retained as 4–5 | 11/12 (91.7%) |
| Lower references promoted to 4–5 | 2/8 (25%) |
| High proposals matching the reference high class | 11/13 (84.6%) |
| Unknown control answers | 0 |
| Exact grade among high references | 8/12 |
| Grade-4 references promoted to 5 | 3 |
| Grade-5 references kept at 5 | 5/5 |

The main issue is calibration around the 3/4 and 4/5 boundaries, rather than
wholesale failure to recognise strong connections. That interpretation remains
limited by the small, purposive and reused-label sample.

### High-impact disagreements

- **SCHOOL–DESK 3→4:** the reply treats it as a familiar purpose-built object.
  This is the routine-purpose/category versus distinctive lexical-unit boundary.
  It is a false-high relative to the accepted reference, not proof the reading
  itself is invented or impossible.
- **STONE–THROW 3→5:** again recognises “a stone's throw”. The older reference
  considered the physical throwing action and may have missed this convincing
  idiom. Preserve the reference, but do not automatically call the new reading
  a grader error. This remains a candidate for separate adjudication.
- **NEWS–LEAK 4→3:** the answer describes “leak news” as an ordinary reporting
  collocation. The noun reading “news leak” should be checked when resolving
  this threshold disagreement. Accepted grade 4 remains unchanged.
- **WASTE–TIME, SKIP–ROPE, RAIN–JACKET 4→5:** all retain convincing high-class
  readings but double the base promotion factor (0.5→1) before evidence, role
  and headroom. These differences therefore matter even without a class error.
  No final Cleverness-point changes have been calculated or implied.

The other three grade-4 references remain 4: FUSE–WIRE, SEA–MIST, SILVER–AGE.
All five grade-5 references stay 5: LAP–DANCE, BANK–VAULT, MONEY–TREE,
HOUSE–MOUSE and CAR–JACK. Interpretations can change while grades match:
CAR–JACK uses the verb “carjack”, and SILVER–AGE uses a named comics-era reading
with a specialist caveat. Exact agreement is not independent familiarity proof.
Full interpretation notes are preserved in content-review.json.

### Lower-grade diagnostics

COLOR–FOOD returns 3 and ALERT–GREEN returns 2, versus the user's 1. Neither is
a false 4–5 promotion under the requested primary metric. Their accepted live
grade 1 and zero contribution remain intact; test answers never overwrite them.
SHOE–STAND moves 2→3. These remain secondary calibration diagnostics rather than
being pooled into the headline high-promotion error count.

All-grade exact agreement is 11/20 and within-one 18/20. Those are secondary;
they must not obscure the separate high-class and 4/5 outcomes above.

## Sixty new assessments

| Promotion grade | Pairs |
|---|---:|
| 1 | 3 |
| 2 | 14 |
| 3 | 11 |
| 4 | 11 |
| 5 | 20 |
| Unknown | 1 |

The **31 new proposed 4–5 pairs** include two explicit holds:

- **DIRTY–WAR 4:** name-dependent historical reading; no new positive weight.
- **ELECTRIC–STORM 4:** medium confidence; retain for inspection.

Twenty-nine high proposals have no automatic flags; 25 also have positive direct
recognition support under the frozen transform. These are evidence-eligibility
counts, not a declaration that 25 new bonuses are approved. Grades and raw
recognition remain separate; actual roles and score saturation can suppress a
pair's eventual effect.

Fifteen new entries have flags in total, including low/medium-confidence,
weak/context-dependent, name-dependent and unknown readings. FORWARD–PROVE is
unknown; retain it as unknown, not grade 1. All 60 new interpretations and the
20 control interpretations were inspected; no definite new word-form
substitution comparable to SPEAK–TONGUE was identified. Preserve regional,
specialist and dated caveats without rejecting such readings categorically.

Examples of proposed high pairs include HAT–STAND, MONEY–BOX, HOME–LOAN,
TIGHT–END, BACK–ACHE, TEST–BED, LINE–DANCE, SLIP–ROAD, SERVICE–DOG,
RING–LEADER, CAPITAL–LETTER and MARRY–OFF. Routine links such as METAL–WIRE,
COTTON–SHIRT and CAR–ROAD receive low grades. These remain original model
judgments for reviewed release consideration, not automatic gameplay changes.

## Provenance and limits

Forty new pairs have exact successful recent submission records; twenty are
recognition-backed prospects whose words already occur in play. The prior source
verification independently rereads every chosen recent event and checks hashes,
timestamps, input forms and success. No new engine replay or current-policy
recertification is claimed merely by extracting historical records.

The response self-label is GPT-6. Requested settings were Astra 6.2 High without
internet/tools; no new actual timing, token metadata or tool trace accompanied
this file. Do not infer execution settings or effort from the JSON label.

## Handoff and verification

catalogue-additions.json holds only the new 60. catalogue-update.json preserves
all 497 historical source-review rows and appends the new evidence for a total
of 557. Current live grade/weight values remain separately bound to the released
catalogue.json snapshot; historical source fields are not relabelled live weights.

The frozen sample/source/schema regressions pass. Independent actual-response
checks pass via `python3 scripts/verify_mixed_short_results_04_20261207.py`:
original raw bytes, idempotence, all IDs and grades, independently reproduced
high-class metrics and 4/5 confusion, all baseline rows, all new rows, user
corrections and every source hash. All 60 new weights remain unassigned.

The batch supplies useful strong-connection evidence with a small number of
material threshold/calibration cases to inspect. It does not authorise silently
regrading controls, assuming every flagged class error is a true semantic error,
or publishing the 31 proposed high pairs. No further batch or release has been
commissioned by this intake.
