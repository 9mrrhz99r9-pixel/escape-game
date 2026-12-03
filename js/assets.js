

(()=>{
'use strict';

const images={};

const assetList={
 floor:'assets/floor.png',
 wall:'assets/wall.png',
 atrium:'assets/atrium.png',

 shelf:'assets/shelf.png',
 cabinet:'assets/cabinet.png',
 desk:'assets/desk.png',
 terminal:'assets/terminal.png',
 object:'assets/object.png',

 locker:'assets/locker.png',
 stairs:'assets/stairs.png',

 enemy:'assets/enemy.png',
 player:'assets/player.png',

 item:'assets/item.png'
};

function load(key,src){
 const img=new Image();

 img.onload=()=>{
  images[key]=img;
 };

 img.onerror=()=>{
  console.warn('アセット読み込み失敗:',key,src);
 };

 img.src=src;
}

function loadAll(){
 Object.entries(assetList).forEach(([key,src])=>{
  load(key,src);
 });
}

function get(key){
 return images[key]||null;
}

function draw(ctx,key,x,y,w,h,fallback){
 const img=get(key);

 if(img){
  ctx.drawImage(img,x,y,w,h);
  return true;
 }

 if(fallback)fallback(ctx,x,y,w,h);
 return false;
}

window.GameAssets={
 load,
 loadAll,
 get,
 draw
};

})();
