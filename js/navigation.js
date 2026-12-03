(()=>{
'use strict';

function createNavigation(options){
 const {
  getCurrentFloor,
  setCurrentFloor,
  getPlayer,
  getFloor,
  floorNames,
  setRenderPosition,
    toast,
  $,
  nearest,
  getHidden,
  getSelected,
  getInventory,
  setNearObj,
  setNearLocker,
  setNearStair,
  getNearStair,
 }=options;

 function nearby(){
  const f=getFloor();
  const player=getPlayer();

  const nearObj=nearest(f.objects,player.x,player.y,1.5);
  const nearLocker=nearest(f.lockers,player.x,player.y,1.2);
  const nearStair=nearest(f.stairs,player.x,player.y,1.5);

  setNearObj(nearObj);
  setNearLocker(nearLocker);
  setNearStair(nearStair);

  $('investigateBtn').disabled=!nearObj;
  $('hideBtn').disabled=!nearLocker||getHidden();
  $('floorBtn').disabled=!nearStair||getHidden();
  $('pickupBtn').disabled=true;
  $('useBtn').disabled=!(getCurrentFloor()===0&&nearObj?.type==='terminal')&&(getSelected()<0||!getInventory()[getSelected()]);
 }

 function setFloor(level){
  setCurrentFloor(level);

  const player=getPlayer();
  player.floor=level;

  const f=getFloor();
  const st=f.stairs[0];

  player.x=st.x;
  player.y=st.y+1;
  player.step=0;

  setRenderPosition(player.x,player.y);

  toast(level===0?'B1 防災センター':floorNames[level]+'へ移動');
  nearby();
 }

 function interactFloor(){
  const nearStair=getNearStair();
  if(!nearStair)return;

  const currentFloor=getCurrentFloor();

  if(currentFloor===0)setFloor(1);
  else if(currentFloor===1)setFloor(nearStair.y<getFloor().h/2?2:0);
  else if(currentFloor===2)setFloor(nearStair.y<getFloor().h/2?3:1);
  else setFloor(2);
 }

  return {setFloor,interactFloor,nearby};
}

window.GameNavigation={createNavigation};

})();
