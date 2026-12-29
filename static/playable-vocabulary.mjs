import {isRemovedWord,hasRemovedWord} from './off-removal.mjs?v=off-removed-dec29-v1';
/** Fresh-input exclusions; vectors and the certified proof vocabulary stay frozen. */
export const FROZEN_PROOF_BLOCKED_WORDS=Object.freeze(["yes","yeah","but","actually","indeed","really","however","perhaps","very","also","maybe","someone","use","used","uses","using","like","same","thing","things"]);
export const NEWLY_BLOCKED_PLAY_WORDS=Object.freeze(["angeles","bastille","becket","bellarmine","benjamin","berlin","bolivia","boniface","bowery","briggs","burke","burnside","calvary","cannes","ccc","champaign","chapman","chester","chou","cimarron","congo","cummings","dol","dover","edda","etna","everest","forrest","frances","franklin","geneva","harding","hayes","henry","hotspur","iii","irs","islay","jared","lauder","levant","lii","liii","liv","lohan","lucifer","lxi","lxx","marseille","mayer","oliver","palmer","ramona","rockies","rosita","ruth","sabin","silesia","sodom","somerset","spiegel","sulla","svoboda","torres","tripoli","vii","viii","warner","xii","xiii","xiv","xix","xli","xlii","xliii","xlv","xlvi","xlvii","xlviii","xvi","xvii","xviii","xxi","xxii","xxiii","xxiv","xxix","xxv","xxvi","xxvii","xxviii","xxxi","xxxii","xxxiii","xxxiv","xxxv","xxxvi","xxxvii","xxxviii"]);
export const OFF_BLOCKED_PLAY_WORDS=Object.freeze(['off']);
export const BLOCKED_PLAY_WORDS=Object.freeze([...FROZEN_PROOF_BLOCKED_WORDS,...NEWLY_BLOCKED_PLAY_WORDS,...OFF_BLOCKED_PLAY_WORDS]);
const normalise=word=>String(word??'').trim().toLowerCase();
const blocked=new Set(BLOCKED_PLAY_WORDS);
const proofBlocked=new Set(FROZEN_PROOF_BLOCKED_WORDS);
export const isBlockedPlayWord=word=>blocked.has(normalise(word));
/** Preserve the pre-cleanup direct-access proof and hybrid replay decisions. */
export const isBlockedProofWord=word=>proofBlocked.has(normalise(word))||isRemovedWord(word);
export function requirePlayableWord(word){
 if(isBlockedPlayWord(word))throw Error('Word not allowed. Try another.');
}
export function checkLiveVocabulary(path,body){
 if(path!=='new'&&path!=='waypoint-access'&&path!=='submit'&&hasRemovedWord(body?.state??body))throw Error('This route contains a removed word. Start a new route.');
 if(path==='submit')requirePlayableWord(body.word);
 if(path==='new'||path==='waypoint-access')for(const word of [body.start,body.target,body.final_target,body.waypoint?.word])requirePlayableWord(word);
}
