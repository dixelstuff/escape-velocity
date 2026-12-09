/** Current user removals, separate from numerical grade locks and frozen historical evidence. */
import fs from 'node:fs';import {spellingIdentity} from '../static/spelling-equivalence.mjs';
export const PAIR_EXCLUSIONS_PATH='reports/pair-grading/pair-membership-exclusions.json';
export function readPairMembershipExclusions(){
 const data=JSON.parse(fs.readFileSync(new URL('../'+PAIR_EXCLUSIONS_PATH,import.meta.url),'utf8'));
 if(data.version!=='pair-membership-exclusions-v1')throw Error('Unknown pair membership exclusion registry');
 for(const[k,r]of Object.entries(data.pairs)){const words=k.split('|');if(words.length!==2||words.map(spellingIdentity).sort().join('|')!==k||!r.permanent||!r.exclude_from_membership||!r.exclude_from_new_grading||!r.exclude_from_controls||!r.exclude_from_repeats)throw Error('Invalid membership exclusion: '+k);}
 return data;
}
