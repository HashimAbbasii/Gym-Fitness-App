import assert from 'node:assert/strict';
import {moves} from './web/engine.mjs';
import {routine,meals,feedback,resting,valid,rank} from './web/plans.mjs';
const p={age:30,kg:70,cm:170,gender:1,formula:2,level:0,gear:0,diet:0,goal:0,general:false};
assert.equal(resting(p),1618);
assert.equal(resting({...p,gender:2}),1618);
for(const override of [{age:17},{age:90},{general:true},{formula:0}])assert.equal(resting({...p,...override}),null);
assert.ok(!valid({kg:70,goal:1}));
for(let i=0;i<504;i++){
 const q={...p,goal:i%4,level:Math.floor(i/4)%3,gear:Math.floor(i/12)%2,diet:Math.floor(i/24)%3};
 const day=Math.floor(i/72), r=routine(q,[],day);
 assert.ok(r.ids.length>=3&&r.ids.every(id=>moves.some(m=>m.id===id)));
 assert.equal(new Set(r.ids).size,r.ids.length);
 assert.ok(meals(q,[],day).every(list=>list.length>=2&&list.every(item=>item[2]>=q.diet)));
}
let log=feedback([],1,'A',0,false);
assert.equal(rank(['A','B'],log,1,0)[0],'B');
log=feedback(log,1,'A',0,true);
assert.equal(log.length,1);
assert.equal(rank(['A','B'],log,1,1)[0],'A');
console.log('504 plans, preference updates and estimate boundaries passed');
