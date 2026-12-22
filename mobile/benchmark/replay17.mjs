import fs from 'node:fs';
import {moves} from '../web/engine.mjs';
import {Subject} from '../web/subject.mjs';
import {MovementTracker} from '../web/tracking.mjs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=fs.mkdtempSync(join(tmpdir(),'tempo16-'));
for(const file of ['tracking','motion','motion-weights','engine','library','subject']){
 const name=file+'.mjs';
 fs.writeFileSync(join(dir,name),execFileSync('git',['show','7d47240:mobile/web/'+name]));
}
const {MovementTracker:Baseline}=await import(pathToFileURL(join(dir,'tracking.mjs')));
const read=f=>JSON.parse(fs.readFileSync(f));
const rows=[];
function replay(m,{frames,w,h},Tracker,depth){
 const tracker=new Tracker(m),subject=new Subject(true);
 if(depth)tracker.options.depthForCounting=true;

 for(const [t,poses] of frames){
  const people=poses.map(body=>body.map(([x,y,visibility,...xyz])=>({x,y,visibility,xyz:depth?xyz:null})));
  const pts=subject.select(t,people,w,h);
  if(subject.changed)tracker.reset();
  tracker.step(t,subject.ambiguous&&!subject.locked||subject.lost?null:pts,w,h);
 }
 return tracker.events.length;
}
for(const [group,path] of Object.entries({gym:'mobile/benchmark/gym.json',fresh:'mobile/benchmark/fresh.json',blind:'training/blind.json'})){
 if(group==='blind'&&!process.argv.includes('--blind'))continue;
 for(const r of read(path)){
  if(r.id==='bench'||r.replay)continue;
  const file='D:/AI_Datasets/Beta52/'+r.key+'.world17.json';
  if(!fs.existsSync(file)&&process.argv.includes('--partial'))continue;
  const data=read(file),m=moves.find(m=>m.id===r.id);
  rows.push({...r,group,base:replay(m,data,Baseline,false),phase:replay(m,data,MovementTracker,false),combo:replay(m,data,MovementTracker,true)});
 }
}
const scored=rows.filter(r=>r.label!=null);
const lines=['# TEMPO 0.17 gym counter','',
'Same Lite frames for all counters. Counts are whole-clip exact matches and mean absolute errors in reps. The 2D column adds temporal inference to v0.16. The final column experimentally adds world landmarks to counting. The app uses Temporal 2D for counts and depth for displayed angles. View tags exist only for part of the set.',
'','|Group|Scored|0.16 exact / MAE|Temporal 2D|Temporal + depth|','|---|---:|---:|---:|---:|'];
for(const group of ['all','gym','fresh','blind','front','side','mixed','moving']){
 const a=scored.filter(r=>group==='all'||r.group===group||r.view===group);
 if(!a.length)continue;
 const stats=['base','phase','combo'].map(k=>a.filter(r=>r[k]===r.label).length+' / '+(a.reduce((sum,r)=>sum+Math.abs(r[k]-r.label),0)/a.length).toFixed(2));
 console.log(group,a.length,stats);
 lines.push('|'+[group,a.length,...stats].join('|')+'|');
}
lines.push('','|Clip|Exercise|View|Reference|0.16|Temporal 2D|Temporal + depth|','|---|---|---|---:|---:|---:|---:|');
for(const r of rows){
 lines.push('|['+r.key+']('+r.url+')|'+[r.id,r.view||'-',r.label??'-',r.base,r.phase,r.combo].join('|')+'|');
 if(r.combo!==r.base&&r.label!=null)console.log(r.key,r.id,r.label,r.base,r.phase,r.combo);
}
if(rows.length===56&&scored.length===39)fs.writeFileSync('mobile/benchmark/results17.md',lines.join('\n')+'\n');
