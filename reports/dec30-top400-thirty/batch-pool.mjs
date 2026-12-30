import {prepareAuthoringPool} from '../../scripts/authoring-pool.mjs';
export const prepareBatchPool=archive=>prepareAuthoringPool(archive,{feedbackPath:new URL('feedback-catalogue.snapshot.json',import.meta.url)});
