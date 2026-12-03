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
  setNearStair
 }=options;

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

 return {setFloor,interactFloor};
}

window.GameNavigation={createNavigation};

})();
