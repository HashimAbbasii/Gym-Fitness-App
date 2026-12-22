const enabled=key=>localStorage[key]==='yes';
const female=()=>localStorage.tempoSpeaker!=='male';
const native=()=>window.TempoVoice;
export function say(text,live=false){
 if(!document.hidden&&enabled(live?'tempoLive':'tempoRead')){
  const voice=native();
  if((localStorage.tempoSpeaker||'device')==='device'&&voice?.deviceSpeak)
   voice.deviceSpeak(text,Number(localStorage.tempoRate||.95));
  else voice?.speak(text,female());
 }
}
export function cancelSpeech(){
 native()?.cancel();
 window.voiceEvent=null;
}
export function liveSwitch(button){
 function paint(){
  const on=enabled('tempoLive');
  button.textContent=on?'Voice on':'Voice off';
  button.setAttribute('aria-pressed',String(on));
 }
 button.onclick=()=>{
  localStorage.tempoLive=enabled('tempoLive')?'no':'yes';
  paint();native()?.silence();say('Live coaching on.',true);
 };
 button.refresh=paint;paint();
}
export function voicePanel(root,form){
 const panel=document.createElement('section');
 panel.className='voicePanel';
 panel.innerHTML=`<small>OFFLINE VOICE</small>
 <button data-voice="device" id="deviceVoice">Phone voice</button>
 <label>Phone voice speed <select id="voiceRate"><option value="0.85">Relaxed</option><option value="0.95">Natural</option><option value="1.1">Quick</option></select></label>
 <div class="speakers"><button data-voice="female">Female</button><button data-voice="male">Male</button><button id="quiet">Stop audio</button></div>
 <div class="voiceChecks"><label><input type="checkbox" id="tempoRead"> Read replies</label><label><input type="checkbox" id="tempoLive"> Live coaching</label></div>
 <label>Microphone language <select id="spoken"><option value="en">English</option><option value="ur">Urdu → English</option></select></label>
 <p>Tap a voice to preview. Tap the mic to talk for up to 12 seconds. Tap again to send. Urdu translation is experimental. Uses installed offline English speech. Female and Male use built-in voices.</p>`;
 root.querySelector('.intro').after(panel);
 const $=id=>root.querySelector('#'+id);
 const speakers=panel.querySelectorAll('[data-voice]');
 const refresh=()=>{
  for(const b of speakers)b.setAttribute('aria-pressed',String(b.dataset.voice===(localStorage.tempoSpeaker||'device')));
  for(const key of ['tempoRead','tempoLive'])$(key).checked=enabled(key);
  document.getElementById('voiceLive')?.refresh();
 };
 for(const key of ['tempoRead','tempoLive'])$(key).onchange=e=>{
  localStorage[key]=e.target.checked?'yes':'no';native()?.silence();refresh();
 };
 for(const b of speakers)b.onclick=()=>{
  localStorage.tempoSpeaker=b.dataset.voice;localStorage.tempoRead='yes';refresh();
  say('Hi, I am Tempo. Ready for your next set?');
 };
 refresh();
 $('deviceVoice').textContent=native()?.deviceReady?.()?'Phone voice · Offline':'Phone voice · Built-in fallback';
 $('voiceRate').value=localStorage.tempoRate||'0.95';
 $('voiceRate').onchange=e=>{localStorage.tempoRate=e.target.value;$('deviceVoice').click()};
 $('spoken').value=localStorage.tempoLang||'en';
 $('spoken').onchange=e=>localStorage.tempoLang=e.target.value;
 $('quiet').onclick=()=>native()?.silence();
 const mic=$('talk'),status=$('listenStatus'),input=form.elements[0];
 let phase='idle';
 function state(value,message){
  phase=value;
  const busy=value!=='idle';
  mic.classList.toggle('listening',value==='listening');
  mic.textContent=value==='listening'?'Send audio':busy?'…':'Mic';
  status.textContent=message;status.hidden=!message;
  for(const el of [...root.querySelectorAll('.prompts button,.voicePanel button,.voicePanel select'),...form.elements]){
   el.disabled=el===mic?busy&&value!=='listening':busy;
  }
 }
 window.voiceEvent=(kind,text)=>{
  if(!form.isConnected)return;
  if(kind==='audioError'){status.hidden=false;status.textContent=text;return}
  if(phase==='idle')return;
  if(kind==='listening')state(kind,'Listening · tap Send audio to finish');
  if(kind==='processing')state(kind,'Transcribing on this phone…');
  if(kind==='error')state('idle',text);
  if(kind==='text'){
   state('idle','');input.value=text.slice(0,500);
   localStorage.tempoRead='yes';refresh();form.requestSubmit();
  }
 };
 mic.onclick=()=>{
  if(phase==='listening'){state('processing','Transcribing…');native().finish();return}
  if(!native()){state('idle','Voice requires the Android app.');return}
  if(input.value.trim()){status.hidden=false;status.textContent='Send or clear your draft first.';return}
  state('starting','Opening microphone…');
  native().listen($('spoken').value==='ur');
 };
 const hide=()=>{
  if(!form.isConnected){document.removeEventListener('visibilitychange',hide);return}
  if(document.hidden&&phase!=='idle'&&phase!=='starting'){native()?.cancel();state('idle','Recording cancelled.')}
 };
 document.addEventListener('visibilitychange',hide);
}
export function liveCoach(speak){
 let last='',since=0,quietUntil=0;
 function emit(text,now,delay){quietUntil=now+delay;speak(text)}
 return {
  start(now,cue){last='';since=now;emit(cue,now,4500)},
  rep(now,count,goal){
   const left=goal-count;
   emit(left===0?'Target reached. '+count+' reps.':left===2?count+'. Two left.':String(count),now,3000);
  },
  observe(now,issue){
   if(!issue||issue!==last){last=issue;since=now;return}
   if(now>=quietUntil&&now-since>=2200)emit(issue,now,10000);
  }
 };
}
