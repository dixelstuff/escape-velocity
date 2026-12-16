"""Freeze a word-level pool revision. Does not nominate triples or run gameplay."""
from pathlib import Path
import copy
import hashlib
import json

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
SOURCE = ROOT / 'reports/visible-reading-thirty-2026-12-16'
DEST = ROOT / 'authoring/word-pool.json'
sha = lambda b: hashlib.sha256(b).hexdigest()
dump = lambda p, x: p.write_text(json.dumps(x, indent=2) + '\n')

assert not DEST.exists(), 'Do not overwrite a concurrent pool revision'
before_design = (ROOT / 'LEVEL_DESIGN.md').read_bytes()
(OUT / 'design-before.md').write_bytes(before_design)
protected_paths = [
    'AGENTS.md', 'reports/hole-enjoyment/current-catalogue.json',
    'reports/hole-enjoyment/user-overrides.json',
    'reports/hole-certification/current.json',
]
protected_paths += [str(p.relative_to(ROOT)) for p in (ROOT / 'static').rglob('*') if p.is_file()]
protected = {p: sha((ROOT / p).read_bytes()) if (ROOT / p).exists() else None for p in protected_paths}
dump(OUT / 'protected-before.json', protected)
bank = json.loads((SOURCE / 'fixed-word-associations.json').read_text())
old_pool = json.loads((SOURCE / 'pool.json').read_text())
assert set(bank) == set(old_pool['pool']) and len(bank) == 1181

# Temporary nomination rests, based on ordinary word-level breadth. These are
# not input bans, permanent exclusions, role restrictions, or judgments on any
# already-published hole. The original six ideas and synonyms remain verbatim.
rest_groups = {
    'clustered-expression': {
        'basis': 'Current ordinary associations cluster around one bodily, emotional or expressive action; rest during this breadth repair.',
        'words': '''blink blush chatter chuckle cough cringe doze flinch frown giggle
            grin grumble gulp hiss hunger itch jingle kneel murmur nibble peep
            quarrel quiver scold scowl scream shriek shiver shrug sigh sip slouch
            sniff snore sulk tremble twitch weep wince wink yawn'''.split(),
    },
    'fine-action-or-manner': {
        'basis': 'Most readily available associations remain close to one motion, manner or physical process; rest rather than filling the pool with adjacent distinctions.',
        'words': '''bathe clatter crouch dangle drizzle droop fidget flutter graze
            hover huddle jostle linger lurk mingle muffle nestle recoil rustle
            scorch simmer sprawl stagger stroll stumble tempt thrive tickle
            trot utter wade whittle wilt wobble wring'''.split(),
    },
    'concentrated-object-or-material': {
        'basis': 'Familiar, but the current bank mainly supplies one object/material context and nearby properties; rest pending a stronger ordinary breadth case.',
        'words': '''ankle awning bandage beetle billboard bonnet broom broth
            clove cobweb cubby custard faucet flannel floss funnel goblet hammock
            kettle ladle ledge linen parchment pebble picket plait pleat porridge
            pouch quilt reed rivet rosette saucer scaffold shingle shrub sieve
            silt sleet sliver snout solder spool sprig stubble swab swatch syrup
            tassel thatch thimble thistle trellis trowel tuft urn wick wicker wisp'''.split(),
    },
    'concentrated-place': {
        'basis': 'Current ordinary ideas concentrate on one place and its contents or immediate setting; retain in reserve while broadening the active mix.',
        'words': '''acre aisle bakery balcony canyon cellar chapel courtyard
            dairy diner doorway dune galley garage glacier gully hallway jetty
            kennel lagoon marsh meadow nursery oasis orchard patio prairie
            reservoir shack suburb tavern terrace wharf windmill'''.split(),
    },
    'narrow-state-or-description': {
        'basis': 'Current ideas mostly restate a feeling, disposition or narrow descriptive property; rest rather than treating synonym count as exploratory breadth.',
        'words': '''eager fluent gentle keen lively loyal sincere sober vacant'''.split(),
    },
}
rest = {}
for group, entry in rest_groups.items():
    for word in entry['words']:
        assert word in bank and word not in rest, word
        rest[word] = {'group': group, 'basis': entry['basis']}

