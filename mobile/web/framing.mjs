const names={11:'shoulder',13:'elbow',15:'wrist',23:'hip',25:'knee',27:'ankle'};
const inView=p=>p&&p.visibility>.42&&p.x>0&&p.x<1&&p.y>0&&p.y<1;
export const joints=m=>m.ids.map(i=>names[i]).join(', ');
export const instruction=m=>m.view+' view · Show your '+joints(m)+'.';

// Use one complete side, rather than a left shoulder with a right wrist.
// Only use reliable landmarks for directional hints.
export function framing(move,points,sample,w,h){
 const sides=[0,1].map(side=>move.ids.map(id=>points?.[id+side]));
 const chain=sample?sides[sample.side]:sides.sort((a,b)=>b.filter(inView).length-a.filter(inView).length)[0];
 const visible=chain.filter(p=>p?.visibility>.42);
 if(!points||!visible.length)return {issue:instruction(move),ready:false};
 const border=visible.some(p=>p.y<.035),floor=visible.some(p=>p.y>.965);
 const left=visible.some(p=>p.x<.035),right=visible.some(p=>p.x>.965);
 const span=Math.max(...visible.map(p=>Math.max(...visible.map(q=>Math.hypot((p.x-q.x)*w,(p.y-q.y)*h)))));
 let issue='';
 if((border&&floor)||(left&&right)||span>Math.hypot(w,h)*.8)issue='Move the phone back to fit the movement.';
 else if(border)issue='Tilt the phone up. Leave space above you.';
 else if(floor)issue='Tilt the phone down or move it back.';
 else if(left||right)issue='Centre yourself in the frame or move the phone back.';
 else if(!sample){
  const missing=move.ids.filter((_,i)=>!inView(chain[i]));
  issue=missing.length?'Show your '+missing.map(i=>names[i]).join(' and ')+'. Try a '+move.view.toLowerCase()+' view.':
   'Shift the phone for a clearer '+move.view.toLowerCase()+' view.';
 }else if(span<Math.min(w,h)*.17)issue='Move the phone closer. Keep the working joints in view.';
 else if(sample.angle==null)issue='Show your '+joints(move)+' for a measured angle.';
 else if(sample.score<.55)issue='Clear the view of your '+names[move.ids[1]]+'.';
 return {issue,ready:!!sample&&(!issue||sample.angle==null&&sample.travel!=null)};
}

// Only smooth tiny on-screen tremors. Never carry a hidden joint forward
// or use filtered drawing coordinates for the movement counter.
export class Skeleton{
 reset(){this.last=null}
 draw(points,t,w,h){
  if(!points){this.reset();return}
  const previous=this.last,dt=t-this.t;
  // Anchor smoothing in the moving torso frame so camera pans do not
  // leave the limbs behind. Ignore large jumps and missing anchors.
  const shifts=[11,12,23,24].flatMap(i=>{
   const a=points[i],b=previous?.[i];
   if(!b||!inView(a)||a.visibility<.65)return [];
   return [[a.x-b.x,a.y-b.y]];
  });
  const shift=k=>shifts.length>=3?shifts.map(p=>p[k]).sort((a,b)=>a-b)[1]:0;
  const dx=shift(0),dy=shift(1);
  this.t=t;
  this.last=points.map((p,i)=>{
   if(!inView(p)||p.visibility<=.55)return null;
   const last=previous?.[i];
   const q=last&&{x:last.x+dx,y:last.y+dy};
   if(!q||dt>180||Math.hypot((p.x-q.x)*w,(p.y-q.y)*h)>.018*Math.min(w,h))return p;
   const alpha=1-Math.exp(-dt/52);
   return {...p,x:q.x+alpha*(p.x-q.x),y:q.y+alpha*(p.y-q.y)};
  });
  return this.last;
 }
}
