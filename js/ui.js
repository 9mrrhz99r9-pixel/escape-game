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

function updateHud(floorName,food,water,gameSeconds){
 $('floor').textContent=floorName;
 $('foodFill').style.width=food+'%';
 $('waterFill').style.width=water+'%';

 const minutes=Math.floor(gameSeconds/12.5);
 const total=8*60+minutes;
 const h=Math.floor(total/60)%24;
 const m=total%60;
 const ampm=h<12?'AM':'PM';
 const hh=h%12||12;

 $('clock').textContent=`${ampm} ${hh}:${String(m).padStart(2,'0')}`;
}

function createPause(openInventory,isRunning,setPaused,setRunning){
 return function pause(){
  if(!isRunning())return;

  setPaused(true);
  showPanel('PAUSE',`<button class="big" id="resume">再開</button><button class="big" id="invFromPause">所持品</button><button class="big" id="backTitle">タイトルへ戻る</button>`);

  $('resume').onclick=()=>{
   hidePanel();
   setPaused(false);
  };

  $('invFromPause').onclick=openInventory;

  $('backTitle').onclick=()=>{
   setRunning(false);
   hidePanel();
   $('titleScreen').style.display='flex';
  };
 };
}

 return {toast,showPanel,hidePanel,bindEnd,formatTime,updateHud,createPause};
}

window.GameUI={createUI};

})();
