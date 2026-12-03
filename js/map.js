
(()=>{
'use strict';

const {TILE, dirs} = window.GameConfig;

function makeFloor(w,h,level){
 const a=Array.from({length:h},()=>Array(w).fill(0));

 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(x===0||y===0||x===w-1||y===h-1)a[y][x]=1;
 }

 const atr={
  x:Math.floor(w/2)-4,
  y:Math.floor(h/2)-3,
  w:8,
  h:6
 };

 for(let y=atr.y;y<atr.y+atr.h;y++)
  for(let x=atr.x;x<atr.x+atr.w;x++)a[y][x]=2;

 const corridorY=Math.floor(h/2);
 const corridorX=Math.floor(w/2);

 for(let x=1;x<w-1;x++)a[corridorY][x]=0;
 for(let y=1;y<h-1;y++)a[y][corridorX]=0;

 const stores=[];
 const blocks=[
  [2,2,8,6],
  [w-10,2,8,6],
  [2,h-8,8,6],
  [w-10,h-8,8,6],
  [Math.floor(w/2)-3,2,6,5],
  [Math.floor(w/2)-3,h-7,6,5],
  [2,Math.floor(h/2)-2,6,5],
  [w-8,Math.floor(h/2)-2,6,5]
 ];

 blocks.forEach((b,i)=>{
  let [x,y,bw,bh]=b;

  for(let yy=y;yy<y+bh;yy++)
   for(let xx=x;xx<x+bw;xx++){
    if(xx===x||xx===x+bw-1||yy===y||yy===y+bh-1)
     a[yy][xx]=1;
   }

  let doorX=x+Math.floor(bw/2);
  let doorY=y+bh-1;

  if(i===4||i===6){
   doorY=y+Math.floor(bh/2);
   doorX=x+bw-1;
  }

  a[doorY][doorX]=0;

  stores.push({
   x:x+1,
   y:y+1,
   w:bw-2,
   h:bh-2,
   door:{x:doorX,y:doorY},
   name:['食品','衣料','家電','生活用品','飲食','娯楽','雑貨','サービス'][i]
  });
 });

 const stairs=[
  {x:Math.floor(w/2)-2,y:2},
  {x:Math.floor(w/2)+2,y:h-3}
 ];

 stairs.forEach(s=>{a[s.y][s.x]=0});

 if(level===0){
  for(let y=2;y<h-2;y++)
   for(let x=2;x<w-2;x++)
    if(x>5&&x<w-6&&y>4&&y<h-5)a[y][x]=0;
 }

 return {
  w,h,a,stores,atrium:atr,stairs,
  objects:[],lockers:[],patrol:[]
 };
}

function walkable(f,x,y){
 return x>=0&&y>=0&&x<f.w&&y<f.h&&
        f.a[y][x]!==1&&f.a[y][x]!==2;
}

function addObject(f,x,y,type='shelf'){
 const width=type==='shelf'?2:1;
if(type!=='terminal'){
 const corridorX=Math.floor(f.w/2);
 const corridorY=Math.floor(f.h/2);

 for(let i=0;i<width;i++){
  if(x+i===corridorX||y===corridorY)return;
 }

 if(f.lockers.some(o=>
  o.y===y&&x<=o.x&&o.x<x+width
 ))return;
}

 if(!Array.from({length:width},(_,i)=>
  walkable(f,x+i,y)
 ).every(Boolean))return;

 const overlaps=f.objects.some(o=>{
  const otherWidth=o.type==='shelf'?2:1;

  return y===o.y&&
   x<o.x+otherWidth&&
   x+width>o.x;
 });

 if(overlaps)return;

 f.objects.push({
  x,y,type,checked:false,item:null
 });
}

function bfs(f,start,goal){
 const key=(x,y)=>x+','+y,q=[start],prev=new Map([[key(start.x,start.y),null]]);
 while(q.length){
  const p=q.shift();
  if(p.x===goal.x&&p.y===goal.y)break;

  for(const d of dirs){
   let x=p.x+d.x,y=p.y+d.y,k=key(x,y);
   if(walkable(f,x,y)&&!prev.has(k)){
    prev.set(k,key(p.x,p.y));
    q.push({x,y});
   }
  }
 }

 let k=key(goal.x,goal.y);
 if(!prev.has(k))return [];

 const path=[];
 while(k){
  let [x,y]=k.split(',').map(Number);
  path.push({x,y});
  k=prev.get(k);
 }
 return path.reverse();
}

function canSee(e,p,f){
 const dx=p.x-e.x,dy=p.y-e.y,dist=Math.hypot(dx,dy);
 if(dist>8||dist===0)return false;

 const d=dirs[e.dir]||dirs[2];
 const dot=(dx*d.x+dy*d.y)/dist;
 if(dot<Math.cos(Math.PI/3))return false;

 let steps=Math.ceil(dist*2);
 for(let i=1;i<steps;i++){
  let x=Math.round(e.x+dx*i/steps);
  let y=Math.round(e.y+dy*i/steps);
  if(f.a[y]?.[x]===1||f.a[y]?.[x]===2)return false;
 }
 return true;
}

function initMaps(floors){
 floors[0]=makeFloor(24,18,0);
 floors[1]=makeFloor(40,32,1);
 floors[2]=makeFloor(40,32,2);
 floors[3]=makeFloor(40,32,3);

 floors[0].stores=[
  {x:8,y:6,w:8,h:5,name:'防災センター'}
 ];

 for(let l=1;l<=3;l++){
  const f=floors[l];

  f.stores.forEach(s=>{
   const cx=s.x+Math.floor(s.w/2);
const cy=s.y+Math.floor(s.h/2);

if(cy===Math.floor(f.h/2)){
 addObject(f,cx,cy-1,'shelf');
}else{
 addObject(f,cx,cy,'shelf');

 if(s.w>5)addObject(f,cx+2,cy,'cabinet');
 if(s.h>4)addObject(f,cx,cy+1,'desk');
}
  });

  f.lockers.push(
   {x:5,y:Math.floor(f.h/2),used:0},
   {x:f.w-6,y:Math.floor(f.h/2),used:0},
   {x:Math.floor(f.w/2),y:4,used:0}
  );

  f.patrol=[
   {x:4,y:4},
   {x:f.w-5,y:4},
   {x:f.w-5,y:f.h-5},
   {x:4,y:f.h-5}
  ];
 }

 floors[0].stairs=[
  {x:11,y:3},
  {x:12,y:14}
 ];

 addObject(floors[0],12,8,'terminal');
}

function nearest(list,x,y,max=1.5){
 let best=null,dist=max;

 for(const o of list){
  const width=o.type==='shelf'?2:1;

  const nearestX=Math.max(
   o.x,
   Math.min(x,o.x+width-1)
  );

  const d=
   Math.abs(nearestX-x)+
   Math.abs(o.y-y);

  if(d<=dist){
   dist=d;
   best=o;
  }
 }

 return best;
}

window.GameMap={
 makeFloor,
 walkable,
 addObject,
 bfs,
 canSee,
 initMaps,
 nearest
};

})();
