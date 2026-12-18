import fs from 'node:fs';
import {moves,readPose,SetTracker} from '../web/engine.mjs';
import {Subject} from '../web/subject.mjs';
import * as old from './v05/engine.mjs';
const local=f=>new URL(f,import.meta.url);
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const all=process.argv.includes('--test');
const rows=read(local('gym.json')).filter(r=>all||r.split==='dev');
for(const r of rows){
 const {frames,w,h}=read('D:/AI_Datasets/Beta52/'+r.key+'.multi.json');
 const m=moves.find(m=>m.id===r.id);
 const subject=new Subject();
 const prior=old.moves.find(m=>m.id===r.id);
 const a=new old.SetTracker(prior),b=new SetTracker(m);
 let valid=0,multi=0,second=0;
 for(const [t,poses] of frames){
  const people=poses.map(ps=>ps.map(([x,y,visibility])=>({x,y,visibility})));
  const pts=subject.select(t,people,w,h);
  if(people.length>1)multi++;
  if(pts&&pts===people[1])second++;
  a.step(t,old.readPose(people[0],prior,w,h,a.side));
  const p=readPose(pts,m,w,h,b.side);
  if(p)valid++;
  b.step(t,p);
 }
 Object.assign(r,{first:a.events.length,tracked:b.events.length,valid:Math.round(valid*100/frames.length),multi,second});
 console.log(r.key,r.id,r.label,r.first,r.tracked,r.valid,multi,second);
}
