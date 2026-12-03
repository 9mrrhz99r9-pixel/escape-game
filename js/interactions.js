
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

window.GameInteractions={createLocker};

})();
