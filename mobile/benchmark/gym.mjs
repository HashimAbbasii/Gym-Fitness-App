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
  if(subject.changed)b.reset();
  const p=readPose(pts,m,w,h,b.side);
  if(p)valid++;
  b.step(t,p);
 }
 Object.assign(r,{first:a.events.length,tracked:b.events.length,valid:Math.round(valid*100/frames.length),multi,second});
 console.log(r.key,r.id,r.label,r.first,r.tracked,r.valid,multi,second);
}
if(all){
 const report=['# Real gym replays after tuning on the original test clips','',
 'Manual estimates from sampled video. Test indicates the original split. These results are now in-sample. See [first replay](gym06.md) for the untouched test. Other clips of the same people and gym may exist in earlier data. A matching total does not verify individual rep timing or athlete identity.',
 '',
 'Both columns use the same two-pose MediaPipe recording at about 8 fps. First uses the 0.5 rules on the first pose. Tracked uses the new selector and counter. This isolates counting changes from detector settings.',
 '',
 '| Group | Clips scored | First exact | Tracked exact | Tracked mean absolute error |',
 '|---|---:|---:|---:|---:|'];
 const test=rows.filter(r=>r.split==='test');
 for(const [group,clips] of [['Test',test],['Test with others visible',test.filter(r=>r.people)],['Test with cropping',test.filter(r=>r.partial)],...['side','front','moving','mixed'].map(v=>[v+' test',test.filter(r=>r.view===v)]),['Development',rows.filter(r=>r.split==='dev')]]){
  const set=clips.filter(r=>r.label!=null);
  if(!set.length)continue;
  const hits=k=>set.filter(r=>r[k]===r.label).length;
  report.push('| '+[group,set.length,hits('first'),hits('tracked'),(set.reduce((n,r)=>n+Math.abs(r.label-r.tracked),0)/set.length).toFixed(2)].join(' | ')+' |');
 }
 report.push('','Groups overlap. Cropping includes partial visibility during part of a clip. A dash means there is no reliable reference. Two poses can include reflections or false detections. Valid is the percentage of frames with usable exercise landmarks, including estimates.','',
 '| Wger clip | Exercise | Split | View | Others | Cropped | Reference | First | Tracked | Valid % | Two poses (frames) | Second selected (frames) |',
 '|---|---|---|---|---|---|---:|---:|---:|---:|---:|---:|');
 for(const r of rows)report.push('| '+['['+r.key+']('+r.url+')',r.id,r.split,r.view,r.people?'yes':'no',r.partial?'yes':'no',r.label??'-',r.first,r.tracked,r.valid,r.multi,r.second].join(' | ')+' |');
 report.push('','Reproduce with the MP4s named by key in D:/AI_Datasets/Beta52. Run python mobile/benchmark/crowd.py mobile/benchmark/gym.json then node mobile/benchmark/gym.mjs --test. Run node mobile/benchmark/compare.mjs --check for prior counter regression checks.');
 fs.writeFileSync(local('gym06-tuned.md'),report.join('\n')+'\n');
}
