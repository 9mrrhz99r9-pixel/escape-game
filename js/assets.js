
(()=>{
'use strict';

const images={};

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
 get,
 draw
};

})();
