import fs from 'node:fs';
const rows=JSON.parse(fs.readFileSync('D:/AI_Datasets/CV21/results.json'));
const timing=JSON.parse(fs.readFileSync('D:/AI_Datasets/CV21/timing.json'));
const revised={blind120:7,blind138:8};
const groups={bench:'Bench press',back_squat:'Squat',pushup:'Push-up',curl:'Bicep curl',press:'Shoulder press',seat_press:'Shoulder press',lateral:'Lateral raise',pulldown:'Lat pulldown',deadlift:'Deadlift',pushdown:'Triceps pushdown',lunge:'Lunge'};
const total=(a,f)=>a.reduce((s,r)=>s+f(r),0);
const lines=['# Computer Vision 2.0 matched-frame replay','',
'Each cell shows whole-clip exact matches and mean absolute error in reps. The primary rows use the [reviewed Wger counts](README.md) for blind120 and blind138. Original labels are retained for comparison. The same clips informed the PC review rules. This is a development benchmark.','',
'|Group|Clips|Full|YOLO11n Pose|Full with depth counting|PC combined|','|---|---:|---:|---:|---:|---:|'];
function add(name,a,original=false){
 const label=r=>original?r.label:revised[r.key]??r.label;
 const stats=['full','yolo','depth','combined'].map(k=>a.filter(r=>r[k]===label(r)).length+' / '+(total(a,r=>Math.abs(r[k]-label(r)))/a.length).toFixed(2));
 lines.push('|'+[name,a.length,...stats].join('|')+'|');
}
add('All reviewed',rows);
add('All original',rows,true);
for(const s of ['gym','demo','repcount'])add(s,rows.filter(r=>r.source===s));
add('Gym original',rows.filter(r=>r.source==='gym'),true);
for(const group of new Set(Object.values(groups)))add(group,rows.filter(r=>groups[r.id]===group));
const n=total(rows,r=>r.frames);
lines.push('','## Interpretation','',
'The same '+n+' timestamps were used for both detectors. Usable movement samples covered '+(100*total(rows,r=>r.validFull)/n).toFixed(1)+'% of frames with Full and '+(100*total(rows,r=>r.validYolo)/n).toFixed(1)+'% with YOLO. Coverage does not verify joint placement or identity. No per-person ground truth or measured 3D joint angles are available. Manual lock was tested with synthetic crossings. The automatic selection benchmark did not simulate user taps.',
'',
'MediaPipe Full ran on CPU with three parallel video workers. YOLO11n Pose ran on the RTX 2060 SUPER. Median and p95 measured processing milliseconds per frame excluding each first sample were '+timing.full+' and '+timing.yolo+' respectively. Concurrent workloads, different backends and scheduling prevent a hardware-neutral speed comparison. These are PC timings.',
'',
'The PC combined review checks coverage and count agreement with depth. For push-ups it takes the median of positive elbow and shoulder estimates. No clips were removed for weak detections. This review requires the completed set. Android 0.21 keeps MediaPipe Lite and Full options, uses filtered world angles for display and keeps projected counts. It does not ship YOLO. The bench counter uses wrist displacement. The depth column does not change bench counting.',
'',
'The 13 demo clips include one deadlift GIF. No separate Wger push-up, lateral raise, deadlift or lunge sample was available. The six RepCount push-ups include cropped and edited footage. At least 22/23 gym clips or 40/42 overall must match for 95%. The current results are below that target.',
'',
'## Reproduction','',
'Use the existing Beta52 and Live19 caches, the local pose_landmarker_full.task, and yolo11n-pose.pt from the Ultralytics assets v8.3.0 release in D:/AI_Datasets/CV21. Use the project Python environment with CUDA, MediaPipe and ultralytics 8.3.230. The installed comparison dependencies are isolated under CV21/lib and CV21/deps. The extractor reuses cached results.',
'','```powershell','& .\\.venv\\Scripts\\python.exe training/poses21.py full','& .\\.venv\\Scripts\\python.exe training/poses21.py yolo','node training/compare21.mjs','node training/report21.mjs','node mobile/vision21.test.mjs','```','',
'|Clip|Exercise|Original|Reviewed|Full|YOLO|Depth|Combined|','|---|---|---:|---:|---:|---:|---:|---:|');
for(const r of rows)lines.push('|'+[r.key,groups[r.id],r.label,revised[r.key]??r.label,r.full,r.yolo,r.depth,r.combined].join('|')+'|');
fs.writeFileSync('training/results21.md',lines.join('\n')+'\n');
