(()=>{
'use strict';

function createUpdater(options){

 const {
  isRunning,
  isPaused,
  getGameSeconds,
  setGameSeconds,
  getFood,
  setFood,
  getWater,
  setWater,
  gameOver,
  replenish,
  toast,
  getMoveAccum,
  setMoveAccum,
  movePlayer,
  getSystemOn,
  getCurrentFloor,
  getPlayer,
  exitPos,
  clearGame,
  getEnemies,
  enemyStep,
  isHidden,
  nearby,
  updateHud
 }=options;

}

window.GameUpdate={createUpdater};

})();
