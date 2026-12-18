import {entries,total,target} from './diary.mjs';
import {goals,levels,diets,general} from './plans.mjs';
let serial=0;
const history=[];
export function resetChat(){history.length=0;serial++;window.tempoAnswer=null}
export function payload(context,messages){
 return JSON.stringify({model:'tempo',temperature:.35,max_tokens:200,stream:false,
 messages:[{role:'system',content:'You are Tempo, a concise fitness coach. Reply in simple English or Roman Urdu matching the user. Use only these facts for their plan and numbers. Do not invent goals, change calorie targets, prescribe diets or diagnose. Refer health concerns to a qualified professional. Give one practical next step. Stay on fitness and food. Keep under 75 words. '+context},...messages.slice(-7)]});
}
export function chat(root,p,plan,day){
 const {list,next,progress}=plan;
 const workout=list.map(m=>m.name+' '+progress(m).reps+'/'+progress(m).target+' reps').join(', ')+'. Next: '+(next?.name||'complete');
 const energy=total(day)+' kcal logged'+(!general(p)&&target(p)?' of '+target(p)+' kcal':'')+'. '+entries(day).slice(-8).map(e=>e.name).join(', ');
 const context=[general(p)?'General guidance only, no weight management.':goals[p.goal],levels[p.level],diets[p.diet],workout,energy].join('. ');
 root.innerHTML=`<div class="intro"><small>PRIVATE SESSION · USB</small><h1>Ask Tempo</h1></div>
 <p class="note">AI sends your question, recent chat, plan and food summary to your connected PC. Replies can be wrong. For medical or diet decisions ask a qualified professional.</p>
 <div id="thread" aria-live="polite"></div>
 <div class="prompts"><button>What’s next?</button><button>Food summary</button><button id="clearChat">Clear</button></div>
 <form id="chatForm"><input aria-label="Ask Tempo" required maxlength="500" placeholder="Ask in English or Roman Urdu"><button>Send</button></form>
 <details class="note"><summary>Connect local AI</summary>On a trusted PC, run mobile/start-coach.ps1 with this phone connected via USB debugging. Without it, only saved plan summaries are available.</details>`;
 const thread=root.querySelector('#thread'),form=root.querySelector('form'),input=form.elements[0];
 function bubble(role,content){
  const b=document.createElement('p');b.className=role;b.textContent=content;thread.append(b);return b;
 }
 for(const m of history)bubble(m.role,m.content);
 if(!history.length)bubble('assistant','Ready when you are. '+(next?'Your next move is '+next.name+'.':'Your plan is complete.'));
 const prompts=root.querySelectorAll('.prompts button');
 prompts[0].onclick=()=>{input.value='What exercise should I do next?';form.requestSubmit()};
 prompts[1].onclick=()=>{input.value='Summarize my food and calories';form.requestSubmit()};
 prompts[2].onclick=()=>{history.length=0;thread.replaceChildren()};
 form.onsubmit=e=>{
  e.preventDefault();
  const text=input.value.trim();if(!text||input.disabled)return;
  input.value='';bubble('user',text);
  const user={role:'user',content:text};
  const id=++serial,b=bubble('assistant pending','Thinking…');
  const controls=[...prompts,...form.elements];controls.forEach(x=>x.disabled=true);
  form.scrollIntoView({block:'nearest'});
  const timer=setTimeout(()=>window.tempoAnswer?.(id,''),95000);
  window.tempoAnswer=(n,answer)=>{
   if(n!==id||!b.isConnected||!b.classList.contains('pending'))return;
   clearTimeout(timer);b.classList.remove('pending');controls.forEach(x=>x.disabled=false);
   if(answer?.trim()){
    b.textContent=answer;
    history.push(user,{role:'assistant',content:answer});history.splice(0,Math.max(0,history.length-12));
   }else b.textContent='AI offline · Saved summary\n'+(/food|kcal|calor|khana|diet|meal/i.test(text)?energy:workout);
   form.scrollIntoView({block:'nearest'});
  };
  try{window.TempoLocal.ask(id,payload(context,[...history,user]))}catch{window.tempoAnswer(id,'')}
 };
}
