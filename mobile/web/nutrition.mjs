import {pantry} from './pantry.mjs';
import {journal} from './food-ui.mjs';
import {target,recipe} from './diary.mjs';
import {meals,resting,general,goals,diets} from './plans.mjs';
export function nutrition(root,p,log,day,vote){
 const pools=meals(p,log,day),energy=resting(p),focus=general(p)?3:p.goal;
 const hints=['Pair vegetables with a protein source and whole grains.','Add a snack between meals if hungry, such as fruit and roasted chana.','Include a protein source such as beans or tofu at each main meal.','Choose a variety of vegetables, fruit, whole grains and protein foods.'];
 root.innerHTML='<div id="journal"></div><section class="foodHead"><small>'+diets[p.diet].toUpperCase()+' · '+goals[focus].toUpperCase()+'</small><h2>Today’s menu</h2><p>'+hints[focus]+'</p>'+(energy?'<div class="energy">Estimated resting energy <b>'+energy+' kcal/day</b></div><p>Mifflin–St Jeor estimate at rest. Do not use as a daily intake target.</p>':'')+'</section><p class="note">Approximate kcal and portions. Meal ideas only. Check ingredients for allergies. Use your clinician’s plan for dietary restrictions.</p><section id="pantry" class="note"></section><div id="meals"></div>';
 const add=journal(root.querySelector('#journal'),p,day,()=>nutrition(root,p,log,day,vote));
 const amounts=[],menu=[],setters=[];
 const check=pantry(root.querySelector('#pantry'),pools,general(p)?0:target(p),choices=>{
  choices.forEach((meal,i)=>setters[i](meal.name));
  root.querySelector('#pantry').scrollIntoView({block:'start'});
 });
 const estimate=document.createElement('p');
 root.querySelector('.foodHead:not(.journal)').append(estimate);
 pools.forEach((pool,i)=>{
  const card=document.createElement('section');card.className='meal';card.style.setProperty('--i',i);
  let index=0;
  setters.push(name=>{index=pool.findIndex(r=>r[0]===name);paint()});
  function paint(){
   const [name]=pool[index],item=recipe(name,i,general(p)?0:target(p));
   menu[i]=item;check(menu);
   amounts[i]=item.cal;
   estimate.textContent='Planned · '+amounts.reduce((a,b)=>a+b,0)+' kcal across 4 meals';
   card.innerHTML='<small>'+['BREAKFAST','LUNCH','SNACK','DINNER'][i]+'</small><h3>'+name+'</h3><p>'+item.detail+'</p><button class="recordMeal">＋ Log '+item.cal+' kcal</button><div><button class="like">♡ Prefer this</button><button class="swap">Swap ↻</button></div>';
   card.querySelector('.recordMeal').onclick=()=>add(item);
   const like=card.querySelector('.like');
   function mark(){like.textContent='♥ Preferred';like.disabled=true}
   if(log.some(r=>r.day===day&&r.goal===focus&&r.id===name&&r.liked))mark();
   like.onclick=()=>{log=vote(name,true);mark()};
   card.querySelector('.swap').onclick=()=>{log=vote(name,false);index=(index+1)%pool.length;paint()};
  }
  paint();root.querySelector('#meals').append(card);
 });
}
