(()=>{
'use strict';

const {
  TILE,
  floorNames,
  dirs,
  partNames,
  itemDefs,
  spawnPatterns
} = window.GameConfig;

const canvas=document.getElementById('map');
const ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const ui=window.GameUI.createUI($,value=>{paused=value});
const toast=ui.toast;
const showPanel=ui.showPanel;
const hidePanel=ui.hidePanel;
const bindEnd=ui.bindEnd;
const formatTime=ui.formatTime;
const floors={};
const {
 makeFloor,
 walkable,
 addObject,
 bfs,
 canSee,
 initMaps,
 nearest
} = window.GameMap;
let currentFloor=1,player={x:4,y:4,dir:1,step:0},enemies=[],running=false,paused=false,hidden=false;
let food=100,water=100,gameSeconds=0,selected=-1,inventory=Array(5).fill(null),storage=[Array(16).fill(null),Array(16).fill(null),Array(16).fill(null)];
let spawnSet=0,systemOn=false,exitPos={x:3,y:15},lastTick=0,moveAccum=0,moveDir=null,nearObj=null,nearLocker=null,nearStair=null;
let replenishFoodCount=10,replenishWaterCount=10;
let renderPlayerX=4,renderPlayerY=4;

const renderer=window.GameRender.createRenderer(ctx,{
 canvas,
 $,
 TILE,
 dirs,
 getFloor,
 getPlayer:()=>player,
 getEnemies:()=>enemies,
 getCurrentFloor:()=>currentFloor,
 isPaused:()=>paused,
 isHidden:()=>hidden,
 getSystemOn:()=>systemOn,
 exitPos,
 renderPosition:{
  get x(){return renderPlayerX},
  set x(value){renderPlayerX=value},
  get y(){return renderPlayerY},
  set y(value){renderPlayerY=value}
 }
});

initMaps(floors);

const gameFlow=window.GameFlow.createGameFlow({
 floors,
 spawnPatterns,
 $,
 toast,
 hidePanel,

 setCurrentFloor:value=>{currentFloor=value},
 setFood:value=>{food=value},
 setWater:value=>{water=value},
 setGameSeconds:value=>{gameSeconds=value},
 setInventory:value=>{inventory=value},
 getStorage:()=>storage,
 setStorage:value=>{storage=value},
 setSelected:value=>{selected=value},
 setSystemOn:value=>{systemOn=value},
 setHidden:value=>{hidden=value},
 setPaused:value=>{paused=value},
 setPlayer:value=>{player=value},
 setEnemies:value=>{enemies=value},

 setRenderPosition:(x,y)=>{
  renderPlayerX=x;
  renderPlayerY=y;
 },

 setReplenishCounts:(foodCount,waterCount)=>{
  replenishFoodCount=foodCount;
  replenishWaterCount=waterCount;
 },

 setLastTick:value=>{lastTick=value},
 setRunning:value=>{running=value}
});

function resetGame(){
 currentFloor=1;food=100;water=100;gameSeconds=0;inventory=Array(5).fill(null);storage=storage.map(()=>Array(16).fill(null));selected=-1;systemOn=false;hidden=false;paused=false;
 spawnSet=Math.floor(Math.random()*spawnPatterns.length);let sp=spawnPatterns[spawnSet];player={x:sp.p[0],y:sp.p[1],dir:1,step:0,floor:1};renderPlayerX=player.x;renderPlayerY=player.y;
 enemies=[];
 for(let l=1;l<=3;l++){let pos=sp.e[l-1];enemies.push({floor:l,homeFloor:l,x:pos[0],y:pos[1],renderX:pos[0],renderY:pos[1],dir:2,mode:'patrol',lost:0,routeIndex:0,move:0,path:[],target:null,patrolIndex:0})}
 const itemCounts=window.GameItems.initializeItems(floors);
replenishFoodCount=itemCounts.foodCount;
replenishWaterCount=itemCounts.waterCount;
 lastTick=performance.now();running=true;hidePanel();$('titleScreen').style.display='none';toast('AM 8:00 — モール内で脱出に必要な物資を探そう');
}
function getFloor(){return floors[currentFloor]}
function nearby(){
 const f=getFloor();
nearObj=nearest(f.objects,player.x,player.y,1.5);
nearLocker=nearest(f.lockers,player.x,player.y,1.2);
nearStair=nearest(f.stairs,player.x,player.y,1.5);
 $('investigateBtn').disabled=!nearObj;
 $('hideBtn').disabled=!nearLocker||hidden;
 $('floorBtn').disabled=!nearStair||hidden;
 $('pickupBtn').disabled=true;
 $('useBtn').disabled=!(currentFloor===0&&nearObj?.type==='terminal')&&(selected<0||!inventory[selected]);
}
function setFloor(level){
 currentFloor=level;player.floor=level;const f=getFloor();const st=f.stairs[0];player.x=st.x;player.y=st.y+1;player.step=0;renderPlayerX=player.x;renderPlayerY=player.y;toast(level===0?'B1 防災センター':floorNames[level]+'へ移動');nearby();
}
function movePlayer(){
 window.GamePlayer.movePlayer({
  moveDir,
  running,
  paused,
  hidden,
  dirs,
  player,
  floor:getFloor(),
  walkable
 });
}
function enemyStep(e){
 window.GameEnemy.enemyStep(e,{
  floors,
  currentFloor,
  hidden,
  player,
  canSee,
  bfs,
  dirs,
  gameOver
 });
}

function update(dt){
 if(!running||paused)return;
 gameSeconds+=dt;
food=Math.max(0,food-dt*(100/900));
water=Math.max(0,water-dt*(100/900));
 if(food<=0||water<=0){gameOver('食料または水分が尽きました');return}
 // one in-game day every 300 real seconds; replenish food/drink
 if(Math.floor(gameSeconds/300)>Math.floor((gameSeconds-dt)/300)){replenish();toast('食料・飲料水が補充されました')}
 moveAccum+=dt;if(moveAccum>=.20){moveAccum=0;movePlayer()}
 if(systemOn&&currentFloor===1&&player.x===exitPos.x&&player.y===exitPos.y){
 clearGame();
 return;
}
enemies.forEach(e=>{e.move+=dt;if(e.move>=.30){e.move=0;enemyStep(e)}});
 if(hidden){const e=enemies.find(x=>x.floor===currentFloor&&x.mode==='chase');if(e&&Math.abs(e.x-player.x)+Math.abs(e.y-player.y)===0)gameOver('隠れ場所まで怪異が来ました')}
 nearby();updateHud();
}
function replenish(){
 window.GameItems.replenish(
  floors,
  replenishFoodCount,
  replenishWaterCount
 );
}
function updateHud(){
 $('floor').textContent=floorNames[currentFloor];$('foodFill').style.width=food+'%';$('waterFill').style.width=water+'%';
 const minutes=Math.floor(gameSeconds/12.5),total=8*60+minutes,h=Math.floor(total/60)%24,m=total%60,ampm=h<12?'AM':'PM',hh=h%12||12;
 $('clock').textContent=`${ampm} ${hh}:${String(m).padStart(2,'0')}`;
}
function gameOver(reason){running=false;hidden=false;showPanel('GAME OVER',`<p>${reason}</p><p>生存時間：${formatTime(gameSeconds)}</p><button class="big" id="toTitle">タイトルへ戻る</button><button class="big" id="retry">リトライ</button>`);bindEnd(resetGame)}
function clearGame(){running=false;showPanel('GAME CLEAR',`<p>脱出成功</p><p>クリア時間：${formatTime(gameSeconds)}</p><button class="big" id="toTitle">タイトルへ戻る</button><button class="big" id="retry">リトライ</button>`);bindEnd(resetGame)}
const inventoryUI=window.GameInventory.createInventory({
 $,
 itemDefs,

 getInventory:()=>inventory,
 getStorage:()=>storage,
 getSelected:()=>selected,
 getNearObj:()=>nearObj,
 toast,

 getFood:()=>food,
 getWater:()=>water,
 setFood:value=>{food=value},
 setWater:value=>{water=value},
 updateHud,

 setSelected:value=>{selected=value},
 setPaused:value=>{paused=value},

 hidePanel,
});

const openInventory=inventoryUI.openInventory;
const openStorage=inventoryUI.openStorage;
function pause(){if(!running)return;paused=true;showPanel('PAUSE',`<button class="big" id="resume">再開</button><button class="big" id="invFromPause">所持品</button><button class="big" id="backTitle">タイトルへ戻る</button>`);$('resume').onclick=()=>{hidePanel();paused=false};$('invFromPause').onclick=openInventory;$('backTitle').onclick=()=>{running=false;hidePanel();$('titleScreen').style.display='flex'}}
function hideInLocker(){if(!nearLocker)return;hidden=true;toast('ロッカーに隠れた — 移動入力で出る');}
function useTerminal(){
 const have=partNames.every((_,i)=>inventory.includes('part'+i));
 if(!have){toast('今は動かない');return}
 for(let i=0;i<4;i++){let n=inventory.indexOf('part'+i);if(n>=0)inventory[n]=null}
 systemOn=true;toast('防災システムが起動した。1F正面入口へ向かおう');
}
function interactFloor(){
 if(!nearStair)return;
 if(currentFloor===0)setFloor(1);else if(currentFloor===1)setFloor(nearStair.y<getFloor().h/2?2:0);else if(currentFloor===2)setFloor(nearStair.y<getFloor().h/2?3:1);else setFloor(2);
}

const draw=renderer.draw;

let pointer=null;
canvas.addEventListener('pointerdown',e=>{if(!running||paused)return;pointer={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!pointer||!running||paused)return;let dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;if(Math.hypot(dx,dy)>12){moveDir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');pointer={x:e.clientX,y:e.clientY};if(hidden){hidden=false;toast('ロッカーから出た')}}});
canvas.addEventListener('pointerup',()=>{pointer=null;moveDir=null});canvas.addEventListener('pointercancel',()=>{pointer=null;moveDir=null});
$('start').onclick=resetGame;$('pause').onclick=pause;
$('inventoryBtn').onclick=openInventory;$('investigateBtn').onclick=inventoryUI.investigate;
$('useBtn').onclick=()=>{if(currentFloor===0&&nearObj?.type==='terminal')useTerminal();else inventoryUI.useSelected()};
$('dropBtn').onclick=inventoryUI.dropSelected;
let last=performance.now();function loop(now){let dt=Math.min((now-last)/1000,.05);last=now;update(dt);requestAnimationFrame(loop)}requestAnimationFrame(loop);draw();updateHud();
})();