import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {spellingIdentity} from '../../static/spelling-equivalence.mjs';
import {editorialEvidence,editorialDecision} from '../../scripts/authoring-editorial-review.mjs';
import {standing,probeBranches} from './context.mjs';
import {holeWords,read} from './screen.mjs';

export const slug = 'first-thought-fifteen-2026-12-20';
export const path = name => new URL(name,import.meta.url);
export const sha = bytes => createHash('sha256').update(bytes).digest('hex');
export const write = (name,data) => fs.writeFileSync(path(name),JSON.stringify(data,null,2)+'\n');
export const stages = [1,2,3];

export function approvedRows() {
  const nominations = new Map(read('nominations.json').nominations);
  const plans = new Map(), rows = new Map();
  for(const stage of stages){
    const frozen = read('frozen-plans-'+stage+'.json');
    const probes = read('probes-'+stage+'.json');
    assert.equal(frozen.planSourceSha256,sha(fs.readFileSync(path('visible-plans-'+stage+'.txt'))));
    assert.equal(frozen.standaloneSourceSha256,sha(fs.readFileSync(path('dogleg-guesses.txt'))));
    assert.equal(probes.frozenSha256,sha(fs.readFileSync(path('frozen-plans-'+stage+'.json'))));
    for(const {number,plan} of frozen.plans){
      assert(!plans.has(number));
      assert.deepEqual(plan.words,nominations.get(number));
      plans.set(number,plan);
    }
    for(const row of probes.rows){
      assert(!rows.has(row.number));
      assert.deepEqual(row.words,nominations.get(row.number));
      rows.set(row.number,row);
    }
  }
  const {decisions} = read('editorial-decisions.json');
  const assessments = new Map(decisions.map(d => [d.number,d]));
  assert.equal(assessments.size,decisions.length);
  assert.deepEqual([...assessments.keys()].sort((a,b)=>a-b),
    [...rows.values()].filter(r=>r.editorial).map(r=>r.number).sort((a,b)=>a-b), 'Review every surviving candidate');
  const approved = [];
  for(const [number,assessment] of assessments){
    const row = rows.get(number);
    const verdict = editorialDecision(row.editorial,assessment);
    if (verdict.allowed) approved.push({number,row,assessment,plan:plans.get(number)});
  }
  return approved.sort((a,b)=>a.number-b.number);
}

export function reproduceEditorial(e, candidate, proof) {
  const {plan,row,assessment} = candidate;
  const geometry = standing(e,plan.words[1],plan.standalone.map(g=>g.word));
  const branches = probeBranches(e,proof.live.settings,plan.branches);
  const evidence = editorialEvidence(plan,{geometry,branches,colours:proof.live.opening.colours});
  assert.deepEqual(evidence,row.editorial,'Exact editorial evidence changed');
  const decision = editorialDecision(evidence,assessment);
  assert(decision.allowed,decision.reasons.join(', '));
  assert(branches.some(b=>b.onwardAdvanced),'Missing useful natural onward evidence');
  return {geometry,branches,evidence,assessment,decision};
}

export function chooseAppendBatch(approved, retained, count) {
  const recent = retained.slice(-12).map(h=>holeWords(h).map(spellingIdentity));
  const selected = [];
  const spacingRejections = [];
  for(const candidate of approved){
    const words = candidate.plan.words.map(spellingIdentity);
    if(recent.slice(-12).some(neighbour=>words.some(word=>neighbour.includes(word)))) {
      spacingRejections.push(candidate.number);
      continue;
    }
    recent.push(words);
    selected.push(candidate);
    if(selected.length === count) break;
  }
  assert.equal(selected.length,count,'Continue reviewing candidates in original nomination order');
  return {selected,spacingRejections};
}
