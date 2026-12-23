import {DepthAngle} from './alignment.mjs';
import {Phase} from './phase.mjs';
import {readPose,SetTracker} from './engine.mjs';

export class MovementTracker{
 constructor(move,options={gap:720,margin:.09,turn:100,duration:300,confidence:.42}){
  this.options=options;
  // Side projections of overhead extensions often fall short of full
  // extension. Treat completion as a rep estimate, never a form verdict.
  this.move=move;
  this.range=move.id==='seat_tri'?{...move,active:128}:
   move.id==='kickback'?{...move,rest:146,active:160}:move;
  this.loaded=['back_squat','db_squat','goblet','seat_press','press','overhead'].includes(move.id);
  this.cooldown=this.loaded?950:move.id==='barcurl'?750:450;
  this.events=[];
  this.reset();
 }
 reset(){
  this.tracks=[new SetTracker(this.range,this.options),new SetTracker(this.range,this.options)];
  this.depth=[new DepthAngle(),new DepthAngle()];
  this.history=[[],[]];
  this.filters=[new Phase(),new Phase()];
  this.side=null;
  this.seen=-Infinity;
 }
 step(t,points,w,h){
  const samples=[0,1].map(side=>readPose(points,this.move,w,h,side,this.options.confidence));
  for(const sample of samples)if(sample?.joints){
   sample.displayAngle=this.depth[sample.side].update(t,sample.angle,sample.joints);
   if(this.options.depthForCounting)sample.angle=sample.displayAngle;
  }
  // Suppress isolated jumps from occluded joints. Preserve short
  // movements at low FPS by limiting the median to the last 230 ms.
  if(this.loaded)for(const [i,p] of samples.entries()){
   if(p?.angle==null||p.kind)continue;
   const history=this.history[i];
   history.push([t,p.angle]);
   while(history.length>3||t-history[0][0]>230)history.shift();
   if(history.length===3)p.angle=history.map(r=>r[1]).sort((a,b)=>a-b)[1];
  }
  const hits=this.tracks.map((track,i)=>track.step(t,this.filters[i].apply(t,samples[i],this.range)));
  const best=samples.filter(Boolean).sort((a,b)=>b.score-a.score)[0];
  const current=samples[this.side];
  if(best&&(this.side==null||!current&&t-this.seen>450)){
   this.side=best.side;
  }
  const sample=samples[this.side];
  if(sample)this.seen=t;
  const track=this.tracks[this.side];
  const last=this.events[this.events.length-1]??-Infinity;
  const hit=!!hits[this.side]&&t-last>=this.cooldown;
  if(hit)this.events.push(t);
  return {sample:sample||best,hit,phase:track?.phase,estimated:track?.estimate||this.move!==this.range,kind:track?.kind};
 }
}
