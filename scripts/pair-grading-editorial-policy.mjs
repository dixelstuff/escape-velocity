/** Future review-pack guard only; no effect on gameplay, scoring or historical packs. */
import fs from 'node:fs';
import {readPairMembershipExclusions} from './pair-membership-policy.mjs';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
export const EDITORIAL_LOCKS_PATH='reports/pair-grading/editorial-locks.json';
const registryUrl=new URL('../'+EDITORIAL_LOCKS_PATH,import.meta.url);
export const reviewPairKey=value=>{
 const words=Array.isArray(value)?value:String(value).split('|');
 if(words.length!==2||words.some(w=>typeof w!=='string'||!w.trim()))throw Error('Expected exactly two pair words');
 return words.map(w=>spellingIdentity(w.trim().toLowerCase())).sort().join('|');
};
export function readEditorialLocks(){
 const data=JSON.parse(fs.readFileSync(registryUrl,'utf8'));
 if(data.version!=='pair-grading-editorial-locks-v1')throw Error('Unknown editorial lock version');
 for(const[k,r]of Object.entries(data.pairs))if(k!==reviewPairKey(k)||!Number.isInteger(r.grade)||r.grade<1||r.grade>5||!r.grade_locked||!r.exclude_from_controls||!r.exclude_from_new_grading)throw Error('Invalid editorial lock: '+k);
 return data;
}
const rowKey=row=>reviewPairKey(row.pair_key??row.words??[row.word_a,row.word_b]);
export function filterFutureControlCandidates(rows,policy=readEditorialLocks()){
 const excluded=readPairMembershipExclusions().pairs;return rows.filter(row=>!policy.pairs[rowKey(row)]?.exclude_from_controls&&!excluded[rowKey(row)]);
}
export function assertFuturePairReviewSelection(items,policy=readEditorialLocks()){
 const excluded=readPairMembershipExclusions().pairs;for(const item of items){const k=rowKey(item),lock=policy.pairs[k];if(excluded[k])throw Error('User-removed pair cannot be new work, a control or repeat: '+k);if(!lock)continue;
  if(item.kind==='new')throw Error('Locked pair cannot be new ungraded work: '+k);
  throw Error('Locked pair cannot be a control or repeat: '+k);
 }
 return true;
}
