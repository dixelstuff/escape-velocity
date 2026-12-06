/** Finite domain-complete research head; models carry their exact guard policy. */
export function infer(model,features,anchor,legFactor,ceiling){
 if(model.score_parameterisation!=='interval-midpoint-v1')throw Error('Unsupported head');
 if(![anchor,legFactor,ceiling].every(Number.isFinite)||legFactor<0||anchor<0||anchor>ceiling)throw Error('Invalid mechanical evidence');
 let u=0;for(let i=0;i<model.feature_names.length;i++){
  const value=features[model.feature_names[i]];if(!Number.isFinite(value))throw Error('Missing feature '+model.feature_names[i]);
  let z=(value-model.center[i])/model.scale[i];if(model.standardised_clip)z=Math.max(-model.standardised_clip,Math.min(model.standardised_clip,z));u+=z*model.coefficients[i];
 }
 const low=Math.max(0,anchor-10*legFactor),high=Math.min(ceiling,anchor+10*legFactor);
 return low+(high-low)/(1+Math.exp(-Math.max(-40,Math.min(40,2*u))));
}
