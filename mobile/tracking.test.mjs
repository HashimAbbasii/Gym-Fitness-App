import assert from 'node:assert/strict';
import {moves} from './web/engine.mjs';
import {MovementTracker} from './web/tracking.mjs';
import {framing,Skeleton} from './web/framing.mjs';

const point=(x,y)=>({x,y,visibility:.98});
const list=moves.filter(m=>m.id!=='bench');
assert.equal(list.length,55);
for(const move of list){
 const pose=(angle,side=0)=>{
  const points=Array(33).fill(null);
  const [a,b,c]=move.ids.map(i=>i+side);
  points[a]=point(.5,.27);points[b]=point(.5,.5);
  points[c]=point(.5+.23*Math.sin(angle*Math.PI/180),.5-.23*Math.cos(angle*Math.PI/180));
  return points;
 };
 const tracker=new MovementTracker(move);
 const start=pose(move.rest);
 const {sample}=tracker.step(0,start,512,512);
 assert.ok(framing(move,start,sample,512,512).ready,move.id);
 assert.ok(!framing(move,null,null,512,512).ready);
 const cut=pose(move.rest);cut[move.ids[2]].y=1.1;
 assert.match(framing(move,cut,null,512,512).issue,/down/);
 const tiny=pose(move.rest);for(const p of tiny.filter(Boolean)){p.x=.5+(p.x-.5)/5;p.y=.5+(p.y-.5)/5}
 assert.match(framing(move,tiny,sample,512,512).issue,/closer/);
 for(let i=1;i<=90;i++){
  const t=i*80,f=(1-Math.cos(i*Math.PI/15))/2;
  const angle=move.rest+(move.active-move.rest)*f;
  const ps=pose(angle),other=pose(angle,1);
  tracker.step(t,ps.map((v,j)=>v||other[j]),512,512);
 }
 assert.equal(tracker.events.length,3,move.id);
 tracker.reset();
 for(let i=0;i<30;i++)tracker.step(8000+i*90,pose(move.rest+(i%3)),512,512);
 assert.equal(tracker.events.length,3,move.id+' jitter');
}
const smooth=new Skeleton();
smooth.draw([point(.5,.5)],0,512,512);
assert.ok(smooth.draw([point(.51,.5)],40,512,512)[0].x<.51);
assert.equal(smooth.draw([null],80,512,512)[0],null);
assert.equal(smooth.draw([point(.8,.5)],120,512,512)[0].x,.8);
console.log('55 exercise paths, guidance, bilateral cycles, jitter and missing joints passed');

import {Subject} from './web/subject.mjs';
function torso(x,size){
 const a=[];a[11]=point(x-size/2,.45);a[12]=point(x+size/2,.45);return a;
}
const lock=new Subject(true);
const main=torso(.5,.3),other=torso(.2,.09);
assert.equal(lock.select(0,[other,main],640,480),main);
assert.equal(lock.ambiguous,false);
assert.equal(lock.select(100,[main,other],640,480),main);
assert.equal(lock.ambiguous,false);
lock.select(200,[main,torso(.51,.31)],640,480);
assert.equal(lock.ambiguous,true);
console.log('Crowded frame and close candidate checks passed');
