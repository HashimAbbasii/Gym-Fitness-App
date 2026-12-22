import fs from 'node:fs';
import {Fusion} from './fusion20.mjs';
const root='D:/AI_Datasets/Live19/',read=f=>JSON.parse(fs.readFileSync(f));
const rows=read(root+'manifest.json').concat(read('D:/AI_Datasets/MMFit/gym18.json').map(r=>({...r,count:r.label,move:r.id,split:r.key.startsWith('blind')?'blind':'gym'})));
if(process.argv.includes('--extra'))rows.push(...read(root+'extra20.json'));
const results=[];
for(const r of rows){
 const key=r.key||r.name.slice(0,-4);
 const {frames,w,h}=read(r.key?'D:/AI_Datasets/Beta52/'+key+'.world17.json':root+key+'.pose.json');
 const video=read(root+'fusion/'+key+'.json');
 const tracker=new Fusion(r.move);
 let i=0;
 for(const [t,bodies] of frames){
  let mass=0;
  while(i<video.length&&video[i][0]<=t)mass+=video[i++][1];
  tracker.step(t,bodies,w,h,mass);
 }
 results.push({key,split:r.split,id:r.move,label:r.count,...tracker.result()});
}
for(const s of ['train','valid','test','gym','blind','extra']){
 const a=results.filter(r=>r.split===s);
 console.log(s,a.length,...['base','visual','joint','count'].map(k=>[a.filter(r=>r[k]===r.label).length,a.reduce((s,r)=>s+Math.abs(r.label-r[k]),0)]));
 if(process.argv.includes('--details')&&s!=='train')for(const r of a)console.log(r.key,r.id,r.label,r.base,r.visual,r.joint,r.tempo,r.coverage,r.count);
}
fs.writeFileSync(root+'results20.json',JSON.stringify(results));
