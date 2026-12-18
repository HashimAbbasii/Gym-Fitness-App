import fs from 'node:fs';

import * as current from '../web/engine.mjs';
import * as original from './v03/engine.mjs';
const root='D:/AI_Datasets/Beta52/';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const labels=read(new URL('./counts.json',import.meta.url));
function run(engine,clip,row){
 const move=engine.moves.find(m=>m.id===row.id);
 const track=new engine.SetTracker(move);
 let valid=0;
 const range=[];
 for(const [t,pts] of clip.frames){
  const p=engine.readPose(pts.map(([x,y,visibility])=>({x,y,visibility})),move,clip.w,clip.h,track.side);
  track.step(t,p);
  if(p){valid++;range.push(p.angle)}
 }
 return {count:track.events.length,coverage:Math.round(100*valid/clip.frames.length),
   range:valid?[Math.round(Math.min(...range)),Math.round(Math.max(...range))]:[]};
}
const external={bench:4,seat_press:6,barcurl:7,back_squat:5,cable_row:5,pushdown:6,pulldown:5,db_row:9};
const rows=[];
for(const row of [...read(root+'sources.json'),...read(new URL('./demos.json',import.meta.url))]){
 const {key,id}=row;
 if(!fs.existsSync(root+key+'.json'))continue;
 if(process.argv.includes('--dev')&&!key.endsWith('_male'))continue;
 const clip=read(root+key+'.json');
 const label=row.label??(key.endsWith('_wger')?(external[id]??null):labels[id]?.[Number(key.endsWith('_female'))]??null);
 // The source called "Reverse Crunch" shows a seated knee tuck on a bench.
 // Keep the original test as a stress case, also replay with the visually matched preset.
 const before=run(original,clip,row),after=run(current,clip,row);
 if(id==='reverse'&& !row.ext){
   row.exact=false;
   const seated={...row,id:'tuck',name:'Seated knee tuck',exact:true,replay:true};
   rows.push({...seated,label:null,before:run(original,clip,seated),after:run(current,clip,seated),frames:clip.frames.length});
 }
 rows.push({...row,label,before,after,frames:clip.frames.length});
 if(process.argv.includes('--dev'))console.log(id,label,before.count,after.count,before.coverage,before.range.join('-'));
}
console.log(new Set(rows.map(r=>r.key)).size,'clips',new Set(rows.map(r=>r.id)).size,'presets');
for(const sex of ['male','female','wger','sl']){
 const set=rows.filter(r=>r.key.endsWith('_'+sex)&&r.label!==null);
 console.log(sex,set.length,...['before','after'].map(which=>[set.filter(r=>r[which].count===r.label).length,set.reduce((n,r)=>n+Math.abs(r[which].count-r.label),0)]));
}
if(!process.argv.includes('--dev'))fs.writeFileSync(root+'comparison04.json',JSON.stringify(rows,null,2));

for(const r of rows)if(r.label!=null&&(r.label!==r.after.count||r.before.count!==r.after.count))
 console.log(r.key,r.label,r.before.count,'->',r.after.count,r.after.coverage,r.after.range.join('-'));
