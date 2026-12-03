(()=>{
'use strict';

function createGameFlow(options){
 const {
  floors,
  spawnPatterns,
  $,
    toast,
  hidePanel,
  showPanel,
  formatTime,
  bindEnd,
  setCurrentFloor,
  setFood,
  setWater,
  setGameSeconds,
  setInventory,
  getStorage,
  getGameSeconds,
  setStorage,
  setSelected,
  setSystemOn,
  setHidden,
  setPaused,
  setPlayer,
  setEnemies,
  setRenderPosition,
  setReplenishCounts,
  setLastTick,
  setRunning
 }=options;

 function resetGame(){
  setCurrentFloor(1);
  setFood(100);
  setWater(100);
  setGameSeconds(0);
  setInventory(Array(5).fill(null));
  setStorage(getStorage().map(()=>Array(16).fill(null)));
  setSelected(-1);
  setSystemOn(false);
  setHidden(false);
  setPaused(false);

  const spawnSet=Math.floor(Math.random()*spawnPatterns.length);
  const sp=spawnPatterns[spawnSet];

  const player={
   x:sp.p[0],
   y:sp.p[1],
   dir:1,
   step:0,
   floor:1
  };

  setPlayer(player);
  setRenderPosition(player.x,player.y);

  const enemies=[];

  for(let l=1;l<=3;l++){
   const pos=sp.e[l-1];
   enemies.push({
    floor:l,
    homeFloor:l,
    x:pos[0],
    y:pos[1],
    renderX:pos[0],
    renderY:pos[1],
    dir:2,
    mode:'patrol',
    lost:0,
    routeIndex:0,
    move:0,
    path:[],
    target:null,
    patrolIndex:0
   });
  }

  setEnemies(enemies);

  const itemCounts=window.GameItems.initializeItems(floors);
  setReplenishCounts(itemCounts.foodCount,itemCounts.waterCount);

  setLastTick(performance.now());
  setRunning(true);
  hidePanel();
  $('titleScreen').style.display='none';
  toast('AM 8:00 — モール内で脱出に必要な物資を探そう');
 }

 function gameOver(reason){
  setRunning(false);
  setHidden(false);
  showPanel('GAME OVER',`<p>${reason}</p><p>生存時間：${formatTime(getGameSeconds())}</p><button class="big" id="toTitle">タイトルへ戻る</button><button class="big" id="retry">リトライ</button>`);
  bindEnd(resetGame);
 }

 function clearGame(){
  setRunning(false);
  showPanel('GAME CLEAR',`<p>脱出成功</p><p>クリア時間：${formatTime(getGameSeconds())}</p><button class="big" id="toTitle">タイトルへ戻る</button><button class="big" id="retry">リトライ</button>`);
  bindEnd(resetGame);
 }

  return {resetGame,gameOver,clearGame};

}

window.GameFlow={createGameFlow};

})();
