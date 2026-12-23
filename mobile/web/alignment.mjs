// Keep normalized image coordinates for rendering and metre coordinates for joint angles.
export function attachWorld(pose,world){
 if(!pose||!world||pose.length!==world.length)return pose;
 return pose.map((p,i)=>({...p,xyz:[world[i].x,world[i].y,world[i].z]}));
}

export function alignedAngle(projected,joints){
 if(!joints.every(p=>p?.visibility>.65&&p.xyz?.length===3&&p.xyz.every(Number.isFinite)))return projected;
 const [a,b,c]=joints.map(p=>p.xyz);
 const ray=v=>v.map((k,i)=>k-b[i]);
 const u=ray(a),v=ray(c);
 const r=Math.hypot(...u),s=Math.hypot(...v);
 if(Math.min(r,s)<.08||Math.max(r,s)>.95)return projected;
 const cos=u.reduce((sum,k,i)=>sum+k*v[i],0)/(r*s);
 const spatial=Math.acos(Math.min(1,Math.max(-1,cos)))*180/Math.PI;
 const depth=Math.max(Math.abs(u[2])/r,Math.abs(v[2])/s);
 // Limit corrections when the world model disagrees sharply with the image.
 const weight=Math.min(.7,Math.max(0,(depth-.25)*1.25));
 return projected+weight*Math.max(-38,Math.min(38,spatial-projected));
}

// Reject single-frame changes of limb length caused by occlusion. Smooth
// only the depth correction so real image-plane motion stays responsive.
export class DepthAngle{
 reset(){this.ref=null;this.correction=null}
 update(t,angle,joints){
  if(!this.ref||t-this.time>350||t<=this.time)this.reset();
  if(!joints.every(p=>p?.visibility>.65&&p.xyz?.length===3&&p.xyz.every(Number.isFinite)))return angle;
  const [a,b,c]=joints.map(p=>p.xyz);
  const sizes=[a,c].map(p=>Math.hypot(...p.map((v,i)=>v-b[i])));
  if(sizes.some(v=>v<.08||v>.95))return angle;
  if(this.ref&&sizes.some((v,i)=>Math.abs(Math.log(v/this.ref[i]))>.32))return angle;
  const delta=alignedAngle(angle,joints)-angle;
  const alpha=this.ref?1-Math.exp(-(t-this.time)/95):1;
  this.correction=(this.correction??0)*(1-alpha)+alpha*delta;
  this.ref=sizes.map((v,i)=>this.ref?this.ref[i]*.9+v*.1:v);
  this.time=t;
  return Math.max(0,Math.min(180,angle+this.correction));
 }
}
