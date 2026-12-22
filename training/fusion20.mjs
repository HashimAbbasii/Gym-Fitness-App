import {Subject} from '../mobile/web/subject.mjs';
import {moves,readPose} from '../mobile/web/engine.mjs';
import {MovementTracker} from '../mobile/web/tracking.mjs';

const aliases={jumpjacks:'jack',jump_jack:'jack',benchpressing:'bench',bench_pressing:'bench',pushups:'pushup',push_up:'pushup',pull_up:'pull',pullups:'pull',front_raise:'front',frontraise:'front'};
const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const dist=(p,q,r)=>Math.hypot((p.x-q.x)*r,p.y-q.y);
function movement(id,p,r,m){
 if(!p)return;
 const y=i=>avg([i,i+1].map(k=>p[k]).filter(k=>k?.visibility>.38).map(k=>k.y));
 const s=y(11),w=y(15),h=y(23);
 if(s==null)return;
 const scale=Math.max(.12,...[0,1].map(k=>dist(p[11+k],p[23+k],r)));
 if(id==='situp'&&h!=null)return h-s;
 if(id==='jack'&&y(13)!=null)return (s-y(13))/scale;
 if(id==='pull')return -s/0.45;
 if(id==='squat'||id==='back_squat'){
  const knee=y(25);
  if(h!=null&&knee!=null)return (h-knee+s)/2;
  return;
 }
 if(id==='pushup'){
  // Exclude stepping into the plank or standing up between demonstrations.
  const knee=y(25);
  if(h!=null&&h-s>.13||knee!=null&&knee-s>.22)return;
  return s;
 }
 if(['seat_press','press','pushdown','seat_tri','skull','preacher','barcurl','pulldown'].includes(id)&&w!=null)return s-w;
 if(['jack','front','bench','upright'].includes(id)&&w!=null)return (s-w)/scale;
 if(!m)return;
 const pose=readPose(p,m,r,1,null,.48);
 if(pose?.angle!=null)return (pose.angle-m.rest)/(m.active-m.rest);
}

// Alternate detected extrema with a hysteresis band and bounded dropout recovery.
class Turns{
 constructor(band,downFirst){this.band=band;this.downFirst=downFirst;this.reset()}
 reset(){this.dir=0;this.last=-Infinity;this.turns=0}
 step(t,x){
  if(!Number.isFinite(x))return false;
  if(t-this.last>720){this.reset();this.lo=this.hi=x;this.at=t}
  this.last=t;
  this.lo=Math.min(this.lo,x);this.hi=Math.max(this.hi,x);
  const rise=x-this.lo>=this.band,fall=this.hi-x>=this.band;
  if(t-this.at<135)return false;
  if(!this.dir&&this.downFirst&&!rise)return false;
  if((this.dir<=0&&rise)||(this.dir>=0&&fall)){
   this.dir=rise?1:-1;this.at=t;this.lo=this.hi=x;this.turns++;
   return this.turns%2===0;
  }
  return false;
 }
}

