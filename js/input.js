(()=>{
'use strict';

function createInput(options){
 const {
  canvas,
  $,
  isRunning,
  isPaused,
  getMoveDir,
  setMoveDir,
  setPointer,
  getPointer,
  setHidden,
  toast,
  resetGame,
  pause,
  openInventory,
  investigate,
  useItem,
  dropItem,
  useTerminal,
  isTerminalNearby,
  getCurrentFloor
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

   let dx=e.clientX-pointer.x;
   let dy=e.clientY-pointer.y;

   if(Math.hypot(dx,dy)>12){
    setMoveDir(
     Math.abs(dx)>Math.abs(dy)
      ?(dx>0?'right':'left')
      :(dy>0?'down':'up')
    );
    setPointer({x:e.clientX,y:e.clientY});

    if(options.isHidden()){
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

  $('useBtn').onclick=()=>{
   if(getCurrentFloor()===0&&isTerminalNearby()){
    useTerminal();
   }else{
    useItem();
   }
  };

  $('dropBtn').onclick=dropItem;
 }

 return {bind};
}

window.GameInput={createInput};

})();
