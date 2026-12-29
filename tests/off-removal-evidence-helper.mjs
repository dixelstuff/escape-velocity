/** Independent semantic comparison of non-promotion WGC1 streams after OFF removal. */
export function evidenceStreams(bytes,{off=55,vocabulary=38128}={}){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),[np,n,ib,wb,kb,sb,hb,pb,bb,ub]=Array.from({length:10},(_,i)=>v.getUint32(4+4*i,true));
 const idStart=44+20*np,weightStart=idStart+ib,keysStart=weightStart+wb,masksStart=keysStart+kb,swowStart=masksStart+n,humanStart=swowStart+sb,promotionStart=humanStart+hb,baseStart=promotionStart+pb,supplementStart=baseStart+bb;
 const variable=at=>{let value=0,m=1,b;do{b=v.getUint8(at++);value+=(b&127)*m;m*=128;}while(b&128);return[value,at];};
 let ia=idStart,wa=weightStart;
 const neighbors=n=>{let id=0,w=0;const out=[];for(let j=0;j<n;j++){let d;[d,ia]=variable(ia);id+=d;[d,wa]=variable(wa);w+=(d&1)?-(d+1)/2:d/2;if(id!==off)out.push([id,w]);}return out;};
 const profiles=[];for(let i=0;i<np;i++){const a=44+20*i,key=v.getUint16(a,true),flags=v.getUint8(a+2),om=v.getUint32(a+4,true),im=v.getUint32(a+8,true),out=neighbors(v.getUint32(a+12,true)),incoming=neighbors(v.getUint32(a+16,true));if(key!==off)profiles.push([key,flags,om,im,out,incoming]);}
 let ka=keysStart,key=0,sa=swowStart,ha=humanStart,pa=promotionStart,ba=baseStart,ua=supplementStart;const swow=[],human=[],base=[],supplement=[];
 const hex=(a,b)=>bytes.subarray(a,b).toString('hex');
 for(let i=0;i<n;i++){let d;[d,ka]=variable(ka);key+=d;const mask=v.getUint8(masksStart+i),keep=Math.floor(key/vocabulary)!==off&&key%vocabulary!==off;
  if(mask&1){let code,at=sa;[code,sa]=variable(sa); // tuple sentinel is supplied below by exact encoded length
   // Tuple IDs use a shared DTC1 dictionary. The caller supplies its row count.
   const commonRows=evidenceStreams.commonRows;if(code===commonRows)sa+=8;else if(code>commonRows)throw Error('Invalid tuple code');if(keep)swow.push([key,hex(at,sa)]);
  }
  if(mask&2){if(keep)human.push([key,hex(ha,ha+12)]);ha+=12;}
  if(mask&4)pa+=9;
  if(mask&8){if(keep)base.push([key,v.getUint8(ba)]);ba++;}
  if(mask&16){if(keep)supplement.push([key,v.getUint8(ua)]);ua++;}
 }
 if(ia!==weightStart||wa!==keysStart||ka!==masksStart||sa!==humanStart||ha!==promotionStart||pa!==baseStart||ba!==supplementStart||ua!==bytes.byteLength)throw Error('WGC1 stream length mismatch');
 return{profiles,swow,human,base,supplement};
}