export class Fusion{
 constructor(id){
  this.id=aliases[id]||id;this.m=moves.find(m=>m.id===this.id);
  if(!this.m&&this.id!=='pull')throw new Error('Unknown exercise '+id);
  this.core=this.m&&new MovementTracker(this.m);
  this.subject=new Subject(true);
  this.cycles=new Turns(({seat_press:.105,press:.10,pushdown:.10,seat_tri:.12,skull:.12,preacher:.13,barcurl:.13,pulldown:.15,situp:.065,pull:.55,front:.57,jack:.36,bench:.42,pushup:.105,squat:.095,back_squat:.095})[this.id]??.52,['pushup','squat','back_squat'].includes(this.id));
  this.video=0;this.events=[];this.last=-Infinity;this.covered=0;this.frames=0;this.history=[];
  this.beats=[];this.gaps=[];this.published=0;
 }
 step(t,bodies,w,h,mass){
  this.video+=mass;
  const people=bodies.map(a=>a.map(([x,y,visibility])=>({x,y,visibility})));
  const sub=this.subject;
  let p=sub.select(t,people,w,h);
  if(sub.changed){this.core?.reset();this.cycles.reset()}
  if(sub.lost||sub.ambiguous&&!sub.locked)p=null;
  this.core?.step(t,p,w,h);
  let x=movement(this.id,p,w/h,this.m);
  // Acquire a stable horizontal pose before counting a descent into a push-up.
  if(this.id==='pushup'){
   if(!Number.isFinite(x)||sub.changed)this.plank=null;
   else{
    this.plank??=t;
    if(t-this.plank<300)x=undefined;
   }
  }
  this.frames++;
  if(Number.isFinite(x))this.covered++;
  if(Number.isFinite(x))this.history.push([t,x]);
  this.history=this.history.filter(([time])=>t-time<=330).slice(-3);
  const filtered=this.history.length===3&&this.id!=='jack'&&Number.isFinite(x)
   ?this.history.map(row=>row[1]).sort((a,b)=>a-b)[1]:x;
  const cycle=this.cycles.step(t,filtered);
  if(cycle&&t-this.last>=430){
   const spans=this.beats.slice(-6).map((b,i,a)=>i?b.t-a[i-1].t:0).filter(d=>d>=430&&d<=4000).sort((a,b)=>a-b);
   const median=spans[Math.floor(spans.length/2)];
   // A brief reversal cannot complete another cycle at the established pace.
   const dt=t-this.last;
   const evidence=this.video-(this.beats.at(-1)?.video||0);
   if(spans.length<3||dt>=median*.56||evidence>.55){
    this.beats.push({t,video:this.video});
    this.last=t;this.events.push(t);
    if(spans.length>=3){
     // Resolve a possible dropped cycle only after observing enough
     // regular neighbours. No extrapolation across a prolonged rest.
     const regular=spans.filter(v=>Math.abs(v-median)<.22*median);
     if(regular.length>=3)for(let i=Math.max(1,this.beats.length-6);i<this.beats.length;i++){
      const a=this.beats[i-1],b=this.beats[i],ratio=(b.t-a.t)/median;
      if(!b.recovered&&ratio>1.8&&ratio<2.22&&b.video-a.video>.7){
       b.recovered=true;this.gaps.push(t);
      }
     }
    }
   }
  }
  return this.result();
 }
 result(){
  const base=this.core?.events.length||0,visual=Math.round(this.video),joint=this.events.length;
  const coverage=this.covered/this.frames;
  const tempo=joint+this.gaps.length;
  const dynamic=['front','jack','pull','situp','bench','pushup','squat'].includes(this.id);
  let estimate=base;
  const periods=this.beats.slice(-6).map((v,i,a)=>i?v.t-a[i-1].t:0).slice(1);
  const consistent=periods.length>=3&&Math.max(...periods)<1.55*Math.min(...periods);
  if(dynamic){
   estimate=visual;
   if((this.id!=='squat'||consistent)&&coverage>.7&&tempo>=4&&tempo-this.video>=1.85&&tempo<=Math.max(visual*1.7,base))estimate=tempo;
   if(coverage>.7&&base===joint&&base>0&&base-this.video>=1.85)estimate=base;
   if(['bench','pushup','squat'].includes(this.id)&&consistent&&coverage>.7&&joint>=4&&Math.abs(joint-visual)<=3)
    estimate=joint;
  }else if(base===0&&coverage<.45)estimate=visual;
  else if(visual>base&&joint>base&&joint<=base+3)estimate=joint;
  else if(coverage>.8&&['pushdown','seat_press','bar_row'].includes(this.id)&&visual>=base-1&&joint>base&&tempo<=base+3)
   estimate=tempo;

  this.published=Math.max(this.published,estimate);
  return {base,visual,joint,tempo,coverage:+coverage.toFixed(2),count:this.published};
 }
}
