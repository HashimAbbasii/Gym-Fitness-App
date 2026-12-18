import assert from 'node:assert/strict';
import {matches,catalog,change,entries,kcal,total,recipe} from './web/diary.mjs';
import {meals} from './web/plans.mjs';
globalThis.localStorage={};
assert.ok(matches('Egg','anda')&&matches('Masoor dal','daal')&&matches('White rice','chawal'));
assert.equal(kcal('Roti / chapati',80),216);
change(1,{cal:216});change(2,{cal:30});change(1,{cal:60});
assert.equal(total(1),276);change(1,null,0);assert.equal(total(1),60);assert.equal(entries(2).length,1);
for(const target of [1200,2000,3500,5000]){
 meals({age:25,goal:1,diet:0},[],1).forEach((pool,i)=>{
  for(const [name] of pool)assert.ok(Math.abs(recipe(name,i,target).cal-target*[.25,.3,.12,.33][i])<12,name);
 });
}
console.log(Object.keys(catalog).length,'foods, portions, dates and removals passed');

import {basket,bestMenu} from './web/pantry.mjs';
const a={items:[['Apple',150]]},b={items:[['Banana',90]]};
assert.deepEqual(basket([a,a],{Apple:[200,300]}),{need:[['Apple',100]],unknown:0,cost:30});
assert.equal(basket([a],{}).unknown,1);
assert.equal(bestMenu([[a,b]],{Banana:[90,0]})[0],b);
assert.equal(bestMenu([[a,b]],{Apple:[0,200],Banana:[0,200]})[0],b);
assert.equal(bestMenu([[a,b]],{Banana:[0,300]})[0],b);
console.log('Stock, shared ingredients, incomplete prices and shopping estimates passed');

import {safeAnswer} from './web/chat.mjs';
assert.equal(safeAnswer('Aim to log 1000 calories','552 kcal logged'),'Saved food log\n552 kcal logged');
assert.equal(safeAnswer('Goblet squat', 'food'),'Goblet squat');
