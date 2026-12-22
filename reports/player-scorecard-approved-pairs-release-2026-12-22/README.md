# Word Golf player scorecard and approved pairs

This candidate adds the approved pair changes to `bea8ccf72ba47c3553c47887b67330b35fde652b`. The published base was confirmed as `26fa9cba7137a3f8c69e6fa2d6c4c0a5eaa56252` through its successful Pages deployment and matching hosted HTML and JavaScript. The pair data and score release come from the approved `eee4048106667f524846eb0d63e37c86ae725f5a` snapshot. The 829-hole build is outside this candidate's history. Both manifests, the approved selection, vocabulary, model, hole geometry, and saved hole thresholds match the player scorecard parent.

The update adds 222 compounds to Cleverness and 221 to gameplay, with 14 lowered controls in each. The frozen tables for older saved routes are retained. PLAY–TEST is grade 5 for Cleverness. It is absent from the gameplay contact, arrival, and dogleg entry views. TEST still misses on the archived MASS → PLAY → SAMPLE hole at its original 0.40 threshold.

| Check | Result |
| --- | --- |
| Pages app tests | 208 test files passed |
| Hole certification | 858 holes, 32,713,824 words checked, zero direct finishes or threshold conflicts |
| Historical saved finishes | 2,095 reproduced with their shot outcomes and stroke counts. Two displayed Cleverness scores changed |
| Public examples | All 822 kept their words and strokes. Two displayed Cleverness scores fell by one point under v17 |
| Compatible rollback | Restored a v17 partial and finished route while fresh play selected v16 defaults |

Among 313 fresh first shots checked, 21 misses became ordinary landings, six became dogleg arrivals, and 13 became water shots. On admin playtest #849, SENSE → GLASS → CURRENT, BREAK changes from a dogleg arrival to a legal first-leg landing. The approved BREAK–GLASS grade moves from 4 to 3. The hole still passes certification. [Verification data](verification.json) · [Certification evidence](audits/)

A temporary Chrome profile also verified the public and admin entry points at the Pages path, an actual finish scored by the v17 worker, the compact example disclosure, and rating persistence. iPhone emulation verified early admin course display and matching course proportions. The archived playtest remained outside the picker.
