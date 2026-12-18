import {meals,resting,general,goals,diets} from './plans.mjs';
export function nutrition(root,p,log,day,vote){
 const pools=meals(p,log,day),energy=resting(p),focus=general(p)?3:p.goal;
 const hints=['Pair vegetables with a protein source and whole grains.','Add a snack between meals if hungry, such as fruit and roasted chana.','Include a protein source such as beans or tofu at each main meal.','Choose a variety of vegetables, fruit, whole grains and protein foods.'];
 root.innerHTML='<section class="foodHead"><small>'+diets[p.diet].toUpperCase()+' · '+goals[focus].toUpperCase()+'</small><h2>Today’s menu</h2><p>'+hints[focus]+'</p>'+(energy?'<div class="energy">Estimated resting energy <b>'+energy+' kcal/day</b></div><p>Mifflin–St Jeor estimate at rest. Do not use as a daily intake target.</p>':'')+'</section><p class="note">Meal ideas only. Check ingredients for allergies. Use your clinician’s plan for dietary restrictions.</p><div id="meals"></div>';
 pools.forEach((pool,i)=>{
  const card=document.createElement('section');card.className='meal';card.style.setProperty('--i',i);
  let index=0;
  function paint(){
   const [name,ingredients]=pool[index];
   card.innerHTML='<small>'+['BREAKFAST','LUNCH','SNACK','DINNER'][i]+'</small><h3>'+name+'</h3><p>'+ingredients+'</p><div><button class="like">♡ Prefer this</button><button class="swap">Swap ↻</button></div>';
   const like=card.querySelector('.like');
   function mark(){like.textContent='♥ Preferred';like.disabled=true}
   if(log.some(r=>r.day===day&&r.goal===focus&&r.id===name&&r.liked))mark();
   like.onclick=()=>{log=vote(name,true);mark()};
   card.querySelector('.swap').onclick=()=>{log=vote(name,false);index=(index+1)%pool.length;paint()};
  }
  paint();root.querySelector('#meals').append(card);
 });
}
