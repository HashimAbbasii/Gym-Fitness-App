import fs from 'node:fs';
import {SetTracker,readPose,moves} from '../web/engine.mjs';
import {Subject} from '../web/subject.mjs';
import {MovementTracker} from '../web/tracking.mjs';
const root='D:/AI_Datasets/Beta52/';
const read=file=>JSON.parse(fs.readFileSync(file));
const results=[];
for(const [group,file] of Object.entries({library:root+'comparison05.json',gym:'mobile/benchmark/gym.json',fresh:'mobile/benchmark/fresh.json',extra:root+'extras16.json',blind:'training/blind.json'})){
 if(group==='blind'&&!process.argv.includes('--blind'))continue;
 for(const r of read(file)){
  if(r.id==='bench'||r.replay)continue;
  const single=group==='library';
  const full=root+r.key+'.full16.json';
  if(process.argv.includes('--full')&&!fs.existsSync(full))continue;
  const {frames,w,h}=read(process.argv.includes('--full')?full:root+r.key+(single?'.json':'.multi.json'));
  const m=moves.find(m=>m.id===r.id);
  const old=new SetTracker(m),newer=new MovementTracker(m);
  const a=new Subject(),b=new Subject(true);
  let valid=0,prev=0;
  for(const [t,ps] of frames){
   const people=(single?[ps]:ps).map(body=>body.map(([x,y,visibility])=>({x,y,visibility})));
   const before=a.select(t,people,w,h),after=b.select(t,people,w,h);
   if(a.changed)old.reset();
   if(b.changed)newer.reset();
   const sample=readPose(before,m,w,h,old.side);
   if(sample)prev++;
   old.step(t,sample);
   if(newer.step(t,b.ambiguous?null:after,w,h).sample)valid++;
  }
  const tag=single?(r.exact?'library':'proxy'):group;
  const row={group:tag,key:r.key,id:r.id,label:r.label??null,before:old.events.length,after:newer.events.length,prev,valid,frames:frames.length,url:r.url};
  if(process.argv.includes('--details')&&r.label!=null&&(row.before!==row.after||r.label!==row.after))console.log(r.key,r.id,r.label,row.before,row.after);
  results.push(row);
 }
}
console.log('distinct',new Set(results.map(r=>r.id)).size,results.length);
for(const g of [...new Set(results.map(r=>r.group)),'all']){
 const all=results.filter(r=>g==='all'||r.group===g),set=all.filter(r=>r.label!=null);
 const sum=(rows,f)=>rows.reduce((s,r)=>s+f(r),0);
 console.log(g,all.length,set.length,...['before','after'].map(k=>[set.filter(r=>r[k]===r.label).length,sum(set,r=>Math.abs(r.label-r[k]))]),...['prev','valid'].map(k=>(100*sum(all,r=>r[k])/sum(all,r=>r.frames)).toFixed(1)));
}
if(process.argv.includes('--save'))fs.writeFileSync(root+'report16.json',JSON.stringify(results));
