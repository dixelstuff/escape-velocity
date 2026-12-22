import {activeHoleSelection} from './hole-selection-policy.mjs?v=dec22-twenty-v1';
import {certifiedCollection} from './hybrid-arrival-collection.mjs?v=wg20-course-first-v1';
import {dailyManifest} from './public-manifest.mjs?v=dec22-twenty-v1';
import {openPlayArchive} from './play-archive.mjs?v=wg20-recognition-combined-v16';

import {isApprovedHole,approvedEntryHoleId} from './hole-review-queue.mjs?v=wg20-player-scorecard-v1';

const active=activeHoleSelection(certifiedCollection(dailyManifest));
const approved=active.holes.filter(isApprovedHole);
const ids=new Set(approved.map(h=>h.id));
const reviewHoleIds=active.holes.filter(h=>!ids.has(h.id)).map(h=>h.id);
export const publicCollection={...active,holes:approved,hideFromStats:reviewHoleIds,entryHoleId:approved.find(h=>h.id===approvedEntryHoleId)?.id??approved[0]?.id};
export const adminCollection={...active,reviewHoleIds};
let archive;
export function openPublicPlayArchive(storage){
 return archive??=openPlayArchive(storage);
}
