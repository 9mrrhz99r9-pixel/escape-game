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

 let lastDrawTime=performance.now();

 let playerAnimTime=0;
 let playerFrame=0;

 function draw(){
 const now=performance.now();
 const dt=Math.min((now-lastDrawTime)/1000,0.05);
 lastDrawTime=now;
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

 const playerStep=5*dt;
 renderPosition.x+=Math.sign(player.x-renderPosition.x)*Math.min(Math.abs(player.x-renderPosition.x),playerStep);
 renderPosition.y+=Math.sign(player.y-renderPosition.y)*Math.min(Math.abs(player.y-renderPosition.y),playerStep);

 const ox=renderPosition.x*TILE-r.width/2;
 const oy=renderPosition.y*TILE-r.height/2;

 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  let wx=Math.floor(ox/TILE)+x;
  let wy=Math.floor(oy/TILE)+y;
  if(wx<0||wy<0||wx>=f.w||wy>=f.h)continue;

  let px=wx*TILE-ox;
  let py=wy*TILE-oy;
  let t=f.a[wy][wx];

  
  const assetKey=t===1?'wall':t===2?'atrium':'floor';

  window.GameAssets.draw(
   ctx,
   assetKey,
   px,py,TILE,TILE,
   (ctx,x,y,w,h)=>{
    ctx.fillStyle=t===1?'#52616a':t===2?'#0b171d':'#29383e';
    ctx.fillRect(x,y,w,h);
    ctx.strokeStyle='rgba(170,195,201,.08)';
    ctx.strokeRect(x,y,w,h);
   }
  );

 }

  // 店舗・施設
f.stores.forEach(s=>{
  const px=s.x*TILE-ox;
  const py=s.y*TILE-oy;

  window.GameAssets.draw(
    ctx,
    'sign',
    px,py,64,32,
    (ctx,x,y)=>{
      ctx.fillStyle='#b8c8c4';
      ctx.fillRect(x,y,64,32);
    }
  );

  ctx.fillStyle='#23343b';
  ctx.font='10px sans-serif';
  ctx.textAlign='center';
  ctx.fillText(s.name,px+32,py+19);
  ctx.textAlign='left';
});

 f.objects.forEach(o=>{
  let px=o.x*TILE-ox+8,py=o.y*TILE-oy+8;

  
  if(o.type==='drop'){
   window.GameAssets.draw(
    ctx,o.item,
    o.x*TILE-ox,o.y*TILE-oy,
    TILE,TILE,
    (ctx,x,y)=>{
     ctx.save();
     ctx.shadowColor='#ffe66d';
     ctx.shadowBlur=12;
     ctx.fillStyle='#ffe66d';
     ctx.fillRect(x+12,y+12,8,8);
     ctx.restore();
    }
   );
   return;
  }


  
  const objectKey={
   shelf:'shelf',
   cabinet:'cabinet',
   desk:'desk',
   terminal:'terminal'
  }[o.type]||'object';

  window.GameAssets.draw(
   ctx,
   objectKey,
   o.x*TILE-ox,
   o.y*TILE-oy,
   objectKey==='shelf'?TILE*2:TILE,
   TILE,
   (ctx,x,y,w,h)=>{
    ctx.fillStyle=o.type==='terminal'?'#d6a85f':'#9cabb0';
    ctx.fillRect(x+8,y+8,16,16);
    ctx.fillStyle='#23343b';
    ctx.fillRect(x+12,y+12,8,8);
   }
  );

});

 
 f.lockers.forEach(o=>{
  window.GameAssets.draw(
   ctx,'locker',
   o.x*TILE-ox,o.y*TILE-oy,
   TILE,TILE,
   (ctx,x,y)=>{
    ctx.fillStyle='#54717b';
    ctx.fillRect(x+4,y+2,24,28);
   }
  );
 });

 f.stairs.forEach(o=>{
  window.GameAssets.draw(
   ctx,'stairs',
   o.x*TILE-ox,o.y*TILE-oy,
   TILE,TILE,
   (ctx,x,y)=>{
    ctx.fillStyle='#c6a86e';
    ctx.fillRect(x+4,y+4,24,24);
    ctx.fillStyle='#18242a';
    ctx.font='10px sans-serif';
    ctx.fillText('⇅',x+9,y+19);
   }
  );
 });


 
 getEnemies().filter(e=>e.floor===getCurrentFloor()).forEach(e=>{
  if(!isPaused()){
   const enemyStep=3.333*dt;

   e.renderX+=Math.sign(e.x-e.renderX)*
    Math.min(Math.abs(e.x-e.renderX),enemyStep);

   e.renderY+=Math.sign(e.y-e.renderY)*
    Math.min(Math.abs(e.y-e.renderY),enemyStep);
  }

  const moving=
   Math.abs(e.x-e.renderX)>0.05||
   Math.abs(e.y-e.renderY)>0.05;

  if(!isPaused()&&moving){
   e.animTime=(e.animTime||0)+dt;

   if(e.animTime>=0.14){
    e.animTime=0;
    e.animFrame=((e.animFrame||0)+1)%4;
   }
  }else{
   e.animFrame=0;
   e.animTime=0;
  }

  const direction=dirs[e.dir]?.n||'down';

  window.GameAssets.drawSprite(
   ctx,
   'enemy1',
   e.animFrame||0,
   direction,
   e.renderX*TILE-ox-32,
   e.renderY*TILE-oy-64,
   64,96,
   (ctx,x,y,w,h)=>{
    ctx.fillStyle='#a34d55';
    ctx.beginPath();
    ctx.arc(x+w/2,y+h/2,24,0,Math.PI*2);
    ctx.fill();
   }
  );
 });

 
 if(!isHidden()){
  const moving=
   Math.abs(player.x-renderPosition.x)>0.05||
   Math.abs(player.y-renderPosition.y)>0.05;

  if(!isPaused()&&moving){
   playerAnimTime+=dt;

   while(playerAnimTime>=0.14){
  playerAnimTime-=0.14;
  playerFrame=(playerFrame+1)%4;
}
  }else{
   playerFrame=0;
   playerAnimTime=0;
  }

  const direction=dirs[player.dir]?.n||'down';

  window.GameAssets.drawSprite(
   ctx,
   'player',
   playerFrame,
   direction,
   renderPosition.x*TILE-ox-24,
   renderPosition.y*TILE-oy-19,
   48,51,
   (ctx,x,y,w,h)=>{
    ctx.fillStyle='#8bd3c7';
    ctx.beginPath();
    ctx.arc(x+w/2,y+h/2,10,0,Math.PI*2);
    ctx.fill();
   }
  );
 }

 if(getCurrentFloor()===1){
  ctx.fillStyle=getSystemOn()?'#8bd3c7':'#8a9ba0';
  ctx.fillRect(exitPos.x*TILE-ox,exitPos.y*TILE-oy,32,8);
 }

 requestAnimationFrame(draw);
 }

 return {draw};
}

window.GameRender={createRenderer};

})();