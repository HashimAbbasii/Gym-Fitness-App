import {moves,SetTracker,readPose} from './web/engine.mjs';
import {rig} from './web/poses.mjs';
import assert from 'node:assert/strict';
const signatures=new Set();
for(const m of moves){
 const tracker=new SetTracker(m),angles=[],coords=[];
 for(let i=0;i<=90;i++){
  const body=rig(m.id,i*2*Math.PI/90/2.55);
  const points=[];
  for(const d of [1,-1]){
   const part=body.side(d);
   for(const [name,id] of Object.entries({shoulder:11,elbow:13,wrist:15,hip:23,knee:25,ankle:27})){
    const [x,y,z]=part[name];
    assert.ok([x,y,z].every(Number.isFinite),m.name);
    points[id+(d===1?0:1)]={x:.5+(m.view==='Front'?x:z)/440,y:.5+y/440,visibility:1};
    if(i%15===0)coords.push(...part[name].map(Math.round));
   }
  }
  const pose=readPose(points,m,440,440,0);
  if(pose)angles.push(pose.angle);
  tracker.step(i*27,pose);
 }
 assert.ok(!signatures.has(coords.join()),m.id);
 signatures.add(coords.join());
 assert.equal(tracker.events.length,1,m.id);
}
console.log(signatures.size,'distinct movement sequences')
