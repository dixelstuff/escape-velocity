"""Record publication only after successful CI, asset comparison and live UI checks."""
from pathlib import Path
import json, subprocess

C = Path(__file__).resolve().parents[2]
R = C / 'reports/dec28-top400-thirty'
P = C / 'reports/nr05-app-release-2026-12-28'
read = lambda p: json.loads(p.read_text())
def write(p, value):
    p.write_text(json.dumps(value, indent=2) + '\n')

commit = '21822154f5cca36a39da42dfa753861e7ad9d96f'
payload = '4dfb4cc3de45c3139bb8435d4c67c420b9e73296'
tree = '23d2a50f48d3042d0ab822d141e7e09dc9032a56'
assets = read(R / 'deployment/live-assets.json')
live = read(P / 'live-browser.json')
jobs = read(R / 'deployment/pages-jobs.json')['jobs']
assert assets['passed'] and assets['checkedFiles'] == 105 and not assets['failed']
assert assets['commit'] == commit and assets['staticGitTree'] == tree
assert live['base'] == 'https://dixelstuff.github.io/escape-velocity/'
assert live['isolatedContexts'] and not live['personalStorageAccessed']
assert len(live['rows']) == 4 and all(not r['errors'] for r in live['rows'])
assert len(jobs) == 4 and all(j['conclusion'] == 'success' for j in jobs)
assert subprocess.check_output(['git', 'rev-parse', 'HEAD:static'], cwd=C, text=True).strip() == tree

s = read(R / 'STATUS.json')
s.update(state='published-live-verified', published=True, payloadCommit=payload,
         appCommit=commit, publicationCommit=commit, pagesRun=52397910064,
         liveAssetChecks=105, liveBrowserScenarios=4, pagesConclusion='success')
s['currentWorkflowChecks'] = {'completed': 227, 'failures': 0,
                              'requiredNodeCommandsIncludingFrozenChecks': 283}
write(R / 'STATUS.json', s)
n = read(P / 'STATUS.json')
n.update(state='published-live-verified', published=True, publicationCommit=commit,
         payloadCommit=payload, pagesRun=52397910064, liveBrowserScenarios=4,
         liveAssetChecks=105, versions=s['versions'])
write(P / 'STATUS.json', n)
catalogue = C / 'reports/hole-enjoyment/current-catalogue.json'
v = read(catalogue)
v['active_release'] = commit
write(catalogue, v)
enjoyment = C / 'reports/hole-enjoyment/README.md'
enjoyment.write_text(enjoyment.read_text().replace(
    '29 December curation prepared:', '29 December curation published:'))

note = ('- Published top400 authoring plus NR05 update,29 December2026, publication commit '
        f'`{commit}` (payload `{payload}`):3 owner-rated withdrawals,27 fours mixed at18–382 '
        'with exact owner-played examples, and30 new review-only playtests#1008–1037. '
        'Current1007 public/1037 admin/2406 permanent definitions/1007 examples/216 durable owner picks. '
        'The exact fifteen-identity NR05 delta adds11 basic pairs and changes ONE–FLESH4→3; '
        'contact21/unified12/arrival13/entry11/scorer20 preserve every historical reader and saved activation boundary. '
        'Fixed models/formulas, vocabulary, existing thresholds, first10, owner progress and all prior placement/flag bindings remain exact. '
        'Thirty dogleg bindings append (17 nonempty/434 canonical entries);30 flag bindings append, '
        'reusing61 assessed pairs from the separate frozen88770-record flag bank. '
        'The frozen15% dogleg review adds724 assessments with its documented unpublished-draft correction; '
        'the additive local cache has93276 records. All227 current checks, complete1037×38128 '
        'safety/entry/placement/flag certifications,1007 example finishes,257 old journey replays, '
        '105 live asset comparisons and four isolated desktop/mobile-emulated live scenarios passed. '
        'Pages run52397910064 succeeded. Physical iPhone Safari and rendered/deployed rollback remain untested; '
        'native compatible-reader rollback passed. Recovery must retain contact21/data12/arrival13/entry11 '
        'and both placement/flag readers. Clean source `/private/tmp/wg-dec28-top400-thirty`; '
        'evidence `reports/dec28-top400-thirty/STATUS.json`, `deployment/REPORT.md` and '
        '`reports/nr05-app-release-2026-12-28/`. Shared research runtime/archive remain stale and must not be bulk-published. '
        'Read AGENTS.md and LEVEL_DESIGN.md afresh before each batch.')
(R / 'published-reference-note.txt').write_text(note + '\n')

receipt = dict(schemaVersion=1, published=True, publicationCommit=commit,
               payloadCommit=payload, pagesRun=52397910064,
               identities=15, newBasicAdmissions=11,
               versions=s['versions'], liveAssetChecks=105, liveBrowserScenarios=4,
               status='reports/nr05-app-release-2026-12-28/STATUS.json',
               immutableHandoff='reports/named-pair-review-nr05-2026-12-28/app-handoff/HANDOFF.md')
dest = C / 'reports/named-pair-review-nr05-2026-12-28'
dest.mkdir(exist_ok=True)
write(dest / 'app-release-receipt-2026-12-29.json', receipt)

(R / 'deployment/REPORT.md').write_text(f'''# Published top400 collection and NR05

Publication `{commit}` succeeded in [Pages run 52397910064](https://github.com/dixelstuff/escape-velocity/actions/runs/52397910064). Application payload `{payload}` and publication have the identical static tree `{tree}`. All three required verification jobs and deployment succeeded; every original workflow command remains, with the new portable frozen-asset regression added (283 Node commands).

Three rejected holes leave both selectors, while27 accepted fours are mixed at18–382 with their exact owner-played examples. First10 and unrelated retained order are preserved. Public1007/admin1037/permanent2406;30 new review-only holes occupy#1008–1037. All30 have exact dogleg and flag bindings, including explicit empty bindings. Prior bindings, definitions, thresholds, saved IDs and owner picks are preserved.

Exactly15 approved NR05 identities are integrated through contact21/unified12/arrival13/entry11/scorer20 and preserved older readers. The fixed model, coefficients, formulas and vocabulary remain exact. Full native comparison permits no outside-scope changes. The two previously missing pair shots now succeed in native and live ordinary input;257 uploaded saved journeys restore exactly.

The release passes227 current checks, complete1037×38128 certifications and1007 fixed examples;980 earlier example routes and scores remain unchanged. Flag certification finds1626 reachable holds,1626 actual finishing witnesses and6504 map checks. The documented semantic draft correction was followed by final contextual probes and certification.

`live-assets.json` verifies105 published files, including model/vocabulary and selection data. The live browser report in `../../nr05-app-release-2026-12-28/live-browser.json` passes four isolated desktop/mobile-emulated scenarios: public/admin order, all30 new selections, actual pair shots, example finishes, scoring/reload, exact old-prefix restore and committed-suffix adoption, and withdrawn-hole saved-history preservation. Personal storage was not accessed.

Earlier runner-shutdown and checkout attempts did not deploy. The final portability fix compares decompressed frozen content and its exact published hashes without recompressing across zlib versions; a new regression rejects corruption and alternate compressed bytes. Static payload bytes are unchanged. Workflow checks were split into three required jobs and checkout history bounded; none were skipped or weakened. Evidence remains beside this report.

Physical iPhone Safari and rendered/deployed rollback are untested. Native compatible-reader rollback passed; any recovery must retain current saved readers and placement/flag readers. The shared research runtime/archive remain stale; publish from the clean source only.
''')
print(json.dumps({'published': True, 'commit': commit, 'liveScenarios': len(live['rows'])}))
