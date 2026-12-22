import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Fusion} from './fusion20.mjs';
const root='D:/AI_Datasets/Live19/';
const read=f=>JSON.parse(fs.readFileSync(root+f));
assert.throws(()=>new Fusion('unsupported'));
for(const id of ['jack','squat','bench','front','curl','pushup']){
 const tracker=new Fusion(id);
 for(let t=0;t<10000;t+=125)assert.equal(tracker.step(t,[],640,480,0).count,0);
}
const cases=[...read('manifest.json'),...read('extra20.json')];
const results=read('results20.json');
for(const r of cases){
 const key=r.name.slice(0,-4);
 const {frames,w,h}=read(key+'.pose.json');
 const video=read('fusion/'+key+'.json');
 const counter=new Fusion(r.move);
 let i=0,last=0;
 for(const [t,poses] of frames){
  let delta=0;
  while(i<video.length&&video[i][0]<=t)delta+=video[i++][1];
  const res=counter.step(t,poses,w,h,delta);
  assert.ok(Number.isInteger(res.count)&&res.count>=last);
  last=res.count;
 }
 assert.equal(last,results.find(a=>a.key===key).count);
 if(r.split==='test'&&r.count>=12)assert.equal(last,r.count);
 if(r.split==='extra')assert.ok(Math.abs(last-r.count)<=1);
}
console.log('Idle, monotonic counts, 78 replay checks and long-set regressions passed');
