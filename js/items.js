
(()=>{
'use strict';

function initializeItems(floors){
  // Reset discoveries and remove dropped items
 Object.values(floors).forEach(f=>{
  f.objects=f.objects.filter(o=>o.type!=='drop');

  f.objects.forEach(o=>{
   o.checked=false;
   o.item=null;
  });
 });

 // Place four unique parts
 const candidates=[];
 for(let l=1;l<=3;l++){
  floors[l].objects.forEach(o=>candidates.push(o));
 }

 for(let i=0;i<4;i++){
  const index=Math.floor(Math.random()*candidates.length);
  const pick=candidates.splice(index,1)[0];
  if(pick)pick.item='part'+i;
 }

 // Initial food and water
 let total=20+Math.floor(Math.random()*11);
 let foodCount=10+Math.floor(Math.random()*11);
 foodCount=Math.max(10,Math.min(20,foodCount,total-10));
 let waterCount=total-foodCount;

 const all=[];
 for(let l=1;l<=3;l++){
  floors[l].objects.forEach(o=>all.push(o));
 }

 const available=all.filter(o=>!o.item);
 available.sort(()=>Math.random()-.5);

 available.slice(0,foodCount).forEach(o=>{
  o.item='food';
 });
 available.slice(foodCount,foodCount+waterCount).forEach(o=>{
  o.item='water';
 });

 return {foodCount,waterCount};
}

function replenish(floors,foodCount,waterCount){
 const objects=[];
 for(let l=1;l<=3;l++){
  floors[l].objects.forEach(o=>objects.push(o));
 }

 const shuffled=objects.slice().sort(()=>Math.random()-.5);

 for(let i=0;i<foodCount;i++){
  const o=shuffled[i%shuffled.length];
  if(o){
   if(!o.item)o.item='food';
   else{
    const empty=shuffled.find(x=>!x.item);
    if(empty)empty.item='food';
   }
  }
 }

 for(let i=0;i<waterCount;i++){
  const o=shuffled[(foodCount+i)%shuffled.length];
  if(o){
   if(!o.item)o.item='water';
   else{
    const empty=shuffled.find(x=>!x.item);
    if(empty)empty.item='water';
   }
  }
 }
}

window.GameItems={
 initializeItems,
 replenish
};

})();
