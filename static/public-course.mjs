import {activeHoleSelection} from './hole-selection-policy.mjs?v=dec30-top400-thirty-v1';
import {certifiedCollection} from './hybrid-arrival-collection.mjs?v=dec30-top400-thirty-v1';
import {dailyManifest} from './public-manifest.mjs?v=dec30-top400-thirty-v1';
import {openPlayArchive} from './play-archive.mjs?v=off-removed-dec29-v1';

import {isApprovedHole,approvedEntryHoleId} from './hole-review-queue.mjs?v=dec30-top400-thirty-v1';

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
