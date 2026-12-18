import fs from 'node:fs';
import {Subject} from '../mobile/web/subject.mjs';
import {SetTracker,readPose,moves} from '../mobile/web/engine.mjs';
const read=path=>JSON.parse(fs.readFileSync(path,'utf8'));
const rows=read(new URL('./blind.json',import.meta.url));
let n=0,hits=0,error=0;
for(const r of rows){
 const move=moves.find(m=>m.id===r.id);
 if(!move)throw Error(r.id);
 const {frames,w,h}=read('D:/AI_Datasets/Beta52/'+r.key+'.multi.json');
 const s=new Subject(),counter=new SetTracker(move);
 for(const [t,people] of frames){
  const pts=s.select(t,people.map(ps=>ps.map(([x,y,visibility])=>({x,y,visibility}))),w,h);
  if(s.changed)counter.reset();
  counter.step(t,readPose(pts,move,w,h,counter.side));
 }
 if(r.label!=null){
  n++;hits+=Number(counter.events.length===r.label);
  error+=Math.abs(counter.events.length-r.label);
  console.log(r.key,r.label,counter.events.length);
 }
}
console.log('Mobile baseline',hits,n,error/n);
