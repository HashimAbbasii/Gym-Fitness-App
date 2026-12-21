import assert from 'node:assert/strict';
import {PressCounter,benchView} from './web/bench.mjs';
import {Subject} from './web/subject.mjs';
const wave=(t)=>({value:.59+.32*Math.cos(Math.PI*t/1000)});
for(const fps of [8,15,24,30]){
 const c=new PressCounter();
 for(let i=0;i<=10*fps;i++){
  const t=1000*i/fps;
  c.step(t,[wave(t),wave(t-80)]);
 }
 assert.equal(c.events.length,5,'both arms at '+fps);
 c.reset();assert.equal(c.events.length,5);
}
for(const test of ['jitter','partial','missing','one-arm','brief']){
 const c=new PressCounter();
 for(let t=0;t<=10000;t+=100){
  const a=wave(t),u=t%2000;
  if(test==='jitter')a.value=.85+.05*Math.sin(t);
  if(test==='partial')a.value=.78+.09*Math.sin(t/400);
  const missing=(test==='missing'&&u>600&&u<1800)||(test==='brief'&&u>1000&&u<1600);
  c.step(t,missing?[]:[null,a]);
 }
 assert.equal(c.events.length,['brief','one-arm'].includes(test)?5:0,test);
}
const p=(x,y)=>({x,y,visibility:.98});
const person=[];person[11]=p(.4,.6);person[12]=p(.6,.6);person[13]=p(.4,.44);person[15]=p(.4,.25);
const view=()=>benchView(person,640,480,null);
assert.equal(view().issue,'');
assert.equal(view().visible[13],person[13]);
person[15].y=-.05;assert.match(view().issue,/Tilt/);
person[15].y=.25;person[13].visibility=.1;
assert.equal(view().visible[13],null);
assert.match(view().issue,/diagonally/);
const subject=new Subject(true);
subject.select(0,[person],640,480);subject.select(700,[person],640,480);
assert.equal(subject.changed,false);
subject.select(1750,[person],640,480);assert.equal(subject.changed,true);
console.log('Bench cycles, dropouts, camera hints and reacquisition passed');
