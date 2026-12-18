import {moves} from './engine.mjs';
import {rig} from './poses.mjs';

const gearNames={db:'Dumbbell',bar:'Barbell',rack:'Barbell',single:'Dumbbell',
 high:'Cable',low:'Cable',roller:'Machine',handles:'Machine',chair:'Chair',wall:'Wall'};
const equipment=m=>gearNames[m.gear]||(['curl','press','front','lateral','triceps'].includes(m.id)?'Dumbbell':'Bodyweight');

function icon(canvas,m,t){
 const pose=rig(m.id,t),c=canvas.getContext('2d');
 c.clearRect(0,0,120,120);
 const pt=([x,y,z])=>[60+.33*(m.view==='Front'?x:.45*x+.86*z), (pose.floor?38:62)+y*.32];
 function path(points,color){
  c.strokeStyle=color;c.lineWidth=5;c.lineCap='round';c.lineJoin='round';c.beginPath();
  for(const p of points)c.lineTo(...pt(p));
  c.stroke()
 }
 const top=pose.spine(88),root=pose.spine(0);
 path([top,root],'#d7d4eb');
 for(const d of [-1,1]){
  const p=pose.side(d),upper=m.ids[1]<20;
  path([top,p.shoulder,p.elbow,p.wrist],upper?'#ceff54':'#aca7c9');
  path([root,p.hip,p.knee,p.ankle,p.foot],upper?'#aca7c9':'#ceff54')
 }
 c.fillStyle='#eeeaff';c.beginPath();c.arc(...pt(pose.spine(119)),7,0,Math.PI*2);c.fill();
}

export function library(dialog,current,choose){
 let favorites=new Set(),only=false;
 try{favorites=new Set(JSON.parse(localStorage.tempoStars||'[]'))}catch{}
 const list=document.getElementById('list');
 list.innerHTML='<section class="filters"><input id="search" placeholder="Search exercises" aria-label="Search exercises" type="search"><div class="filtersRow"><select aria-label="Muscle group"></select><select aria-label="Equipment"></select></div><div class="matchBar"><small id="matches"></small><button id="stars" aria-pressed="false">☆ Favourites</button></div></section><div class="results"></div>';
 const [group,gear]=list.querySelectorAll('select'),input=list.querySelector('input'),results=list.querySelector('.results');
 for(const [el,label,values] of [[group,'All muscles',moves.map(m=>m.group)],[gear,'All gear',moves.map(equipment)]]){
  el.add(new Option(label,''));for(const value of [...new Set(values)].sort())el.add(new Option(value,value));
 }
 const visible=new Map();
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries){
   const m=moves.find(v=>v.id===e.target.dataset.id);
   if(e.isIntersecting)visible.set(e.target,m);else visible.delete(e.target)
  }
 },{root:dialog});
 function render(){
  observer.disconnect();visible.clear();results.replaceChildren();
  const q=input.value.trim().toLowerCase();
  const hits=moves.filter(m=>(!only||favorites.has(m.id))&&(!group.value||group.value===m.group)&&(!gear.value||gear.value===equipment(m))
    &&[m.name,m.group,equipment(m),m.view].join(' ').toLowerCase().includes(q));
  document.getElementById('matches').textContent=hits.length+' / '+moves.length+' EXERCISES';
  if(!hits.length)results.textContent=only&&!favorites.size?'Tap a star in the full library to save an exercise.':'No matches. Try another name or filter.';
  for(const m of hits){
   const row=document.createElement('button');row.className='item exercise'+(current===m?' selected':'');
   row.innerHTML='<canvas width="120" height="120"></canvas><span></span><small></small>';
   const cv=row.firstChild;cv.dataset.id=m.id;observer.observe(cv);
   row.children[1].textContent=m.name;
   const subtitle=document.createElement('small');subtitle.textContent=m.group+' · '+equipment(m);
   row.children[1].append(subtitle);row.lastChild.textContent=m.view+(m.beta?' · β':'');
   row.onclick=()=>{choose(m);dialog.close()};
   const wrap=document.createElement('div'),star=document.createElement('button');
   wrap.className='exerciseRow';star.className='star';
   star.setAttribute('aria-label','Favourite '+m.name);
   function update(){
    const saved=favorites.has(m.id);
    star.setAttribute('aria-pressed',String(saved));star.textContent=saved?'★':'☆';
   }
   star.onclick=()=>{
    if(favorites.has(m.id))favorites.delete(m.id);else favorites.add(m.id);
    try{localStorage.tempoStars=JSON.stringify([...favorites])}catch{}
    if(only)render();else update();
   };
   update();wrap.append(row,star);results.append(wrap);icon(cv,m,1)
  }
  dialog.scrollTop=0;
 }
 const stars=list.querySelector('#stars');
 stars.onclick=()=>{
  only=!only;stars.setAttribute('aria-pressed',String(only));
  stars.textContent=(only?'★':'☆')+' Favourites';render();
 };
 input.oninput=group.onchange=gear.onchange=render;
 render();
 let last=0,frame;
 function animate(t){
  if(t-last>65){last=t;for(const [cv,m] of visible)icon(cv,m,t/1000)}
  frame=requestAnimationFrame(animate)
 }
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)frame=requestAnimationFrame(animate);
 dialog.addEventListener('close',()=>{observer.disconnect();cancelAnimationFrame(frame);visible.clear()},{once:true});
}
