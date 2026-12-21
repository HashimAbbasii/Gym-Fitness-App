import {Subject} from '../web/subject.mjs';
import {SetTracker,moves,readPose} from '../web/engine.mjs';
import {arm,PressCounter} from '../web/bench.mjs';
import fs from 'node:fs';
const move=moves.find(m=>m.id==='bench');
for(const key of ['bench_male','bench_wger','gym81','gym82','gym83','gym198','gym199'])for(const model of ['lite','full']){
 const base='D:/AI_Datasets/Beta52/'+key;
 const {frames,w,h}=JSON.parse(fs.readFileSync(fs.existsSync(base+'.'+model+'.json')?base+'.'+model+'.json':base+'.multi.json'));
 const subject=new Subject(),current=new PressCounter(),old=new SetTracker(move);
 let valid=0;
 for(const [t,poses] of frames){
  const pts=subject.select(t,poses.map(ps=>ps.map(([x,y,visibility])=>({x,y,visibility}))),w,h);
  if(subject.changed){old.reset();current.reset()}
  old.step(t,readPose(pts,move,w,h,old.side));
  const arms=[0,1].map(i=>arm(pts,i,w,h));
  if(arms.some(Boolean))valid++;
  current.step(t,arms);
 }
 console.log(key,model,'old',old.events.length,'new',current.events.length,Math.round(valid/frames.length*100)+'%',current.events.join(','));
}
