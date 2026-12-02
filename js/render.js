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
 const r=$('view').getBoundingClientRect();
 const dpr=Math.min(devicePixelRatio||1,2);

 if(canvas.width!==Math.floor(r.width*dpr)||canvas.height!==Math.floor(r.height*dpr)){
  canvas.width=Math.floor(r.width*dpr);
  canvas.height=Math.floor(r.height*dpr);
 }

 ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.fillStyle='#0b1217';
 ctx.fillRect(0,0,r.width,r.height);

 const f=getFloor();
 const cols=Math.ceil(r.width/TILE)+2;
 const rows=Math.ceil(r.height/TILE)+2;

 const player=getPlayer();

 renderPosition.x+=(player.x-renderPosition.x)*Math.min(1,0.22);
 renderPosition.y+=(player.y-renderPosition.y)*Math.min(1,0.22);

 const ox=renderPosition.x*TILE-r.width/2;
 const oy=renderPosition.y*TILE-r.height/2;

 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  let wx=Math.floor(ox/TILE)+x;
  let wy=Math.floor(oy/TILE)+y;
  if(wx<0||wy<0||wx>=f.w||wy>=f.h)continue;

  let px=wx*TILE-ox;
  let py=wy*TILE-oy;
  let t=f.a[wy][wx];

  ctx.fillStyle=t===1?'#52616a':t===2?'#0b171d':'#29383e';
  ctx.fillRect(px,py,TILE,TILE);
  ctx.strokeStyle='rgba(170,195,201,.08)';
  ctx.strokeRect(px,py,TILE,TILE);
 }

 return {draw};
}

window.GameRender={createRenderer};

})();
