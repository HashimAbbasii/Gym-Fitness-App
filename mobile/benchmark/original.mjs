import {additions} from './original-library.mjs';
// id, name, group, view, landmarks, rest, active, cue
export const moves=[
 ['curl','Bicep curl','Arms','Side',[11,13,15],145,65,'Keep your upper arm in view'],
 ['pushup','Push-up','Chest','Side',[11,13,15],150,105,'Show your shoulder, elbow and wrist'],
 ['squat','Squat','Legs','Side',[23,25,27],155,110,'Keep hips and feet visible'],
 ['situp','Sit-up','Core','Side',[11,23,25],115,75,'Show your torso and knees'],
 ['press','Shoulder press','Shoulders','Front',[11,13,15],95,155,'Start with bent elbows'],
 ['lateral','Lateral raise','Shoulders','Front',[23,11,13],25,72,'Start with arms down'],
 ['front','Front raise','Shoulders','Side',[23,11,13],25,72,'Keep your side facing the lens'],
 ['lunge','Static lunge','Legs','Side',[23,25,27],151,108,'Keep the working leg nearest the lens'],
 ['bridge','Glute bridge','Legs','Side',[11,23,25],135,161,'Keep shoulders and knees visible'],
 ['extension','Knee extension','Legs','Side',[23,25,27],108,154,'Start seated with knee bent'],
 ['triceps','Triceps extension','Arms','Side',[11,13,15],155,82,'Keep the full overhead arm visible'],
 ['leg','Lying leg raise','Core','Side',[11,23,25],150,110,'Show your torso and legs']
].map(([id,name,group,view,ids,rest,active,cue],i)=>({id,name,group,view,ids,rest,active,cue,beta:i>=4})).concat(additions);

export function readPose(points,move,w,h,locked){
 const point=i=>points?.[i];
 const choices=[0,1].map(side=>{
   const joints=move.ids.map(id=>point(id+side));
   if(!joints.every(p=>p&&p.visibility>.55&&p.x>0&&p.x<1&&p.y>0&&p.y<1))return null;
   const [a,b,c]=joints;
   const ray=p=>[(p.x-b.x)*w,(p.y-b.y)*h];
   const [x,y]=ray(a),[u,v]=ray(c);
   if(Math.min(Math.hypot(x,y),Math.hypot(u,v))<Math.min(w,h)*.035)return null;
   return {side,angle:Math.abs(Math.atan2(x*v-y*u,x*u+y*v)*180/Math.PI),score:Math.min(...joints.map(p=>p.visibility))};
 });
 return locked==null?choices.filter(Boolean).sort((a,b)=>b.score-a.score)[0]:choices[locked];
}

export class SetTracker{
 constructor(move){this.move=move;this.events=[];this.reset()}
 reset(){this.phase='ready';this.side=null;this.last=-1000;this.value=null;this.started=null}
 step(t,p){
  if(t-this.last>450)this.reset();
  if(!p||this.side!=null&&p.side!==this.side)return false;
  this.side=p.side;this.last=t;
  this.value=this.value==null?p.angle:.4*this.value+.6*p.angle;
  const {rest,active}=this.move;
  const progress=(this.value-rest)/(active-rest);
  if(progress<=0){
   const hit=this.phase==='active'&&t-this.turn>=140&&t-this.started>=350;
   if(hit)this.events.push(t);
   this.phase='rest';this.started=null;
   return hit;
  }
  if(this.phase==='rest'&&progress>.22){this.started=t;this.phase='moving'}
  if(this.phase==='moving'&&progress>=1){this.turn=t;this.phase='active'}
  return false;
 }
}

