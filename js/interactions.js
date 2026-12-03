
(()=>{
'use strict';

function createLocker(options){
 const {
  getNearLocker,
  setHidden,
  toast
 }=options;

 function hideInLocker(){
  if(!getNearLocker())return;
  setHidden(true);
  toast('ロッカーに隠れた — 移動入力で出る');
 }

 return {hideInLocker};
}

function createTerminal(options){
 const {
  partNames,
  getInventory,
  setInventory,
  setSystemOn,
  toast
 }=options;

 function useTerminal(){
  const inventory=getInventory();
  const have=partNames.every((_,i)=>inventory.includes('part'+i));
  if(!have){toast('今は動かない');return}
  for(let i=0;i<4;i++){
   const n=inventory.indexOf('part'+i);
   if(n>=0)inventory[n]=null;
  }
  setInventory(inventory);
  setSystemOn(true);
  toast('防災システムが起動した。1F正面入口へ向かおう');
 }

 return {useTerminal};
}

window.GameInteractions={createLocker,createTerminal};

})();
