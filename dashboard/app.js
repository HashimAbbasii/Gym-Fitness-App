'use strict';
const $=id=>document.getElementById(id), video=document.querySelector('video');
const lime='#ceff54',violet='#c1a5ff', names={curl:'Bicep curls',squat:'Squats',situp:'Sit-ups',pushup:'Push-ups'};
const time=s=>s>=60?'01:00':'00:'+String(Math.floor(s||0)).padStart(2,'0');
const deg=x=>x===''?'–':Math.round(x)+'°';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let speedMode=false,session,currentURL,version=0,overlay=true,spoken=false,lastCue=-10,lastFrame=-1,key;
const set=(id,text)=>{if($(id).textContent!==String(text)) $(id).textContent=text};
for(let i=0;i<6;i++){
  const bar=document.createElement('b');bar.style.animationDelay=(-i*.29)+'s';$('wave').append(bar);
}
async function json(res){
  const result=await res.json();
  if(!res.ok)throw Error(result.error||'Analysis unavailable');
  return result;
}
async function sample(){
  const name=$('sample').value;
  if(name==='custom')return;
  const id=++version;
  try{
    set('alert','');
    const [data,blob]=await Promise.all([fetch('/data/'+name).then(json),fetch('/video/'+name).then(r=>r.blob())]);
    if(id===version) load(data,blob);
  }catch(e){set('alert',e.message)}
}
function load(data,blob){
  video.pause();if(currentURL)URL.revokeObjectURL(currentURL);
  currentURL=URL.createObjectURL(blob);
  session=data;lastFrame=-1;lastCue=-10;
  if($('sample').value!=='custom')$('sample').querySelector('[value=custom]')?.remove();
  document.querySelector('.muted').style.visibility='visible';
  speedMode=false;set('mode','Rep speed ↗');
  const q=data.quality,p=data.performance;
  key=q.estimated?'shoulder_height':q.source;
  set('chartTitle',q.estimated?'Shoulder height':key[0].toUpperCase()+key.slice(1)+' angle');
  set('exercise',names[q.exercise]);set('total','OF '+q.reps+(q.estimated?' EST.':' REPS'));
  set('full',q.reps+(q.estimated?'*':''));set('partial',q.partial??'–');
  const speeds=p.reps.filter(r=>r.metrics).map(r=>r.metrics.speed_deg_s);
  set('speed',speeds.length?Math.round(speeds.reduce((a,b)=>a+b)/speeds.length)+'°/s':'–');
  const t=p.trend;
  $('mode').hidden=!speeds.length;
  set('trend',q.estimated?'* Shoulder estimate · Knees out of view':t.status==='possible_fatigue'?
    '↘  '+t.slowdown_pct+'% slower · Possible fatigue':t.status==='no_sustained_slowdown'?
    'No sustained slowdown detected':t.reason==='need_five_complete_reps'?'Speed trend needs 5 full reps':'Speed trend unavailable · Check visibility and range');
  video.src=currentURL;video.playbackRate=1;set('rate','1×');
  video.onloadedmetadata=()=>{
    $('stage').classList.toggle('portrait',video.videoHeight>video.videoWidth);
    set('duration',time(video.duration));lastFrame=-1;
    if(!reduced)video.play().catch(()=>set('play','▶'));
  };
  video.onerror=()=>set('alert','Video format unavailable. Use an H.264 MP4.');
}
function canvas(id){
  const el=$(id),w=el.clientWidth,h=el.clientHeight,d=Math.min(2,devicePixelRatio);
  if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}
  const c=el.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);return [c,w,h]
}
const links=[[11,12],[23,24],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,25],[24,26],[25,27],[26,28],[27,31],[28,32]];
function skeleton(idx,row){
  const [c,w,h]=canvas('pose');if(!overlay)return;
  const scale=Math.min(w/video.videoWidth,h/video.videoHeight);
  const W=video.videoWidth*scale,H=video.videoHeight*scale;
  const points=session.points[idx].map(([x,y,v])=>v>.45&&x>=0&&x<=1&&y>=0&&y<=1?[(w-W)/2+x*W,(h-H)/2+y*H]:null);
  if(!reduced&&key!=='shoulder_height'){
    const joint=({elbow:13,knee:25,hip:23}[key]+Number(row.side==='right'))-11;
    for(let k=1;k<=14&&idx>=k;k++){
      const [x,y,v]=session.points[idx-k][joint];
      if(v<.55||x<0||x>1||y<0||y>1)break;
      c.fillStyle='rgba(206,255,84,'+((15-k)*.036)+')';
      c.beginPath();c.arc((w-W)/2+x*W,(h-H)/2+y*H,5-k*.27,0,7);c.fill();
    }
  }
  c.lineCap='round';c.lineWidth=w<500?2:3;c.strokeStyle=lime;c.shadowColor='#94e800';c.shadowBlur=6;
  for(const [a,b] of links){
    const A=points[a-11],B=points[b-11];if(!A||!B)continue;
    c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke();
  }
  c.shadowBlur=0;
  for(const i of new Set(links.flat())){
    const p=points[i-11];if(!p)continue;
    const focus=i===({elbow:13,knee:25,hip:23}[key]+Number(row.side==='right'));
    c.beginPath();c.arc(...p,focus?6:3.3,0,7);c.fillStyle=focus&&row.feedback==='review'?'#ff755e':'white';c.fill();
    c.strokeStyle='#151820';c.lineWidth=1.4;c.stroke();
    if(focus){
      c.beginPath();c.arc(...p,12+2*Math.sin(video.currentTime*6),0,7);c.strokeStyle=lime;c.stroke();
      const x=Math.max(4,Math.min(w-58,p[0]+15)),y=Math.max(36,p[1]-30);
      c.fillStyle=lime;c.beginPath();c.roundRect(x,y,50,25,6);c.fill();
      c.fillStyle='#151820';c.font='bold 14px DM';c.fillText(deg(row[key]),x+7,y+18);
    }
  }
}
function plot(i){
  const [c,w,h]=canvas('graph'),frames=session.frames;
  if(speedMode){
    const reps=session.performance.reps;
    const max=Math.max(...reps.map(r=>r.metrics?.speed_deg_s||0),1);
    const step=w/reps.length;
    const active=Math.max(0,reps.findLastIndex(r=>r.start<=video.currentTime));
    reps.forEach((r,n)=>{
      const high=(h-32)*(r.metrics?.speed_deg_s||0)/max;
      const bar=Math.min(step*.7,58);
      c.fillStyle=n===active?lime:n<active?violet:'#555062';
      c.beginPath();c.roundRect(step*(n+.5)-bar/2,h-high-20,bar,high,4);c.fill();
      c.font='12px DM';c.textAlign='center';if(step>22)c.fillText(n+1,step*(n+.5),h-3)
    });
    const v=reps[active]?.metrics?.speed_deg_s;
    set('degrees',v?v+'°/s':'–');return;
  }
  const x=n=>w*n/(frames.length-1), y=r=>h-8-Math.max(0,Math.min(1,+r.signal/(session.quality.estimated?1:180)))*(h-16);
  c.strokeStyle='#36383f';c.setLineDash([4,5]);
  for(const level of [.2,.5,.8]){c.beginPath();c.moveTo(0,h*level);c.lineTo(w,h*level);c.stroke()}
  c.setLineDash([]);let start=-1;
  const fill=c.createLinearGradient(0,0,0,h);fill.addColorStop(0,'#b497ff55');fill.addColorStop(1,'#b497ff00');
  for(let n=0;n<=frames.length;n++){
    if(frames[n]&&frames[n].signal!==''){
      if(start<0){start=n;c.beginPath();c.moveTo(x(n),y(frames[n]))}else c.lineTo(x(n),y(frames[n]));
    }else if(start>=0){
      c.strokeStyle=violet;c.lineWidth=2;c.stroke();c.lineTo(x(n-1),h);c.lineTo(x(start),h);c.fillStyle=fill;c.fill();start=-1;
    }
  }
  c.beginPath();c.strokeStyle=lime;c.lineWidth=1;c.moveTo(x(i),0);c.lineTo(x(i),h);c.stroke();
  if(frames[i].signal!==''){c.beginPath();c.arc(x(i),y(frames[i]),5,0,7);c.fillStyle=lime;c.fill()}
}
function tick(){
  requestAnimationFrame(tick);
  if(!session||!video.videoWidth||video.readyState<2)return;
  const t=video.currentTime,ratio=t/video.duration;
  const frames=session.frames;
  let lo=0,hi=frames.length;
  while(lo+1<hi){const m=(lo+hi)>>1;if(+frames[m].seconds<=t)lo=m;else hi=m}
  if(lastFrame===lo)return;lastFrame=lo;
  const row=frames[lo],q=session.quality;
  $('seek').value=ratio*1000;$('seek').style.setProperty('--pct',ratio*100+'%');
  set('clock',time(t)+' / '+time(video.duration));
  if(Number(row.reps)>Number($('reps').textContent)&&!reduced&&!video.paused){
    const hit=document.createElement('div');hit.className='hit';hit.textContent='+1 REP';
    $('stage').append(hit);hit.onanimationend=()=>hit.remove();
    document.querySelector('.ring').animate([{filter:'drop-shadow(0 0 16px #ceff5480)'},{filter:'none'}],{duration:850});
  }
  if($('reps').textContent!==row.reps&&!reduced)$('reps').animate([{transform:'scale(1.3)',color:lime},{transform:'scale(1)'}],{duration:420});
  set('reps',row.reps);$('arc').style.strokeDashoffset=100-100*row.reps/Math.max(q.reps,1);
  for(const k of ['elbow','hip','knee'])set(k,deg(row[k]));
  set('degrees',q.estimated?(row.signal===''?'–':(+row.signal).toFixed(2)):deg(row.signal));
  const lost=row.signal==='', warn=row.feedback==='review';
  const cue=lost?'Movement out of view':q.estimated?'Keep knees and ankles visible':row.message||'Tracking '+key+' movement';
  set('cue',cue);$('cue').style.color=warn?'#ffad93':'';
  set('caption',lost?'Reposition the camera for a clear view':q.estimated?'Counting from shoulder height':warn?'Review this movement before adding weight':row.phase==='BENT'?'Bent phase · '+key+' tracking':row.phase==='OPEN'?'Open phase · '+key+' tracking':'Waiting for a full repetition');
  if(spoken&&!video.paused&&!video.seeking&&(warn||lost)&&t-lastCue>5){
    const u=new SpeechSynthesisUtterance(cue);u.lang='en-US';speechSynthesis.speak(u);lastCue=t;
  }
  skeleton(lo,row);plot(lo);
}
video.onplay=()=>{set('play','Ⅱ');set('status','PLAYING')};
video.onpause=()=>{set('play','▶');set('status','PAUSED')};
video.onended=()=>{set('status','FINISHED');lastFrame=-1};
video.onseeking=()=>{lastCue=-10;lastFrame=-1};
$('play').onclick=()=>video.paused?video.play():video.pause();
$('back').onclick=()=>{video.currentTime=0;video.play()};
$('rate').onclick=()=>{video.playbackRate=video.playbackRate===1?.5:video.playbackRate===.5?.25:1;set('rate',video.playbackRate+'×')};
$('expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('stage').requestFullscreen();
$('toggle').onclick=()=>{$('toggle').setAttribute('aria-pressed',overlay=!overlay);lastFrame=-1};
$('voice').onclick=()=>{
  if(!('speechSynthesis' in window))return set('alert','Speech unavailable in this browser');
  spoken=!spoken;$('voice').setAttribute('aria-pressed',spoken);set('voice',spoken?'Voice on':'Voice off');
  speechSynthesis.cancel();if(spoken)speechSynthesis.speak(new SpeechSynthesisUtterance('Voice coaching on'));
};
$('mode').onclick=()=>{
  speedMode=!speedMode;
  set('mode',speedMode?'Angle ↗':'Rep speed ↗');
  set('chartTitle',speedMode?'Rep speed':key[0].toUpperCase()+key.slice(1)+' angle');
  document.querySelector('.muted').style.visibility=speedMode?'hidden':'visible';
  lastFrame=-1;
  if(!reduced)$('graph').animate([{transform:'scaleY(.12)',opacity:.3},{transform:'scaleY(1)',opacity:1}],{duration:460,easing:'ease-out'});
};
$('graph').onclick=e=>{
  const f=e.offsetX/$('graph').clientWidth;
  if(speedMode){
    const reps=session.performance.reps;
    video.currentTime=reps[Math.min(reps.length-1,Math.floor(f*reps.length))].start;
  }else video.currentTime=video.duration*f;
};
$('seek').oninput=e=>video.currentTime=video.duration*e.target.value/1000;
$('sample').onchange=sample;
new ResizeObserver(()=>lastFrame=-1).observe($('stage'));
$('overview').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
function modal(title){
  video.pause();set('heading',title);$('content').replaceChildren();$('modal').showModal();
}
document.querySelector('.close').onclick=()=>$('modal').close();
$('details').onclick=$('more').onclick=()=>{
  if(!session)return;
  modal('Rep breakdown');
  const cycles=session.quality.cycles;
  let rep=0;
  for(const cycle of cycles){
    const btn=document.createElement('button');btn.className='row';
    const full=cycle.status==='complete',speed=full?session.performance.reps[rep++]?.metrics?.speed_deg_s:null;
    const title=full?(session.quality.estimated?'Estimate ':'Rep ')+rep:cycle.status.replace('_',' ');
    btn.textContent='▶  '+title+'   ·   '+cycle.start.toFixed(1)+'s   ·   '+(speed?speed+'°/s':'Speed unavailable');
    btn.onclick=()=>{$('modal').close();video.currentTime=cycle.start;video.play()};
    $('content').append(btn);
  }
  if(!cycles.length)set('content','No cycles tracked for this clip.');
};
$('upload').onclick=()=>{
  modal('Analyze a workout');$('content').append($('form').content.cloneNode(true));
  const form=document.querySelector('form');
  form.onsubmit=async e=>{
    e.preventDefault();const file=form.querySelector('input').files[0];
    if(file.size>80*1024**2)return set('progress','Select a video below 80 MB.');
    const submit=form.querySelector('button');submit.disabled=true;submit.classList.add('loading');
    set('progress','Analyzing movement on your PC…');
    try{
      const result=await json(await fetch('/analyze/'+$('kind').value,{method:'POST',body:file}));
      if(!form.isConnected||!$('modal').open)return;
      ++version;$('modal').close();
      $('sample').querySelector('[value=custom]')?.remove();
      $('sample').add(new Option(file.name,'custom',true,true));set('alert','');load(result,file);
    }catch(err){form.querySelector('#progress').textContent=err.message}
    finally{submit.disabled=false;submit.classList.remove('loading')}
  };
};
tick();sample();
