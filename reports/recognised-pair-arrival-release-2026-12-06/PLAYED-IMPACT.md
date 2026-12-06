# Impact on exported played histories

Read-only audit of all **48** downloaded `word-golf-play-*.json` exports, through **6 December 2026**. This does not access live browser storage. It compares hypothetical replay from shot zero under the new permission and guard with each history's exact original contact rules, thresholds and activation boundaries. The release itself preserves historical records; these are counterfactual differences, not a migration plan.

The exports contain 15,285 journey snapshots, including 15,213 eligible standard dogleg snapshots. Deduplicating identical submitted histories under the same mechanical settings leaves **12,426 histories: 1,191 completed and 11,235 unfinished**. Every original history replays with matching route, completion and stroke counts: **zero mismatches**. Repeated assumed prefixes and repeated exports are not separate shot contexts.

| Change | Distinct recorded histories | Distinct changed shot contexts |
|---|---:|---:|
| Graded pair arrival allowance | **11** | **9**, on nine holes |
| Independent prohibition on one-word/two-stroke completion | **12** | **12** |
| Either change | **23** | **21** |

The nine pair contexts comprise **seven dogleg arrivals and two flag finishers**. The 11 affected histories include overlapping WRITING prefixes/suffixes; they are not 11 independent newly recognised connections. One of the 1,191 completed histories shortens under the pair rule; ten affected histories were unfinished. Three unfinished histories now complete, including a partial WRITING prefix. The general guard holds open twelve older completed two-stroke histories, preserving the successful dogleg landing. These histories retain their original saved rules in actual storage.

## Every affected recognised pair

| Hole: tee / dogleg / flag | Recorded submitted prefix | Change | Raw shortfall |
|---|---|---|---:|
| BOUND / GIFT / WEATHER | BOUND → WRAP | WRAP reaches GIFT | 0.019781 |
| MYSTERY / DUTY / CLIP | MYSTERY → MURDER → JURY | JURY reaches DUTY | 0.001446 |
| TRAIN / BEAUTY / SOCKET | TRAIN → WOMAN → POWER | POWER triggers automatic SOCKET; three strokes total | 0.009820 |
| STEADY / PLATFORM / CITATION | STEADY → SOLID → POLITICAL | POLITICAL reaches PLATFORM | 0.008656 |
| WRITING / SPIDER / BED | WRITING → WEB | WEB reaches SPIDER; recorded SILK can then finish | 0.019745 |
| RAZOR / MOUSE / STREET | RAZOR → HAIR → TRAP | TRAP reaches MOUSE | 0.014563 |
| TILT / PIT / FRY | TILT → EDGE → FIRE | FIRE reaches PIT | 0.004837 |
| DISCOVERY / TACTIC / TONIC | DISCOVERY → METHOD → WATER | WATER triggers automatic TONIC; three strokes total | 0.007523 |
| PERFORM / PLATE / CHARGE | PERFORM → SHOW → HOME | HOME reaches PLATE and remains the landing word | 0.021534 |

The completed WRITING history was **WRITING → WEB → SILK → PILLOW → BED**, four strokes including automatic BED. With WEB satisfying SPIDER earlier, the same submitted prefix **WRITING → WEB → SILK** triggers automatic BED in **three strokes**; PILLOW is no longer needed. No invented continuation was searched for.

Examples of the separate historical guard effect are DARE → HOPE → SIGNAL and SLEEP → LIGHT → MASK. Previously the final word was automatic, for two strokes. Under the guard, HOPE/LIGHT still reaches the dogleg, but completion is deferred for another legal submitted shot.

LEAD–GLASS and GAS–BAG remain ungraded/ineligible, so those recorded examples receive no arrival assistance. Failed contact is never rescued. Counts describe observed arrival/finish behavior, not a full rescore of unchanged routes' Cleverness counterfactuals. Such counterfactual changes can affect necessity evidence even when a displayed route stays the same.

Reproduce with `node scripts/audit-arrival-played-impact.mjs /Users/andrew/Downloads`. Full provenance, exact settings, original/revised outcomes and source references: [played-impact.json](played-impact.json). No saved threshold was recalculated, no current hole was withdrawn and no exported input file was modified.
