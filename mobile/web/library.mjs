// Motion parameters are in degrees, measured forward from the downward axis.
// u and f are upper arm and forearm, q and s are thigh and shin.
// A second angle rotates a segment toward the outside of the body.
const joints={E:[11,13,15],S:[23,11,13],H:[11,23,25],K:[23,25,27]};
const rows=[];
function add(group,id,name,range,base,pose,gear='none',view='Side'){
 const [key,rest,active]=range;
 const cue=base==='seat'?'Keep the seat and working joints visible':
  base==='back'||base==='plank'?'Keep your full body in frame':
  view==='Front'?'Face the lens with room on both sides':
  'Show the working side from head to toe';
 rows.push({id,name,group,ids:joints[key],rest,active,base,pose,gear,view,cue,beta:true});
}
const E=['E',145,72],P=['E',100,150],K=['K',150,112],S=['S',25,72],H=['H',155,112];
const arms=(...args)=>add('Arms',...args);
arms('seatcurl','Seated curl',E,'seat',k=>({u:4,f:12+122*k}),'db');
arms('inclinecurl','Incline curl',E,'incline',k=>({u:-6,f:5+125*k}),'db');
arms('preacher','Preacher curl',E,'seat',k=>({tilt:14,u:40,f:50+112*k}),'db');
arms('barcurl','Barbell curl',E,'stand',k=>({u:9*k,f:10+123*k,fw:-7}),'bar');
arms('kickback','Triceps kickback',P,'hinge',k=>({u:-72,f:23-93*k}),'db');
arms('skull','Lying triceps extension',P,'back',k=>({u:182,f:269-87*k}),'db');
arms('pushdown','Cable pushdown',P,'stand',k=>({tilt:9,u:-5,f:100-99*k}),'high');
arms('seat_tri','Seated overhead extension',P,'seat',k=>({u:183,f:284-101*k}),'db');

const shoulders=(...args)=>add('Shoulders',...args);
shoulders('seat_press','Seated shoulder press',P,'seat',k=>({u:0,uw:83+91*k,f:180}),'db','Front');
shoulders('seat_raise','Seated lateral raise',S,'seat',k=>({uw:8+80*k,fw:7+72*k}),'db','Front');
shoulders('scaption','Dumbbell Y raise',['S',30,110],'stand',k=>({uw:10+126*k,fw:10+126*k}),'db','Front');
shoulders('bar_front','Barbell front raise',S,'stand',k=>({u:8+80*k,f:17+80*k,fw:-12}),'bar');
shoulders('upright','Upright row',['E',145,87],'stand',k=>({uw:8+81*k,fw:-12-130*k}),'bar','Front');
shoulders('jack','Jumping jack',['S',28,135],'stand',k=>({y:14-8*k,uw:9+153*k,fw:5+150*k,qw:5+18*k,sw:4+16*k}),'none','Front');

const back=(...args)=>add('Back',...args);
back('db_row','Bent-over row',E,'hinge',k=>({u:4-100*k,f:8+22*k}),'db');
back('bar_row','Barbell row',E,'hinge',k=>({tilt:48,u:3-93*k,f:8+25*k,fw:-10}),'bar');
back('cable_row','Seated cable row',E,'longseat',k=>({u:82-123*k,f:90-6*k}),'low');
back('pulldown','Lat pulldown',E,'seat',k=>({uw:161-137*k,fw:180+10*k}),'high','Front');
back('straight_pull','Straight-arm pulldown',['S',118,38],'stand',k=>({tilt:14,u:135-126*k,f:144-126*k}),'high');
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
export const presets=new Map(rows.map(m=>[m.id,m]));
