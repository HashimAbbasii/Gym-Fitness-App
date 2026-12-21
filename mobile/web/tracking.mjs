import {readPose,SetTracker} from './engine.mjs';

export class MovementTracker{
 constructor(move,options={gap:720,margin:.09,turn:100,duration:300,confidence:.42}){
  this.options=options;
  // Side projections of overhead extensions often fall short of full
  // extension. Treat completion as a rep estimate, never a form verdict.
  this.move=move;
  this.range=move.id==='seat_tri'?{...move,active:128}:
   move.id==='kickback'?{...move,rest:150,active:163}:move;
  this.cooldown=move.id==='barcurl'?750:450;
  this.events=[];
  this.reset();
 }
 reset(){
  this.tracks=[new SetTracker(this.range,this.options),new SetTracker(this.range,this.options)];
  this.side=null;
  this.seen=-Infinity;
 }
 step(t,points,w,h){
  const samples=[0,1].map(side=>readPose(points,this.move,w,h,side,this.options.confidence));
  const hits=this.tracks.map((track,i)=>track.step(t,samples[i]));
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
