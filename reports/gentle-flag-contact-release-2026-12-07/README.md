# Very gentle flag contact — 7 December 2026

The user approved A and declined B. This release adds saved `gentle-flag-contact-v1` mechanics in `flag_contact_curve: {version, after}`. Word-form rescue and all arrival thresholds remain unchanged.

## Contact curve

Only forward submitted second-leg shots in the standard default-vector Par 5 distance game receive the easing. Preserve the ordinary curve through 65% of the original whole-leg distance; above that, retain 87.5% of its slope. Subtract `(launch_max-launch_min) * max(0, trip_fraction-.65) * .125` before existing contact adjustments. Standard full-distance base contact changes from .215 to .20975, a maximum ordinary reduction of .00525. Preserve hub surcharge, raw vectors, backwards-shot costs, first-leg contact, safety, dogleg/green thresholds, automatic-finishing qualification and the separate finishing stroke. Existing plural/family rescue can select another representation as in the approved A review.

## Persistence and scoring

Fresh browser games activate at zero. Restored games adopt only on a valid committed shot, at that history index. Restoration, invalid inputs and retry selection do not adopt; a committed earlier retry suffix gets its own boundary. Offline Game construction requires the explicit saved rule. Old histories and scores are not reset, migrated or relabelled.

`submittedRequirement` supplies both exact shot evaluation and bounded contact assessment. Ordinary `requirement`/`finishRequirement` remain unchanged. Semantic/playtest/combined cache identities include the saved rule; score formulas and identities are unchanged. Browser import graphs use the new cache token. New standard authoring settings include the rule, while first-leg certificate keys ignore this second-leg-only option.

## Verification

- `tests/test_flag_contact_curve.mjs`: curve values, first-leg/backwards/small-shot scope, hubs, unchanged autofinish, automatic stroke, restored replay, suffix/retry adoption, rejected-input safety, cache identities and full combined Cleverness on the newly legal BEACH → LOST → PHONE route. The fixture is self-contained and needs no private exports.
- `production-parity.json`: optional private-export audit of the clean release engine. Every retained actual shot context exactly matches the independently reviewed A operator; every eligible historical event replays under its saved mechanics. The audit reports its current export/shot totals and source hashes.
- `retained-certification.json`: all 844 currently curated holes preserve their exact certificate outcomes and thresholds. The active flag curve does not alter first-leg arrivals. The previous release proof is preserved; a new source-bound report is written here. No selective migration is rerun.
- Existing contact floors/pairs, pair arrivals, strong/hybrid finishing, short-leg recovery, form rescue, geometry, progressive loading, scoring assets and public-curation regressions pass locally. The Pages workflow adds the new regression and gates publishing on the full check suite.

The prior curation test's entry-point assertion now accepts a versioned app token, allowing normal subsequent cache releases while retaining its public-ordering, definition, threshold and persistence checks. No public/archive definitions or ordering change in this release.

```
node tests/test_flag_contact_curve.mjs
node scripts/verify-flag-contact-replay.mjs  # optional ignored private exports
node scripts/verify-arrival-release.mjs
node scripts/build-hybrid-arrival.mjs --check
```

The release was prepared from current published main in an isolated checkout. Unrelated workspace changes, including opt-in experiments, are excluded. No real browser storage is accessed by tests.
