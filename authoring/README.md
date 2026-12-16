# Shared authoring data

`word-pool.json` is the current working nomination bank. `LEVEL_DESIGN.md` is the
sole editorial generation brief. This directory supplies data, not additional
editorial requirements or gameplay vocabulary restrictions.

- `pool` contains the active words shared by all three endpoint slots.
- `reserve` preserves temporarily rested words for later reconsideration.
- `words` retains each word's six independently fixed tee ideas and up to three
  independently fixed dogleg synonyms. Optional context notes are ordinary
  language judgments, not measured shots, planned routes or guarantees.
- `sampling` records the current gentle archive-use coefficients. Usage counts
  are recomputed before nomination; the bank contains no frozen current counts.

Use `prepareAuthoringPool(archiveHoles)` from `scripts/authoring-pool.mjs`, passing
the actual complete permanent archive from the current production source,
including withdrawn definitions. It returns the active pool, fixed associations,
canonical usage counts, weights and source hashes. It creates no triples and
does not run or waive any authoring check. Freeze its output with the seed and
current brief when generation is separately requested.

Historical report banks and receipts remain immutable evidence. The initial
repair, review and verification are in
`reports/flow-pool-repair-2026-12-17/`.
