# Native export contract

For `verify.py --before ... --after ...`, generate complete JSON exports from the actual clean baseline and integrated candidate's native readers, not by copying this packet or simulating permission maps. Normalize only representation details and document the exporter, release hashes and reader versions alongside the exports.

Each export uses schema `word-golf-active-pair-export-v2`:

```json
{
  "schema": "word-golf-active-pair-export-v2",
  "rows": {
    "canonical|identity": {"grade": 4, "basic": true, "high": true}
  },
  "permission_surfaces": {
    "contact_incoming": {},
    "contact_outgoing": {},
    "arrival": {},
    "cleverness": {},
    "generic_word_pair_exemptions": {},
    "recognition_predictions": {}
  },
  "approved_recognition_support": {}
}
```

Keys are lowercase unordered canonical word identities, lexicographically sorted and joined by `|`. Keep the current spelling-equivalence policy. The primary `rows` map is the complete effective active pair catalogue: use null for an existing ungraded grade if that is the reader's value; do not invent zero. Include every active identity outside the packet as well.

Each of the six permission maps must enumerate the complete set of effective pair-specific permissions on that surface, including applicable legacy/fallback sources, after current membership filters. A key is absent when the pair has no permission. Values must deterministically capture semantic reader outputs (grade, allowance, source support or other relevant permission state), excluding release hashes/timestamps/packing positions. Compare like normalized behavior across both exports. These maps do not enumerate every possible shot cosine or encode raw vector proximity as recognition. Spell out reader coverage so an empty or incomplete map cannot masquerade as preservation.

`approved_recognition_support` is the decoded native recognition sidecar evidence for the numerical whitelist. Export all available whitelist entries before and all 657 after. Each value has `grade`, `predicted_support`, `measured_support` and `editorial_flag`. Directly measured support must retain the exact preexisting native value. Predicted support must match the supplied estimate within 0.000001 (the current sidecar scale is 1,000,000); it must not acquire measured support. Approved entries must not have an active unresolved editorial flag. These are the decoded evidence fields, not the final grade-dependent scoring weight.

The comparator rejects missing approved primary rows/support, active exclusions on any surface, or changes outside the 717 authorized identities. It does not establish that newly authorized permissions behave correctly on each surface: native behavioral tests must check them. Its self-test uses synthetic maps and proves only the comparison logic. Full current-hole certification, actual saved-rule/engine/scorer tests and isolated browser tests remain separate release gates.
