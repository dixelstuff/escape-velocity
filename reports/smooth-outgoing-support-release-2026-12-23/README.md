# Approved smooth outgoing support — local candidate

Andrew accepted the smooth distance taper with the modest played-word hub factor. This candidate implements that exact choice on the published parent `696ec356f8a1ed9645f691cd0828edc15edfc887`, preserving its later opening-label and font fixes. No push, merge or deployment has been performed.

## Behavior

Fresh eligible standard browser games save contact rule `frequency-phrases-v15` at zero. For forward advancement, preserve the previous selective outgoing cut, then apply:

```text
x = clip((wholeLegAdvance - 1/3) / (2/3), 0, 1)
outgoing *= 1 - (3*x*x - 2*x*x*x) * (0.425 + 0.10*playedWordHub)
```

Short advances through one-third of a leg keep their existing assistance. The reduction ramps smoothly through medium and long advances. A full-leg shot retains 57.5% of current help for a zero-hub word and 47.5% for a maximum-hub word. Backward/recovery support remains unchanged. Existing hub and breadth correction stays active. Incoming pair credit, grade-4/5 floors and arrival permission, word-form rescue, semantic destinations, safety, stroke costs and finishing thresholds retain their formulas.

The engine measures advance toward the active target against the whole fixed leg span. The second leg begins at the actual dogleg landing. It does not measure word length, incoming cosine or the fraction of distance remaining.

The outgoing curve is in `static/outgoing-support-curve.mjs`; activation and saved data binding are in `static/contact-adjustments.mjs`. Gameplay activation now belongs to that contact policy rather than the frozen Cleverness release metadata. All v1–v14 contact readers remain. Restoring or selecting a retry does not activate v15. The next valid committed shot activates it while retaining the older prefix. Selecting the tee on an old v14 save explicitly retains its old version until commitment.

## Scope

The source gate permits product logic changes only in the engine and contact adjustment module, plus the new curve module. The other 53 changed existing static files contain cache URL updates only. The dependency graph uses `smooth-outgoing-v1`, including gameplay and the scoring worker. Scorer-source normalisation recognises those exact cache URLs without changing the frozen executable scorer formulas.

The Cleverness v17 release file and hash `f62437eb8d0487cd09e46aaf3a4aec0922d62b3984b5b9a717d9a11ba2273e55` remain byte-for-byte unchanged. Old saved score keys remain reusable; new histories include their new contact rule in the existing state key. No grades, membership data, vectors, vocabulary, holes, selection policy, UI flows or player-storage logic are changed. Pending pair cleanup is separate.

The current executable collection contains 858 active/admin holes, of which 822 are public approved and 36 remain in admin review. Both selection surfaces are preserved. This distinction was taken from the published code rather than older documentation.

## Verification

- **213 current regression commands passed.** Focused contact/adoption tests were rerun after the tee-retry retention case was added. The new mechanic examples use permanent hole IDs.
- **Complete 38,128-word enumeration across all 858 retained holes:** 32,713,824 word–hole cases per opening audit. The uncut safety baseline, previous v14 and current v15 opening audits all passed. Each uses the existing exact fixed-destination filter and submits every potentially arriving word, with exhaustive rejection cross-checks on the first three holes. The complete certification has zero threshold conflicts and zero endpoint changes; setup-entry certification also passed.
- **No gained openings, moved destinations or direct finishes.** The current opening audit found 16 changes in contact-rescue representation. These are uses of the unchanged narrow rescue after a contact requirement changes; the audit separately checks their >0.65 form similarity and preserves entered-word destination, trip fraction and scoring/destination identity. It does not prohibit a legitimate rescue from becoming necessary.
- **Every active hole has a finishing route.** There are 833 published example/authoring witnesses and 25 bounded-search witnesses. Each is replayed natively. The initial limited search missed #853; its published authoring route CARAVAN → CAMP → KEEP → HOUSE → BOX passes v15. No hole or threshold was changed to resolve it.
- **Native implementation matches the accepted research:** every one of 607 outgoing-bearing current contexts has the same result, requirement, effective contact and representation-change status as the approved counterfactual. All 9,277 eligible historical attempts replay without a mismatch. The broader comparison covers 8,143 current contexts.
- **Twelve normal-entry browser scenarios passed:** public/admin on desktop Chrome and iPhone 13 emulation, each with fresh play, an existing completed v14 route and an unfinished v14 route. New weak shots miss, a positive route completes and scores in the v17 browser worker, reloads preserve results, old finishes retain their route/rules/strokes/score key, old partial prefixes remain exact, backup bytes survive, and only a committed suffix adopts v15. All scenarios have zero page errors. Physical iPhone Safari was not tested.
- **Compatible rollback reader passed through the native browser client:** a version that activates v14 for fresh games still restores v15 saves, retains their version on a tee retry and continues the v15 prefix to a finish. This is a reader test, not a rendered or deployed rollback test.

The public index, engine, manifest and scorer release were independently downloaded and matched the candidate parent. See `preflight.json`. The production branch must be rechecked before any eventual publication.

## Accepted trade-off and saves

The new rule blocks 10/17 unwanted reviewed long connections and retains 5/8 preferred ones. FRIEND → BOAT and POEM → MOVIE miss. The preferred DESIGNER → HOME, PIN → WALL and REMIND → TIME also miss in new exploration, as disclosed before Andrew accepted the rule. The three preferences do not become pair-grade or membership decisions.

Of 4,220 baseline successful current contexts, 19 long contexts become misses; no successful short, medium or recovery context is lost. Eleven of 1,003 comparable recorded completed routes would fail if newly played entirely under v15. Existing saved achievements are not reinterpreted under that counterfactual: their original rule versions and score keys remain intact, including the saved DESIGNER → HOME finish verified in the browser.

These editorial results reuse the reviewed sample and are not an independent estimate of future subjective accuracy. The implementation reproduces the accepted rule; it does not introduce a new fitted classifier.

## Review and eventual publication

The working preview is `http://127.0.0.1:8796/escape-velocity/`; add `?admin=1` for the existing review collection. The preview serves only `static/` and the browser tests use temporary profiles with synthetic saves.

The release gate is `node scripts/verify-smooth-outgoing-release.mjs`. It checks exact active policy and scorer identity, saved-replay equivalence bindings, full certification, finishing witnesses, completed regressions, browser saves and the rollback reader. The Pages workflow includes the new regression, previous-rule opening proof, live opening proof, finish check and release gate.

Do not deploy a stale parent over newer work. Do not reset production to the parent as a rollback after v15 histories have been created: that old tree lacks the v15 reader. `rollback-activation.patch` illustrates the compatible activation change while retaining readers. A real rollback must also receive fresh cache URLs, rebound release evidence and its normal publication checks; that deployment package has not been prepared or published here.

## Evidence

- `runtime-scope.json`, `cache-update.json`, `preflight.json`
- `audits/certification.json`, `audits/certification-archive.json`, `audits/complete-audit.json`
- `breadth-proof.json`, `audits/live-breadth.log`, `audits/previous-outgoing.log`, `audits/live-outgoing.log`
- `finish-witnesses.json`, `native-equivalence.json`, `regressions.json`, `regression-logs/`
- `browser/results.json` and desktop/mobile public/admin screenshots
- `rollback-reader.json`, `rollback-activation.patch`

Complete private played-context evidence and the original frozen research remain offline in the shared workspace under `reports/outgoing-support-50-review-2026-12-23/` and `reports/smooth-outgoing-support-implementation-2026-12-23/`. No raw player exports or research catalogue were added to the application package.
