/** Replay the owner's exported play locally and project only public scorecard fields. */
import fs from 'node:fs';
import {basename,dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {isMainThread,parentPort,Worker,workerData} from 'node:worker_threads';
import {publicCollection} from '../static/public-course.mjs';
import {createBrowserClient} from '../static/engine.mjs';
import {SPELLING_EQUIVALENCE} from '../static/spelling-equivalence.mjs';
import {STROKE_PLAY} from '../static/stroke-play.mjs';
import {RELEASE} from '../static/combined-cleverness/release.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const localFetch=async input=>{
 const url=new URL(input);
 if(url.protocol!=='file:')throw Error('Example route generation uses local files only.');
 try{return new Response(await fs.promises.readFile(url));}
 catch(error){if(error.code!=='ENOENT')throw error;return new Response(null,{status:404});}
};

function readJourneys(index,extra){
 const {exports}=JSON.parse(fs.readFileSync(index,'utf8'));
 const paths=exports.map(({file,sha256})=>{
  if(basename(file)!==file)throw Error('Export must be in the index directory.');
  return {path:resolve(dirname(index),file),sha256};
 });
 paths.push(...extra.map(path=>({path})));
 const seen=new Set();
 return paths.flatMap(file=>{
  const bytes=fs.readFileSync(file.path);
  const hash=createHash('sha256').update(bytes).digest('hex');
  if(file.sha256&&hash!==file.sha256)throw Error('Export hash mismatch: '+basename(file.path));
  if(seen.has(hash))return [];
  seen.add(hash);
  const data=JSON.parse(bytes);
  const journeys=data.play?.journeys??data.journeys;
  if(!Array.isArray(journeys))throw Error('No journeys in '+basename(file.path));
  return journeys;
 });
}

function liveClient(){
 globalThis.fetch=localFetch;
 return createBrowserClient({progressive:false});
}

async function play(client,id,settings,words){
 let {state}=await client.request('new',{
  ...settings,spelling_equivalence:SPELLING_EQUIVALENCE,finish_mode:'range',
  challenge:{id,version:STROKE_PLAY,par:5,attempt:1,unlimited:true},
 });
 for(const word of words){
  if(state.won||state.challenge_failed)break;
  ({state}=await client.request('submit',{word}));
 }
 return state;
}

async function verifiedRoutes(journeys,client){
 const approved=new Map(publicCollection.holes.map(h=>[h.id,h]));
 const seen=new Set(),confirmed=[];
 let eligible=0,changed=0;
 for(const {state} of journeys){
  if(!state?.won||!state.challenge?.unlimited||state.challenge.practice||state.challenge.par!==5||
    state.headwind||state.semantic_bunker||state.bunker_experiment||
    (state.word_model&&state.word_model!=='current'))continue;
  const id=state.challenge.id,settings=approved.get(id)?.settings;
  if(!settings||!same([state.start,state.waypoint?.word,state.final_target??state.target],
                       [settings.start,settings.waypoint.word,settings.target]))continue;
  if(!Array.isArray(state.history)||!state.history.length||!Array.isArray(state.route)||
     !Number.isInteger(state.attempts)||state.attempts<1)continue;
  const words=state.history.map(shot=>shot.word);
  const key=JSON.stringify([id,state.attempts,state.route,words]);
  if(seen.has(key))continue;
  seen.add(key);
  eligible++;
  let current;
  try{current=await play(client,id,settings,words);}
  catch(error){if(error.message!=='Word not allowed. Try another.')throw error;}
  if(!current?.won||current.history.length!==words.length||current.attempts!==state.attempts||!same(current.route,state.route)){
   changed++;
   continue;
  }
  confirmed.push({id,state:current});
 }
 console.log(JSON.stringify({eligible,changed,reproduced:confirmed.length,holes:new Set(confirmed.map(r=>r.id)).size}));
 return confirmed;
}

