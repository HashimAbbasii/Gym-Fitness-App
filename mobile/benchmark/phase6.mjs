import fs from 'node:fs';
import * as baseline from './v06/engine.mjs';
import * as current from '../web/engine.mjs';
import {Subject as Old} from './v06/subject.mjs';
import {Subject} from '../web/subject.mjs';
const local=f=>new URL(f,import.meta.url);
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const test=process.argv.includes('--fresh');
const rows=read(local(test?'fresh.json':'gym.json'));
function replay(engine,Selector,r,{frames,w,h}){
 const m=engine.moves.find(m=>m.id===r.id),tracker=new engine.SetTracker(m);
 const subject=new Selector();
 let valid=0;
 for(const [t,poses] of frames){
  const pts=subject.select(t,poses.map(ps=>ps.map(([x,y,visibility])=>({x,y,visibility}))),w,h);
  if(subject.changed)tracker.reset();
  const p=engine.readPose(pts,m,w,h,tracker.side);
  if(p)valid++;
  tracker.step(t,p);
 }
 return [tracker.events.length,Math.round(100*valid/frames.length)];
}
for(const r of rows){
 const data=read('D:/AI_Datasets/Beta52/'+r.key+'.multi.json');
 [r.before,r.oldValid]=replay(baseline,Old,r,data);
 [r.track]=replay(baseline,Subject,r,data);
 [r.after,r.valid]=replay(current,Subject,r,data);
 console.log(r.key,r.id,r.label,r.before,r.track,r.after,r.valid);
}
const scored=rows.filter(r=>r.label!=null);
const report=['# '+(test?'New recordings after tuning (in-sample)':'Development recordings'),'',
 'Whole-clip totals with manual estimates. Input comes from two-pose sampling at about 8 fps. Coverage measures usable landmarks, not identity accuracy. Recordings may share athletes, locations and equipment. Unscored clips remain in the table.','',
 '| Version | Exact totals | Mean absolute error |','|---|---:|---:|'];
for(const k of ['before','track','after']){
 const count=scored.filter(r=>r[k]===r.label).length;
 const mae=scored.reduce((s,r)=>s+Math.abs(r.label-r[k]),0)/scored.length;
 console.log(k,count,scored.length,mae.toFixed(2));
 report.push('| '+k+' | '+count+'/'+scored.length+' | '+mae.toFixed(2)+' |');
}
report.push('','Before uses 0.6. Track adds velocity prediction. After also enables the temporal model and wrist elevation fallback.','',
 '| Clip | Preset | Reference | Before | Track | After | Coverage % | Note |','|---|---|---:|---:|---:|---:|---:|---|');
for(const r of rows)report.push('| '+['['+r.key+']('+r.url+')',r.id,r.label??'-',r.before,r.track,r.after,r.valid,r.note||''].join(' | ')+' |');
fs.writeFileSync(local(test?'tuned07.md':'development07.md'),report.join('\n')+'\n');
