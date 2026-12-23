import {alignedAngle,DepthAngle} from './alignment.mjs';
// Vertical wrist travel relative to projected arm length. Track each arm
// independently so a side change cannot generate motion by itself.
const inside=p=>p&&p.x>0&&p.x<1&&p.y>0&&p.y<1;
export function arm(points,side,w,h,depth,t){
 const [a,b,c]=[11,13,15].map(i=>points?.[i+side]);
 if(![a,b,c].every(inside)||a.visibility<.55||b.visibility<.3||c.visibility<.35)return;
 const length=(p,q)=>Math.hypot((p.x-q.x)*w,(p.y-q.y)*h);
 const upper=length(a,b),lower=length(b,c),size=upper+lower;
 if(Math.min(upper,lower)<.025*Math.min(w,h)||size<.13*Math.min(w,h))return;
 const angle=Math.acos(Math.max(-1,Math.min(1,(upper**2+lower**2-length(a,c)**2)/(2*upper*lower))))*180/Math.PI;
 const score=Math.min(a.visibility,b.visibility,c.visibility);
 return {side,score,angle:score>.55?(depth?depth.update(t,angle,[a,b,c]):alignedAngle(angle,[a,b,c])):null,value:(a.y-c.y)*h/size,size,points:[a,b,c]};
}
class Cycle{
 step(t,p){
  if(!p)return;
  if(this.last==null||t-this.last>900){
   this.top=p.value;this.low=null;this.n=0;this.smooth=p.value;this.peak=t;this.last=t;
  }
  const v=this.smooth+=(p.value-this.smooth)*(1-Math.exp(-(t-this.last)/60));
  this.last=t;
  if(this.low==null){
   if(v>=this.top-.08){this.top=Math.max(v,this.top-.003);this.peak=t}
   if(this.top>=.26&&this.top-v>.26&&v<.60){
    if(++this.n>=2){this.low=v;this.bottom=t;this.n=0}
   }else this.n=0;
  }else{
   if(v<this.low){this.low=v;this.bottom=t}
   if(t-this.bottom>5000){this.last=null;return}
   const height=this.top-this.low;
   if(v>=Math.max(.23,this.low+Math.max(.25,height*.65))&&t-this.bottom>=100){
    const hit={bottom:this.bottom,peak:this.peak};
    this.low=null;this.top=v;this.peak=t;
    return hit;
   }
  }
 }
}
export class PressCounter{
 constructor(){this.events=[];this.reset()}
 reset(){this.depth=[new DepthAngle(),new DepthAngle()];this.arms=[new Cycle(),new Cycle()];this.side=null;this.phase='ready'}
 step(t,arms){
  let hit=false;
  for(const i of [0,1]){
   const event=this.arms[i].step(t,arms[i]);
   const last=this.events[this.events.length-1]??-Infinity;
   if(event&&event.bottom>last+150&&t-last>=650&&event.bottom-event.peak>=160){
    this.events.push(t);hit=true;
   }
  }
  this.phase=this.arms.some(a=>a.low!=null&&t-a.last<850)?'active':'rest';
  return hit;
 }
}

// Never interpolate a hidden joint. Only show reliable arm chains.
export function benchView(points,w,h,previous,depth,t){
 const arms=[0,1].map(i=>arm(points,i,w,h,depth?.[i],t));
 const best=arms.filter(Boolean).sort((a,b)=>b.score-a.score)[0];
 const chosen=arms[previous]&&arms[previous].score+.12>=best.score?arms[previous]:best;
 const visible=Array(33).fill(null);
 for(const a of arms.filter(Boolean)){
  for(const i of [11,13,15])visible[i+a.side]=points[i+a.side];
 }
 const edge=p=>p.x<.025||p.x>.975||p.y<.025||p.y>.975;
 let issue='';
 if(!points)issue='Aim at the bench from the side. Show your upper body.';
 else if(!chosen){
  const wrists=[points[15],points[16]];
  issue=wrists.some(p=>p&&p.visibility>.4&&p.y<.04)?'Tilt the phone up to include the bar.':
    wrists.some(p=>p&&p.visibility>.4&&edge(p))?'Move the phone back to fit the full press.':
    'Shift the phone diagonally so the plates do not hide your arm.';
 }else if(chosen.points.some(edge))issue='Move the phone back. Keep the bar and shoulder in frame.';
 else if(chosen.size<Math.min(w,h)*.24)issue='Move the phone closer to the bench.';
 else if(chosen.score<.48)issue='Shift the phone sideways for a clearer elbow and wrist.';
 return {arms,chosen,visible,issue};
}
