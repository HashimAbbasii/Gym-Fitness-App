import {voicePanel,say} from './voice.mjs';
import {entries,total,target} from './diary.mjs';
import {goals,levels,diets,general} from './plans.mjs';
let serial=0;
const history=[];
const mentionsEnergy=text=>/kcal|calor|calori|calory|kalori|کیلوری|\bcals?\b|energy intake|energy budget/i.test(text);
export const safeAnswer=(text,summary)=>mentionsEnergy(text)?'Saved food log\n'+summary:text;
export function resetChat(){history.length=0;serial++;window.tempoAnswer=null}
export function payload(context,messages){
 const turns=[{role:'system',content:'You are Tempo, a concise fitness coach. Reply in simple English or Roman Urdu matching the user. Use only these facts for their plan and numbers. Do not invent goals, change calorie targets, prescribe diets or diagnose. Refer health concerns to a qualified professional. Give one practical next step. Stay on fitness and food. Keep under 75 words. '+context},...messages.slice(-5)];
 return turns.map(({role,content})=>'<|im_start|>'+role+'\n'+content.replaceAll('<|','‹|')+'<|im_end|>\n').join('')+'<|im_start|>assistant\n';
}
export function dailyQuestion(text){
 const q=text.toLowerCase().replace(/[^a-z0-9\u0080-\uffff]+/g,' ').trim();
 if(/^(what s next|what should i do today|today s workout|what is my workout today|what exercise should i do next)$/.test(q))return 'en';
 if(/^(?:(?:a+j|mujh?e|mujhay|mujhy|mein|main|gym|me|mai|ka|ki|mera|meri|workout|exercise|plan|next|agli|konsi|kon si|kia|kya|karna|krna|karun|karon|kru|karu|lagao|lagau|hai|ha|hain|ch[a-z]+|batao|btao)(?: |$))+$/.test(q)
 && /\b(a+j|workout|exercise|gym|agli|next)\b/.test(q)
 && /\b(kia|kya|konsi|kon si|plan|exercise|workout)\b/.test(q))return 'ur';
 return '';
}
export function dailyReply({list,next,progress,perSet},lang){
 const ur=lang==='ur';
 if(!next)return ur?'Aaj ka workout complete ho gaya hai.':'Today’s workout is complete.';
 const remaining=m=>Math.max(0,progress(m).target-progress(m).reps);
 const n=Math.min(perSet,remaining(next));
 const first=ur?'Aaj '+next.name+' se shuru karein. Agle set mein '+n+' reps.':'Next up · '+next.name+' · '+n+' reps this set.';
 return first+'\n\n'+(ur?'Aaj ke baqi reps':'Remaining today')+'\n'+list.filter(remaining).map(m=>'• '+m.name+' · '+remaining(m)).join('\n');
}
export function chat(root,p,plan,day){
 const {list,next,progress}=plan;
 const workout=list.map(m=>m.name+' '+progress(m).reps+'/'+progress(m).target+' reps').join(', ')+'. Next: '+(next?.name||'complete');
 const used=total(day),limit=general(p)?0:target(p);
 const energy=used+' kcal logged'+(limit?' of '+limit+' kcal · '+Math.abs(limit-used)+(used>limit?' over':' left'):'')+'. '+entries(day).slice(-8).map(e=>e.name).join(', ');
 const context=[general(p)?'General guidance only, no weight management.':goals[p.goal],levels[p.level],diets[p.diet],workout].join('. ');
 root.innerHTML=`<div class="intro"><small>ON DEVICE · OFFLINE</small><h1>Ask Tempo</h1></div>
 <p class="note">Your chat, plan and food summary stay on this phone. Replies can be wrong. For medical or diet decisions ask a qualified professional.</p>
 <div id="thread" aria-live="polite"></div>
 <div class="prompts"><button>What’s next?</button><button>Food summary</button><button id="clearChat">Clear</button></div>
 <form id="chatForm"><input aria-label="Ask Tempo" required maxlength="500" placeholder="Ask in English or Roman Urdu"><button id="sendText">Send</button><button type="button" id="talk" aria-label="Voice input">Mic</button><span hidden role="status" id="listenStatus"></span></form>
 <details class="note"><summary>About offline AI</summary>Qwen 2.5 · 1.5B runs on this phone. First use needs 1.3 GB free to prepare the bundled model. Response speed depends on your device. Clear removes this conversation.</details>`;
 const thread=root.querySelector('#thread'),form=root.querySelector('form'),input=form.elements[0];
 voicePanel(root,form);
 function bubble(role,content){
  const b=document.createElement('p');b.className=role;b.textContent=content;thread.append(b);return b;
 }
 for(const m of history)bubble(m.role,m.content);
 if(!history.length)bubble('assistant','Ready when you are. '+(next?'Your next move is '+next.name+'.':'Your plan is complete.'));
 function revealReply(){
  requestAnimationFrame(()=>{
   if(!thread.isConnected)return;
   const last=thread.lastElementChild;
   if(last?.className==='assistant')say(last.textContent);
   if(last)last.scrollIntoView({block:'center'});
  });
 }
 const prompts=root.querySelectorAll('.prompts button');
 prompts[0].onclick=()=>{input.value='What exercise should I do next?';form.requestSubmit()};
 prompts[1].onclick=()=>{input.value='Summarize my food and calories';form.requestSubmit()};
 prompts[2].onclick=()=>{window.TempoVoice?.silence();history.length=0;thread.replaceChildren()};
 form.onsubmit=e=>{
  e.preventDefault();
  const text=input.value.trim();if(!text||input.disabled)return;
  input.value='';bubble('user',text);
  if(mentionsEnergy(text)){
   bubble('assistant','Saved food log\n'+energy);revealReply();return;
  }
  const user={role:'user',content:text};
  const lang=dailyQuestion(text);
  if(lang){
   const content=dailyReply(plan,lang);
   bubble('assistant',content);history.push(user,{role:'assistant',content});history.splice(0,Math.max(0,history.length-12));
   revealReply();return;
  }
  const id=++serial,b=bubble('assistant pending','Thinking on your phone…');
  const controls=[...prompts,...form.elements];controls.forEach(x=>x.disabled=true);
  revealReply();
  const timer=setTimeout(()=>window.tempoAnswer?.(id,''),240000);
  window.tempoAnswer=(n,answer)=>{
   if(n!==id||!b.isConnected||!b.classList.contains('pending'))return;
   clearTimeout(timer);b.classList.remove('pending');controls.forEach(x=>x.disabled=false);
   if(/^\s*(please )?try again[.! ]*$/i.test(answer||''))answer='';
   if(answer?.trim()){
    b.textContent=safeAnswer(answer,energy);
    revealReply();
    if(b.textContent!==answer)return;
    history.push(user,{role:'assistant',content:answer});history.splice(0,Math.max(0,history.length-12));
   }else b.textContent='AI unavailable · Saved summary\n'+(/food|kcal|calor|khana|diet|meal/i.test(text)?energy:workout);
   revealReply();
  };
  try{window.TempoLocal.ask(id,payload(context,[...history,user]))}catch{window.tempoAnswer(id,'')}
 };
}
