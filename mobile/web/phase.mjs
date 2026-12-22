import weights from './phaseWeights.mjs';

// Cross correlation with the same channel order and dilation as torch Conv1d.
export function predict(values){
 let x=[values];
 for(let l=0;l<6;l+=2){
  const d=l?2:1;
  const n=x[0].length-d*(weights[l][0][0].length-1);
  x=weights[l].map((filters,i)=>{
   const out=new Float32Array(n).fill(weights[l+1][i]);
   for(let c=0;c<x.length;c++)for(let k=0;k<filters[c].length;k++)
    for(let j=0;j<n;j++)out[j]+=filters[c][k]*x[c][j+k*d];
   return out.map(v=>(l===4?1:v)/(1+Math.exp(-v)));
  });
 }
 return x[0][0];
}

export class Phase{
 history=[];
 apply(t,p,move){
  if(!p||p.kind||p.angle==null)return p;
  const delta=move.active-move.rest;
  const value=(p.angle-move.rest)/delta;
  const q=this.history;
  if(q.length&&t-q[q.length-1].t>320)q.length=0;
  q.push({t,v:Math.min(2,Math.max(-1,value))});
  while(q.length>1&&q[1].t<=t-1200)q.shift();
  if(t-q[0].t<600||value<=.09||value>=.91)return p;
  let i=0;
  const sequence=Array.from({length:13},(_,j)=>{
   const time=t-1200+j*100;
   while(i+1<q.length&&q[i+1].t<time)i++;
   const a=q[i],b=q[i+1];
   return b?a.v+(b.v-a.v)*Math.max(0,(time-a.t)/(b.t-a.t)):a.v;
  });
  const phase=predict(sequence);
  // Only assist a near endpoint. Never fabricate samples for hidden joints.
  if((phase>.71&&value>.5)||(phase<.29&&value<.5))
   return {...p,angle:move.rest+delta*(phase>.5?1:0)};
  return p;
 }
}
