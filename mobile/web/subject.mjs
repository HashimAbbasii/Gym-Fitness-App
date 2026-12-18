// Use body scale and position only. Never store frames or identify faces.
export class Subject {
 select(t,poses,w,h){
  const candidates=[];
  for(const points of poses){
   const visible=i=>points[i]?.visibility>.5;
   if(!visible(11)||!visible(12))continue;
   const a=points[11],b=points[12];
   const x=(a.x+b.x)/2,y=(a.y+b.y)/2;
   const distance=(a,b)=>Math.hypot((a.x-b.x)*w/h,a.y-b.y);
   const scale=Math.max(distance(a,b),...([23,24].filter(visible).map(i=>distance(points[i],points[i-12])*.7)));
   if(scale<.045||x<0||x>1||y<0||y>1)continue;
   const center=Math.hypot(x-.5,(y-.4)*.5);
   candidates.push({points,x,y,scale,score:scale/(1+2*center)});
  }
  const prev=this.last;
  if(prev&&t-prev.t<1200){
   for(const c of candidates){
    const shift=Math.hypot((c.x-prev.x)*w/h,c.y-prev.y);
    const change=Math.abs(Math.log(c.scale/prev.scale));
    c.score=1-shift/Math.max(.21,prev.scale*1.25)-change*.65;
   }
  }
  const best=candidates.sort((a,b)=>b.score-a.score)[0];
  if(!best||best.score<=0)return;
  this.last={x:best.x,y:best.y,scale:best.scale,t};
  return best.points;
 }
}
