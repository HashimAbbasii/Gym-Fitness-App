// Project equipment with the same camera used by the animated joints.
export function equipment(body,project,line,dot,c){
 const {gear,base}=body;
 const steel='#c1b6ef',pad='#8477aa',accent='#ceff54';
 const rod=(a,b,r=4,color=steel)=>line(c,project(a),project(b),color,r);
 const rail=(x,y,z)=>[x,y,z];
 if(['seat','incline','bench'].includes(base)||gear==='chair'){
  const y=base==='incline'||base==='bench'?79:87,z=gear==='chair'?-65:-14;
  const rear=base==='bench'?-148:z-21;
  rod([0,y,rear],[0,y,z+38],12,pad);
  for(const end of [rear+8,z+27]){
   rod([0,y,end],[0,138,end]);rod([-20,138,end],[20,138,end]);
  }
  if(base==='incline')rod([0,y,z-11],[0,y-109,z-11-109*Math.tan(body.tilt*Math.PI/180)],11,pad);
 }
 if(gear==='wall')for(const x of [-45,0,45])rod([x,-150,-69],[x,135,-69],3,'#aba4ff66');
 if(gear==='roller'){
  const a=body.side(1).ankle;rod([-36,a[1],a[2]-5],[36,a[1],a[2]-5],10);
 }
 if(gear==='bar'||gear==='rack'){
  const [,y,z]=gear==='rack'?body.rack:body.side(1).wrist;
  rod([-103,y,z],[103,y,z],4);
  for(const d of [-1,1])rod([91*d,y-18,z],[91*d,y+18,z],10,accent);
 }
 if(gear==='single')dot(c,project(body.side(1).wrist),10,accent);
 if(['high','low','handles'].includes(gear)){
  for(const d of [-1,1]){
   const w=body.side(d).wrist;
   if(gear==='handles')rod([w[0],w[1]+18,w[2]],[w[0],w[1]-18,w[2]],5,accent);
   else{
    const pulley=[d*42,gear==='high'?-175:96,body.front?0:130];
    rod(w,pulley,2);dot(c,project(pulley),5,steel);dot(c,project(w),4,accent);
   }
  }
 }
}