# Fixed word-level ideas and obvious synonyms, written before any triples.
# Context notes describe ordinary language only, never model/gameplay evidence.
addition_rows = '''
bank|money river savings slope account loan|lender|financial institution; river edge; storing resources
bark|dog tree sound wood bite rough|yelp rind|animal sound; tree covering; a sharp way of speaking
batter|cake hit cricket flour fish swing|strike pound|cooking mixture; sporting role; repeated physical impacts
bolt|door metal lightning run fabric screw|fastener dash|fastening; sudden departure; lightning; a length of cloth
book|read page story library reserve ticket|volume reserve|reading and publishing; reservations; recording an offence
bore|drill dull hole tunnel gun tide|drill weary|making a hole; tedium; a gun opening; a tidal wave
bow|arrow bend ribbon boat violin respect|bend arc|archery; greeting; knots; music; front of a vessel
can|tin food metal able preserve open|tin container|container; preserving food; ability and permission
crop|farm harvest hair photo field cut|harvest trim|farming; cutting hair or images; a group produced together
current|water electricity present flow news tide|flow present|water movement; electricity; what is happening now
dart|throw point target quick game needle|dash missile|throwing game; sudden movement; a sewn fold
draw|picture pencil pull game curtain card|sketch pull|art; pulling; a tied result; selecting a card or opponent
fleet|ships cars quick navy delivery vehicles|flotilla swift|groups of vehicles or vessels; speed and fleeting movement
fleece|sheep wool coat warm money cheat|wool swindle|animal covering; clothing; taking someone's money dishonestly
fly|bird insect air plane travel zip|soar|flight; insect; clothing fastening; a lure; rapid passage
graft|plant skin join work tree corrupt|transplant|plant and medical joining; hard work; corruption
loom|cloth weave thread appear large shadow|weave tower|weaving equipment; a shape or prospect appearing prominently
nail|hammer finger wood metal polish fix|spike fasten|construction; body care; fastening; successfully completing a task
novel|book story author new fiction idea|new original|a work of fiction; an unfamiliar or original idea
panel|wood wall group judge control screen|board committee|surface sections; controls; groups of people; discussion
plant|grow seed flower factory root place|factory sow|living growth; industrial workplace; deliberately placing something
plot|story garden plan graph scheme land|scheme chart|narrative; gardening; planning; mapping measurements
pore|skin hole sweat read face close|opening study|small openings; close examination or reading
pupil|school eye teacher learn lens child|student learner|a learner; the opening in the eye
racket|tennis noise court string crime loud|racquet din|sport; disturbance; a dishonest business
reel|fish film thread spool dance stagger|spool stagger|holding line or film; fishing; dance; losing balance
run|walk race water manage engine stocking|jog operate|movement; flow; managing; machinery; a line or sequence
ruler|measure straight king length school power|leader monarch|measurement tool; political authority
spoke|wheel bicycle hub say voice round|rod|wheel structure; speaking and representation
stake|wood ground risk bet claim support|post wager|physical support; wagers; ownership; what is at risk
stall|market shop engine horse delay stop|booth delay|selling space; animal enclosure; machinery stopping; delaying
staple|paper pin food grain office basic|fastener mainstay|fastening; a basic food; a recurring essential
stem|plant flower branch stop word glass|stalk halt|plant structure; holding a glass; stopping a flow; word structure
stock|shares shop soup cattle supply rifle|supply inventory|finance; supplies; cooking; livestock; familiar repeated material
stroke|swim brush hit golf touch hospital|blow caress|sport; painting; touch; an impact; a medical event
tend|care garden nurse sheep likely lean|care incline|looking after something; being inclined toward a result
toll|bridge fee bell road cost death|charge ring|a payment; a bell's sound; the cost or effect of events
'''.strip().splitlines()
additions = {}
for row in addition_rows:
    word, ideas, synonyms, contexts = row.split('|')
    assert word not in bank and word not in additions, word
    additions[word] = {'ideas': ideas.split(), 'synonyms': synonyms.split(), 'contexts': contexts.split('; ')}
    assert len(additions[word]['ideas']) == 6 and len(set(additions[word]['ideas'])) == 6
    assert len(additions[word]['synonyms']) <= 3

