import fs from 'node:fs';
import {Subject} from '../mobile/web/subject.mjs';
import {moves} from '../mobile/web/engine.mjs';
import {MovementTracker} from '../mobile/web/tracking.mjs';
const read=f=>JSON.parse(fs.readFileSync(f));
const out=[];
for(const file of ['mobile/benchmark/gym.json','mobile/benchmark/fresh.json','training/blind.json']){
 for(const row of read(file)){
  if(row.id==='bench'||row.label==null||row.replay)continue;
  const {w,h,frames}=read('D:/AI_Datasets/Beta52/'+row.key+'.world17.json');
  const subject=new Subject(true),tracker=new MovementTracker(moves.find(m=>m.id===row.id));
  const samples=[];
  for(const [t,bodies] of frames){
   const people=bodies.map(body=>body.map(([x,y,visibility])=>({x,y,visibility})));
   const p=subject.select(t,people,w,h);
   if(subject.changed)tracker.reset();
   const points=subject.ambiguous&&!subject.locked||subject.lost?null:p;
   tracker.step(t,points,w,h);
   samples.push([t,[11,12,13,14,15,16,23,24,25,26,27,28].map(i=>{
    const q=points?.[i];
    return q&&q.visibility>.5?[q.x*w,q.y*h]:[null,null];
   })]);
  }
  out.push({...row,base:tracker.events.length,samples});
 }
}
fs.writeFileSync('D:/AI_Datasets/MMFit/gym18.json',JSON.stringify(out));
console.log(out.length,'scored clips');
