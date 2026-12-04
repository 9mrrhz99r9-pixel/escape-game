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

 enemy1:{width:64,height:64},
 player:{width:32,height:32},

  food:{width:32,height:32},
 water:{width:32,height:32},
 part0:{width:32,height:32},
 part1:{width:32,height:32},
 part2:{width:32,height:32},
 part3:{width:32,height:32}
};


const spriteSheets={
 player:{
  frameWidth:240,
  frameHeight:256,
  columns:4,
  rows:4,
  offsetX:300,
  directionRows:{
   up:1,
   right:3,
   down:0,
   left:2
  }
},
 enemy1:{
  frameWidth:256,
  frameHeight:384,
  columns:4,
  rows:4,
  directionRows:{
   up:0,
   right:1,
   down:2,
   left:3
  }
}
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

 enemy1:'assets/enemy1.PNG',
 player:'assets/player.PNG',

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
  'enemy1'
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
 ctx.drawImage(
  img,
  0,17,1336,983,
 x-16,y,80,32
 );
 return true;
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


function drawSprite(ctx,key,frame,direction,x,y,w,h,fallback){
 const img=get(key);
 const sheet=spriteSheets[key];

 if(img&&sheet){
  const row=sheet.directionRows[direction];

  if(row===undefined){
   if(fallback)fallback(ctx,x,y,w,h);
   return false;
  }

  const col=((frame%sheet.columns)+sheet.columns)%sheet.columns;

  ctx.save();
  ctx.imageSmoothingEnabled=false;

  ctx.drawImage(
   img,
   (sheet.offsetX||0)+col*sheet.frameWidth,
   row*sheet.frameHeight,
   sheet.frameWidth,
   sheet.frameHeight,
   x,y,w,h
  );

  ctx.restore();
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
 drawSprite,
 TILE_SIZE,
 assetSizes,
 assetGroups
};

})();
