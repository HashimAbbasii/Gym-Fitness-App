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
