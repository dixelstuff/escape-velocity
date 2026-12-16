/** Smoothly bound only a new positive evidence contribution inside the frozen head. */
export function linearPredictor(model,features){
 let u=0;for(let i=0;i<model.feature_names.length;i++){let z=(features[model.feature_names[i]]-model.center[i])/model.scale[i];if(!Number.isFinite(z))throw Error('Finite feature required');if(model.standardised_clip)z=Math.max(-model.standardised_clip,Math.min(model.standardised_clip,z));u+=z*model.coefficients[i];}return u;
}
const sigmoid=u=>1/(1+Math.exp(-Math.max(-40,Math.min(40,2*u))));
export function boundedTargetHead({baselineScore,baselineU,candidateU,anchor,legFactor,ceiling,maxNewPoints}){
 if(![baselineScore,baselineU,candidateU,anchor,legFactor,ceiling,maxNewPoints].every(Number.isFinite)||legFactor<0||maxNewPoints<0)throw Error('Finite head evidence required');
 const low=Math.max(0,anchor-10*legFactor),high=Math.min(ceiling,anchor+10*legFactor),width=high-low,du=candidateU-baselineU,cap=maxNewPoints*legFactor;
 if(du< -1e-10)throw Error('Target evidence must be positive-only');
 const reference=low+width*sigmoid(baselineU);if(Math.abs(reference-baselineScore)>1e-9)throw Error('Baseline head parity required');
 if(du<=1e-14||!width||cap===0)return {score:baselineScore,delta:0,original_predictor_increment:Math.max(0,du),bounded_predictor_increment:0,max_new_points:cap,saturated:false};
 const U=cap>=width?null:2*Math.atanh(cap/width),bounded=U===null?du:U*Math.tanh(du/U),score=low+width*sigmoid(baselineU+bounded);
 return {score,delta:score-baselineScore,original_predictor_increment:du,bounded_predictor_increment:bounded,max_new_points:cap,saturated:bounded<du-1e-12};
}