# Named examples make the breadth review inspectable without imposing a sense
# count, inventing routes, or treating these notes as a second design brief.
breadth_examples = {
    'branch': ['tree growth', 'an organisation or subject division', 'a road or process splitting'],
    'channel': ['water passage', 'broadcasting and communication', 'directing effort'],
    'cling': ['physical attachment', 'emotional dependence', 'clothes fitting closely'],
    'cricket': ['sport and its equipment', 'insect and sound'],
    'flush': ['water and plumbing', 'colour or embarrassment', 'cards', 'level surfaces'],
    'grip': ['holding', 'understanding', 'control', 'a story holding attention'],
    'heave': ['lifting and throwing', 'breathing and bodily effort', 'sea movement'],
    'quarry': ['stone extraction', 'an animal or person being pursued'],
    'scene': ['theatre and film', 'a view or location', 'a social environment', 'a public disturbance'],
    'shell': ['animal and egg coverings', 'ammunition', 'a building exterior', 'removing a covering'],
    'spring': ['season', 'water source', 'mechanical coil', 'jumping'],
    'swamp': ['wetland and wildlife', 'being overwhelmed by work or quantities'],
    'vest': ['clothing', 'giving or holding authority and rights'],
    'wind': ['weather and air', 'winding or turning', 'breath and effort'],
}
records = {}
for word, old in sorted(bank.items()):
    records[word] = {**copy.deepcopy(old), 'status': 'reserve' if word in rest else 'active',
                     'origin': 'visible-reading-bank-2026-12-16'}
    if word in rest:
        records[word]['review'] = rest[word]
    elif word in breadth_examples:
        records[word]['ordinaryContexts'] = breadth_examples[word]
for word, record in additions.items():
    records[word] = {k: v for k, v in record.items() if k != 'contexts'}
    records[word].update(status='active', origin='flow-pool-repair-2026-12-17', ordinaryContexts=record['contexts'])
records = dict(sorted(records.items()))
pool = sorted(w for w, r in records.items() if r['status'] == 'active')
config = {
    'version': 'shared-authoring-pool-v1', 'updated': '2026-12-17',
    'editorialBrief': 'LEVEL_DESIGN.md',
    'source': {'path': str((SOURCE / 'fixed-word-associations.json').relative_to(ROOT)),
               'sha256': sha((SOURCE / 'fixed-word-associations.json').read_bytes())},
    'sampling': {'method': 'shared pool across all three slots; seeded weighted sampling without replacement inside each triple',
                 'weightFormula': '1 / (1 + 0.015 * wholeArchiveUses + 0.05 * recent90ArchiveHoleUses)',
                 'wholeArchiveCoefficient': 0.015, 'recent90Coefficient': 0.05,
                 'countIdentity': 'current spellingIdentity; all three slots, including withdrawn definitions',
                 'countRefresh': 'Recompute from the actual current permanent archive before nomination; no frozen usage counts in this bank.'},
    'pool': pool,
    'reserve': sorted(rest),
    'words': records,
}
DEST.parent.mkdir(parents=True, exist_ok=True)
dump(DEST, config)
dump(OUT / 'pool-review.json', {
    'date': '2026-12-17', 'basis': 'Word-level editorial review of ordinary breadth; no gameplay, route, score or triple search.',
    'previousWords': len(bank), 'retainedActive': len(bank) - len(rest),
    'rested': len(rest), 'addedOrRestored': len(additions), 'active': len(pool), 'totalPreservedRecords': len(records),
    'reserveGroups': rest_groups,
    'priorAssociationRecordsPreserved': True, 'priorReportFilesModified': False,
    'wordInputBansAdded': False, 'tripleNominationsCreated': 0,
    'samplingBefore': {'wholeArchiveCoefficient': 0.10, 'recent90Coefficient': 0.30},
    'samplingAfter': config['sampling'],
    'additions': additions, 'breadthExamples': breadth_examples,
})
print(json.dumps({'active': len(pool), 'rested': len(rest), 'addedOrRestored': len(additions), 'retainedActive': len(bank) - len(rest)}, indent=2))
