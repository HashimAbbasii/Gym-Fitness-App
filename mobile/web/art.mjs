import {equipment} from './gear.mjs';
import {rig} from './poses.mjs';
const lime='#ceff54';
const edges=[[11,12],[23,24],[11,23],[12,24],[11,13],[12,14],[13,15],[14,16],[23,25],[24,26],[25,27],[26,28],[27,31],[28,32]];
function line(c,a,b,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
}
function dot(c,p,r,color){c.fillStyle=color;c.beginPath();c.arc(...p,r,0,7);c.fill()}
export function stage(canvas){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,1.6);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
 }
 const c=canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
 return [c,w,h]
}
export function preview(canvas,t,id){
 const body=rig(id,t);
 const [c,w,h]=stage(canvas);
 const s=body.floor?Math.min(h/350,w/425):Math.min(h/430,w/340),yaw=body.front?.22*Math.sin(t):body.floor?1.22+.13*Math.sin(t):.48+.5*Math.sin(t*.8),cos=Math.cos(yaw),sin=Math.sin(yaw);
 c.save();c.translate(w*.5,h*(body.floor?.29:.43));c.scale(s,s);
 for(let i=-10;i<=10;i++){
  line(c,[i*18,60],[i*64,255],'#a3a8ff17',1);
  line(c,[-400,60+i*i*2],[400,60+i*i*2],'#a3a8ff0b',1)
 }
 for(let i=0;i<3;i++){
  c.beginPath();c.ellipse(0,139,82+i*24,15+i*5,0,t*.6+i*2,t*.6+i*2+4.6);
  c.strokeStyle=['#ceff54aa','#b7a2ff80','#ffffff33'][i];c.lineWidth=1.4;c.stroke()
 }
 const project=([x,y,z])=>[cos*x+sin*z,y+.1*(z*cos-x*sin)];
 function mesh(a,b,profile,depth=1,active=false){
  let prev=[],len=Math.hypot(...a.map((v,i)=>v-b[i]));
  let axis=b.map((v,i)=>(v-a[i])/len);
  let normal=[axis[1],-axis[0],0],n=Math.hypot(...normal)||1;
  normal=normal.map(v=>v/n);
  let tangent=[axis[2]*-normal[1],axis[2]*normal[0],axis[0]*normal[1]-axis[1]*normal[0]];
  const steps=Math.ceil(len/4);
  for(let j=0;j<=steps;j++){
   let k=j/steps,mid=a.map((v,i)=>v+k*(b[i]-v)),f=k*(profile.length-1),r=profile[Math.floor(f)]*(1-f%1)+profile[Math.ceil(f)]*(f%1);
   const pts=[];
   for(let i=0;i<=16;i++){
    const u=i*Math.PI/8;
    const p=project(mid.map((v,d)=>v+r*(normal[d]*Math.cos(u)+tangent[d]*depth*Math.sin(u))));
    pts.push(p);
    const color=active?'#ceff5470':Math.sin(u)<0?'#e8ecff65':'#afa0ff36';
    if(i)line(c,pts[i-1],p,color,.8);
    if(j)line(c,prev[i],p,color,.6);
   }
   prev=pts;
  }
 }
 equipment(body,project,line,dot,c);
 const upper=body.upper??body.weights;
 const {spine}=body;
 mesh(spine(145),spine(102),[4,15,17,15,10,5],1.08);
 mesh(spine(108),spine(88),[8,10,16]);
 mesh(spine(93),spine(-8),[26,40,35,27,23,28,23],.57);
 for(const side of [-1,1]){
  const {shoulder:a,elbow:e,wrist,hip,knee,ankle,foot}=body.side(side);
  mesh(a,e,[9,13,10,11,7],1,upper);mesh(e,wrist,[7,10,8,5,6],1,upper);
  mesh(hip,knee,[12,15,14,10,8],1,!upper);mesh(knee,ankle,[8,10,9,5,5]);mesh(ankle,foot,[6,8,4]);
  for(const [p,q] of [[a,e],[e,wrist],[hip,knee],[knee,ankle]])line(c,project(p),project(q),'#ceff54ab',1.4);
  for(const p of [a,e,wrist,hip,knee,ankle]){
   dot(c,project(p),7,'#ceff5422');dot(c,project(p),2.7,lime)
  }
  if(!body.weights)continue;
  const mid=project(wrist);
  line(c,[mid[0]-16,mid[1]],[mid[0]+16,mid[1]],'#eeeaff',4);
  for(const d of [-1,1])line(c,[mid[0]+d*12,mid[1]-9],[mid[0]+d*12,mid[1]+9],lime,7)
 }
 const y=130*Math.sin(t*1.5),g=c.createLinearGradient(-140,0,140,0);
 g.addColorStop(0,'transparent');g.addColorStop(.5,'#d2ff82');g.addColorStop(1,'transparent');
 line(c,[-140,y],[140,y],g,1.2);c.restore()
}

export function overlay(canvas,video,points,focus,front,t,frame){
 const [c,w,h]=stage(canvas);
 const vw=frame?.width||video.videoWidth,vh=frame?.height||video.videoHeight;
 const scale=Math.min(w/vw,h/vh),W=vw*scale,H=vh*scale;
 if(frame){
  c.fillStyle='#0c0d13';c.fillRect(0,0,w,h);c.save();
  if(front){c.translate(w,0);c.scale(-1,1)}
  c.drawImage(frame,(w-W)/2,(h-H)/2,W,H);c.restore();
 }
 if(!points)return;
 const xy=points.map(p=>p?.visibility>.55&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1?
  [(w-W)/2+(front?1-p.x:p.x)*W,(h-H)/2+p.y*H]:null);
 c.shadowColor=lime;c.shadowBlur=6;
 for(const [a,b] of edges)if(xy[a]&&xy[b])line(c,xy[a],xy[b],lime,2.5);
 c.shadowBlur=0;
 for(const id of new Set(edges.flat()))if(xy[id])dot(c,xy[id],3,'white');
 if(xy[focus]){
  c.strokeStyle=lime;c.beginPath();c.arc(...xy[focus],11+2*Math.sin(t*5),0,7);c.stroke();
  dot(c,xy[focus],5,lime)
 }
}
