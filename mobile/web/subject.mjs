// Use body scale and position only. Never store frames or identify faces.
export class Subject {
 constructor(preserveBriefGaps=false){this.preserveBriefGaps=preserveBriefGaps}
 aim(x,y){this.target={x,y}}
 select(t,poses,w,h){
  this.changed=false;this.ambiguous=false;
  const candidates=[];
  for(const points of poses){
   const visible=i=>points[i]?.visibility>.5;
   if(!visible(11)&&!visible(12))continue;
   if(!(visible(11)&&visible(12))&&!([23,24].some(i=>visible(i)&&visible(i-12))))continue;
   const a=visible(11)?points[11]:points[12],b=visible(12)?points[12]:a;
   const x=(a.x+b.x)/2,y=(a.y+b.y)/2;
   const distance=(a,b)=>Math.hypot((a.x-b.x)*w/h,a.y-b.y);
   const scale=Math.max(distance(a,b),...([23,24].filter(i=>visible(i)&&visible(i-12)).map(i=>distance(points[i],points[i-12])*.7)));
   if(scale<.045||x<0||x>1||y<0||y>1)continue;
   const center=Math.hypot(x-.5,(y-.4)*.5);
   const hips=[23,24].filter(visible);
   const axis=hips.length?hips.map(i=>[(points[i].x-x)*w/h,points[i].y-y])
    .reduce((v,p)=>[v[0]+p[0]/hips.length,v[1]+p[1]/hips.length],[0,0]):null;
   candidates.push({points,x,y,scale,axis,score:scale/(1+2*center)});
  }
  // A peripheral passer-by can temporarily become the only detection.
  // Reject a large jump and reacquire a dominant central torso after loss.
  const prev=this.last;
  this.lost=false;this.ambiguous=false;
  if(this.target){
   const {x,y}=this.target;
   this.target=null;
   let nearest=null,dist=.24;
   for(const c of candidates){
    for(const i of [11,12,23,24]){
     const p=c.points[i];
     if(!(p?.visibility>.5))continue;
     const d=Math.hypot((x-p.x)*w/h,y-p.y);
     if(d<dist){nearest=c;dist=d}
    }
   }
   if(nearest){
    this.anchor=nearest.scale;
    this.locked=true;
    this.changed=true;
    this.last={x:nearest.x,y:nearest.y,scale:nearest.scale,axis:nearest.axis,t,vx:0,vy:0};
    return nearest.points;
   }
  }
  if(this.locked&&t-prev.t>=1200){this.lost=true;return}
  const lead=candidates.slice().sort((a,b)=>b.score-a.score)[0];
  this.changed=false;
  if(prev&&t-prev.t<1200){
   for(const c of candidates){
    const dt=Math.min(180,t-prev.t);
    const observed=Math.hypot((c.x-prev.x)*w/h,c.y-prev.y);
    const predicted=Math.hypot((c.x-prev.x-prev.vx*dt)*w/h,c.y-prev.y-prev.vy*dt);
    const shift=Math.min(observed,predicted);
    const change=Math.abs(Math.log(c.scale/prev.scale));
    c.score=1-shift/Math.max(.18,prev.scale*.95)-change*.65;
    if(this.locked){
     // Keep the tapped athlete's scale as a fixed reference. Check torso
     // direction only when both detections include the hips.
     const drift=Math.abs(Math.log(c.scale/this.anchor));
     const axis=c.axis&&prev.axis?Math.hypot(c.axis[0]-prev.axis[0],c.axis[1]-prev.axis[1])/prev.scale:0;
     c.score-=Math.min(.45,.38*axis)+.18*drift;
     if(drift>.65||axis>1.15||c.score<.22)c.score=-1;
    }
   }
  }
  let best=candidates.sort((a,b)=>b.score-a.score)[0];
  if(!best||best.score<=0){
   if(this.locked)this.lost=true;
   return;
  }
  // A second detection by itself is not a conflict. Compare predicted
  // continuity when available and relative prominence for a new track.
  if(candidates.length>1){
   const other=candidates[1];
   this.ambiguous=prev&&t-prev.t<1200?best.score-other.score<.15:best.score<1.45*other.score;
  }
  if(this.locked&&this.ambiguous){this.lost=true;return}
  if(!this.locked&&prev&&lead!==best&&lead.scale>1.45*best.scale&&Math.abs(lead.x-.5)<.2&&Math.abs(best.x-.5)>.25){
   best=lead;
   this.changed=true;
  }
  const dt=prev?t-prev.t:Infinity;
  if(dt>450&&prev){
   // Preserve an interrupted press only if the same shoulder region returns
   // without another candidate or a large change in body scale.
   const close=this.preserveBriefGaps&&dt<=900&&candidates.length===1&&
    Math.hypot((best.x-prev.x)*w/h,best.y-prev.y)<prev.scale*.55&&
    Math.abs(Math.log(best.scale/prev.scale))<.36;
   if(!close)this.changed=true;
  }
  const velocity=axis=>this.changed||!prev||dt<=0?0:
   .5*prev['v'+axis]+.5*Math.max(-.00075,Math.min(.00075,(best[axis]-prev[axis])/dt));
  this.last={x:best.x,y:best.y,scale:best.scale,axis:best.axis,t,vx:velocity('x'),vy:velocity('y')};
  return best.points;
 }
}
