# Flow and word-pool repair — 17 December 2026

Updated the current brief's usable-association and gentle-freshness paragraphs,
and connected nomination to a shared working bank. Natural forward openings,
contextual one-shot discoveries and all mandatory authoring checks retain their
existing force. Every section from `Mandatory authoring checks` onward is byte
identical to the pre-edit brief.

The previous bank contained 1,181 words. Word-level review retained 1,002 in the
active pool, rested 179 with concentrated ordinary association families, and
added or restored 37 flexible familiar words. The active shared pool is 1,039.
All 1,181 original six-idea/synonym records survive verbatim, including those in
reserve. Reserve membership is temporary nomination data, not a gameplay input
ban or a permanent exclusion. No word class, topic or endpoint slot is banned.

Resting decisions and representative breadth judgments are recorded in
`pool-review.json`; the shared bank also records ordinary contexts for the new
words. These are editorial judgments, not independent linguistic grades,
mechanical evidence or a prediction that every retained word makes a good hole.
The refactor makes no promise of multiple meanings in every triple or a forced
meaning switch. New words' six ideas and up to three synonyms were fixed without
any triple nomination, gameplay probe or route search.

Usage coefficients change from 0.10/0.30 to 0.015/0.05 for whole-archive/recent-90
endpoint counts. `scripts/authoring-pool.mjs` calculates the resulting weights
from an explicitly supplied permanent archive, includes withdrawn definitions
and all three slots, and unifies curated spelling identities. It does not
nominate triples. Historical pools and nomination scripts were not rewritten.

`verification.json` records passing schema, vocabulary, preservation and
preparation checks. All active and reserve endpoints are supported/playable in
the released 38,128-word vocabulary; new fixed ideas and synonyms are supported
as well. A small independent fixture checks the recent-90 boundary, all slots,
withdrawn definitions, spelling equivalence and the exact gentle weights.
Preparing the existing 1,877-definition production archive succeeds without
creating candidates. All 4,221 protected files/records checked are preserved,
apart from the single intentional current-bank pointer added to AGENTS.md.

No live hole, order, archive definition, rating, player progress, engine,
Cleverness, model or authoring checker was changed. No generation or deployment
was performed. Future generation still requires the normal fresh authoring
preflight and certificates bound to its current engine, rules and revised brief.

Reproduce verification with:

```sh
node reports/flow-pool-repair-2026-12-17/verify.mjs /path/to/current-production-checkout
```

The initial verification used the isolated, published source at
`/private/tmp/wg-visible-reading-thirty-20261216`, commit
`288d447fad3b961bf3c8b5662148fe98b6ae715c`. The original research checkout's older
runtime was not used to assess word support or authorise new holes.
