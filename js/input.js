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

 let pointerDownAt=0;
 let hasMoved=false;
 const longPressTime=120;

 function bind(){
    canvas.addEventListener('pointerdown',e=>{
   if(!isRunning()||isPaused())return;

   pointerDownAt=performance.now();
   hasMoved=false;
   setPointer({x:e.clientX,y:e.clientY});
   canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove',e=>{
   const pointer=getPointer();
   if(!pointer||!isRunning()||isPaused())return;

   const elapsed=performance.now()-pointerDownAt;
   const dx=e.clientX-pointer.x;
   const dy=e.clientY-pointer.y;

   if(elapsed>=longPressTime&&Math.hypot(dx,dy)>6){
    hasMoved=true;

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
   const elapsed=performance.now()-pointerDownAt;

   if(!hasMoved&&elapsed<longPressTime){
    tapAction();
   }

   setPointer(null);
   setMoveDir(null);
  };

  canvas.addEventListener('pointerup',stopMove);
  canvas.addEventListener('pointercancel',()=>{
   setPointer(null);
   setMoveDir(null);
  });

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