
(()=>{
'use strict';

function getNextFloor(from,to){
 if(from===0)return 1;
 if(from===1)return to===0?0:2;
 if(from===2)return to<2?1:3;
 if(from===3)return 2;
 return from;
}

function getStairIndex(from,to){
 return from===0?0:(to>from?0:1);
}

function getEnemyStairInfo(from,to,floors){
 const nextFloor=getNextFloor(from,to);
 const stairIndex=getStairIndex(from,nextFloor);
 const destinationIndex=getDestinationStairIndex(from,nextFloor,stairIndex);

 return {
  nextFloor,
  target:floors[from].stairs[stairIndex],
  destination:floors[nextFloor].stairs[destinationIndex]
 };
}

function getDestinationStairIndex(from,to,index){
 if(to===0)return 0;
 if(from===0)return 1;
 return index;
}

function enemyStep(e, state){
 const {
  floors,
  currentFloor,
  hidden,
  player,
  canSee,
  bfs,
  dirs,
  gameOver
 } = state;

 let f=floors[e.floor];
 if(!f)return;

 const sees=currentFloor===e.floor&&!hidden&&canSee(e,player,f);

 if(sees){
  e.mode='chase';
  e.lost=0;
  e.target={x:player.x,y:player.y};
 }else if(e.mode==='chase'&&currentFloor===e.floor){
  e.lost+=.3;
  if(e.lost>=2){
   e.mode='return';
   e.target=f.patrol[e.patrolIndex];
  }
 }

 if(e.mode==='patrol'){
  let target=f.patrol[e.patrolIndex];
  if(e.x===target.x&&e.y===target.y)
   e.patrolIndex=(e.patrolIndex+1)%f.patrol.length;

  target=f.patrol[e.patrolIndex];
  e.path=bfs(f,e,target);

 }else if(e.mode==='chase'){
  if(currentFloor===e.floor){
   e.path=bfs(f,e,player);
  }else{
   const info=getEnemyStairInfo(e.floor,currentFloor,floors);
   e.path=bfs(f,e,info.target);

   if(e.x===info.target.x&&e.y===info.target.y){
    e.floor=info.nextFloor;
    e.x=info.destination.x;
    e.y=info.destination.y;
    e.path=[];
    f=floors[e.floor];
   }
  }

 }else if(e.mode==='return'){
  if(e.floor!==e.homeFloor){
   const info=getEnemyStairInfo(e.floor,e.homeFloor,floors);
   e.path=bfs(f,e,info.target);

   if(e.x===info.target.x&&e.y===info.target.y){
    e.floor=info.nextFloor;
    e.x=info.destination.x;
    e.y=info.destination.y;
    e.path=[];
    f=floors[e.floor];
   }
  }else{
   let target=f.patrol[e.patrolIndex];
   e.path=bfs(f,e,target);

   if(e.x===target.x&&e.y===target.y)
    e.mode='patrol';
  }
 }

 if(e.path&&e.path.length>1){
  let n=e.path[1];
  e.dir=dirs.findIndex(d=>d.x===n.x-e.x&&d.y===n.y-e.y);
  e.x=n.x;
  e.y=n.y;
 }

 if(currentFloor===e.floor&&e.x===player.x&&e.y===player.y){
  gameOver('怪異に捕まりました');
 }
}

window.GameEnemy={enemyStep};

})();
