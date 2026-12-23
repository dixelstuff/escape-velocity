import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [checkout=process.cwd()] = process.argv.slice(2);
const load = path => import(pathToFileURL(resolve(checkout, path)));
const read = file => JSON.parse(readFileSync(file));
const {exampleRoutes}=await load('static/example-routes.mjs');
const { Game } = await load('static/engine.mjs');
const { newContactRule, ACTIVE_OUTGOING_CONTACT_VERSION } = await load('static/contact-adjustments.mjs');
const { dailyManifest } = await load('static/public-manifest.mjs');
const { certifiedCollection } = await load('static/hybrid-arrival-collection.mjs');
const { pairHybridSettings } = await load('static/hybrid-arrival-policy.mjs');
const { newBreadthEligibility } = await load('static/breadth-eligibility.mjs');
const { newDoglegEntry } = await load('static/dogleg-entry.mjs');
const { newShortLegRecovery } = await load('static/short-leg-recovery.mjs');
const { isBlockedPlayWord } = await load('static/playable-vocabulary.mjs');
const { spellingIdentity } = await load('static/spelling-equivalence.mjs');
const { loadResearchModel } = await load('scripts/cleverness-research-utils.mjs');
const { e } = loadResearchModel();
const holes = certifiedCollection(dailyManifest).holes;
assert.equal(holes.length, dailyManifest.holes.length);
const active = new Map(holes.map(h => [h.id, h]));
const playable = e.words.filter(word => !isBlockedPlayWord(word));
const candidates = new Map();
const archive = new Map();
for(const hole of holes){const paths=new Map(),route=exampleRoutes[hole.id]?.route;if(Array.isArray(route))paths.set('bundled',route.slice(1));const receipt=resolve(checkout,'reports',hole.settings.course_set??'','publication-receipts',hole.id+'.json');if(existsSync(receipt)){for(const [i,branch]of (read(receipt).plan?.alternatives??[]).entries())paths.set('authored-'+i,branch.filter(Boolean));}if(paths.size)archive.set(hole.id,paths);}
function newGame(hole, updated) {
  const d = hole.settings;
  const s = { ...pairHybridSettings(d), dogleg_finish_rule: d.dogleg_finish_rule,
    short_leg_recovery: newShortLegRecovery(0), dogleg_entry: newDoglegEntry(0), breadth_eligibility: newBreadthEligibility(0),
    challenge: { version: 'stroke-play-v1', id: hole.id, par: 5, attempt: 1, unlimited: true },
    ...(updated ? { contact_adjustment: newContactRule(0, null, ACTIVE_OUTGOING_CONTACT_VERSION) } : {}) };
  return new Game(e, s.start, s.target, s.threshold, s);
}
const copy = g => Object.assign(Object.create(Game.prototype), g, {
  history: [...g.history], route: [...g.route], automatic_shots: [...g.automatic_shots],
});
function openings(target) {
  if (!candidates.has(target)) {
    const ranked = playable.map(word => ({ word, targetLink: e.cosine(word, target) }));
    ranked.sort((a, b) => b.targetLink - a.targetLink || a.word.localeCompare(b.word));
    candidates.set(target, ranked.slice(0, 450).map(x => x.word));
  }
  return candidates.get(target);
}
function archivedWitness(game, hole) {
  const known = [...(archive.get(hole.id)?.values() ?? [])].sort((a, b) => a.length - b.length);
  for (const words of known) {
    const g = copy(game);
    try {
      for (const word of words) {
        if (!g.submit(word).success || g.won) break;
      }
      if (g.won) return g;
    } catch {
      // An older route may violate a current validation or reuse rule.
    }
  }
  return null;
}
function search(game, count, beam, depth) {
  let frontier = [game];
  for (let step = 0; step < depth && frontier.length; step++) {
    const distinct = new Map();
    for (const origin of frontier) {
      const options = openings(origin.target).slice(0, count);
      for (const word of options) {
        if (origin.sameWord(word, origin.current) || origin.history.some(h => h.stage === origin.stage && origin.sameWord(h.word, word))) continue;
        const probe = copy(origin);
        try {
          const shot = probe.submit(word);
          if (!shot.success) continue;
        } catch {
          continue;
        }
        if (probe.won) return probe;
        const key = JSON.stringify([probe.stage, probe.leg_start, probe.current]);
        if (!distinct.has(key)) distinct.set(key, probe);
      }
    }
    frontier = [...distinct.values()].sort((a, b) => b.stage - a.stage ||
      b.e.cosine(b.current, b.target) - a.e.cosine(a.current, a.target)).slice(0, beam);
  }
  return null;
}
const results={holes:holes.length,publishedWitnesses:0,searchedWitnesses:0,unresolved:[],routes:[]};
for(const [i,hole] of holes.entries()){
 const after=newGame(hole,true),known=archivedWitness(after,hole);
 const witness=known??search(after,100,4,5)??search(after,350,12,6);
 if(!witness)results.unresolved.push({hole:i+1,id:hole.id,tee:after.start,dogleg:after.waypoint.word,flag:after.final_target});
 else{
  const words=witness.history.map(x=>x.word),proof=newGame(hole,true);
  for(const word of words)assert(proof.submit(word).success);
  assert(proof.won);
  if(known)results.publishedWitnesses++;else results.searchedWitnesses++;
  results.routes.push({hole:i+1,id:hole.id,source:known?'published-witness':'searched',words,route:proof.route,strokes:proof.history.length+proof.automatic_shots.length});
 }
 if((i+1)%50===0)console.error('Finish witnesses',i+1,'/',holes.length,'unresolved',results.unresolved.length);
}
console.log(JSON.stringify(results,null,2));
assert.deepEqual(results.unresolved,[],'Every active hole needs a verified finishing route; do not change thresholds to resolve this.');
