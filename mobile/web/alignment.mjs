// Keep normalized image coordinates for rendering and metre coordinates for joint angles.
export function attachWorld(pose,world){
 if(!pose||!world||pose.length!==world.length)return pose;
 return pose.map((p,i)=>({...p,xyz:[world[i].x,world[i].y,world[i].z]}));
}

export function alignedAngle(projected,joints){
 if(!joints.every(p=>p?.visibility>.65&&p.xyz?.every(Number.isFinite)))return projected;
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
