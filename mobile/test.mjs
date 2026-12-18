import assert from 'node:assert/strict';
import {moves,readPose,SetTracker} from './web/engine.mjs';
for(const m of moves){
 const direction=Math.sign(m.active-m.rest),a=m.rest-10*direction,b=m.active+10*direction;
 function run(series){
  let s=new SetTracker(m);
  series.forEach((v,i)=>s.step(i*100,v===null?null:{angle:v,side:0}));
  return s.events.length;
 }
 assert.equal(run([a,a,b,b,b,b,a,a,a,a]),1,m.id);
 assert.equal(run([a,a,b,b,b,null,null,null,null,null,a,a,a]),0);
 assert.equal(run([b,b,a,a]),0);
 assert.equal(run([b,b,a,a,a,a,b,b,b,b]),1,m.id);
 assert.equal(run([b,b,a,a,a,null,null,null,null,null,b,b,b]),0);
 assert.equal(readPose([],m,640,480,null),undefined);
}
console.log(moves.length,'presets passed full cycle, tracking loss, partial start and missing pose checks')
const chair=moves.find(m=>m.id==='chair');
function chairCycles(heights){
 const tracker=new SetTracker(chair);
 heights.forEach((height,i)=>tracker.step(i*100,{height,angle:170,side:0}));
 return tracker.events.length;
}
assert.equal(chairCycles([.4,.38,.32,.29,.28,.35,.39]),1);
assert.equal(chairCycles([.4,.38,.33,.32,.33,.35,.39]),0);
assert.equal(chairCycles([.4,.38,.32,.29,null,.35,.39]),0);

// An ankle outside the frame cannot supply a knee angle.
const goblet=moves.find(m=>m.id==='goblet');
const cropped=[];
for(const [i,y] of [[11,.15],[23,.48],[25,.79]])cropped[i]={x:.5,y,visibility:1};
const partial=readPose(cropped,goblet,640,480,null);
assert.equal(partial.kind,'HIP');
assert.equal(partial.angle,null);
assert.ok(partial.travel<0);
cropped[25].visibility=.1;
assert.ok(!readPose(cropped,goblet,640,480,null));
for(const [id,kind] of [['bench','WRIST'],['hamstring','HEEL'],['goblet','HIP']]){
 function estimates(values){
  const tracker=new SetTracker(moves.find(m=>m.id===id));
  values.forEach((travel,i)=>tracker.step(i*100,travel==null?null:{side:0,kind,travel,angle:id==='goblet'?null:160}));
  return tracker.events.length;
 }
 assert.equal(estimates([-.2,-.2,1.4,1.4,1.4,1.4,-.4,-.4]),1);
 assert.equal(estimates([-.2,-.2,.7,.7,.7,.7,-.4,-.4]),0);
 assert.equal(estimates([-.2,-.2,1.4,1.4,null,null,null,null,null,-.4,-.4]),0);
}
console.log('Cropped knee and estimated travel checks passed');
import {Subject} from './web/subject.mjs';
function person(x,size){
 const pts=[];
 for(const i of [11,12,23,24])pts[i]={x:x+(i%2?1:-1)*size/2,y:i<20?.35:.35+size,visibility:1};
 return pts;
}
const main=person(.48,.25),passer=person(.82,.12),lock=new Subject();
assert.equal(lock.select(0,[passer,main],640,480),main);
assert.equal(lock.select(100,[main,passer],640,480),main);
assert.equal(lock.select(200,[passer],640,480),undefined);
assert.equal(lock.select(300,[],640,480),undefined);
assert.equal(lock.select(400,[passer,main],640,480),main);
assert.equal(lock.select(1800,[passer],640,480),passer);
console.log('Subject selection, ordering, interruption and reacquisition passed');
const profile=person(.5,.25);
profile[12].visibility=0;
assert.equal(new Subject().select(0,[profile],640,480),profile);
const recovery=new Subject(),edge=person(.85,.12);
recovery.select(0,[edge],640,480);
assert.equal(recovery.select(100,[edge,main],640,480),main);
assert.equal(recovery.changed,true);
const manual=new Subject();
manual.aim(.82,.35);
assert.equal(manual.select(0,[main,passer],640,480),passer);
assert.equal(manual.select(100,[passer,main],640,480),passer);
assert.equal(manual.select(1400,[main],640,480),undefined);
assert.equal(manual.lost,true);
manual.aim(.48,.35);
assert.equal(manual.select(1500,[main],640,480),main);
assert.equal(manual.changed,true);
import {Motion} from './web/motion.mjs';
const motion=new Motion();
for(let i=0;i<10;i++)assert.equal(motion.predict(i*120,80),0);
assert.equal(motion.predict(2000,150),0);
for(let i=1;i<10;i++){
 const value=motion.predict(2000+i*120,150-i*10);
 assert.ok(value<=0&&value>=-10);
}
console.log('Tap selection, loss handling and bounded temporal inference passed');
assert.equal(manual.select(1600,[main,person(.49,.25)],640,480),undefined);
assert.equal(manual.select(2700,[edge],640,480),undefined);
assert.equal(manual.lost,true);
for(const id of ['front','upright']){
 const m=moves.find(m=>m.id===id),s=new SetTracker(m);
 const pts=[];
 for(const [i,x,y] of [[11,.4,.3],[13,.46,.43],[15,.5,.6],[23,.4,.6]])pts[i]={x,y,visibility:1};
 for(const [i,y] of [.6,.6,.42,.30,.30,.30,.40,.6,.6].entries()){
  pts[15].y=y;
  const p=readPose(pts,m,640,480,s.side);
  assert.equal(p.kind,'WRIST');
  s.step(120*i,p);
 }
 assert.equal(s.events.length,1);
}
