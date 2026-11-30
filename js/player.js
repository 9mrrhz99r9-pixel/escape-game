
(()=>{
'use strict';

function movePlayer(state){
 const {
  moveDir,
  running,
  paused,
  hidden,
  dirs,
  player,
  floor,
  walkable
 } = state;

 if(!moveDir||!running||paused||hidden)return;

 let d=dirs.find(x=>x.n===moveDir);
 if(!d)return;

 const nx=player.x+d.x;
 const ny=player.y+d.y;

 if(walkable(floor,nx,ny)){
  player.x=nx;
  player.y=ny;
  player.dir=dirs.indexOf(d);
 }
}

window.GamePlayer={movePlayer};

})();
