// Approximate kcal per 100 g of edible food. Cooked weights unless specified.
// Generic foods based on USDA FoodData Central. Recipe values are illustrative.
export const catalog={
 'Roti / chapati':[270,40],'Brown rice':[123,150],'White rice':[130,150],'Masoor dal':[116,150],
 'Chickpeas':[164,120],'Kidney beans':[127,150],'Plain yogurt':[61,200],'Paneer':[265,80],
 'Egg':[155,50],'Chicken breast':[165,120],'Grilled fish':[128,150],'Tofu':[144,120],
 'Dry oats':[379,50],'Soy milk':[33,200],'Banana':[89,118],'Apple':[52,180],'Orange':[47,130],
 'Pumpkin seeds':[559,20],'Spinach':[23,100],'Tomato':[18,100],'Cucumber':[15,100],
 'Carrots':[41,80],'Cabbage':[25,80],'Bell peppers':[31,80],'Mixed vegetables':[65,150],
 'Broccoli':[35,100],'Potatoes':[87,180],'Green beans':[35,100],'Oil / ghee':[890,5],
 'Milk':[61,240],'Almonds':[579,28],'Peanut butter':[588,16],'Dates':[282,24],
 'Whole wheat bread':[252,32],'Mango':[60,150],'Sugar':[387,4],'Butter':[717,10],
 'Chicken biryani ≈':[180,250],'Paratha ≈':[310,90],'Chai with sugar ≈':[45,180],
 'Chicken karahi ≈':[190,150],'Samosa ≈':[270,90],'Sweet lassi ≈':[95,250],
 'Roasted chana':[370,40],'Lemon':[29,15],'Mint':[44,5],'Cinnamon':[247,1]
};
const recipes={
 'Oats & banana':'Dry oats|Banana|Soy milk|Cinnamon',
 'Chana chaat':'Chickpeas|Tomato|Cucumber|Lemon|Apple',
 'Yogurt bowl':'Plain yogurt|Dry oats|Apple|Pumpkin seeds',
 'Egg & roti':'Egg:100|Roti / chapati:80|Spinach|Orange',
 'Dal & rice':'Masoor dal:200|Brown rice:200|Carrots|Cucumber|Oil / ghee',
 'Chana wrap':'Roti / chapati:80|Chickpeas:180|Cabbage|Mint',
 'Paneer plate':'Paneer:100|Roti / chapati:80|Bell peppers|Cucumber|Tomato',
 'Chicken bowl':'Chicken breast:150|Brown rice:200|Cucumber|Tomato',
 'Fruit & seeds':'Apple|Pumpkin seeds','Roasted chana':'Roasted chana|Orange','Dahi & fruit':'Plain yogurt|Banana',
 'Rajma bowl':'Kidney beans:200|White rice:180|Mixed vegetables',
 'Tofu stir-fry':'Tofu:150|Broccoli|Carrots|Brown rice|Oil / ghee',
 'Palak paneer':'Spinach:180|Paneer:100|Roti / chapati:80|Oil / ghee',
 'Fish & potatoes':'Grilled fish:200|Potatoes:260|Green beans|Oil / ghee'
};
const aliases={
 'White rice':'chawal chawal chaval', 'Brown rice':'chawal chaval','Plain yogurt':'dahi yoghurt',
 'Egg':'anda anday andaay','Milk':'doodh dudh','Masoor dal':'daal lentils','Chicken breast':'murghi murgh',
 'Potatoes':'aloo potato','Chickpeas':'chana channay','Kidney beans':'rajma','Grilled fish':'machli',
 'Spinach':'palak','Banana':'kela','Apple':'saib seb','Sugar':'cheeni','Almonds':'badam','Dates':'khajoor',
 'Chai with sugar ≈':'tea','Roti / chapati':'chapatti phulka','Dry oats':'oatmeal'
};
export const matches=(name,q)=>(name+' '+(aliases[name]||'')).toLowerCase().includes(q.trim().toLowerCase());
export const kcal=(name,g)=>Math.round(catalog[name][0]*g/100);
export function recipe(name,i,target){
 const base=recipes[name].split('|').map(s=>{const [key,g]=s.split(':');return [key,+g||catalog[key][1]]});
 const sum=items=>items.reduce((n,[key,g])=>n+kcal(key,g),0);
 const ratio=target?target*[.25,.30,.12,.33][i]/sum(base):1;
 const items=base.map(([key,g])=>[key,Math.max(1,Math.round(g*ratio))]);
 return {name,items,detail:items.map(([k,g])=>k+' '+g+'g ('+kcal(k,g)+' kcal)').join(' · '),cal:sum(items)};
}
export function entries(day){
 try{return JSON.parse(localStorage.tempoFood||'[]').filter(x=>x.day===day&&x.cal>0)}catch{return []}
}
export const total=day=>entries(day).reduce((s,x)=>s+x.cal,0);
export const target=p=>localStorage.tempoTargetKey===JSON.stringify(p)?Number(localStorage.tempoKcal)||0:0;
export function change(day,item,index){
 const all=JSON.parse(localStorage.tempoFood||'[]');
 const list=entries(day);
 if(item)list.push({name:item.name,detail:item.detail,cal:item.cal,day});else list.splice(index,1);
 localStorage.tempoFood=JSON.stringify([...all.filter(x=>x.day!==day&&x.day>=day-365),...list]);
}
