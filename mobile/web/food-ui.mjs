import {matches,catalog,entries,change,total,target,kcal} from './diary.mjs';
import {general,resting} from './plans.mjs';
export function journal(root,p,day,reload){
 const goal=general(p)?0:target(p);
 root.innerHTML=`<section class="foodHead journal"><small>DAILY ENERGY · KCAL</small>
 <h2 id="consumed" aria-live="polite"></h2><div class="meter"><i></i></div><p id="balance"></p>
 <button id="browseFoods" class="primary">＋ Log food</button>
 <div id="picker" hidden><input id="query" placeholder="Search roti, rice, chai…" aria-label="Search food">
 <div id="results"></div><form id="portion" hidden><b id="picked"></b><div id="sizes" class="prompts"></div><label>Grams <input type="number" required min="1" max="5000" id="grams"></label><button class="primary" id="add"></button></form>
 <p>Estimated kcal · edible weight, cooked unless marked dry. ≈ varies by recipe. Include extra oils separately.</p></div>
 <div id="logged"></div>
 ${general(p)?'':'<details><summary>Daily target · '+(goal||'Set kcal')+'</summary><p>Enter an agreed daily intake for your goal. Portions scale to this budget. Leave blank to reset.</p><form id="budget"><input type="number" aria-label="Daily kcal" min="1200" max="5000" placeholder="kcal per day" value="'+(goal||'')+'"><button>Save</button></form></details>'}</section>`;
 const $=id=>root.querySelector('#'+id);
 if(resting(p)&&$('budget')){
  const activity=document.createElement('div');
  activity.innerHTML='<p>Optional maintenance estimate · resting energy × daily activity. This does not include a weight change adjustment.</p><select aria-label="Daily activity"><option value="">Choose activity</option><option value="1.4">Mostly sedentary · 1.4×</option><option value="1.6">Light activity · 1.6×</option><option value="1.8">Active · 1.8×</option><option value="2">Very active · 2×</option></select><p aria-live="polite"></p>';
  $('budget').before(activity);
  activity.querySelector('select').onchange=e=>{
   const n=Math.round(resting(p)*Number(e.target.value));
   activity.lastElementChild.textContent=n?'Estimated maintenance ≈ '+n+' kcal/day. Review before using.':'';
   if(n>=1200&&n<=5000)$('budget').elements[0].value=n;
   else $('budget').elements[0].value=goal||'';
  };
 }
 function update(){
  const used=total(day);
  $('consumed').textContent=used+' kcal logged';
  root.querySelector('.meter').hidden=!goal;
  root.querySelector('.meter i').style.width=Math.min(100,100*used/(goal||1))+'%';
  $('balance').textContent=goal?Math.abs(goal-used)+(used>goal?' over':' left')+' · '+goal+' kcal target':'Today · '+entries(day).length+' entries';
  $('logged').replaceChildren();
  entries(day).forEach(({name,detail,cal},i)=>{
   const row=document.createElement('button');
   const description=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('p');
   summary.textContent=name+' · '+cal+' kcal';body.textContent=detail;
   description.append(summary,body,row);
   row.textContent='Remove entry ×';row.setAttribute('aria-label','Remove '+name+' '+detail);
   row.onclick=()=>{change(day,null,i);update()};$('logged').append(description);
  });
 }
 function add(item){change(day,item);update();$('picker').hidden=true;root.scrollIntoView({block:'start'})}
 if($('budget'))$('budget').onsubmit=e=>{
  e.preventDefault();localStorage.tempoKcal=e.target.elements[0].value;
  localStorage.tempoTargetKey=JSON.stringify(p);reload();
 };
 let selected;
 function search(){
  $('results').replaceChildren();$('portion').hidden=true;
  for(const [name,[,g]] of Object.entries(catalog)){
   if(!matches(name,$('query').value))continue;
   const btn=document.createElement('button');
   btn.textContent=name+' · '+g+'g · '+kcal(name,g)+' kcal';
   btn.onclick=()=>{
    selected=name;$('portion').hidden=false;$('picked').textContent=name+' · '+catalog[name][0]+' kcal / 100g';
    $('sizes').replaceChildren();
    for(const size of [.5,1,2,3]){
     const option=document.createElement('button');
     option.type='button';option.textContent=size+'×';
     option.onclick=()=>{$('grams').value=Math.max(1,Math.round(g*size));$('grams').oninput()};
     $('sizes').append(option);
    }
    $('grams').value=g;$('grams').oninput();$('portion').scrollIntoView({block:'nearest'});
   };
   $('results').append(btn);
  }
  if(!$('results').children.length)$('results').textContent='No matching food';
 }
 $('query').oninput=search;
 $('browseFoods').onclick=()=>{$('picker').hidden=!$('picker').hidden;search()};
 $('grams').oninput=()=>{$('add').textContent='Log '+kcal(selected,+$('grams').value)+' kcal'};
 $('portion').onsubmit=e=>{e.preventDefault();const g=+$('grams').value;add({name:selected+' '+g+'g',detail:g+'g',cal:kcal(selected,g)})};
 update();return add;
}
