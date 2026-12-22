// Run after build.ps1 with playwright-core on NODE_PATH and a curl.y4m camera fixture in the build folder.
const {chromium}=require('playwright-core');
const fs=require('fs'),path=require('path');
const dir=path.resolve(process.argv[2]||'D:/Development/TempoMobile')+path.sep,root=(process.env.BUILD||fs.readFileSync(dir+'latest.txt','utf8').trim())+'/assets/';
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture='+dir+'curl.y4m']});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},permissions:['camera']});
 await p.route('https://tempo.invalid/**',route=>{
 const name=new URL(route.request().url()).pathname.slice(1);
 return route.fulfill({path:root+name,contentType:({mjs:'text/javascript',js:'text/javascript',wasm:'application/wasm',task:'application/octet-stream'})[name.split('.').pop()]});
 });
 p.on('pageerror',e=>console.log('error',e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))});
 await p.addInitScript(()=>{
  window.spoken=[];
  window.TempoVoice={
   deviceReady:()=>true,deviceSpeak:(text,rate)=>window.spoken.push({text,rate}),
   speak:(text,female)=>window.spoken.push({text,female}),silence(){},cancel(){},
   listen:urdu=>{window.urdu=urdu;window.voiceEvent('listening','')},
   finish:()=>{window.voiceEvent('processing','');window.voiceEvent('text','What exercise should I do next?')}
  };
 });
 await p.goto('https://tempo.invalid/index.html');

 p.setDefaultTimeout(4000);
 const assert=require('node:assert/strict');
 const shot=async n=>{await p.waitForTimeout(700);await p.screenshot({path:dir+n+'17.png'})};

 await p.evaluate(()=>localStorage.tempoProfile=JSON.stringify({goal:1,kg:72.5}));await p.reload();
 await p.waitForSelector('#age');assert.equal(await p.inputValue('#kg'),'72.5');
 await p.fill('#age','27');await p.fill('#cm','176');await p.selectOption('#gender','1');await shot('profile');
 await p.click('#save');assert.equal(await p.inputValue('#setupForm select[name=goal]'),'1');
 assert.equal(await p.locator('#goal').count(),1);
 await p.selectOption('#level','1');await p.selectOption('#gear','1');await shot('training');
 await p.click('#save');await p.selectOption('#diet','1');await p.selectOption('#formula','2');await p.click('#save');
 await shot('dashboard');await p.click('#nutrition');await shot('nutrition');
 assert.equal(await p.locator('.meal').count(),4);const h=p.locator('.meal h3').first(),name=await h.innerText();
 await p.locator('.swap').first().click();assert.notEqual(await h.innerText(),name);await p.locator('.like').first().click();
 await p.click('.journal summary');await p.selectOption('.journal select','1.6');assert.equal(await p.inputValue('#budget input'),'2712');await p.fill('#budget input','2200');await p.click('#budget button');
 await p.click('#browseFoods');await p.fill('#query','roti');await p.click('#results button');
 await p.locator('#sizes button').nth(2).click();assert.equal(await p.inputValue('#grams'),'80');await shot('portion');await p.click('#add');
 assert.match(await p.innerText('#consumed'),/216 kcal/i);
 await p.reload();await p.click('#fuel');assert.match(await p.innerText('#balance'),/1984 left/);
 await p.click('#logged summary');await p.click('#logged button');assert.match(await p.innerText('#consumed'),/^0 kcal/i);
 await p.locator('.recordMeal').first().click();
 assert.ok(parseInt(await p.innerText('#consumed'))>0);
 await p.locator('#pantry summary').last().click();
 await p.fill('#cash','600');await p.fill('[aria-label="Apple Have g"]','350');
 await p.click('#pantry button');assert.equal(await p.locator('.meal').count(),4);
 assert.match(await p.innerText('#pantry .quote'),/missing prices/);
 await p.locator('#pantry summary').last().click();await p.locator('#pantry summary').first().click();
 await p.locator('#pantry').scrollIntoViewIfNeeded();await shot('pantry');
 await p.click('#askCoach');
 await p.click('[data-voice="male"]');await p.click('[data-voice="female"]');
 assert.deepEqual(await p.evaluate(()=>window.spoken.map(x=>x.female)),[false,true]);
 await p.click('#deviceVoice');await p.selectOption('#voiceRate','0.85');
 assert.deepEqual(await p.evaluate(()=>window.spoken.slice(-2).map(x=>x.rate)),[.95,.85]);
 await p.check('#tempoLive');await p.selectOption('#spoken','ur');
 await p.evaluate(()=>scrollTo(0,0));await shot('voice');
 await p.click('#talk');assert.ok(await p.evaluate(()=>window.urdu));await p.click('#talk');
 await p.waitForFunction(()=>window.spoken.some(x=>x.text.includes('10 reps this set')));
 await p.click('#talk');await p.evaluate(()=>window.voiceEvent('error','Microphone denied'));
 assert.match(await p.innerText('#listenStatus'),/denied/);
 await p.locator('.prompts button').first().click();
 assert.match(await p.locator('#thread .assistant').last().innerText(),/10 reps this set/);
 await p.fill('#chatForm input','AJ MUJHE KIA KARNA CHEAYEAH');await p.click('#sendText');
 assert.match(await p.locator('#thread .assistant').last().innerText(),/Agle set mein 10 reps/);
 await shot('roman');
 assert.ok(await p.evaluate(()=>document.querySelector('#thread').lastElementChild.getBoundingClientRect().bottom<=document.querySelector('#chatForm').getBoundingClientRect().top));
 await p.fill('#chatForm input','Tell me about form');await p.click('#sendText');
 assert.match(await p.innerText('#thread'),/AI unavailable/);
 await p.locator('.prompts button').nth(1).click();
 assert.match(await p.locator('#thread .assistant').last().innerText(),/Saved food log.*2200 kcal/s);
 await p.evaluate(()=>window.TempoLocal={ask:(id,msg)=>window.tempoAnswer(id,msg.split('<|im_start|>user\n').at(-1).split('<|im_end|>')[0])});
 await p.fill('#chatForm input','<b>My workout</b>');await p.click('#sendText');
 assert.equal(await p.locator('#thread .assistant').last().innerText(),'<b>My workout</b>');
 if(process.env.TEMPO_TEST_LOCAL==='1'){
  await p.click('#clearChat');
  await p.exposeFunction('replyOnPC',async body=>{
   const {spawn}=require('node:child_process');
   return new Promise((resolve,reject)=>{
    const child=spawn(path.join(dir,'host/Release/checkcoach.exe'),[path.join(dir,'tempo-qwen.gguf')],{windowsHide:true});
    let output='';child.stdout.setEncoding('utf8');child.stdout.on('data',s=>output+=s);
    child.stderr.resume();child.on('error',reject);child.on('exit',code=>code?reject(Error(String(code))):resolve(output));
    child.stdin.end(body);
   });
  });
  await p.evaluate(()=>window.TempoLocal={ask:async(id,msg)=>window.tempoAnswer(id,await window.replyOnPC(msg))});
  for(const question of ['What is my next move and how many reps are planned in total for it?', 'Give me one form cue for that exercise.']){
   await p.fill('#chatForm input',question);await p.click('#sendText');
   await p.waitForSelector('#chatForm input:enabled',{timeout:98000});
   const result=await p.locator('#thread .assistant').last().innerText();
   assert.ok(result.length>5&&!/AI unavailable|Saved food log/.test(result));console.log(result);
  }
  await shot('chat');
 }
 await p.reload();await shot('progress');await p.click('#train');assert.equal(await p.innerText('#goal'),'10');await p.click('#home');
 await p.click('#edit');await p.fill('#age','17');await p.click('#save');await p.click('#save');await p.click('#save');await p.click('#nutrition');
 assert.equal(await p.locator('.energy').count(),0);
 await p.click('#edit');await p.fill('#age','27');await p.click('#save');await p.click('#save');await p.click('#save');
 await p.click('#all');await p.locator('.exercise').first().click();
 assert.equal(await p.locator('#hero video').isVisible(),false);
 assert.equal(await p.getAttribute('#voiceLive','aria-pressed'),'true');
 await p.click('#voiceLive');assert.equal(await p.getAttribute('#voiceLive','aria-pressed'),'false');await p.click('#voiceLive');
 await p.click('#rear');assert.equal(await p.getAttribute('#rear','aria-pressed'),'true');
 await p.click('#selfie');await shot('work');
 const gap=()=>p.evaluate(()=>innerHeight-document.querySelector('#start').getBoundingClientRect().bottom);
 for(const [width,height] of [[320,640],[360,740],[390,844]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(160);console.log(width,await gap());assert.ok(await gap()>=32);
 }
 await p.click('#start');await p.waitForSelector('body[data-mode=live]',{timeout:20000});
 await p.waitForTimeout(5500);console.log('live',await gap(),await p.innerText('#count'));await shot('live');
 await p.click('#start');await shot('recap');
 const spoken=await p.evaluate(()=>window.spoken.map(x=>x.text));console.log(spoken);
 assert.ok(spoken.some(t=>t.includes('Get ready'))&&spoken.includes('1')&&spoken.some(t=>t.includes('Set complete')));await p.waitForSelector('#backHome');
 await p.click('#backHome');await p.waitForSelector('#train');
 assert.equal(true,await p.evaluate(()=>document.querySelector('video').srcObject===null));
 }finally{await b.close()}
})()
