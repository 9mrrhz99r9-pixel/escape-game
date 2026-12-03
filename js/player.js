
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

 const blockedByShelf=floor.objects.some(o=>
 o.type==='shelf'&&
 ny===o.y&&
 nx>=o.x&&
 nx<o.x+2
);

if(walkable(floor,nx,ny)&&!blockedByShelf){
  player.x=nx;
  player.y=ny;
  player.dir=dirs.indexOf(d);
}
}

window.GamePlayer={movePlayer};

})();
