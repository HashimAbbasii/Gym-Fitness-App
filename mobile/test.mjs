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
