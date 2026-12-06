import fs from 'node:fs';
export async function load(url,context,next){
 const result=await next(url,context);if(!new URL(url).pathname.endsWith('/static/engine.mjs'))return result;
 let s=String(result.source);
 s=s.replace(/^import \{arrivalSettings[^\n]+\n/,'');
 s=s.replace(/    this.pair_arrival=arrivalSettings[\s\S]*?    this.allow_backtracking=/,'    this.allow_backtracking=');
 s=s.replace(/  directCompletionBlocked\(entry\)[\s\S]*?  finishesFrom\(/,'  finishesFrom(');
 s=s.replace('    if(this.directCompletionBlocked(entry))return false;\n','');
 s=s.replace("return this.normalFinishesFrom(word,destination,entry)||!this._unassistedArrival&&!!this.pairArrivalEvidence(word,'finish',entry);",'return this.normalFinishesFrom(word,destination,atDoglegEntry);');
 s=s.replace(/    \/\/ Completion can also be withheld[^\n]*\n    if\(this.directCompletionBlocked[^\n]*\n/,'');
 s=s.replace(/  pluralShot\(word\) \{[\s\S]*?  unassistedPluralShot\(word\) \{/,'  pluralShot(word) {');
 s=s.replace(/      \.\.\.\(this.pair_arrival[^\n]*\n/,'').replace(/      \.\.\.\(this.no_direct_completion[^\n]*\n/,'');
 return {...result,source:s};
}
