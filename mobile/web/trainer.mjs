import {say,cancelSpeech} from './voice.mjs';
import {moves} from './engine.mjs';
import {preview} from './art.mjs';

import {goals,levels,routine,feedback,valid,general} from './plans.mjs';
import {wizard} from './wizard.mjs';
import {total as calories,target as budget} from './diary.mjs';
import {chat,resetChat} from './chat.mjs';
import {nutrition} from './nutrition.mjs';
const day=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000};
const $=id=>document.getElementById(id);
const find=id=>moves.find(m=>m.id===id);
const today=()=>new Date().toLocaleDateString();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
export function trainer({records,work,history,browse}){
 const root=$('trainer'),stage=document.querySelector('main');
 let profile,screen,frame,timer,wizardBack,log=[],session;
 try{const a=JSON.parse(localStorage.tempoVotes);if(Array.isArray(a))log=a}catch{}
 function vote(id,liked){
  log=feedback(log,session.focus,id,day(),liked);
  try{localStorage.tempoVotes=JSON.stringify(log)}catch{}
  return log;
 }
 function refreshPlan(){
  if(!session||session.date!==day()){
   session={...routine(profile,log,day()),date:day()};
   try{
    const cache=JSON.parse(localStorage.tempoDay||'null');
    if(cache?.date===day()&&cache.key===JSON.stringify(profile)&&cache.ids.every(find))session.ids=cache.ids;
    localStorage.tempoDay=JSON.stringify({date:day(),key:JSON.stringify(profile),ids:session.ids});
   }catch{}
  }
 }
 try{const saved=JSON.parse(localStorage.tempoProfile);if(saved?.kg>0&&goals[saved.goal])profile=saved}catch{}
 const logo=document.querySelector('main strong').outerHTML;
 function show(page,html){
  cancelSpeech();cancelAnimationFrame(frame);clearInterval(timer);screen=page;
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
 let lastDay=day();
 function checkDay(){
  if(document.hidden||lastDay===day())return;
  lastDay=day();resetChat();
  if(screen==='dashboard')dashboard();
  if(screen==='food')mealsPage();
  if(screen==='chat')coachPage();
 }
 document.addEventListener('visibilitychange',checkDay);
 setInterval(checkDay,30000);
 function setup(){
  show('setup','');
  wizardBack=wizard(root,logo,profile,p=>{
   resetChat();profile=p;session=null;
   try{localStorage.tempoProfile=JSON.stringify(profile)}catch{}
   dashboard();
  },dashboard);
 }
 function mealsPage(){
  refreshPlan();
  show('food','<header>'+logo+'<button id="edit">Edit profile ↗</button></header><div class="tabs"><button id="training">Workout</button><button class="on">Nutrition</button><button id="askCoach">AI Coach</button></div><div id="food"></div>');
  $('askCoach').onclick=coachPage;$('training').onclick=dashboard;$('edit').onclick=setup;
  nutrition($('food'),profile,log,day(),vote);
 }
 function plan(){
  const done=records().filter(r=>r.date===today()&&r.count>0);
  refreshPlan();const list=session.ids.map(find);
  const progress=m=>{
   const sets=done.filter(r=>r.name===m.name);
   return {reps:sets.reduce((n,r)=>n+r.count,0),target:session.sets*session.reps};
  };
  const finished=m=>progress(m).reps>=progress(m).target;
  return {done,list,finished,progress,perSet:session.reps,next:list.find(m=>!finished(m))};
 }
 function open(m){
  const {list,progress}=plan();
  let target;
  if(list.includes(m)){
   const {target:total,reps}=progress(m);
   target=Math.min(session.reps,total>reps?total-reps:session.reps);
  }
  show('work','');work(m,target)
 }
 function coachPage(){
  show('chat','<header>'+logo+'<button id="backHome">Dashboard</button></header><div class="tabs"><button id="training">Workout</button><button id="nutrition">Nutrition</button><button class="on">AI Coach</button></div><div id="conversation"></div>');
  $('training').onclick=$('backHome').onclick=dashboard;
  $('nutrition').onclick=mealsPage;
  chat($('conversation'),profile,plan(),day());
 }
 function dashboard(){
  const {done,list,finished,progress,next}=plan(),focus=goals[session.focus],name=session.title;
  const total=done.reduce((n,r)=>n+r.count,0);
  const seconds=done.reduce((n,r)=>{const [m,s]=r.time.split(':').map(Number);return n+m*60+s},0);
  const duration=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  const current=next||list[0];
  const reps=list.reduce((sum,m)=>sum+Math.min(progress(m).reps,progress(m).target),0);
  const goal=list.length*session.sets*session.reps;
  const percent=Math.round(100*reps/goal);
  const used=calories(day()),limit=general(profile)?0:budget(profile);
  const week=Array.from({length:7},(_,i)=>{
   const date=new Date();date.setDate(date.getDate()-6+i);
   return [date.toLocaleDateString('en-US',{weekday:'short'}),records().filter(r=>r.date===date.toLocaleDateString()).reduce((s,r)=>s+r.count,0)];
  });
  const peak=Math.max(1,...week.map(([,n])=>n));
  const equipment=session.db?'Dumbbells':'Bodyweight';
  show('dashboard','<header>'+logo+'<button id="edit">'+profile.kg+' kg &nbsp; · &nbsp; Edit ↗</button></header>'+
   '<div class="tabs"><button class="on">Workout</button><button id="nutrition">Nutrition</button><button id="askCoach">AI Coach</button></div>'+
   '<div class="intro"><small>'+new Date().toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'}).toUpperCase()+'</small><h1>Today’s training</h1></div>'+
   '<section class="feature"><canvas id="demo"></canvas><div><small>'+focus.toUpperCase()+'</small><h2>'+name+'</h2><p>'+equipment+' · '+list.length+' moves</p>'+
   '<div class="ticks">'+list.map(m=>'<i class="'+(finished(m)?'done':'')+'"></i>').join('')+'</div><button id="train" class="primary">'+(next?(list.some(m=>progress(m).reps)?'Continue':'Start workout'):'Repeat workout')+' →</button></div></section>'+
   '<section class="totals">'+[[done.length,'SETS'],[total,'REPS'],[duration,'SET TIME']].map(([v,k])=>'<div><b>'+v+'</b><small>'+k+'</small></div>').join('')+'</section>'+
   `<section class="insights">
    <div><small>PLAN · ${percent}%</small><h3>${reps} / ${goal} reps</h3><div class="meter"><i style="width:${percent}%"></i></div></div>
    <button id="fuel"><small>FOOD LOG ↗</small><h3>${used} kcal</h3>${limit?Math.abs(limit-used)+(used>limit?' over':' left'):'＋ Add food'}</button>
    <div class="weekly"><small>LAST 7 DAYS · ${week.reduce((s,[,n])=>s+n,0)} REPS</small>
    <div>${week.map(([label,n])=>`<span>${n}<i style="height:${3+32*n/peak}px"></i>${label}</span>`).join('')}</div></div></section>`+
   '<section class="coachTip"><small>'+ (general(profile)?'GENERAL GUIDANCE':levels[profile.level].toUpperCase())+' · '+session.sets+' × '+session.reps+' REPS</small><p>'+(general(profile)?'General examples only. Review suitability with a qualified professional before training.':'Start with a comfortable range. Take breaks between sets and stop if you feel pain.')+'</p></section>'+
   '<div class="planTitle"><h3>'+(next?'Your plan':'Plan complete ✓')+'</h3><button id="all">All exercises ↗</button></div>'+
   '<section id="queue">'+list.map((m,i)=>'<button class="'+(m===next?'current':'')+'" data-move="'+m.id+'"><i>'+(finished(m)?'✓':'0'+(i+1))+'</i><span>'+m.name+'<p>'+m.group+' · '+m.view+' view · '+progress(m).reps+'/'+progress(m).target+' reps'+'</p></span><b>›</b></button>').join('')+'</section>'+
   '<nav><button id="recent">Set history ↗</button><button id="free">Free training →</button></nav>');
  $('askCoach').onclick=coachPage;
  $('fuel').onclick=$('nutrition').onclick=mealsPage;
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
  if(r.tracking){
   const detail=document.createElement('p');
   detail.textContent=r.tracking.model.toUpperCase()+' · Tracked frames '+r.tracking.clear+'% · Tracking gaps '+r.tracking.gaps;
   root.querySelector('.recap').append(detail);
  }
  const performed=moves.find(m=>m.name===r.name);
  if(performed&&r.count){
   const rating=document.createElement('div');
   rating.className='rating';
   rating.innerHTML='<p>Include this move again?</p><button>Yes</button><button>Less often</button>';
   [...rating.querySelectorAll('button')].forEach((b,i)=>b.onclick=()=>{
    vote(performed.id,i===0);rating.textContent='Saved for future workouts';
   });
   $('continue').before(rating);
  }
  $('backHome').onclick=dashboard;$('continue').onclick=()=>next?open(next):dashboard();
  if(repeat)$('repeat').textContent=alternative?'Skip to '+alternative.name:'Back to dashboard';
  $('repeat').onclick=()=>repeat?(alternative?open(alternative):dashboard()):open();
  say(r.count?'Set complete. '+r.count+' reps. Rest timer started.':'No reps recorded.',true);
  const end=Date.now()+60000;
  function tick(){
   const sec=Math.max(0,Math.ceil((end-Date.now())/1000));
   $('rest').textContent=sec?'Rest timer · '+sec+'s':'Rest timer finished';
   if(!sec){clearInterval(timer);say('Rest timer finished.',true)}
  }
  tick();timer=setInterval(tick,500);
 }
 if(valid(profile))dashboard();else setup();
 return {dashboard,summary,back(){
  if(screen==='setup'&&wizardBack())return true;
  if(screen==='chat'||screen==='food'||screen==='work'||screen==='summary'||(screen==='setup'&&valid(profile))){dashboard();return true}
  return false;
 },refresh(){if(screen==='dashboard')dashboard()}};
}
