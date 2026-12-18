import fs from 'node:fs';

import * as current from './v05/engine.mjs';
import * as live from '../web/engine.mjs';
import * as v03 from './v03/engine.mjs';
import * as v04 from './v04/engine.mjs';
const check=process.argv.includes('--check');
const next=check||process.argv.includes('--v05');
const original=check?current:next?v04:v03;
const candidate=check?live:next?current:v04;
const root='D:/AI_Datasets/Beta52/';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const labels=read(new URL('./counts.json',import.meta.url));
const extra=next?read(new URL('./video05.json',import.meta.url)):[];
if(next)labels.hamstring=[4,3]; // Independent frame recount of original clips
function run(engine,clip,row){
 const move=engine.moves.find(m=>m.id===row.id);
 const track=new engine.SetTracker(move);
 let valid=0;
 const range=[];
 for(const [t,pts] of clip.frames){
  const p=engine.readPose(pts.map(([x,y,visibility])=>({x,y,visibility})),move,clip.w,clip.h,track.side);
  track.step(t,p);
  if(p){valid++;if(p.angle!=null)range.push(p.angle)}
 }
 return {count:track.events.length,coverage:Math.round(100*valid/clip.frames.length),
   range:range.length?[Math.round(Math.min(...range)),Math.round(Math.max(...range))]:[]};
}
const external={bench:4,seat_press:6,barcurl:7,back_squat:5,cable_row:5,pushdown:6,pulldown:5,db_row:9};
const rows=[];
for(const row of [...read(root+'sources.json'),...read(new URL('./demos.json',import.meta.url)),...extra]){
 const {key,id}=row;
 if(!fs.existsSync(root+key+'.json')){if(extra.includes(row))throw Error('Missing '+key);continue;}
 if(process.argv.includes('--dev')&&!key.endsWith('_male'))continue;
 const clip=read(root+key+'.json');
 const label=row.ext?row.label:(key.endsWith('_wger')?(external[id]??null):labels[id]?.[Number(key.endsWith('_female'))]??null);
 // The source called "Reverse Crunch" shows a seated knee tuck on a bench.
 // Keep the original test as a stress case, also replay with the visually matched preset.
 const before=run(original,clip,row),after=run(candidate,clip,row);
 if(id==='reverse'&& !row.ext){
   row.exact=false;
   const seated={...row,id:'tuck',name:'Seated knee tuck',exact:true,replay:true};
   rows.push({...seated,label:null,before:run(original,clip,seated),after:run(candidate,clip,seated),frames:clip.frames.length});
 }
 rows.push({...row,label,before,after,frames:clip.frames.length});
 if(extra.includes(row))console.log(key,label,before.count,after.count,after.coverage,after.range);
 if(process.argv.includes('--dev'))console.log(id,label,before.count,after.count,before.coverage,before.range.join('-'));
}
console.log(new Set(rows.map(r=>r.key)).size,'clips',new Set(rows.map(r=>r.id)).size,'presets');
for(const sex of ['male','female','wger','sl']){
 const set=rows.filter(r=>r.key.endsWith('_'+sex)&&r.label!==null);
 console.log(sex,set.length,...['before','after'].map(which=>[set.filter(r=>r[which].count===r.label).length,set.reduce((n,r)=>n+Math.abs(r[which].count-r.label),0)]));
}
if(!check&&!process.argv.includes('--dev'))fs.writeFileSync(root+(next?'comparison05.json':'comparison04.json'),JSON.stringify(rows,null,2));

for(const r of rows)if(r.label!=null&&(r.label!==r.after.count||r.before.count!==r.after.count))
 console.log(r.key,r.label,r.before.count,'->',r.after.count,r.after.coverage,r.after.range.join('-'));
if(!check&&!process.argv.includes('--dev')){
 const scored=rows.filter(r=>r.label!=null);
 const report=['# Android rep replay '+(next?'0.5':'0.4'),'',
 'Counts are visually annotated tuning results. They measure whole-clip rep totals only. These clips were used to adjust the counter. Fresh phone footage is needed to estimate generalization.','',
 'Replayed '+new Set(rows.map(r=>r.key)).size+' unique recordings including short GIFs. Scored '+scored.length+' clips covering '+new Set(scored.map(r=>r.id)).size+' presets. Other clips have no reference count.','',
 '| Group | Version | Correct totals | Mean absolute error (reps) |','|---|---|---:|---:|'];
 for(const [name,set] of [['All',scored],['Matching movement',scored.filter(r=>r.exact)],['Proxy',scored.filter(r=>!r.exact)]]){
  for(const k of ['before','after']){
   const hits=set.filter(r=>r[k].count===r.label).length;
   const error=set.reduce((n,r)=>n+Math.abs(r[k].count-r.label),0);
   report.push('| '+[name,next?(k==='before'?'0.4':'0.5'):(k==='before'?'0.3':'0.4'),hits+'/'+set.length,(error/set.length).toFixed(2)].join(' | ')+' |');
  }
 }
 if(next){
  report.push('','[MP4 sources and variants](video05.json). The original hamstring references were recounted from video as 4 and 3 instead of 5 and 5 for both columns. This changes the baseline. The new distant bench clip is unscored because the bar is difficult to see. Coverage includes estimated travel when joints are cropped.',
   '', '## Nine additional movements', '',
   '| Preset | Video | Reference | 0.4 | 0.5 | Notes |','|---|---|---:|---:|---:|---|');
  for(const r of scored.filter(r=>extra.some(e=>e.key===r.key)&&!['goblet','hamstring','bench'].includes(r.id)))
   report.push('| '+[r.id,'['+r.source+']('+r.page+')',r.label,r.before.count,r.after.count,r.variant||''].join(' | ')+' |');
  report.push('','## All scored clips');
 }
 report.push('','[Video reference index](videos.md)','','| Clip | Match | Reference | '+(next?'0.4 | 0.5':'0.3 | 0.4')+' | Visible frames (%) |','|---|---|---:|---:|---:|---:|');
 for(const r of scored)report.push('| '+[r.key,r.exact?'yes':'proxy',r.label,r.before.count,r.after.count,r.after.coverage].join(' | ')+' |');
 fs.writeFileSync(new URL(next?'./replay05.md':'./replay04.md',import.meta.url),report.join('\n')+'\n');
}

if(check){
 const scored=rows.filter(r=>r.label!=null);
 const regressions=scored.filter(r=>Math.abs(r.after.count-r.label)>Math.abs(r.before.count-r.label));
 console.log('Prior reference clips',scored.length,'exact',scored.filter(r=>r.after.count===r.label).length,'regressions',regressions.map(r=>r.key));
 if(regressions.length)process.exitCode=1;
}
