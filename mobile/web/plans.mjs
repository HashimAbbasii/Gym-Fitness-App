export const goals=['Weight loss','Weight gain','Build strength','Stay active'];
export const levels=['Beginner','Intermediate','Advanced'];
export const diets=['Mixed','Vegetarian','Plant-based'];
export const genders=['Woman','Man','Non-binary','Prefer not to say'];
export const gear=['No equipment','Dumbbells'];
export const formulas=['Skip estimate','Female equation','Male equation'];
const choice=(i,options)=>Number.isInteger(i)&&i>=0&&i<options.length;
export function valid(p){
 return p&&Number.isInteger(p.age)&&p.age>=1&&p.age<=120&&Number.isFinite(p.cm)&&p.cm>=50&&p.cm<=260&&
 Number.isFinite(p.kg)&&p.kg>=10&&p.kg<=500&&choice(p.gender,genders)&&choice(p.goal,goals)&&choice(p.level,levels)&&choice(p.diet,diets)&&choice(p.gear,gear)&&choice(p.formula,formulas)&&typeof p.general==='boolean';
}
export const general=p=>p.general||p.age<19||p.age>78;
export function resting(p){
 if(!valid(p)||general(p)||!p.formula)return null;
 // Mifflin-St Jeor, PMID 2305711. Resting expenditure, never an intake target.
 const value=10*p.kg+6.25*p.cm-5*p.age+(p.formula===1?-161:5);
 return value>0?Math.round(value):null;
}

// Beta-Bernoulli preference model. A new item starts with a uniform prior.
// One vote per item per local day. Separate estimates for each goal.
export function feedback(log,goal,id,day,liked){
 return [...log.filter(r=>r.id!==id||r.goal!==goal||r.day!==day),{id,goal,day,liked}].slice(-500);
}
export function rank(items,log,goal,seed){
 function score(id,i){
  const obs=log.filter(r=>r.id===id&&r.goal===goal);
  const mean=(1+obs.filter(r=>r.liked).length)/(2+obs.length);
  return mean+.06/Math.sqrt(1+obs.length)-.018*((i+seed)%items.length);
 }
 return items.map((id,i)=>({id,value:score(id,i)})).sort((a,b)=>b.value-a.value).map(r=>r.id);
}
export function routine(p,log,day){
 const easy=general(p)||p.level===0;
 const db=p.gear===1&&!general(p);
 const focus=general(p)?3:p.goal;
 const legs=easy?['squat','chair']:db?['goblet','db_squat','squat']:['squat','lunge'];
 const push=easy?['knee_push']:['pushup','knee_push'];
 const upper=db?['db_row','curl']:['bridge'];
 const core=easy?['bridge','kneelift']:['reverse','kneelift','leg'];
 const pools=[legs,push,upper,core];
 if(db&&focus===2)pools[1]=['press','pushup'];
 if(db&&focus===1)pools[1]=['floor_press','press'];
 if(focus===3)pools[1]=['kneelift','knee_push'];
 if(!easy&&focus===0)pools.push(['jack','climber']);
 const ids=[];
 for(const pool of pools){
  const id=rank(pool,log,focus,day).find(k=>!ids.includes(k));
  if(id)ids.push(id);
 }
 return {ids,focus,sets:easy?1:p.level===1?2:3,reps:easy?6:focus===2?8:10,db,
  title:['Full-body circuit','Strength session','Build strength','Daily movement'][focus]};
}

// All listed ingredients are shown. Diet filter is not an allergen guarantee.
const foods=[
 [['Oats & banana','Oats, banana, soy milk, cinnamon',2],['Chana chaat','Chickpeas, tomato, cucumber, lemon, fruit',2],['Yogurt bowl','Plain yogurt, oats, apple, pumpkin seeds',1],['Egg & roti','Egg, whole-wheat roti, spinach, orange',0]],
 [['Dal & rice','Masoor dal, brown rice, carrots, cucumber',2],['Chana wrap','Whole-wheat roti, chickpeas, cabbage, mint',2],['Paneer plate','Paneer, roti, bell peppers, salad',1],['Chicken bowl','Chicken, brown rice, cucumber, tomato',0]],
 [['Fruit & seeds','Apple, roasted pumpkin seeds',2],['Roasted chana','Chickpeas, orange',2],['Dahi & fruit','Plain yogurt, banana',1]],
 [['Rajma bowl','Kidney beans, rice, mixed vegetables',2],['Tofu stir-fry','Tofu, broccoli, carrots, brown rice',2],['Palak paneer','Spinach, paneer, whole-wheat roti',1],['Fish & potatoes','Grilled fish, potatoes, green beans',0]]
];
export function meals(p,log,day){
 const focus=general(p)?3:p.goal;
 return foods.map((pool,i)=>{
  const choices=pool.filter(r=>r[2]>=p.diet);
  const order=rank(choices.map(r=>r[0]),log,focus,day+focus+i);
  return order.map(name=>choices.find(r=>r[0]===name));
 });
}
