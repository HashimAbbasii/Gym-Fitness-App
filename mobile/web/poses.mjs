import {presets} from './library.mjs';
import {buildRig} from './rig.mjs';
// Root at pelvis. +y points down, +z points forward. Angles in radians.
export function rig(id,t){
 if(presets.has(id))return buildRig(presets.get(id),t);
 const k=(1-Math.cos(t*2.55))/2, pi=Math.PI;
 const floor=['bridge','leg','situp','pushup'].includes(id);
 let root=[0,14,0],tilt=.02;
 if(id==='squat'){root=[0,14+47*k,-40*k];tilt=.47*k}
 if(id==='lunge'){root=[0,28+40*k,0];tilt=.12*k}
 if(id==='extension')root=[0,74,-16];
 if(id==='pushup'){root=[0,78+29*k,0];tilt=1.24+.23*k}
 if(['bridge','leg','situp'].includes(id)){
  root=[0,119-(id==='bridge'?39*k:0),0];
  tilt=-pi/2+(id==='situp'?1.18*k:id==='bridge'?-.43*k:0);
 }
 function spine(length,x=0){
  return [x,root[1]-length*Math.cos(tilt),root[2]+length*Math.sin(tilt)]
 }
 function limb(p,len,angle,lateral=0){
  const r=Math.sqrt(len*len-lateral*lateral);
  return [p[0]+lateral,p[1]+r*Math.cos(angle),p[2]+r*Math.sin(angle)]
 }
 function side(d){
  let shoulder=spine(83,d*36), hip=spine(0,d*15);
  let upper=.08,lower=.32,dx=6,wx=3,thigh=.08,shin=-.09;
  if(id==='curl')lower=.32+2.1*k;
  if(id==='triceps'){upper=pi;lower=pi+1.92*k}
  if(id==='front')upper=lower=1.53*k;
  if(id==='lateral'){dx=47*Math.sin(k*1.53);wx=40*Math.sin(k*1.53);upper=lower=0}
  if(id==='press'){dx=42-28*k;upper=pi;lower=pi}
  if(id==='squat'){thigh=.08+1.25*k;shin=-.09-.3*k;upper=1.6-.35*k;lower=2.3}
  if(id==='lunge'){
   thigh=d===1?.36+1.04*k:-.28+.23*k;
   shin=d===1?-.08:-1.02-.5*k;
  }
  if(id==='extension'){thigh=pi/2;shin=k*1.54}
  if(id==='pushup'){
   upper=-.13-.8*k;lower=.1+.48*k;thigh=shin=-tilt;
  }else if(floor){
   thigh=id==='leg'?pi/2+k*1.40:2.45-.35*(id==='bridge'?k:0);
   shin=id==='leg'?thigh:.75;upper=lower=id==='situp'?2.85-k:pi/2;
  }
  let elbow=limb(shoulder,49,upper,d*dx);
  if(id==='press')elbow=[d*(81-40*k),shoulder[1]+12-59*k,shoulder[2]+5];
  let wrist=limb(elbow,41,lower,d*wx);
  const knee=limb(hip,60,thigh,d*8), ankle=limb(knee,55,shin,d*4);
  return {shoulder,elbow,wrist,hip,knee,ankle,foot:limb(ankle,20,shin+1.3)}
 }
 return {spine,side,floor,base:id==='extension'?'seat':null,weights:['curl','triceps','press','front','lateral'].includes(id)}
}
