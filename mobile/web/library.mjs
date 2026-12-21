// Motion parameters are in degrees, measured forward from the downward axis.
// u and f are upper arm and forearm, q and s are thigh and shin.
// A second angle rotates a segment toward the outside of the body.
const joints={E:[11,13,15],S:[23,11,13],H:[11,23,25],K:[23,25,27]};
const rows=[];
function add(group,id,name,range,base,pose,gear='none',view='Side'){
 const [key,rest,active]=range;
 const cue=id==='bench'?'Keep your shoulder, elbow and wrist in view':base==='seat'?'Keep the seat and working joints visible':
  base==='back'||base==='plank'?'Keep your full body in frame':
  view==='Front'?'Face the lens with room on both sides':
  'Show the working side from head to toe';
 rows.push({id,name,group,ids:joints[key],rest,active,base,pose,gear,view,cue,beta:true});
}
const E=['E',145,72],P=['E',100,150],K=['K',150,112],S=['S',25,72],H=['H',155,112];
const arms=(...args)=>add('Arms',...args);
arms('seatcurl','Seated curl',E,'seat',k=>({u:4,f:12+122*k}),'db');
arms('inclinecurl','Incline curl',E,'incline',k=>({u:-6,f:5+125*k}),'db');
arms('preacher','Preacher curl',['E',134,98],'seat',k=>({tilt:14,u:40,f:50+112*k}),'db');
arms('barcurl','Barbell curl',['E',132,90],'stand',k=>({u:9*k,f:10+123*k,fw:-7}),'bar');
arms('kickback','Triceps kickback',['E',140,160],'hinge',k=>({u:-72,f:23-93*k}),'db');
arms('skull','Lying triceps extension',['E',105,135],'back',k=>({u:182,f:269-87*k}),'db');
arms('pushdown','Cable pushdown',['E',110,145],'stand',k=>({tilt:9,u:-5,f:100-99*k}),'high');
arms('seat_tri','Seated overhead extension',P,'seat',k=>({u:183,f:284-101*k}),'db');

const shoulders=(...args)=>add('Shoulders',...args);
shoulders('seat_press','Seated shoulder press',['E',100,120],'seat',k=>({u:0,uw:83+91*k,f:180}),'db','Front');
shoulders('seat_raise','Seated lateral raise',['S',36,75],'seat',k=>({uw:8+80*k,fw:7+72*k}),'db','Front');
shoulders('scaption','Dumbbell Y raise',['S',30,110],'stand',k=>({uw:10+126*k,fw:10+126*k}),'db','Front');
shoulders('bar_front','Barbell front raise',S,'stand',k=>({u:8+80*k,f:17+80*k,fw:-12}),'bar');
shoulders('upright','Upright row',['E',145,87],'stand',k=>({uw:8+81*k,fw:-12-130*k}),'bar','Front');
shoulders('jack','Jumping jack',['S',36,112],'stand',k=>({y:14-8*k,uw:9+153*k,fw:5+150*k,qw:5+18*k,sw:4+16*k}),'none','Front');

const back=(...args)=>add('Back',...args);
back('db_row','Bent-over row',['E',150,125],'hinge',k=>({u:4-100*k,f:8+22*k}),'db');
back('bar_row','Barbell row',['E',142,108],'hinge',k=>({tilt:48,u:3-93*k,f:8+25*k,fw:-10}),'bar');
back('cable_row','Seated cable row',['E',145,120],'longseat',k=>({u:82-123*k,f:90-6*k}),'low');
back('pulldown','Lat pulldown',['E',138,105],'seat',k=>({uw:161-137*k,fw:180+10*k}),'high','Front');
back('straight_pull','Straight-arm pulldown',['S',118,56],'stand',k=>({tilt:14,u:135-126*k,f:144-126*k}),'high');
back('pullover','Dumbbell pullover',['S',110,151],'back',k=>({u:180+77*k,f:195+77*k}),'db');
back('goodmorning','Good morning',H,'stand',k=>({tilt:67*k,z:-23*k,q:4+12*k,s:-4-7*k,u:-15-67*k,f:140-67*k}));
back('rdl','Romanian deadlift',H,'stand',k=>({tilt:65*k,z:-28*k,y:14+9*k,q:5+25*k,s:-5-7*k,u:5,f:9}),'bar');

