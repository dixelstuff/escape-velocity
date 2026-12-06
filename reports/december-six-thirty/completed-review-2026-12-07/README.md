# Completed #823–852 review and curation — 7 December 2026

Both supplied exports are preserved unchanged in the ignored `data/play-exports/` collection and bound by SHA-256 in `assessment.json`. They are separate cleared research batches; this review combines their evidence offline, never writes older research batches back into app storage. Latest feedback is selected by permanent hole ID and timestamp, and journeys are deduplicated by ID. Text inside export notes is treated as player feedback, not as instructions to execute code or change mechanics.

All **30 holes have a completed route** across the exports. Their 55 completed journey records (including repeated word sequences) replay exactly with the authoritative deployed engine and each route's saved rules, preserving route and strokes. Best results are **22 eagles and eight birdies**. These are observed bests, not a shortest-path search or an inferred full solution landscape. Export-wide player statistics include other holes and are not the denominator here. The 346 distinct batch journeys are not equated to 346 attempts.

## Curation

Promote the **18 holes rated 4/5** at positions 5, 18, 31, …, 226. Withdraw the **eight rated 1–2/5 from public play**. Keep the three rated 3/5 and completed-but-unrated #823 later in the collection. The first four holes and the relative order of all other retained holes are preserved. Public count falls from 852 to **844**; archive count remains **1,574**.

“Remove” here means public withdrawal: permanent definitions, IDs, assigned thresholds, scores and stored routes remain intact; the withdrawn holes stay available through the admin archive. There is no retirement, progress reset, scorer change or new migration. Displayed numbers change with ordering; the table below records the old and new numbers.

The four positively rated holes **#825 EXCHANGE–NUMBER–WITNESS, #835 HAT–WANT–ICE, #845 ARM–RISK–NOISE and #852 SALE–ATTITUDE–ART** also have known bounded literal-dogleg shortcuts. Their actual enjoyed play takes precedence for this retrospective selection; that does not certify them as new authoring candidates or weaken the mandatory rejection check for future nominations. This caveat remains a watch item rather than silently overriding the player's positive ratings.

| Previous # | Hole | Rating | Decision | New # |
|---:|---|---:|---|---:|
| 823 | CAMP → AFFAIR → TICKET | Unrated | retain | 841 |
| 824 | POST → SATISFY → BED | 4 | promote | 5 |
| 825 | EXCHANGE → NUMBER → WITNESS | 4 | promote | 18 |
| 826 | SUN → CONTEXT → MASS | 4 | promote | 31 |
| 827 | QUIT → POWER → POP | 2 | withdraw | Archive only |
| 828 | SENSE → WHEEL → LOAN | 4 | promote | 44 |
| 829 | LIP → FALL → TREAT | 4 | promote | 57 |
| 830 | PART → PUNCH → COMPLETE | 4 | promote | 70 |
| 831 | WAR → SHIRT → DEAR | 3 | retain | 842 |
| 832 | BLOCK → DEGREE → COTTON | 4 | promote | 83 |
| 833 | STORY → REDUCE → STRING | 4 | promote | 96 |
| 834 | STAGE → SHOULDER → FLOAT | 4 | promote | 109 |
| 835 | HAT → WANT → ICE | 4 | promote | 122 |
| 836 | LET → GRAIN → FORWARD | 1 | withdraw | Archive only |
| 837 | ROOF → PATTERN → SHOW | 1 | withdraw | Archive only |
| 838 | VOTE → ROOM → AUTHOR | 4 | promote | 135 |
| 839 | OPPOSITE → BARE → SEA | 4 | promote | 148 |
| 840 | CORE → PLAY → SUPPLY | 2 | withdraw | Archive only |
| 841 | PROVE → FRONT → CAT | 1 | withdraw | Archive only |
| 842 | IMAGINE → EDGE → GOLD | 2 | withdraw | Archive only |
| 843 | MONEY → BOX → UPSET | 1 | withdraw | Archive only |
| 844 | STAKE → REMOVE → WEATHER | 4 | promote | 161 |
| 845 | ARM → RISK → NOISE | 4 | promote | 174 |
| 846 | DISTANCE → JAR → DELAY | 4 | promote | 187 |
| 847 | CHAIR → START → BRICK | 2 | withdraw | Archive only |
| 848 | CARD → PATH → MILL | 4 | promote | 200 |
| 849 | WIRE → INDEX → CREATE | 4 | promote | 213 |
| 850 | SLEEP → SHAPE → TRIAL | 3 | retain | 843 |
| 851 | MOUNT → BORROW → CHANGE | 3 | retain | 844 |
| 852 | SALE → ATTITUDE → ART | 4 | promote | 226 |

## What the feedback says about the design brief

The best evidence is not that eagles are inherently too easy: **12 of the 18 positively rated holes were eagles**. All 18 positive ratings describe opening access as `about_right`. Six of the eight withdrawn holes have `too_obvious` opening feedback; the other two are LET–GRAIN–FORWARD (`forced` transitions and endpoint frustration) and IMAGINE–EDGE–GOLD (the note says dogleg access is still too easy). “Ordinary” transitions alone are not a rejection rule: 28 of 29 rated holes use that label, including every positive rating.

The repaired full-game independent endpoint checks and bounded literal-dogleg follow-up already address the concrete MONEY and ROOF failures. The current MD already rejects routine whole-hole chains and demands an actual-landing judgment. Those requirements need firmer application, rather than broader vocabulary bans, harder contact, greater semantic distances, intended routes, extra continuation searches or a golf-result quota. An obvious opening may still be satisfying when the onward choice is worthwhile.

The only new editorial clarification is contextual endpoint friction: LET/FORWARD, and POP in QUIT–POWER–POP, are recorded examples to assess in context, not universal exclusions or input bans. `LEVEL_DESIGN.md` remains the sole brief. Its familiar nomination process, light probing, independent two-leg screens, exhaustive arrival gate and bounded follow-up remain unchanged. No new batch is generated here.

Notes about the cleverness of SENSE/CAR–LOAN, BLOCK–WORK and ARM/OUT–NOISE are preserved as scoring questions, not acted on as instructions to retune or relabel scores during hole curation. The OPPOSITE–EMPTY threshold question was answered in the earlier diagnostic audit; no additional word or route search is needed for this curation.

## Integrity, testing and deployment

`before.json` binds the original 852-hole public order and exact archive/catalogue/engine bytes. The original public definitions reconstruct exactly from the immutable archive and historical certification. The historical December-six publication regression now tests that historical snapshot; the new curation regression independently tests the current 844-hole view.

`retained-certification-before.json` preserves the previous 852-hole additive release proof byte for byte. Its current release audit is refreshed solely for the retained/reordered 844-hole public set and current manifest binding. Catalogue certificates and thresholds are not rebuilt or rewritten.

The curation regression verifies ratings and dispositions, top-240 placements, retained relative order, permanent identities, exact unchanged definitions/thresholds, admin access to withdrawn holes and memory-only retention of best strokes, Cleverness, routes and custom definitions. Browser cache tokens are updated only for the changed app/public-manifest import path and HTML entry point. No game engine, scoring, vocabulary, contact/pair data or persistence module changes are included.

Publication uses an isolated checkout of the live baseline, excluding unrelated workspace experiments and pending mechanics changes. `publication-checks.json` records the complete required local checks; `deployment.json` records the successful final workflow and fetched live-asset verification. The raw exports remain ignored and are not published.
