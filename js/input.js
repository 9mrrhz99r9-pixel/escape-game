(()=>{
'use strict';

function createInput(options){
 const {
  canvas,
  $,
  isRunning,
  isPaused,
  getPointer,
  setPointer,
  setMoveDir,
  getHidden,
  setHidden,
  toast,
  resetGame,
  pause,
  openInventory,
  hideInLocker,
  interactFloor,
  investigate,
  useSelected,
  dropSelected,
  useTerminal,
  getCurrentFloor,
  getNearObj,
  tapAction
 }=options;

 function bind(){
  canvas.addEventListener('pointerdown',e=>{
   if(!isRunning()||isPaused())return;
   setPointer({x:e.clientX,y:e.clientY});
   canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove',e=>{
   const pointer=getPointer();
   if(!pointer||!isRunning()||isPaused())return;

   const dx=e.clientX-pointer.x;
   const dy=e.clientY-pointer.y;

   if(Math.hypot(dx,dy)>6){
    setMoveDir(
     Math.abs(dx)>Math.abs(dy)
      ?(dx>0?'right':'left')
      :(dy>0?'down':'up')
    );
    setPointer({x:e.clientX,y:e.clientY});

    if(getHidden()){
     setHidden(false);
     toast('ロッカーから出た');
    }
   }
  });

  const stopMove=()=>{
   setPointer(null);
   setMoveDir(null);
  };

  canvas.addEventListener('pointerup',stopMove);
  canvas.addEventListener('pointercancel',stopMove);

  $('start').onclick=resetGame;
  $('pause').onclick=pause;
  $('inventoryBtn').onclick=openInventory;
  $('investigateBtn').onclick=investigate;
  $('hideBtn').onclick=hideInLocker;
  $('floorBtn').onclick=interactFloor;

  $('useBtn').onclick=()=>{
   if(getCurrentFloor()===0&&getNearObj()?.type==='terminal'){
    useTerminal();
   }else{
    useSelected();
   }
  };

  $('dropBtn').onclick=dropSelected;
 }

 return {bind};
}

window.GameInput={createInput};

})();