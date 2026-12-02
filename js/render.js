(()=>{
'use strict';

function createRenderer(ctx,options){
 const {
  canvas,
  $,
  TILE,
  dirs,
  getFloor,
  getPlayer,
  getEnemies,
  getCurrentFloor,
  isPaused,
  isHidden,
  getSystemOn,
  exitPos,
  renderPosition
 }=options;
 function draw(){

 }

 return {draw};
}

window.GameRender={createRenderer};

})();
