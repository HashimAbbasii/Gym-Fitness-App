import {PressCounter,benchView} from './bench.mjs';
import {liveSwitch,liveCoach,say} from './voice.mjs';
import {trainer} from './trainer.mjs';
import {Subject} from './subject.mjs';
let subject,steady,report;
const frame=document.createElement('canvas'),pixels=frame.getContext('2d',{alpha:false});
const bench=()=>move.id==='bench';
function modelName(){return bench()&&localStorage.tempoBenchModel==='full'?'full':'lite'}
import {library} from './picker.mjs';
import {moves,readPose,SetTracker} from './engine.mjs';
import {preview,overlay} from './art.mjs';
const $=id=>document.getElementById(id),video=document.querySelector('video'),canvas=document.querySelector('canvas'),dialog=document.querySelector('dialog');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value};
let move=moves[0],detector,stream,front=true,mode='idle',tracker,origin,epoch=0,lastVideo=-1,lastDraw=0,lastTick=-1,records=[];
try{records=JSON.parse(localStorage.tempo||'[]')}catch{}
for(let i=0;i<6;i++){
 const bar=document.createElement('b');bar.style.animationDelay=-i*.29+'s';$('wave').append(bar)
}
const spokenCoach=liveCoach(text=>say(text,true));
liveSwitch($('voiceLive'));
let goal=12;
function target(n,persist=true){
 goal=Math.max(1,Math.min(99,n));text('goal',goal);
 text('repLabel','REPS / '+goal);
 if(persist&&mode==='idle'){try{localStorage.setItem('target-'+move.id,goal)}catch{}}
 $('less').disabled=goal===1;$('more').disabled=goal===99;
}
$('less').onclick=()=>target(goal-1);
$('more').onclick=()=>target(goal+1);
function cycle(delta){
 if(mode==='idle')pick(moves[(moves.indexOf(move)+delta+moves.length)%moves.length]);
}
$('prev').onclick=()=>cycle(-1);
$('next').onclick=()=>cycle(1);
let swipe;
$('hero').addEventListener('touchstart',e=>{swipe=e.touches[0]},{passive:true});
$('hero').addEventListener('touchend',e=>{
 const end=e.changedTouches[0];
 if(swipe&&Math.abs(end.clientX-swipe.clientX)>Math.max(55,2*Math.abs(end.clientY-swipe.clientY)))
  cycle(end.clientX<swipe.clientX?1:-1);
 swipe=null;
});
$('poseMode').onclick=()=>{
 localStorage.tempoBenchModel=modelName()==='lite'?'full':'lite';
 text('poseMode','Model · '+modelName().toUpperCase());
};
function pick(m){
 if(mode==='idle'&&!reduced){
  for(const el of [canvas,$('headingMove')])el.animate([{opacity:.3,transform:'translateX(9px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
 }
 text('dots',String(moves.indexOf(m)+1).padStart(2,'0')+' / '+moves.length);
 try{localStorage.tempoMove=m.id}catch{}
 const changed=m!==move;move=m;
 if(changed||!$('title').textContent){try{target(Number(localStorage.getItem('target-'+m.id))||12)}catch{target(12)}}
 $('title').classList.toggle('long',m.name.length>17);text('title',m.name);text('group',m.group.toUpperCase()+'  /  '+m.view.toUpperCase()+' VIEW'+(m.beta?'  ·  BETA':''));
 text('hint',m.cue);text('joint',({13:'ELBOW',11:'SHOULDER',23:'HIP',25:'KNEE'})[m.ids[1]]);
 $('poseMode').hidden=!bench();
 text('poseMode','Model · '+modelName().toUpperCase());
 text('message',bench()?'Place phone diagonally beside bench. Leave space above the bar.':'Position your phone for a '+m.view.toLowerCase()+' view');
 text('count','00');text('angle','—');text('time','00:00');
}
function sheet(title){
 text('heading',title);$('list').replaceChildren();dialog.showModal()
}
function item(title,meta,action,active=false){
 const row=document.createElement(action?'button':'div');
 row.className='item'+(active?' selected':'');
 for(const [tag,value] of [['span',title],['small',meta]]){
  const el=document.createElement(tag);el.textContent=value;row.append(el)
 }
 if(action)row.onclick=action;$('list').append(row)
}
$('close').onclick=()=>dialog.close();
$('library').onclick=$('choose').onclick=()=>{
 sheet('Exercise library');library(dialog,move,pick)
};
$('history').onclick=()=>{
 sheet('Recent sets');
 if(!records.length)item('No completed sets yet','');
 for(const r of records)item(r.name+' · '+r.count+(r.goal?'/'+r.goal:'')+' reps',r.time+' · '+r.date);
 if(records.length)item('Clear local history','Delete',()=>{if(confirm('Delete saved sets?')){records=[];localStorage.removeItem('tempo');dialog.close();coach.refresh()}})
};
function progress(n){
 const percent=Math.min(100,n/goal*100);
 $('arc').style.strokeDashoffset=100-percent;
 text('percent',Math.floor(percent)+'%');
 document.documentElement.style.setProperty('--progress',percent+'%');
}
function state(next){
 mode=next;document.body.dataset.mode=next;
 $('poseMode').hidden=!bench()||next!=='idle';
 $('framing').hidden=true;$('status').classList.toggle('warning',next==='ready'&&bench());
 if(next==='loading'){
  progress(0);
 }
 if(next!=='ready')text('timer','');
 for(const id of ['choose','history','library','home','selfie','rear'])$(id).disabled=next!=='idle';
 $('start').classList.toggle('stop',next==='live');
 text('start',({idle:'Start camera  →',live:'Finish set  ■',loading:'Cancel',ready:'Cancel'})[next]);
 text('status',({idle:'●  PREVIEW',live:'●  LIVE',loading:'●  LOADING',ready:'●  GET READY'})[next])
}
function stop(save=false){
 epoch++;video.srcObject?.getTracks().forEach(track=>track.stop());video.srcObject=null;
 stream=null;
 let result;
 if(save&&mode==='live'){
  const r={goal,name:move.name,count:tracker.events.length,time:$('time').textContent,date:new Date().toLocaleDateString()};
  if(bench()&&report.frames){
   r.tracking={model:modelName(),clear:Math.round(report.good*100/report.frames),gaps:report.gaps};
  }
  result=r;
  if(r.count){records.unshift(r);records.length=Math.min(records.length,100)}
  try{localStorage.tempo=JSON.stringify(records)}catch{}
  text('message','Set complete · '+r.count+' reps in '+r.time)
 }else text('message','Camera stopped');
 frame.width=0;frame.height=0;state('idle');text('angle','—');lastDraw=0;
 if(result)coach.summary(result);else window.TempoVoice?.silence();
}
window.releaseCamera=()=>{if(mode!=='idle')stop()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)window.releaseCamera()});
window.onpagehide=window.releaseCamera;
function lens(isFront){
 front=isFront;
 $('selfie').setAttribute('aria-pressed',String(front));
 $('rear').setAttribute('aria-pressed',String(!front));
 try{localStorage.tempoLens=front?'front':'back'}catch{}
}
$('selfie').onclick=()=>lens(true);
$('rear').onclick=()=>lens(false);
try{lens(localStorage.tempoLens!=='back')}catch{}
async function model(name){
 const {FilesetResolver,PoseLandmarker}=await import('./vision_bundle.mjs');
 const wasm=await FilesetResolver.forVisionTasks(new URL('./wasm',location.href).href);
 return PoseLandmarker.createFromOptions(wasm,{baseOptions:{modelAssetPath:new URL(name==='full'?'./pose-full.task':'./pose.task',location.href).href},runningMode:'VIDEO',numPoses:2})
}
let loading,loadedName;
async function start(){
 const id=++epoch;state('loading');pick(move);text('message','Preparing on-device tracking…');
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw Error('Camera unavailable. Update Android System WebView.');
  const name=modelName();
  if(loadedName!==name){
   const previous=loading;
   loadedName=name;
   loading=(async()=>{if(previous)(await previous.catch(()=>null))?.close();return model(name)})();
  }
  try{detector=await loading}catch(error){if(id===epoch)loadedName=null;throw error}
  if(id!==epoch)return;
  const camera=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:front?{ideal:'user'}:{exact:'environment'},width:{ideal:720},height:{ideal:1280}}});
  if(id!==epoch){camera.getTracks().forEach(track=>track.stop());return}
  stream=camera;const track=camera.getVideoTracks()[0];
  track.onended=()=>{if(id===epoch)stop()};
  const actual=track.getSettings().facingMode;
  if(actual&&actual!==(front?'user':'environment'))throw Error('Selected camera unavailable. Try the other lens.');
  video.classList.toggle('mirror',front);video.srcObject=stream;await video.play();
  if(id!==epoch)return;
  origin=performance.now()+3000;tracker=bench()?new PressCounter():new SetTracker(move);
  subject=new Subject(bench());steady=null;report={frames:0,good:0,gaps:0,lastGood:null};
  lastVideo=-1;state('ready');
  if(bench())spokenCoach.start(performance.now(),'Show the full pressing arm. Wait for green.');
  else say('Get ready. '+goal+' reps.',true)
 }catch(e){
  if(id!==epoch)return;
  stop();text('message',e.name==='NotAllowedError'?'Allow camera in Android settings, then retry.':['NotFoundError','OverconstrainedError'].includes(e.name)?'No camera found. Try the other lens.':e.message);
  console.error(e)
 }
}
$('start').onclick=()=>mode==='idle'?start():stop(mode==='live');
function hit(){
 const reps=tracker.events.length;
 spokenCoach.rep(performance.now(),reps,goal);
 progress(reps);
 if(!reduced)$('count').animate([{transform:'scale(1.3)'},{transform:'scale(1)'}],280);
 text('count',String(tracker.events.length).padStart(2,'0'));
 if(reduced)return;
 const b=$('burst');text('burst',reps===goal?'TARGET HIT':'+1 REP');
 b.animate([{opacity:0,transform:'translateY(30px) scale(.5)'},{opacity:1,offset:.2},{opacity:1,offset:.65},{opacity:0,transform:'translateY(-44px) scale(1.2)'}],{duration:950,fill:'forwards'});
 $('count').animate([{transform:'scale(1.65)'},{transform:'scale(1)'}],{duration:440});
 $('hero').animate([{boxShadow:'inset 0 0 42px #ceff5470'},{boxShadow:'none'}],{duration:600})
}
function draw(t){
 requestAnimationFrame(draw);
 if($('trainer').hidden===false||dialog.open||document.hidden||t-lastDraw<33)return;
 lastDraw=t;
 if(mode==='idle'||mode==='loading'){preview(canvas,reduced?1:t/1000,move.id);return}
 if(mode==='ready'&&!bench()){
  if(t<origin){
   const tick=String(Math.ceil((origin-t)/1000));
   if($('timer').textContent!==tick){
    text('timer',tick);
    if(!reduced)$('timer').animate([{transform:'scale(1.4)',opacity:0},{transform:'scale(1)',opacity:1}],280);
   }
   text('message','Starting in '+Math.ceil((origin-t)/1000)+' · '+move.view+' view');stageClear();return}
  state('live');spokenCoach.start(t,move.cue||move.name)
 }
 const seconds=mode==='ready'?0:Math.max(0,Math.floor((t-origin)/1000));
 text('time',[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':'));
 if(video.readyState<2||lastVideo===video.currentTime)return;
 lastVideo=video.currentTime;
 try{
  lastTick=Math.max(lastTick+1,Math.floor(t));
  // Draw the exact same image used for the bench landmarks.
  if(bench()){
   const ratio=Math.min(1,960/Math.max(video.videoWidth,video.videoHeight));
   const w=Math.round(video.videoWidth*ratio),h=Math.round(video.videoHeight*ratio);
   if(frame.width!==w||frame.height!==h){frame.width=w;frame.height=h;tracker.reset();steady=null}
   pixels.drawImage(video,0,0,w,h);
  }
  const poses=detector.detectForVideo(bench()?frame:video,lastTick).landmarks;
  const pts=subject.select(t,poses,video.videoWidth,video.videoHeight);
  if(subject.changed)tracker.reset();
  if(bench()){
   const {arms,chosen,visible,issue}=benchView(pts,frame.width,frame.height,tracker.side);
   if(chosen)tracker.side=chosen.side;
   const select=subject.lost||poses.length>1&&!subject.locked;
   const prompt=select?'Tap your shoulder to select yourself.':issue;
   const ok=!!chosen&&!select;
   overlay(canvas,video,visible,chosen?13+chosen.side:null,front,t/1000,frame);
   text('angle',chosen?.angle!=null?Math.round(chosen.angle)+'°':'—');
   if(mode==='ready'){
    if(!ok||subject.changed||chosen.score<.48){steady=null;tracker.reset()}
    else steady??=t;
    if(steady!=null&&t-steady>=550){
     origin=t;state('live');spokenCoach.start(t,'Arm detected. Start when ready.');
    }else{
     // Retain the initial arm height, but never award a rep in setup.
     if(steady!=null){tracker.step(t,arms);tracker.events.length=0}
     text('status','CHECK FRAME');
     $('framing').hidden=false;text('framing',prompt||'Hold steady…');
     text('message',prompt||'Checking your arm position…');
     spokenCoach.observe(t,prompt);return;
    }
   }
   report.frames++;
   if(ok){
    if(report.lastGood!=null&&t-report.lastGood>450)report.gaps++;
    report.lastGood=t;report.good++;
   }
   if(tracker.step(t,select?[]:arms))hit();
   $('status').classList.toggle('warning',!!prompt);
   text('status',!ok?'PAUSED':issue?'CHECK VIEW':'● TRACKING');
   $('framing').hidden=!prompt;
   text('framing',prompt);
   text('message',prompt||'Arm visible · '+(tracker.phase==='active'?'Watching for the return':'Tracking your press'));
   spokenCoach.observe(t,prompt);
   return;
  }
  const p=readPose(pts,move,video.videoWidth,video.videoHeight,tracker.side);
  if(tracker.step(t,p))hit();
  overlay(canvas,video,pts,p?move.ids[1]+p.side:null,front,t/1000);
  text('status',subject.lost?'PAUSED':tracker.kind?tracker.kind+' EST.':tracker.height!=null?'HIP EST.':tracker.estimate?'●  TORSO EST.':subject.locked?'●  LOCKED':'●  LIVE');
  text('angle',p?.angle!=null?Math.round(p.angle)+'°':'—');
  const missing=move.ids.filter(i=>![i,i+1].some(j=>pts?.[j]?.visibility>.55&&pts[j].x>0&&pts[j].x<1&&pts[j].y>0&&pts[j].y<1));
  const jointNames={11:'shoulder',13:'elbow',15:'wrist',23:'hip',25:'knee',27:'ankle'};
  const lost=missing.length?'Show your '+missing.map(i=>jointNames[i]).join(', '):'Move into a clearer '+move.view.toLowerCase()+' view';
  spokenCoach.observe(t,subject.lost?'Tap your shoulder to resume':!p?lost:
   poses.length>1&&!subject.locked?'Tap your shoulder to select yourself':
   tracker.phase==='ready'?'Show the starting position':tracker.phase==='active'?'Return to your starting position':'');
  text('message',subject.lost?'Tap your shoulder to resume':!p?'Tracking paused · '+lost:tracker.phase==='ready'?'Show the starting position':tracker.phase==='active'?'Return to your starting position':poses.length>1&&!subject.locked?'Tap your shoulder to select yourself':move.cue)
 }catch(e){stop();text('message','Tracking interrupted. Restart camera.');console.error(e)}
}
function stageClear(){canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height)}
try{move=moves.find(m=>m.id===localStorage.tempoMove)||move}catch{}
pick(move);requestAnimationFrame(draw);

// Invert the same contain transform used by the skeleton overlay.
$('hero').addEventListener('click',e=>{
 if((mode!=='live'&&!(mode==='ready'&&bench()))||!video.videoWidth||e.target.closest('button'))return;
 const r=canvas.getBoundingClientRect();
 const scale=Math.min(r.width/video.videoWidth,r.height/video.videoHeight);
 const x=.5+(e.clientX-r.left-r.width/2)/(scale*video.videoWidth);
 const y=.5+(e.clientY-r.top-r.height/2)/(scale*video.videoHeight);
 if(x>=0&&x<=1&&y>=0&&y<=1)subject.aim(front?1-x:x,y);
});

const coach=trainer({
 records:()=>records,
 work:(m,n)=>{pick(m||move);if(n)target(n,false)},
 history:()=>$('history').onclick(),
 browse:open=>{sheet('Exercise library');library(dialog,move,open)}
});
$('home').onclick=coach.dashboard;
window.tempoBack=()=>{
 if(dialog.open){dialog.close();return true}
 if(mode!=='idle'){stop(mode==='live');return true}
 return coach.back();
};
