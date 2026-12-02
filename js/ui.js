(()=>{
'use strict';

function createUI($,setPaused){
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

 function showPanel(title,body){
  setPaused(true);
  const p=$('panel');
  p.innerHTML=`<div class="panelbox"><h2>${title}</h2>${body}</div>`;
  p.classList.add('show');
 }

 function hidePanel(){
  $('panel').classList.remove('show');
 }

function formatTime(s){
 return `${Math.floor(s/60)}分${Math.floor(s%60)}秒`;
}

function bindEnd(resetGame){
 $('toTitle').onclick=()=>{
  hidePanel();
  $('titleScreen').style.display='flex';
 };
 $('retry').onclick=resetGame;
}

 return {toast,showPanel,hidePanel,bindEnd,formatTime};
}

window.GameUI={createUI};

})();
