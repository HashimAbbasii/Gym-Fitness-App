const rad=Math.PI/180;
const bases={
 stand:{},seat:{y:74,z:-17,q:90,s:0},longseat:{y:118,z:-42,q:90,s:86},
 incline:{y:66,tilt:-28,q:75,s:2},hinge:{y:21,z:-24,tilt:68,q:22,s:-10},
 back:{y:118,tilt:-90,q:135,s:43,u:90,f:90},
 bench:{y:67,tilt:-90,q:90,s:0},plank:{}
};
function link(origin,length,pitch,roll=0){
 const a=pitch*rad,b=roll*rad;
 return [origin[0]+length*Math.sin(b),origin[1]+length*Math.cos(b)*Math.cos(a),
  origin[2]+length*Math.cos(b)*Math.sin(a)];
}
export function buildRig(m,t){
 const k=(1-Math.cos(t*2.55))/2;
 const params=d=>({y:14,z:0,tilt:0,q:5,s:-5,qw:6,sw:3,u:5,f:12,uw:0,fw:0,
  ...bases[m.base],...m.pose(k,d)});
 const {y,z,tilt}=params(1);
 const spine=(length,x=0)=>link([x,y,z],length,180-tilt);
 function side(d){
  const {u,f,q,s,uw,fw,qw,sw}=params(d);
  const shoulder=spine(83,d*36),hip=spine(0,d*15);
  const elbow=link(shoulder,49,u,d*uw),wrist=link(elbow,41,f,d*fw);
  const knee=link(hip,60,q,d*qw),ankle=link(knee,55,s,d*sw);
  return {shoulder,hip,elbow,wrist,knee,ankle,foot:link(ankle,20,s+72)};
 }
 const floor=['back','bench','plank'].includes(m.base);
 return {spine,side,floor,weights:m.gear==='db',gear:m.gear,base:m.base,
  upper:m.ids[1]<20,front:m.view==='Front',rack:spine(86),tilt};
}
