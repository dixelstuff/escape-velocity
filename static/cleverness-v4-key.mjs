import {clevernessKey} from './cleverness-key.mjs?v=dec28-top400-nr05-v1';
export const CLEVERNESS_V4_VERSION='narrowness-strategy-v4';
export const clevernessV4Key=s=>JSON.stringify([CLEVERNESS_V4_VERSION,'semantic-profiles-v4','wordnet-only-v1',clevernessKey(s)]);
