(()=>{
'use strict';

function createInventory(ctx){
  
function investigate(){
  const nearObj=ctx.getNearObj();
  if(!nearObj)return;

  if(!nearObj.checked){
   nearObj.checked=true;
  }

  if(!nearObj.item){
   ctx.toast('何も見つからなかった');
   return;
  }

  const inventory=ctx.getInventory();
  const empty=inventory.indexOf(null);

  if(empty<0){
   ctx.toast('所持品がいっぱいです');
   return;
  }

  const it=nearObj.item;
inventory[empty]=it;

if(nearObj.type==='drop'){
 const objects=ctx.getFloor().objects;
 const index=objects.indexOf(nearObj);
 if(index>=0)objects.splice(index,1);
}else{
 nearObj.item=null;
}

ctx.toast(ctx.itemDefs[it].name+'を入手');
 }

 function useSelected(){
  const selected=ctx.getSelected();
  const inventory=ctx.getInventory();

  if(selected<0||!inventory[selected]){
   ctx.toast('アイテムを選択してください');
   return;
  }

  const it=inventory[selected];

  if(it==='food'){
   ctx.setFood(Math.min(100,ctx.getFood()+20));
   inventory[selected]=null;
  }
  else if(it==='water'){
   ctx.setWater(Math.min(100,ctx.getWater()+20));
   inventory[selected]=null;
  }
  else if(it.startsWith('part')){
   ctx.toast('この部品は防災センターで使用します');
   return;
  }
  else return;

  ctx.setSelected(-1);
  ctx.updateHud();
  openInventory();
 }

 function dropSelected(){
  const selected=ctx.getSelected();
  const inventory=ctx.getInventory();

  if(selected<0||!inventory[selected])return;

  const player=ctx.getPlayer();
  const item=inventory[selected];

  ctx.getFloor().objects.push({
   x:player.x,
   y:player.y,
   type:'drop',
   checked:false,
   item
  });

  inventory[selected]=null;
  ctx.setSelected(-1);
  ctx.toast('アイテムを足元に落としました');
  openInventory();
}

 function openInventory(){
  ctx.setPaused(true);

  const inventory=ctx.getInventory();
  const selected=ctx.getSelected();

  ctx.$('panel').innerHTML=`
   <div class="panelbox">
    <h2>所持品</h2>
    <p class="small">所持品は5枠。アイテムを選択して「使う」または「捨てる」を選べます。</p>
    <div class="grid">
     ${inventory.map((it,i)=>`
      <button class="slot ${selected===i?'selected':''}" data-slot="${i}">
       ${it?ctx.itemDefs[it].name:'空き'}
      </button>
     `).join('')}
    </div>
    <button class="big" id="invUse">使う</button>
    <button class="big" id="invDrop">捨てる</button>
    <button class="big" id="invClose">閉じる</button>
   </div>`;

  ctx.$('panel').classList.add('show');

  document.querySelectorAll('[data-slot]').forEach(b=>{
   b.onclick=()=>{
    ctx.setSelected(Number(b.dataset.slot));
    openInventory();
   };
  });

  ctx.$('invUse').onclick=useSelected;
  ctx.$('invDrop').onclick=dropSelected;
  ctx.$('invClose').onclick=()=>{
   ctx.hidePanel();
   ctx.setPaused(false);
  };
 }

 function openStorage(){
  ctx.setPaused(true);
  let idx=0;

  const render=()=>{
   const storage=ctx.getStorage();
   const inventory=ctx.getInventory();

   let html='<p class="small">保管箱：16枠。所持品と保管箱の枠を選択して移動します。</p><div class="grid">';

   storage[idx].forEach((it,i)=>{
    html+=`<button class="slot" data-box="${i}">${it?ctx.itemDefs[it].name:'空き'}</button>`;
   });

   html+='</div><button class="big" id="storeClose">閉じる</button>';

   ctx.$('panel').innerHTML=`<div class="panelbox"><h2>保管箱 ${idx+1}</h2>${html}</div>`;
   ctx.$('panel').classList.add('show');

   document.querySelectorAll('[data-box]').forEach(b=>{
    b.onclick=()=>{
     const i=Number(b.dataset.box);
     const selected=ctx.getSelected();

     if(storage[idx][i]){
      const empty=inventory.indexOf(null);
      if(empty>=0){
       inventory[empty]=storage[idx][i];
       storage[idx][i]=null;
      }
     }else if(selected>=0&&inventory[selected]){
      storage[idx][i]=inventory[selected];
      inventory[selected]=null;
      ctx.setSelected(-1);
     }

     render();
    };
   });

   ctx.$('storeClose').onclick=()=>{
    ctx.hidePanel();
    ctx.setPaused(false);
   };
  };

  render();
 }

 return {openInventory,openStorage,investigate,useSelected,dropSelected};
}

window.GameInventory={createInventory};

})();
