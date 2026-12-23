import fs from 'node:fs';
import assert from 'node:assert/strict';
import {moves} from '../mobile/web/engine.mjs';
import {Subject} from '../mobile/web/subject.mjs';
import {MovementTracker} from '../mobile/web/tracking.mjs';
import {PressCounter,benchView} from '../mobile/web/bench.mjs';
const root='D:/AI_Datasets/CV21/';
const read=name=>JSON.parse(fs.readFileSync(root+name+'.json'));
const clips=read('clips');
const rows=[];
const timings={full:[],yolo:[]};
// Secondary push-up signal when elbows are hidden. Require a descent
// and a return to the local shoulder height before counting.
function travel(frames){
 let count=0,top=null,bottom=null,last=-Infinity,started,threshold;
 for(const [t,people] of frames){
  const p=people[0];
  if(!p||people.length>1)continue;
  const shoulders=[p[11],p[12]].filter(v=>v[2]>.5);
  if(!shoulders.length)continue;
  const y=shoulders.reduce((s,v)=>s+v[1],0)/shoulders.length;
  if(t-last>450){top=y;bottom=null}
  last=t;
  if(bottom==null){
   top=Math.min(top,y);
   if(y-top>.08){bottom=y;started=t;threshold=top}
  }else{
   bottom=Math.max(y,bottom);
   if(t-started>3500){top=y;bottom=null}
   else if(y<threshold+.35*(bottom-threshold)&&bottom-threshold>.11&&t-started>=220){
    count++;top=y;bottom=null;
   }
  }
 }
 return count;
}
function run(r,data,depth=false){
 const {frames,w,h}=data;
 const subject=new Subject(true);
 const move=moves.find(m=>m.id===r.id);
 const bench=move.id==='bench';
 const tracker=bench?new PressCounter():new MovementTracker(move);
 if(depth&&!bench)tracker.options.depthForCounting=true;
 let ok=0;
 for(const [t,bodies] of frames){
  const people=bodies.map(body=>body.map(([x,y,visibility,...xyz])=>({x,y,visibility,xyz})));
  const candidate=subject.select(t,people,w,h);
  if(subject.changed)tracker.reset();
  const points=subject.lost||subject.ambiguous?null:candidate;
  if(bench){
   const {arms,chosen}=benchView(points,w,h,tracker.side,tracker.depth,t);
   if(chosen){tracker.side=chosen.side;ok++}
   tracker.step(t,arms);
  }else if(tracker.step(t,points,w,h).sample)ok++;
 }
 return {n:tracker.events.length,ok};
}
// A separate PC set review, never guide selection with the reference or filename.
function review(a,b,d,n){
 const reliable=b.ok/n>.65;
 if(reliable&&(b.ok-a.ok>.15*n||(!a.n&&b.n)))return b.n;
 if(d.n===b.n&&reliable)return d.n;
 return a.n;
}
for(const r of clips){
 const key=r.key;
 if(process.argv.includes('--partial')&&!['full','yolo'].every(k=>fs.existsSync(root+key+'.'+k+'.json')))continue;
 const full=read(key+'.full'),yolo=read(key+'.yolo');
 assert.deepEqual(full.frames.map(x=>x[0]),yolo.frames.map(x=>x[0]));
 for(const [k,data] of Object.entries({full,yolo}))timings[k].push(...data.frames.slice(1).map(x=>x[2]));
 const a=run(r,full),b=run(r,yolo),d=run(r,full,true);
 const shoulder=r.id==='pushup'?[travel(full.frames),travel(yolo.frames)]:null;
 const votes=shoulder?[...shoulder,a.n,b.n].filter(v=>v>0).sort((x,y)=>x-y):[];
 const mid=Math.floor(votes.length/2);
 const combined=votes.length>=2?Math.round((votes[mid]+votes[Math.floor((votes.length-1)/2)])/2):review(a,b,d,full.frames.length);
 rows.push({...r,shoulder,combined,full:a.n,yolo:b.n,depth:d.n,frames:full.frames.length,validFull:a.ok,validYolo:b.ok});
}
const sum=(a,f)=>a.reduce((s,r)=>s+f(r),0);
const score=(a,k)=>[a.filter(r=>r[k]===r.label).length,sum(a,r=>Math.abs(r[k]-r.label))];
for(const group of ['all','gym','demo','repcount']){
 const a=rows.filter(r=>group==='all'||group===r.source);
 console.log(group,a.length,...['full','yolo','depth','combined'].map(k=>score(a,k)));
}
if(process.argv.includes('--details'))for(const r of rows)console.log(r.key,r.id,r.label,r.full,r.yolo,r.depth);
const latency={};
for(const k of Object.keys(timings)){
 const a=timings[k].sort((a,b)=>a-b);
 latency[k]=[.5,.95].map(p=>a[Math.floor(p*a.length)].toFixed(1)).join(' / ');
 console.log(k,latency[k]);
}
if(rows.length===clips.length){
 fs.writeFileSync(root+'results.json',JSON.stringify(rows,null,2));
 fs.writeFileSync(root+'timing.json',JSON.stringify(latency));
}