const chest=(...args)=>add('Chest',...args);
chest('floor_press','Dumbbell floor press',P,'back',k=>({u:91+87*k,f:180}),'db');
chest('bench','Bench press',P,'bench',k=>({u:74+105*k,f:172+8*k}),'bar');
chest('incline_press','Incline bench press',P,'incline',k=>({tilt:-46,u:82+90*k,f:180}),'db');
chest('machine','Seated chest press',P,'seat',k=>({u:-14+100*k,f:90}),'handles');
chest('knee_push','Knee push-up',['E',145,112],'plank',k=>({y:84+20*k,tilt:60+18*k,u:-9-53*k,f:7+28*k,q:-52-15*k,s:-126}));
chest('close_push','Close-grip push-up',['E',145,112],'plank',k=>({y:76+28*k,tilt:70+14*k,u:-12-56*k,f:8+30*k,uw:-12,fw:-13,q:-70-14*k,s:-70-14*k}));

export const additions=rows;

const legs=(...args)=>add('Legs',...args);
const squat=k=>({y:14+49*k,z:-37*k,tilt:29*k,q:5+73*k,s:-5-17*k});
legs('goblet','Goblet squat',K,'stand',k=>({...squat(k),u:19-22*k,f:150-22*k,uw:-13,fw:-28}),'single');
legs('back_squat','Barbell back squat',K,'stand',k=>({...squat(k),u:-19-29*k,f:151-29*k,uw:20}),'rack');
legs('db_squat','Dumbbell squat',['K',150,120],'stand',k=>({...squat(k),tilt:17*k,u:6,f:9}),'db');
legs('chair','Chair squat',K,'stand',k=>({...squat(k),y:14+54*k,z:-49*k,q:5+80*k,s:-5-5*k,u:12+73*k,f:20+69*k}),'chair');
legs('overhead','Overhead squat',K,'stand',k=>({...squat(k),u:180,f:180,uw:12,fw:10}),'bar');
legs('wall','Wall squat',K,'stand',k=>({y:22+52*k,z:-48,q:32+58*k,s:19-19*k,u:90,f:92}),'wall');
legs('deadlift','Dumbbell deadlift',H,'stand',k=>({y:14+30*k,z:-32*k,tilt:57*k,q:6+50*k,s:-5-13*k,u:3,f:5}),'db');
legs('hamstring','Standing leg curl',['K',138,110],'stand',(k,d)=>({s:d===1?-4-105*k:-4,u:33,f:109})); 
legs('seated_curl','Seated leg curl',['K',154,105],'seat',k=>({s:88-96*k,u:5,f:55}),'roller');
legs('kick','Standing kickback',['H',158,141],'stand',(k,d)=>({tilt:8,q:d===1?-55*k:2,s:d===1?-6-55*k:-2,u:48,f:83}));
const core=(...args)=>add('Core',...args);
core('kneelift','Standing knee drive',H,'stand',(k,d)=>({q:d===1?5+104*k:3,s:d===1?-4+15*k:-5,u:25,f:150}));
core('tuck','Seated knee tuck',['H',108,65],'longseat',k=>({tilt:-35+18*k,q:93+48*k,s:80-64*k,u:-29,f:-14}));
core('reverse','Reverse crunch',['H',110,66],'back',k=>({y:116-11*k,tilt:-90-8*k,q:155+65*k,s:75+49*k,u:90,f:90}));
core('climber','Mountain climber',H,'plank',(k,d)=>({tilt:74,y:83,u:0,f:5,q:d===1?-74+123*k:-74,s:d===1?-74+13*k:-74}));
core('knees','Lying knee tuck',['H',138,109],'back',k=>({q:100+98*k,s:81-21*k,u:90,f:91}));
core('vup','V-up',['H',145,87],'back',k=>({tilt:-84+53*k,q:96+51*k,s:93+51*k,u:253-100*k,f:250-105*k}));
export const presets=new Map(rows.map(m=>[m.id,m]));
