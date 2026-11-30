(()=>{
'use strict';

const {
  TILE,
  floorNames,
  dirs,
  partNames,
  itemDefs,
  spawnPatterns
} = window.GameConfig;

const canvas=document.getElementById('map');
const ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const floors={};
const floorNames=['B1','1F','2F','3F'];
const dirs=[{x:0,y:-1,n:'up'},{x:1,y:0,n:'right'},{x:0,y:1,n:'down'},{x:-1,y:0,n:'left'}];
let currentFloor=1,player={x:4,y:4,dir:1,step:0},enemies=[],running=false,paused=false,hidden=false;
let food=100,water=100,gameSeconds=0,selected=-1,inventory=Array(5).fill(null),storage=[Array(16).fill(null),Array(16).fill(null),Array(16).fill(null)];
let spawnSet=0,systemOn=false,exitPos={x:3,y:15},lastTick=0,moveAccum=0,moveDir=null,toastTimer=null,nearObj=null,nearLocker=null,nearStair=null;
let renderPlayerX=4,renderPlayerY=4;
const partNames=['制御ユニット','電源ケーブル','認証キー','起動モジュール'];
const itemDefs={food:{name:'保存食',restore:20},water:{name:'飲料水',restore:20},part0:{name:partNames[0]},part1:{name:partNames[1]},part2:{name:partNames[2]},part3:{name:partNames[3]}};
function makeFloor(w,h,level){
 const a=Array.from({length:h},()=>Array(w).fill(0));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(x===0||y===0||x===w-1||y===h-1)a[y][x]=1;
 const atr={x:Math.floor(w/2)-4,y:Math.floor(h/2)-3,w:8,h:6};
 for(let y=atr.y;y<atr.y+atr.h;y++)for(let x=atr.x;x<atr.x+atr.w;x++)a[y][x]=2;
 // Main corridors around the atrium
 const corridorY=Math.floor(h/2),corridorX=Math.floor(w/2);
 for(let x=1;x<w-1;x++)a[corridorY][x]=0;
 for(let y=1;y<h-1;y++)a[y][corridorX]=0;
 // Store blocks, with one opening each
 const stores=[];
 const blocks=[
  [2,2,8,6],[w-10,2,8,6],[2,h-8,8,6],[w-10,h-8,8,6],
  [Math.floor(w/2)-3,2,6,5],[Math.floor(w/2)-3,h-7,6,5],
  [2,Math.floor(h/2)-2,6,5],[w-8,Math.floor(h/2)-2,6,5]
 ];
 blocks.forEach((b,i)=>{
  let [x,y,bw,bh]=b;
  for(let yy=y;yy<y+bh;yy++)for(let xx=x;xx<x+bw;xx++){
   if(xx===x||xx===x+bw-1||yy===y||yy===y+bh-1)a[yy][xx]=1;
  }
  let doorX=x+Math.floor(bw/2),doorY=y+bh-1;
  if(i===4||i===6){doorY=y+Math.floor(bh/2);doorX=x+bw-1}
  a[doorY][doorX]=0;
  stores.push({x:x+1,y:y+1,w:bw-2,h:bh-2,door:{x:doorX,y:doorY},name:['食品','衣料','家電','生活用品','飲食','娯楽','雑貨','サービス'][i]});
 });
 // Stairs/escalators at corresponding positions on each floor
 const stairs=[{x:Math.floor(w/2)-2,y:2},{x:Math.floor(w/2)+2,y:h-3}];
 stairs.forEach(s=>{a[s.y][s.x]=0});
 if(level===0){ // compact basement
  for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++)if(x>5&&x<w-6&&y>4&&y<h-5)a[y][x]=0;
 }
 return {w,h,a,stores,atrium:atr,stairs,objects:[],lockers:[],patrol:[]};
}
function walkable(f,x,y){return x>=0&&y>=0&&x<f.w&&y<f.h&&f.a[y][x]!==1&&f.a[y][x]!==2}
function addObject(f,x,y,type='shelf'){if(walkable(f,x,y))f.objects.push({x,y,type,checked:false,item:null})}
function initMaps(){
 floors[0]=makeFloor(24,18,0);
 floors[1]=makeFloor(40,32,1);floors[2]=makeFloor(40,32,2);floors[3]=makeFloor(40,32,3);
 // Basement facilities and management center
 floors[0].stores=[{x:8,y:6,w:8,h:5,name:'防災センター'}];
 // Investigable furniture in each store, 40-60 objects in total
 for(let l=1;l<=3;l++){
  const f=floors[l];
  f.stores.forEach(s=>{
   const cx=s.x+Math.floor(s.w/2),cy=s.y+Math.floor(s.h/2);
   addObject(f,cx,cy,'shelf');
   if(s.w>5)addObject(f,cx+1,cy,'cabinet');
   if(s.h>4)addObject(f,cx,cy+1,'desk');
  });
  f.lockers.push({x:5,y:Math.floor(f.h/2),used:0},{x:f.w-6,y:Math.floor(f.h/2),used:0},{x:Math.floor(f.w/2),y:4,used:0});
  f.patrol=[{x:4,y:4},{x:f.w-5,y:4},{x:f.w-5,y:f.h-5},{x:4,y:f.h-5}];
 }
 floors[0].stairs=[{x:11,y:3},{x:12,y:14}];
 addObject(floors[0],12,8,'terminal');
 // candidate objects get fixed item locations each run
}
initMaps();
const spawnPatterns=[
 {p:[5,15],e:[[7,5],[34,6],[20,25]]},
 {p:[20,15],e:[[5,6],[34,24],[6,25]]},
 {p:[8,8],e:[[30,5],[31,25],[20,15]]},
 {p:[30,15],e:[[5,24],[20,5],[34,24]]},
 {p:[20,26],e:[[6,6],[33,7],[33,25]]}
];
function bfs(f,start,goal){
 const key=(x,y)=>x+','+y,q=[start],prev=new Map([[key(start.x,start.y),null]]);
 while(q.length){const p=q.shift();if(p.x===goal.x&&p.y===goal.y)break;
  for(const d of dirs){let x=p.x+d.x,y=p.y+d.y,k=key(x,y);if(walkable(f,x,y)&&!prev.has(k)){prev.set(k,key(p.x,p.y));q.push({x,y})}}
 }
 let k=key(goal.x,goal.y);if(!prev.has(k))return [];
 const path=[];while(k){let [x,y]=k.split(',').map(Number);path.push({x,y});k=prev.get(k)}return path.reverse();
}
function resetGame(){
 currentFloor=1;food=100;water=100;gameSeconds=0;inventory=Array(5).fill(null);storage=storage.map(()=>Array(16).fill(null));selected=-1;systemOn=false;hidden=false;paused=false;
 spawnSet=Math.floor(Math.random()*spawnPatterns.length);let sp=spawnPatterns[spawnSet];player={x:sp.p[0],y:sp.p[1],dir:1,step:0,floor:1};renderPlayerX=player.x;renderPlayerY=player.y;
 enemies=[];
 for(let l=1;l<=3;l++){let pos=sp.e[l-1];enemies.push({floor:l,x:pos[0],y:pos[1],renderX:pos[0],renderY:pos[1],dir:2,mode:'patrol',lost:0,routeIndex:0,move:0,path:[],target:null,patrolIndex:0})}
 // Reset discoveries, randomly place four unique parts
 Object.values(floors).forEach(f=>f.objects.forEach(o=>{o.checked=false;o.item=null}));
 for(let i=0;i<4;i++){let candidates=[];for(let l=1;l<=3;l++)floors[l].objects.forEach(o=>candidates.push({f:floors[l],o}));let pick=candidates.splice(Math.floor(Math.random()*candidates.length),1)[0];if(pick)pick.o.item='part'+i}
 // Food and water: total 20-30, 10-20 each
 let total=20+Math.floor(Math.random()*11),fc=10+Math.floor(Math.random()*11);fc=Math.max(10,Math.min(20,fc,total-10));let wc=total-fc;
 const all=[];for(let l=1;l<=3;l++)floors[l].objects.forEach(o=>all.push(o));
 const available=all.filter(o=>!o.item);
 available.sort(()=>Math.random()-.5);
 available.slice(0,fc).forEach(o=>{o.item='food'});
 available.slice(fc,fc+wc).forEach(o=>{o.item='water'});
 lastTick=performance.now();running=true;hidePanel();$('titleScreen').style.display='none';toast('AM 8:00 — モール内で脱出に必要な物資を探そう');
}
function toast(msg){const t=$('toast');t.textContent=msg;t.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.style.display='none',2200)}
function getFloor(){return floors[currentFloor]}
function nearest(list,max=1.5){let best=null,dist=max;for(const o of list){let d=Math.abs(o.x-player.x)+Math.abs(o.y-player.y);if(d<=dist){dist=d;best=o}}return best}
function nearby(){
 const f=getFloor();nearObj=nearest(f.objects,1.5);nearLocker=nearest(f.lockers,1.2);
 nearStair=nearest(f.stairs,1.5);
 $('investigateBtn').disabled=!nearObj;
 $('hideBtn').disabled=!nearLocker||hidden;
 $('floorBtn').disabled=!nearStair||hidden;
 $('pickupBtn').disabled=true;
 $('useBtn').disabled=selected<0||!inventory[selected];
}
function setFloor(level){
 currentFloor=level;player.floor=level;const f=getFloor();const st=f.stairs[0];player.x=st.x;player.y=st.y+1;player.step=0;renderPlayerX=player.x;renderPlayerY=player.y;toast(level===0?'B1 防災センター':floorNames[level]+'へ移動');nearby();
}
function movePlayer(){
 if(!moveDir||!running||paused||hidden)return;
 let d=dirs.find(x=>x.n===moveDir);if(!d)return;
 const f=getFloor(),nx=player.x+d.x,ny=player.y+d.y;
 if(walkable(f,nx,ny)){player.x=nx;player.y=ny;player.dir=dirs.indexOf(d)}
}
function enemyStep(e){
 const f=floors[e.floor];if(!f)return;
 const sees=currentFloor===e.floor&&!hidden&&canSee(e,player,f);
 if(sees){e.mode='chase';e.lost=0;e.target={x:player.x,y:player.y}}
 else if(e.mode==='chase'){e.lost+=.3;if(e.lost>=2){e.mode='return';e.target=f.patrol[e.patrolIndex]}}
 if(e.mode==='patrol'){
  let target=f.patrol[e.patrolIndex];if(e.x===target.x&&e.y===target.y)e.patrolIndex=(e.patrolIndex+1)%f.patrol.length;
  target=f.patrol[e.patrolIndex];e.path=bfs(f,e,target);
 }else if(e.mode==='chase'){
  if(currentFloor===e.floor)e.path=bfs(f,e,player);
 }else if(e.mode==='return'){
  let target=f.patrol[e.patrolIndex];e.path=bfs(f,e,target);
  if(e.x===target.x&&e.y===target.y)e.mode='patrol';
 }
 if(e.path&&e.path.length>1){let n=e.path[1];e.dir=dirs.findIndex(d=>d.x===n.x-e.x&&d.y===n.y-e.y);e.x=n.x;e.y=n.y}
 if(currentFloor===e.floor&&e.x===player.x&&e.y===player.y){gameOver('怪異に捕まりました')}
}
function canSee(e,p,f){
 const dx=p.x-e.x,dy=p.y-e.y,dist=Math.hypot(dx,dy);if(dist>8||dist===0)return false;
 const d=dirs[e.dir]||dirs[2],dot=(dx*d.x+dy*d.y)/dist;if(dot<Math.cos(Math.PI/3))return false;
 // line-of-sight grid walk
 let steps=Math.ceil(dist*2);for(let i=1;i<steps;i++){let x=Math.round(e.x+dx*i/steps),y=Math.round(e.y+dy*i/steps);if(f.a[y]?.[x]===1||f.a[y]?.[x]===2)return false}
 return true;
}
function update(dt){
 if(!running||paused)return;
 gameSeconds+=dt;food=Math.max(0,100-gameSeconds*(100/900));water=Math.max(0,100-gameSeconds*(100/900));
 if(food<=0||water<=0){gameOver('食料または水分が尽きました');return}
 // one in-game day every 300 real seconds; replenish food/drink
 if(Math.floor(gameSeconds/300)>Math.floor((gameSeconds-dt)/300)){replenish();toast('食料・飲料水が補充されました')}
 moveAccum+=dt;if(moveAccum>=.20){moveAccum=0;movePlayer()}
 enemies.forEach(e=>{e.move+=dt;if(e.move>=.30){e.move=0;enemyStep(e)}});
 if(hidden){const e=enemies.find(x=>x.floor===currentFloor&&x.mode==='chase');if(e&&Math.abs(e.x-player.x)+Math.abs(e.y-player.y)===0)gameOver('隠れ場所まで怪異が来ました')}
 nearby();updateHud();
}
function replenish(){
 const objects=[];for(let l=1;l<=3;l++)floors[l].objects.forEach(o=>objects.push(o));
 const foodCount=10+Math.floor(Math.random()*11),waterCount=10+Math.floor(Math.random()*11);
 const shuffled=objects.slice().sort(()=>Math.random()-.5);
 for(let i=0;i<foodCount;i++){const o=shuffled[i%shuffled.length];if(o){if(!o.item)o.item='food';else{const empty=shuffled.find(x=>!x.item);if(empty)empty.item='food'}}}
 for(let i=0;i<waterCount;i++){const o=shuffled[(foodCount+i)%shuffled.length];if(o){if(!o.item)o.item='water';else{const empty=shuffled.find(x=>!x.item);if(empty)empty.item='water'}}}
}
function updateHud(){
 $('floor').textContent=floorNames[currentFloor];$('foodFill').style.width=food+'%';$('waterFill').style.width=water+'%';
 const minutes=Math.floor(gameSeconds/12.5),total=8*60+minutes,h=Math.floor(total/60)%24,m=total%60,ampm=h<12?'AM':'PM',hh=h%12||12;
 $('clock').textContent=`${ampm} ${hh}:${String(m).padStart(2,'0')}`;
}
function gameOver(reason){running=false;hidden=false;showPanel('GAME OVER',`<p>${reason}</p><p>生存時間：${formatTime(gameSeconds)}</p><button class="big" id="toTitle">タイトルへ戻る</button><button class="big" id="retry">リトライ</button>`);bindEnd()}
function clearGame(){running=false;showPanel('GAME CLEAR',`<p>脱出成功</p><p>クリア時間：${formatTime(gameSeconds)}</p><button class="big" id="toTitle">タイトルへ戻る</button><button class="big" id="retry">リトライ</button>`);bindEnd()}
function formatTime(s){return `${Math.floor(s/60)}分${Math.floor(s%60)}秒`}
function bindEnd(){$('toTitle').onclick=()=>{hidePanel();$('titleScreen').style.display='flex'};$('retry').onclick=resetGame}
function showPanel(title,body){paused=true;const p=$('panel');p.innerHTML=`<div class="panelbox"><h2>${title}</h2>${body}</div>`;p.classList.add('show')}
function hidePanel(){$('panel').classList.remove('show')}
function pause(){if(!running)return;paused=true;showPanel('PAUSE',`<button class="big" id="resume">再開</button><button class="big" id="invFromPause">所持品</button><button class="big" id="backTitle">タイトルへ戻る</button>`);$('resume').onclick=()=>{hidePanel();paused=false};$('invFromPause').onclick=openInventory;$('backTitle').onclick=()=>{running=false;hidePanel();$('titleScreen').style.display='flex'}}
function openInventory(){paused=true;let html='<p class="small">所持品は5枠。アイテムを選択して「使う」または「捨てる」を選べます。</p><div class="grid">';inventory.forEach((it,i)=>html+=`<button class="slot ${selected===i?'selected':''}" data-slot="${i}">${it?itemDefs[it].name:'空き'}</button>`);html+='</div><button class="big" id="invUse">使う</button><button class="big" id="invDrop">捨てる</button><button class="big" id="invClose">閉じる</button>';$('panel').innerHTML=`<div class="panelbox"><h2>所持品</h2>${html}</div>`;$('panel').classList.add('show');document.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.slot);openInventory()});$('invUse').onclick=useSelected;$('invDrop').onclick=dropSelected;$('invClose').onclick=()=>{hidePanel();paused=false}}
function openStorage(){paused=true;let idx=0;let render=()=>{let html='<p class="small">保管箱：16枠。所持品と保管箱の枠を選択して移動します。</p><div class="grid">';storage[idx].forEach((it,i)=>html+=`<button class="slot" data-box="${i}">${it?itemDefs[it].name:'空き'}</button>`);html+='</div><button class="big" id="storeClose">閉じる</button>';$('panel').innerHTML=`<div class="panelbox"><h2>保管箱 ${idx+1}</h2>${html}</div>`;$('panel').classList.add('show');document.querySelectorAll('[data-box]').forEach(b=>b.onclick=()=>{let i=+b.dataset.box;if(storage[idx][i]){let empty=inventory.indexOf(null);if(empty>=0){inventory[empty]=storage[idx][i];storage[idx][i]=null}}else if(selected>=0&&inventory[selected]){storage[idx][i]=inventory[selected];inventory[selected]=null;selected=-1}render()});$('storeClose').onclick=()=>{hidePanel();paused=false}};render()}
function investigate(){if(!nearObj)return;const o=nearObj;if(!o.checked){o.checked=true}if(!o.item){toast('何も見つからなかった');return}let empty=inventory.indexOf(null);if(empty<0){toast('所持品がいっぱいです');return}const it=o.item;inventory[empty]=it;o.item=null;toast(itemDefs[it].name+'を入手');}
function useSelected(){
 if(selected<0||!inventory[selected]){toast('アイテムを選択してください');return}
 const it=inventory[selected];
 if(it==='food'){food=Math.min(100,food+20);inventory[selected]=null}
 else if(it==='water'){water=Math.min(100,water+20);inventory[selected]=null}
 else if(it.startsWith('part')){toast('この部品は防災センターで使用します');return}
 else return;
 selected=-1;updateHud();openInventory()
}
function dropSelected(){if(selected<0||!inventory[selected])return;inventory[selected]=null;selected=-1;toast('アイテムを捨てました');openInventory()}
function hideInLocker(){if(!nearLocker)return;hidden=true;toast('ロッカーに隠れた — 移動入力で出る');}
function useTerminal(){
 const have=partNames.every((_,i)=>inventory.includes('part'+i));
 if(!have){toast('今は動かない');return}
 for(let i=0;i<4;i++){let n=inventory.indexOf('part'+i);if(n>=0)inventory[n]=null}
 systemOn=true;toast('防災システムが起動した。1F正面入口へ向かおう');
}
function interactFloor(){
 if(!nearStair)return;
 if(currentFloor===0)setFloor(1);else if(currentFloor===1)setFloor(nearStair.y<getFloor().h/2?2:0);else if(currentFloor===2)setFloor(nearStair.y<getFloor().h/2?3:1);else setFloor(2);
}
function draw(){
 const r=$('view').getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
 if(canvas.width!==Math.floor(r.width*dpr)||canvas.height!==Math.floor(r.height*dpr)){canvas.width=Math.floor(r.width*dpr);canvas.height=Math.floor(r.height*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#0b1217';ctx.fillRect(0,0,r.width,r.height);
 const f=getFloor(),cols=Math.ceil(r.width/TILE)+2,rows=Math.ceil(r.height/TILE)+2;
 renderPlayerX+=(player.x-renderPlayerX)*Math.min(1,0.22);renderPlayerY+=(player.y-renderPlayerY)*Math.min(1,0.22);
 const ox=renderPlayerX*TILE-r.width/2,oy=renderPlayerY*TILE-r.height/2;
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){let wx=Math.floor(ox/TILE)+x,wy=Math.floor(oy/TILE)+y;if(wx<0||wy<0||wx>=f.w||wy>=f.h)continue;let px=wx*TILE-ox,py=wy*TILE-oy,t=f.a[wy][wx];
  ctx.fillStyle=t===1?'#52616a':t===2?'#0b171d':'#29383e';ctx.fillRect(px,py,TILE,TILE);
  ctx.strokeStyle='rgba(170,195,201,.08)';ctx.strokeRect(px,py,TILE,TILE);
 }
 // store/facility signage and placeholders
 f.stores.forEach(s=>{let px=s.x*TILE-ox,py=s.y*TILE-oy;ctx.fillStyle='#b8c8c4';ctx.font='10px sans-serif';ctx.fillText(s.name,px,py+10)});
 f.objects.forEach(o=>{let px=o.x*TILE-ox+8,py=o.y*TILE-oy+8;ctx.fillStyle=o.type==='terminal'?'#d6a85f':'#9cabb0';ctx.fillRect(px,py,16,16);ctx.fillStyle='#23343b';ctx.fillRect(px+4,py+4,8,8)});
 f.lockers.forEach(o=>{ctx.fillStyle='#54717b';ctx.fillRect(o.x*TILE-ox+4,o.y*TILE-oy+2,24,28)});
 f.stairs.forEach(o=>{ctx.fillStyle='#c6a86e';ctx.fillRect(o.x*TILE-ox+4,o.y*TILE-oy+4,24,24);ctx.fillStyle='#18242a';ctx.font='10px sans-serif';ctx.fillText('⇅',o.x*TILE-ox+9,o.y*TILE-oy+19)});
 enemies.filter(e=>e.floor===currentFloor).forEach(e=>{e.renderX+=(e.x-e.renderX)*.18;e.renderY+=(e.y-e.renderY)*.18;ctx.fillStyle='#a34d55';ctx.beginPath();ctx.arc(e.renderX*TILE-ox+16,e.renderY*TILE-oy+16,11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(e.x*TILE-ox+12,e.y*TILE-oy+12,3,3);ctx.fillRect(e.x*TILE-ox+19,e.y*TILE-oy+12,3,3)});
 if(!hidden){ctx.fillStyle='#8bd3c7';ctx.beginPath();ctx.arc(renderPlayerX*TILE-ox+16,renderPlayerY*TILE-oy+16,10,0,Math.PI*2);ctx.fill();let d=dirs[player.dir];ctx.strokeStyle='#14262c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(renderPlayerX*TILE-ox+16,renderPlayerY*TILE-oy+16);ctx.lineTo(renderPlayerX*TILE-ox+16+d.x*9,renderPlayerY*TILE-oy+16+d.y*9);ctx.stroke()}
 // entrance and terminal prompts
 if(currentFloor===1){ctx.fillStyle=systemOn?'#8bd3c7':'#8a9ba0';ctx.fillRect(exitPos.x*TILE-ox,exitPos.y*TILE-oy,32,8)}
 requestAnimationFrame(draw)
}
let pointer=null;
canvas.addEventListener('pointerdown',e=>{if(!running||paused)return;pointer={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!pointer||!running||paused)return;let dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;if(Math.hypot(dx,dy)>12){moveDir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');pointer={x:e.clientX,y:e.clientY};if(hidden){hidden=false;toast('ロッカーから出た')}}});
canvas.addEventListener('pointerup',()=>{pointer=null;moveDir=null});canvas.addEventListener('pointercancel',()=>{pointer=null;moveDir=null});
$('start').onclick=resetGame;$('pause').onclick=pause;
$('inventoryBtn').onclick=openInventory;$('investigateBtn').onclick=investigate;$('hideBtn').onclick=hideInLocker;$('floorBtn').onclick=interactFloor;
$('useBtn').onclick=()=>{if(currentFloor===0&&nearObj?.type==='terminal')useTerminal();else useSelected()};
$('dropBtn').onclick=dropSelected;
let last=performance.now();function loop(now){let dt=Math.min((now-last)/1000,.05);last=now;update(dt);requestAnimationFrame(loop)}requestAnimationFrame(loop);draw();updateHud();
})();