async function scoreRoutes(routes){
 const {loadResearchModel}=await import('./cleverness-research-utils.mjs');
 const {CombinedClevernessAnalyser}=await import('../static/combined-cleverness/index.mjs');
 const {config,e}=loadResearchModel();
 const analyser=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher:localFetch});
 const rows=[];
 for(const {id,state} of routes){
  const report=await analyser.analyse(state);
  const band=report.band_free;
  if(band.version!==RELEASE.score_version||report.model_sha!==config.vector_sha256||
     !Number.isInteger(band.score)||band.score<0||band.score>100||!Number.isFinite(band.unrounded_score)||
     Math.round(band.unrounded_score)!==band.score||report.strokes!==state.attempts||
     !same(report.route,state.route))throw Error('Live score did not match the replay for '+id);
  rows.push({id,strokes:report.strokes,score:band.score,route:report.route,unrounded:band.unrounded_score});
 }
 return rows;
}

// Keep owner-selected examples when the archive is scored again.
export async function scorePickedExampleRoutes(client){
 client??=await liveClient();
 const picks=JSON.parse(fs.readFileSync(new URL('./example-route-picks.json',import.meta.url),'utf8'));
 const approved=new Map(publicCollection.holes.map(h=>[h.id,h]));
 const routes=[];
 for(const {id,hole,words} of picks){
  const settings=approved.get(id)?.settings;
  if(!settings)continue;
  if(!same(hole,[settings.start,settings.waypoint.word,settings.target]))throw Error('The selected example has a different hole definition: '+id);
  const state=await play(client,id,settings,words);
  if(!state.won||state.history.length!==words.length||state.history.some(shot=>!shot.success)){
   throw Error('The selected example did not finish as played: '+id);
  }
  routes.push({id,state});
 }
 return scoreRoutes(routes);
}

async function scoreInParallel(routes){
 const parts=Array.from({length:Math.min(5,routes.length)},()=>[]);
 for(const [i,row] of routes.entries())parts[i%parts.length].push(row);
 const batches=await Promise.all(parts.map(part=>new Promise((complete,reject)=>{
  const worker=new Worker(new URL(import.meta.url),{workerData:part});
  worker.on('message',complete);
  worker.on('error',reject);
  worker.on('exit',code=>{if(code!==0)reject(Error('A scoring worker exited with code '+code));});
 })));
 return batches.flat();
}

export function writeExampleRoutes(rows,path,picked=[]){
 const best=new Map();
 for(const row of rows){
  const old=best.get(row.id);
  if(!old||row.strokes<old.strokes||row.strokes===old.strokes&&
     (row.unrounded>old.unrounded||row.unrounded===old.unrounded&&
      JSON.stringify(row.route)<JSON.stringify(old.route)))best.set(row.id,row);
 }
 for(const pick of picked)best.set(pick.id,pick);
 if(!best.size)throw Error('No verified example routes.');
 const entries=[...best.entries()].sort(([a],[b])=>a.localeCompare(b));
 const text=entries.map(([id,{strokes,score,route}])=>' '+JSON.stringify(id)+':'+JSON.stringify({strokes,score,route})).join(',\n');
 fs.writeFileSync(path,'// Generated by scripts/build-example-routes.mjs from recorded play and owner selections.\nexport const scoreVersion='+JSON.stringify(RELEASE.score_version)+';\nexport const exampleRoutes={\n'+text+'\n};\n');
 console.log(JSON.stringify({approved:publicCollection.holes.length,withExample:best.size,scoredRoutes:rows.length,ownerPicks:picked.length}));
}

if(!isMainThread){
 parentPort.postMessage(await scoreRoutes(workerData));
}else if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [index,output,...extra]=process.argv.slice(2);
 if(!index||!output)throw Error('Usage: node scripts/build-example-routes.mjs <owner-export-index.json> <output.mjs> [latest-export.json ...]');
 const client=await liveClient();
 const routes=await verifiedRoutes(readJourneys(index,extra),client);
 const picked=await scorePickedExampleRoutes(client);
 writeExampleRoutes(await scoreInParallel(routes),output,picked);
}
