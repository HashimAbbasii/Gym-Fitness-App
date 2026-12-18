import weights from './motion-weights.mjs';
const [W,b,V,[bias]]=weights;
export class Motion {
 constructor(){this.samples=[]}
 predict(t,angle){
  const history=this.samples;
  const prev=history.at(-1);
  if(prev&&(t<=prev.t||t-prev.t>210))history.length=0;
  if(history.length&&t-prev.t<80)return 0;
  history.push({t,angle});
  if(history.length<6)return 0;
  if(history.length>6)history.shift();
  const x=history.slice(1).map(({t,angle},i)=>Math.max(-2,Math.min(2,
   4*(angle-history[i].angle)/(t-history[i].t))));
  const y=W.reduce((sum,row,i)=>sum+V[i]*Math.tanh(row.reduce((z,w,j)=>z+w*x[j],b[i])),bias);
  // Only compensate lag in the observed direction. Never create motion at rest.
  const step=angle-prev.angle;
  return y*step>0?Math.sign(step)*Math.min(10,Math.abs(step)*.65,Math.abs(y)*30):0;
 }
}
