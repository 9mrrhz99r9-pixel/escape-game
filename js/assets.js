(()=>{
'use strict';

const images={};


const TILE_SIZE=32;

const assetSizes={
 floor:{width:32,height:32},
 wall:{width:32,height:32},
 atrium:{width:32,height:32},

 shelf:{width:64,height:32},
 cabinet:{width:32,height:32},
 desk:{width:32,height:32},
 terminal:{width:32,height:32},
 object:{width:32,height:32},
 sign:{width:64,height:32},

 locker:{width:32,height:32},
 stairs:{width:32,height:32},

 enemy:{width:64,height:64},
 player:{width:32,height:32},

  food:{width:32,height:32},
 water:{width:32,height:32},
 part0:{width:32,height:32},
 part1:{width:32,height:32},
 part2:{width:32,height:32},
 part3:{width:32,height:32}
};

const assetList={
 floor:'assets/reference/floor.PNG',
 wall:'assets/wall.png',
 atrium:'assets/atrium.png',

 shelf:'assets/reference/shelf.PNG',
 cabinet:'assets/cabinet.png',
 desk:'assets/desk.png',
 terminal:'assets/terminal.png',
 object:'assets/object.png',
 sign:'assets/sign.png',

 locker:'assets/locker.png',
 stairs:'assets/stairs.png',

 enemy:'assets/enemy.png',
 player:'assets/player.png',

  food:'assets/food.png',
 water:'assets/water.png',
 part0:'assets/part0.png',
 part1:'assets/part1.png',
 part2:'assets/part2.png',
 part3:'assets/part3.png'
};

const assetGroups={
 tiles:[
  'floor',
  'wall',
  'atrium'
 ],

 furniture:[
  'shelf',
  'cabinet',
  'desk',
  'terminal',
  'object'
 ],
 signs:[
  'sign'
 ],

 facilities:[
  'locker',
  'stairs'
 ],

 characters:[
  'player',
  'enemy'
 ],

  items:[
  'food',
  'water',
  'part0',
  'part1',
  'part2',
  'part3'
 ]
};

function load(key,src){
 const img=new Image();

 img.onload=()=>{
  images[key]=img;
 };

 img.onerror=()=>{
  delete images[key];
};

 img.src=src;
}

function validateAssets(){
 Object.keys(assetList).forEach(key=>{
  if(!assetSizes[key]){
   console.warn('サイズ未登録:',key);
  }
 });

 Object.keys(assetSizes).forEach(key=>{
  if(!assetList[key]){
   console.warn('画像未登録:',key);
  }
 });

 Object.entries(assetGroups).forEach(([group,keys])=>{
  keys.forEach(key=>{
   if(!assetList[key]){
    console.warn('分類先の画像未登録:',group,key);
   }
  });
 });
}

function loadAll(){
 validateAssets();

 Object.entries(assetList).forEach(([key,src])=>{
  load(key,src);
 });
}

function get(key){
 return images[key]||null;
}

function draw(ctx,key,x,y,w,h,fallback){
 const img=get(key);
 const size=assetSizes[key];

  if(img){
  const drawW=size?.width||w;
  const drawH=size?.height||h;

  let finalW=drawW;
  let finalH=drawH;

  if(key==='shelf'){
   const scale=Math.min(
    drawW/img.naturalWidth,
    drawH/img.naturalHeight
   );

   finalW=img.naturalWidth*scale;
   finalH=img.naturalHeight*scale;
  }

  ctx.drawImage(
   img,
   x+(w-finalW)/2,
   y+(h-finalH)/2,
   finalW,
   finalH
  );

  return true;
 }

 if(fallback)fallback(ctx,x,y,w,h);
 return false;
}

window.GameAssets={
 load,
 loadAll,
 get,
 draw,
 TILE_SIZE,
 assetSizes,
 assetGroups
};

})();
