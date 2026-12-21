// Run after build.ps1 with playwright-core on NODE_PATH and a bench.y4m camera fixture in the build folder.
const {chromium}=require('playwright-core');
const fs=require('fs'),path=require('path');
const dir=path.resolve(process.argv[2]||'D:/Development/TempoMobile')+path.sep,root=(process.env.BUILD||fs.readFileSync(dir+'latest.txt','utf8').trim())+'/assets/';
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture='+dir+'bench.y4m']});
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
   speak:(text,female)=>window.spoken.push({text,female}),silence(){},cancel(){},
   listen:urdu=>{window.urdu=urdu;window.voiceEvent('listening','')},
   finish:()=>{window.voiceEvent('processing','');window.voiceEvent('text','What exercise should I do next?')}
  };
 });
 await p.goto('https://tempo.invalid/index.html');

 p.setDefaultTimeout(4000);
 const assert=require('node:assert/strict');
 const shot=async n=>{await p.waitForTimeout(700);await p.screenshot({path:dir+n+'15.png'})};


 await p.evaluate(()=>{
  localStorage.tempoProfile=JSON.stringify({kg:75,goal:2,age:26,cm:175,gender:1,level:1,gear:1,diet:0,formula:0,general:false});
 });
 await p.reload();
 await p.evaluate(()=>{
  const camera=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia=async opts=>{
   if(opts.video.facingMode.exact!=='environment')throw Error('Not rear');
   return camera({video:{width:640,height:360},audio:false});
  };
 });
 await p.click('#all');await p.fill('#search','Bench press');
 await p.locator('.exercise').filter({hasText:/^Bench press/}).first().click();
 await p.click('#rear');await p.click('#poseMode');assert.match(await p.innerText('#poseMode'),/FULL/);
 if(!process.env.FULL)await p.click('#poseMode');
 const label=process.env.FULL?'full':'lite';
 await p.evaluate(async()=>{
  const {PressCounter}=await import('/bench.mjs');
  const step=PressCounter.prototype.step;
  window.trace=[];
  PressCounter.prototype.step=function(t,arms){
   const hit=step.call(this,t,arms);
   window.trace.push([Math.round(document.querySelector('video').currentTime*1000),Math.round(t),...arms.map(a=>a?Math.round(a.value*100):null),hit]);
   return hit;
  };
 });
 await shot('benchPreview');await p.click('#start');
 await p.waitForSelector('body[data-mode=ready]',{timeout:25000});await shot('benchSetup');
 await p.waitForSelector('body[data-mode=live]',{timeout:18000});
 await shot('benchLive');
 await p.waitForFunction(()=>document.querySelector('video').currentTime>=24,{},{timeout:32000});
 const trace=await p.evaluate(()=>window.trace);
 fs.writeFileSync(dir+'bench-'+label+'.json',JSON.stringify(trace));
 console.log(label,trace.length,trace.filter(row=>row[4]));
 console.log('count',await p.innerText('#count'));
 await p.click('#start');await shot('benchEnd');
 console.log(await p.innerText('.recap'));
 assert.ok(await p.evaluate(()=>document.querySelector('video').srcObject===null));
 }finally{await b.close()}
})()
