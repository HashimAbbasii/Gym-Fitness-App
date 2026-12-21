import fs from 'node:fs';
import {moves} from '../web/engine.mjs';
const data=JSON.parse(fs.readFileSync('D:/AI_Datasets/Beta52/report16.json'));
const gym=r=>['gym','fresh','blind'].includes(r.group);
const rows=['# TEMPO 0.16 movement replay','',
'Run `node mobile/benchmark/replay16.mjs --blind --save` then `node mobile/benchmark/report16.mjs` from the repo with the local Beta52 pose cache and extras from sample16.py.',
'',
'Exact means the predicted total equals the reference for the entire clip. MAE is mean absolute error in reps per labelled clip. Blank references are excluded. A zero reference may indicate no visible reps. Mixed results include demos and proxy movements. Gym rows use [gym](gym.json), [fresh](fresh.json) and [blind](../../training/blind.json). All sets were inspected during development.',
'',
'These are sampled landmark replays. They do not measure skeleton position error, full camera timing or phone accuracy. Tracking coverage measures usable joint samples, even if a joint is misplaced.',
'',
'|Movement or source|Clips|Labelled|Exact before|Exact after|MAE before|MAE after|Gym labelled|Gym exact after|',
'|---|---:|---:|---:|---:|---:|---:|---:|---:|'];
function add(name,clips){
 const scored=clips.filter(r=>r.label!=null),real=scored.filter(gym);
 const exact=(a,k)=>a.length?a.filter(r=>r[k]===r.label).length:'-';
 const mae=k=>scored.length?(scored.reduce((s,r)=>s+Math.abs(r[k]-r.label),0)/scored.length).toFixed(2):'-';
 rows.push('|'+[name,clips.length,scored.length,exact(scored,'before'),exact(scored,'after'),mae('before'),mae('after'),real.length,exact(real,'after')].join('|')+'|');
}
add('All',data);
add('Gym combined',data.filter(gym));
for(const group of new Set(data.map(r=>r.group)))add(group,data.filter(r=>r.group===group));
for(const m of moves.filter(m=>m.id!=='bench'))add(m.name,data.filter(r=>r.id===m.id));
fs.writeFileSync(new URL('results16.md',import.meta.url),rows.join('\n')+'\n');
