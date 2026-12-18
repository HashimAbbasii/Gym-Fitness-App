import {goals,levels,diets,genders,gear,formulas,valid} from './plans.mjs';
export function wizard(root,logo,saved,done,cancel){
 const draft={formula:0,general:false,...saved};
 let step=0;
 const number=(key,title,unit,min,max,step=1)=>'<label>'+title+'<span class="field"><input id="'+key+'" name="'+key+'" type="number" required inputmode="'+(step===1?'numeric':'decimal')+'" min="'+min+'" max="'+max+'" step="'+step+'">'+unit+'</span></label>';
 const select=(key,title,items)=>'<label>'+title+'<select required id="'+(key==='goal'?'profileGoal':key)+'" name="'+key+'"><option value="">Choose…</option>'+items.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label>';
 function draw(){
  const pages=[
   ['About you','Start with your current measurements.',number('age','Age','yrs',1,120)+number('cm','Height','cm',50,260,.1)+number('kg','Weight','kg',10,500,.1)+select('gender','Gender',genders)],
   ['Your training','Pick your focus and what you have available.',select('level','Fitness level',levels)+select('gear','Equipment',gear)+select('goal','Your goal',goals)+'<div class="note">Your training level sets the starting reps. You can adjust them before each set.</div>'],
   ['Your meals','Choose the foods you want in your daily menu.',select('diet','Food preference',diets)+select('formula','Resting energy · optional',formulas)+'<p>Gender is not used to select an equation. Skip if neither fits.</p><label class="check"><input type="checkbox" id="general">Use general guidance only. Select for pregnancy, nursing, medical restrictions or a prescribed diet.</label>']
  ];
  const [title,sub,fields]=pages[step];
  root.innerHTML='<header>'+logo+(valid(saved)?'<button id="cancel">Cancel</button>':'<small>PROFILE SETUP</small>')+'</header><div class="steps"><i style="width:'+((step+1)*100/3)+'%"></i></div><form id="setupForm"><div class="intro"><small>STEP 0'+(step+1)+' / 03</small><h1>'+title+'</h1><p>'+sub+'</p></div><div class="profileFields">'+fields+'</div><p class="privacy">Saved only on this device.</p><div class="actions">'+(step?'<button type="button" id="previous">‹ Back</button>':'')+'<button id="save" class="primary">'+(step===2?'Build my plans':'Continue')+' →</button></div></form>';
  const form=root.querySelector('form');
  for(const field of form.querySelectorAll('input,select')){
   if(field.type==='checkbox')field.checked=!!draft.general;
   else if(draft[field.name]!=null)field.value=draft[field.name];
   field.oninput=field.onchange=()=>{draft[field.name||field.id]=field.type==='checkbox'?field.checked:field.value===''?undefined:Number(field.value)};
  }
  if(root.querySelector('#cancel'))root.querySelector('#cancel').onclick=cancel;
  if(step)root.querySelector('#previous').onclick=back;
  form.onsubmit=e=>{
   e.preventDefault();
   for(const [key,value] of new FormData(form))draft[key]=Number(value);
   if(step<2){step++;draw()}else if(valid(draft))done(draft);
  };
  window.scrollTo(0,0);
 }
 function back(){if(step){step--;draw();return true}return false}
 draw();return back;
}
