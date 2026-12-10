# Selection cleanup — 11 December 2026

Approved scope: **583 active holes** in both public and admin play: 537 effective
user enjoyment ratings of 4–5, sixteen unrated gaps within otherwise rated batches,
and the latest thirty unreviewed holes. The thirty remain last, now **#554–583**;
their first hole BIT–ARROW–STRANGE (`daily-2031-06-10`) is the default entry.
Retained relative order and exact settings/rules are unchanged.

The 235 older whole-cohort unrated public entries and all currently selected
rating-1/2/3 holes leave active selection. The full 1,724-definition archive remains
byte-identical. Admin no longer adds archive-only definitions to the chooser.
All customs, including unexported layouts, aliases and GOLF–PANIC–BARBECUE, are
excluded; creation and custom-based experimental controls are hidden. Old lab
bookmarks open the curated standard collection so legacy layout recovery cannot
reintroduce customs or withdrawn banks. Offline legacy implementations survive.

`selection.json` records every kept ID, triple, effective enjoyment and exception,
every withdrawn public ID, source-export hashes and explicit chat corrections.
SPEED–DECLARE–SHARP and BRIGHT–SOLVE–SHADOW retain their explicit four ratings.
`previous-public.json` and `previous-certification/` preserve the prior release
view and complete mechanical evidence for historical batch regression checks.
No hole was generated and LEVEL_DESIGN.md is unchanged.

## Storage and archive

This is selection hiding, not a deletion/reset migration. No batch rotation or
new scoring identity is introduced. Existing bests, current/history/backup records,
custom definition arrays, routes and saved rule versions remain stored. Existing
historical achievements stay in aggregate stats; recent/best buttons show only
active definitions so they cannot reopen a retired/custom hole. Unknown custom
IDs and duplicate custom aliases are excluded by the same runtime selection rule.
Every available()/definition()/selected() lookup filters after current data and
manifest assembly; stale-array union and backup restoration cannot revive a
hidden option in updated code. The default entry handles hidden saved selections.

The complete private local library is in the original workspace at
`data/hole-library/word-golf-library-2026-12-11.json`: 1,724 permanent definitions,
20 exact exported custom definitions and effective rating evidence. Raw exports
remain untouched under `data/play-exports/`. The library is deliberately outside
static assets and ignored by Git. It is not a complete backup of unexported phone
customs or all durable phone bests, which this task neither reads nor deletes.

The phone must load this release (reload/close older Word Golf tabs) for its local
customs to disappear from active app surfaces. Deployment alone does not erase
local data and cannot remotely update an already-running offline older tab.

## Verification

`tests/test_selection_cleanup.mjs` uses only isolated memory fixtures. It covers
both selectors, exact ID/order/settings, the new thirty, explicit rating
corrections, unknown and duplicate customs, old lab bookmarks, default recovery,
real chooser/result rendering, saved records, stale merges in both modes and
backup restore. `publication-results.json` and `publication-checks.log` record
the complete Pages release gate. Current complete-vocabulary certification runs
freshly against all 583 active holes (22,228,624 vocabulary cases), with zero
arrival conflicts or endpoint changes; zero extra admin holes remain.
Mechanical engine, vectors, contact/arrival data, scorer and permanent archive
are unchanged. The original unrelated research working tree is not the release
source; implementation is isolated in `/private/tmp/word-golf-selection-cleanup-20261211`.

Future collection updates must deliberately update the versioned selection list
alongside the manifest; new/unrated holes do not silently enter through archive
or local custom merging. No rating changes are inferred by selection policy.

All **195 local publication checks passed**. Isolated headless Chrome checks at
a mobile viewport passed for public, admin and an old lab URL: exactly583 options,
no custom UI/entries, default#554 and navigation/reload on#583.
See browser-checks.json and mobile-preview.png. Physical iPhone testing was not performed.
