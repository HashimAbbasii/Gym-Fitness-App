import {recipe} from './diary.mjs';

// Sum shared ingredients before subtracting stock. Quantities use the same
// edible/prepared weights as the diary, including cooked grains and beans.
export function basket(menu,stock){
 const grams=new Map();
 for(const meal of menu)for(const [food,g] of meal.items)grams.set(food,(grams.get(food)||0)+g);
 let cost=0,unknown=0;
 const need=[];
 for(const [food,g] of grams){
  const [have=0,price]=stock[food]||[];
  const missing=Math.max(0,g-have);
  if(!missing)continue;
  need.push([food,missing]);
  if(price>0)cost+=price*missing/1000;else unknown++;
 }
 return {need,unknown,cost:Math.ceil(cost)};
}
export function bestMenu(options,stock){
 let winner,score;
 function visit(menu){
  if(menu.length<options.length){
   for(const m of options[menu.length])visit([...menu,m]);
   return;
  }
  const {need,cost,unknown}=basket(menu,stock);
  // Prefer no purchases, then complete quotes. With unknown prices compare
  // the number of missing ingredients instead of treating them as free.
  const rank=need.length===0?0:unknown?1e10+need.length:1+cost;
  if(!winner||rank<score){winner=menu;score=rank}
 }
 visit([]);return winner;
}
export function pantry(root,pools,limit,apply){
 let stock={};
 try{stock=JSON.parse(localStorage.tempoStock||'{}')||{}}catch{}
 const options=pools.map((pool,i)=>pool.map(([name])=>recipe(name,i,limit)));
 const foods=[...new Set(options.flat(1).flatMap(m=>m.items.map(([name])=>name)))].sort();
 root.innerHTML=`<small>PLAN CHECK · TODAY</small><h3></h3><p class="quote"></p>
 <details><summary>Shopping list</summary><p class="shopping"></p></details>
 <details><summary>My ingredients &amp; prices</summary>
 <p>Enter what is available for today, in edible grams. Use cooked weights and corresponding prices for prepared ingredients. Blank prices stay unknown. Saved quantities are a planning snapshot, not deducted by logging.</p>
 <label>Daily shopping budget · Rs<input id="cash" type="number" min="0" placeholder="Optional"></label>
 <div class="stock"></div></details>
 <button class="primary">Find a practical menu</button>
 <p>Uses your diet choices. Prefers food at home, then fully priced baskets. With incomplete prices it compares missing ingredient counts.</p>`;
 const $=s=>root.querySelector(s);
 const cash=$('#cash');
 cash.value=localStorage.tempoCash||'';
 let menu=[];
 function show(items){
  menu=items;
  const {need,unknown,cost}=basket(items,stock);
  $('h3').textContent=need.length?need.length+' ingredients to buy':'All ingredients available';
  const diff=Number(cash.value)-cost;
  $('.quote').textContent=unknown?'Incomplete estimate · '+unknown+' missing prices · known subtotal Rs '+cost:
   'Estimated groceries · Rs '+cost+(cash.value===''?'':' · Rs '+Math.abs(diff)+(diff<0?' over budget':' left'));
  $('.shopping').textContent=need.map(([k,g])=>k+' '+g+'g').join(' · ')||'Nothing to buy';
 }
 cash.oninput=()=>{localStorage.tempoCash=cash.value;show(menu)};
 for(const food of foods){
  const row=document.createElement('div');
  row.innerHTML='<span></span><input type="number" min="0" placeholder="Have g"><input type="number" min="0" placeholder="Rs/kg">';
  row.firstChild.textContent=food;
  const fields=[...row.querySelectorAll('input')];
  fields.forEach((field,i)=>{
   field.value=stock[food]?.[i]||'';
   field.setAttribute('aria-label',food+' '+field.placeholder);
   field.oninput=()=>{
    stock[food]=fields.map(f=>Math.max(0,Number(f.value)));
    localStorage.tempoStock=JSON.stringify(stock);show(menu);
   };
  });
  $('.stock').append(row);
 }
 $('button').onclick=()=>apply(bestMenu(options,stock));
 return show;
}
