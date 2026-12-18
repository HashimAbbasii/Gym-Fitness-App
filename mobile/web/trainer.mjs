import {moves} from './engine.mjs';
import {preview} from './art.mjs';

const goals=[
 ['Weight loss','Full-body circuit','squat pushup bridge lunge','↘'],
 ['Weight gain','Strength session','squat curl press bridge','↗'],
 ['Build strength','Upper body','pushup db_row press curl','↑'],
 ['Stay active','Bodyweight basics','chair bridge kneelift squat','◎']
];
const $=id=>document.getElementById(id);
const find=id=>moves.find(m=>m.id===id);
const today=()=>new Date().toLocaleDateString();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
export function trainer({records,work,history,browse}){
 const root=$('trainer'),stage=document.querySelector('main');
 let profile,screen,frame,timer;
 try{const saved=JSON.parse(localStorage.tempoProfile);if(saved?.kg>0&&goals[saved.goal])profile=saved}catch{}
 const logo=document.querySelector('main strong').outerHTML;
 function show(page,html){
  cancelAnimationFrame(frame);clearInterval(timer);screen=page;
  stage.hidden=page!=='work';root.hidden=!stage.hidden;
  root.innerHTML=html;window.scrollTo(0,0);
  if(!reduced)(stage.hidden?root:stage).animate([{opacity:.2,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:340,easing:'ease-out'});
 }
 function animate(id){
  const canvas=$('demo');let last=-100;
  function draw(t){
   if(!document.hidden&&t-last>=50){preview(canvas,reduced?1:t/1000,id);last=t}
   if(!reduced)frame=requestAnimationFrame(draw);
  }
  draw(0);
 }
 function setup(){
  show('setup','<header>'+logo+(profile?'<button id="cancel">Cancel</button>':'<small>PROFILE SETUP</small>')+'</header>'+
   '<form id="setupForm"><div class="intro"><small>YOUR PERSONAL TRAINER</small><h1>Let’s get started.</h1><p>Choose a focus for your first workout.</p></div>'+
   '<label class="weight">Current weight <span><input inputmode="decimal" type="number" step="0.1" min="1" max="999" required id="kg" placeholder="—" aria-label="Weight in kilograms"> kg</span></label>'+
   '<h3>What’s your goal?</h3><div class="choices">'+goals.map(([name,desc,ids,symbol],i)=>
    '<label style="--i:'+i+'"><input type="radio" name="focus" value="'+i+'" required><span><i>'+symbol+'</i>'+name+'<em></em></span></label>').join('')+
   '</div><p class="privacy">Your profile stays on this device.</p><button class="primary" id="save">'+(profile?'Save changes':'Build my plan')+' →</button></form>');
  if(profile){
   $('kg').value=profile.kg;
   $('setupForm').elements.focus.value=profile.goal;
   $('cancel').onclick=dashboard;
  }
  $('setupForm').onsubmit=e=>{
   e.preventDefault();profile={kg:Number($('kg').value),goal:Number(new FormData(e.currentTarget).get('focus'))};
   try{localStorage.tempoProfile=JSON.stringify(profile)}catch{}
   dashboard();
  };
 }
 function plan(){
  const done=records().filter(r=>r.date===today()&&r.count>0);
  const list=goals[profile.goal][2].split(' ').map(find);
  const progress=m=>{
   const sets=done.filter(r=>r.name===m.name);
   return {reps:sets.reduce((n,r)=>n+r.count,0),target:sets[0]?.goal||12};
  };
  const finished=m=>progress(m).reps>=progress(m).target;
  return {done,list,finished,progress,next:list.find(m=>!finished(m))};
 }
 function open(m){show('work','');work(m)}
 function dashboard(){
  const {done,list,finished,progress,next}=plan(),[focus,name]=goals[profile.goal];
  const total=done.reduce((n,r)=>n+r.count,0);
  const seconds=done.reduce((n,r)=>{const [m,s]=r.time.split(':').map(Number);return n+m*60+s},0);
  const duration=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  const current=next||list[0];
  const equipment=profile.goal===0||profile.goal===3?'Bodyweight':'Dumbbells';
  show('dashboard','<header>'+logo+'<button id="edit">'+profile.kg+' kg &nbsp; · &nbsp; Edit ↗</button></header>'+
   '<div class="intro"><small>'+new Date().toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'}).toUpperCase()+'</small><h1>Today’s training</h1></div>'+
   '<section class="feature"><canvas id="demo"></canvas><div><small>'+focus.toUpperCase()+'</small><h2>'+name+'</h2><p>'+equipment+' · 4 moves</p>'+
   '<div class="ticks">'+list.map(m=>'<i class="'+(finished(m)?'done':'')+'"></i>').join('')+'</div><button id="train" class="primary">'+(next?(list.some(m=>progress(m).reps)?'Continue':'Start workout'):'Repeat workout')+' →</button></div></section>'+
   '<section class="totals">'+[[done.length,'SETS'],[total,'REPS'],[duration,'SET TIME']].map(([v,k])=>'<div><b>'+v+'</b><small>'+k+'</small></div>').join('')+'</section>'+
   '<div class="planTitle"><h3>'+(next?'Your plan':'Plan complete ✓')+'</h3><button id="all">All exercises ↗</button></div>'+
   '<section id="queue">'+list.map((m,i)=>'<button class="'+(m===next?'current':'')+'" data-move="'+m.id+'"><i>'+(finished(m)?'✓':'0'+(i+1))+'</i><span>'+m.name+'<p>'+m.group+' · '+m.view+' view'+(progress(m).reps?' · '+progress(m).reps+'/'+progress(m).target+' reps':'')+'</p></span><b>›</b></button>').join('')+'</section>'+
   '<nav><button id="recent">Set history ↗</button><button id="free">Free training →</button></nav>');
  $('edit').onclick=setup;$('train').onclick=()=>open(current);
  $('recent').onclick=history;$('free').onclick=()=>open();
  $('all').onclick=()=>browse(open);
  for(const el of $('queue').children)el.onclick=()=>open(find(el.dataset.move));
  animate(current.id);
 }
 function summary(r){
  const {next,progress,list}=plan();
  const repeat=next?.name===r.name;
  const remaining=repeat?progress(next).target-progress(next).reps:0;
  const alternative=repeat?list.find(m=>m!==next&&progress(m).reps<progress(m).target):null;
  show('summary','<header>'+logo+'<button id="backHome">Dashboard</button></header><div class="recap"><small>'+r.name.toUpperCase()+'</small><h1>'+(r.count>=r.goal?'Target hit!':r.count?'Set recorded':'No reps detected')+'</h1><div class="score">'+r.count+'<span> / '+r.goal+' reps</span></div><p>Set time · '+r.time+'</p><div id="rest"></div><h3>'+(repeat?remaining+' reps left · '+next.name:next?'Up next · '+next.name:'Today’s plan is complete')+'</h3></div><button id="continue" class="primary">'+(repeat?'Continue exercise':next?'Next exercise':'Back to dashboard')+' →</button><button id="repeat">Repeat this set</button>');
  $('backHome').onclick=dashboard;$('continue').onclick=()=>next?open(next):dashboard();
  if(repeat)$('repeat').textContent=alternative?'Skip to '+alternative.name:'Back to dashboard';
  $('repeat').onclick=()=>repeat?(alternative?open(alternative):dashboard()):open();
  const end=Date.now()+60000;
  function tick(){
   const sec=Math.max(0,Math.ceil((end-Date.now())/1000));
   $('rest').textContent=sec?'Rest timer · '+sec+'s':'Rest timer finished';
   if(!sec)clearInterval(timer);
  }
  tick();timer=setInterval(tick,500);
 }
 if(profile)dashboard();else setup();
 return {dashboard,summary,back(){
  if(screen==='work'||screen==='summary'||(screen==='setup'&&profile)){dashboard();return true}
  return false;
 },refresh(){if(screen==='dashboard')dashboard()}};
}
