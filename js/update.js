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

 function update(dt){
  if(!isRunning()||isPaused())return;

  const previousGameSeconds=getGameSeconds();
  const gameSeconds=previousGameSeconds+dt;
  setGameSeconds(gameSeconds);

  setFood(Math.max(0,getFood()-dt*(100/900)));
  setWater(Math.max(0,getWater()-dt*(100/900)));

  if(getFood()<=0||getWater()<=0){
   gameOver('食料または水分が尽きました');
   return;
  }

  if(Math.floor(gameSeconds/300)>Math.floor(previousGameSeconds/300)){
   replenish();
   toast('食料・飲料水が補充されました');
  }

  let moveAccumValue=getMoveAccum()+dt;

  if(moveAccumValue>=0.20){
   moveAccumValue=0;
   movePlayer();
  }

  setMoveAccum(moveAccumValue);

  const player=getPlayer();

  if(getSystemOn()&&getCurrentFloor()===1&&player.x===exitPos.x&&player.y===exitPos.y){
   clearGame();
   return;
  }

  getEnemies().forEach(e=>{
   e.move+=dt;
   if(e.move>=0.30){
    e.move=0;
    enemyStep(e);
   }
  });

  if(isHidden()){
   const e=getEnemies().find(x=>x.floor===getCurrentFloor()&&x.mode==='chase');
   if(e&&Math.abs(e.x-player.x)+Math.abs(e.y-player.y)===0){
    gameOver('隠れ場所まで怪異が来ました');
   }
  }

  nearby();
  updateHud();
 }

 return {update};

}

window.GameUpdate={createUpdater};

})();
