import {Subject} from '../web/subject.mjs';
import {SetTracker,moves,readPose} from '../web/engine.mjs';
import {arm,PressCounter} from '../web/bench.mjs';
import fs from 'node:fs';
const move=moves.find(m=>m.id==='bench');
for(const key of ['bench_male','bench_wger','gym81','gym82','gym83','gym198','gym199'])for(const model of ['lite','full']){
 const base='D:/AI_Datasets/Beta52/'+key;
 const {frames,w,h}=JSON.parse(fs.readFileSync(model==='lite'&&!fs.existsSync(base+'.lite.json')?base+'.multi.json':base+'.'+model+'.json'));
 const subject=new Subject(true),baseline=new Subject(),current=new PressCounter(),old=new SetTracker(move);
 let valid=0;
 for(const [t,poses] of frames){
  const people=poses.map(ps=>ps.map(([x,y,visibility])=>({x,y,visibility})));
  const pts=subject.select(t,people,w,h);
  const original=baseline.select(t,people,w,h);
  if(subject.changed)current.reset();
  if(baseline.changed)old.reset();
  old.step(t,readPose(original,move,w,h,old.side));
  const arms=[0,1].map(i=>arm(pts,i,w,h));
  if(arms.some(Boolean))valid++;
  current.step(t,arms);
 }
 console.log(key,model,'old',old.events.length,'new',current.events.length,Math.round(valid/frames.length*100)+'%',current.events.join(','));
}
