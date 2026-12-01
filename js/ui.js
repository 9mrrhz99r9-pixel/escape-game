(()=>{
'use strict';

function createUI($){
 let toastTimer=null;

 function toast(msg){
  const t=$('toast');
  t.textContent=msg;
  t.style.display='block';
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{
   t.style.display='none';
  },2200);
 }

 return {toast};
}

window.GameUI={createUI};

})();
