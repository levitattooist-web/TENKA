/* Quick belt. Each slot is only a reference into the existing pack. A depleted
 * slot remains reserved for the next refill. The first edit ends autofill. */
'use strict';
const RuinBelt=(()=>{
 const skin=document.createElement('style');
 skin.textContent=`
 .kb-rack{display:flex;gap:4px;align-items:center}
 .kb-rack button.kb-cell{position:relative;isolation:isolate;border:1px solid var(--r-faint);width:57px;height:60px;min-width:0;min-height:0;
 background:linear-gradient(150deg,#202f44f5,#0c182af5);padding:0;font:600 11px/1 system-ui;color:#ffe7b5;box-shadow:var(--r-shadow);
 display:flex;align-items:center;justify-content:center;touch-action:manipulation}
 .kb-rack button.kb-cell:not(:disabled):hover{border-color:#f4d599;background:linear-gradient(150deg,#314363,#1b2b44)}
 .kb-rack button.kb-worn{border-color:#f8d58d;background:linear-gradient(145deg,#4f4439,#1f2941);box-shadow:inset 0 0 0 2px #121f32,inset 0 0 0 3px #c5a16f99,0 0 9px #dfa04736}
 .kb-rack button.kb-empty{background:#0d1b2acc;border-color:#ad996066}
 .kb-rack .kb-empty span{color:#b9ab89;font:22px/1 var(--r-serif)}
 .kb-cell sup,.kb-cell sub,.kb-cell em{position:absolute;z-index:1;top:4px;color:#c8b68e;font:500 11px/1 system-ui;left:6px;text-shadow:0 0 2px #020914}
 .kb-cell sub{left:auto;right:4px;color:#fff5da}
 .kb-cell em{left:0;right:0;top:auto;bottom:5px;text-align:center;font-size:10px;color:#f3d9a2;letter-spacing:.02em}
 .kb-cell img{width:31px;height:31px;margin-top:2px;image-rendering:pixelated;object-fit:contain;pointer-events:none}
 .kb-cell.kb-dry img,.kb-cell.kb-dry sub{opacity:.48}.kb-cell.kb-dry em{color:#ffc7aa}
 .kb-cell u{position:absolute;left:8px;right:8px;height:2px;bottom:5px;background:linear-gradient(90deg,var(--kb-ink,#daa965) var(--kb-n),#354254 var(--kb-n))}
 .kb-cell.kb-dry img,.kb-cell:has(em) img{margin-top:-4px}
 .kb-rack button.kb-cell:active{filter:brightness(1.45)}
 #kb-bar{align-items:center}
 #kb-bar .kb-gear{width:102px;padding:3px 5px;min-width:0}
 #kb-bar .kb-gear{position:relative}
 #kb-bar .kb-gear:after{content:"";position:absolute;top:6px;right:7px;width:6px;height:6px;border:solid #ddbc78;border-width:1px 1px 0 0;transform:rotate(-45deg)}
 #kb-bar .kb-gear #weaponIcon img{width:29px;height:29px;image-rendering:pixelated}
 #kb-bar .kb-gear span:last-child{max-width:100%;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
 #kb-bar .slot:nth-child(3){display:none!important}
 #kb-bar .kb-rack{order:1}
 #kb-bar .slot:nth-child(2),#kb-bar .touch-block{order:2;min-width:54px;width:58px;padding-inline:3px}
 .r-open #kb-bar{visibility:hidden}
 .kb-config{padding:12px 0;border-block:1px solid #a5895559;margin:14px 0}
 .kb-config>div:first-child{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font:17px var(--r-serif)}
 .kb-config .kb-rack{gap:7px}
 .kb-config .kb-cell{flex:1;min-width:0!important}
 .kb-config small{font:12px/1.4 system-ui;color:#b9c7d0}
 #panel .kb-choose{display:flex;gap:10px;align-items:center;font-size:14px;width:100%;padding:9px;text-align:left;margin:6px 0}
 .kb-choose img{width:35px;height:35px;image-rendering:pixelated;object-fit:contain}
 .kb-choose small{font:12px/1.5 system-ui;display:block;color:#c6d2dd}
 .kb-choose strong{margin-left:auto;color:#f4cf85;font:15px var(--r-serif)}
 .kb-choose>span{min-width:0}
 .kb-choose>sub{font:18px var(--r-serif);color:var(--r-gold)}
 #panel .kb-assign{color:#f0cf92;border-color:#b38f58}
 #orders .kb-rack{margin-left:10px}
 #orders .kb-cell{width:54px;height:56px}
 #orders .kb-cell img{width:28px;height:28px}
 #orders .kb-cell u{bottom:2px}
 #orders .kb-cell.kb-worn{opacity:1}
 #orders .kb-cell.kb-worn img{opacity:1}
 #orders .kb-cell:disabled:not(.kb-worn){opacity:.66}
 @media(min-width:1001px) and (max-width:1150px){#kb-bar{left:47%}}
 @media(max-width:1000px){
 #kb-bar .kb-cell{width:48px;height:57px}
 #kb-bar .kb-gear{width:78px}
 #kb-bar .slot:nth-child(2),#kb-bar .touch-block{width:49px;min-width:0}
 #kb-bar .kb-rack{gap:3px}
 }
 @media(min-width:746px) and (max-width:910px){
 .controls .prompt{max-width:calc(50vw - 231px)}
 .legend{display:none}
 #kb-bar{left:47%}
 }
 @media(max-width:745px),(max-height:490px){
 #kb-bar{gap:3px;left:var(--r-l);transform:none}
 #kb-bar .kb-gear{width:63px}
 #kb-bar .kb-cell{width:clamp(42px,10vw,48px);height:54px}
 #kb-bar .kb-cell sup,#kb-bar .kb-cell sub{font-size:10px;top:3px;left:3px}
 #kb-bar .kb-cell sub{left:auto;right:3px}
 #kb-bar .kb-cell img{width:26px;height:26px}
 #kb-bar .kb-cell em{font-size:9px}
 #kb-bar .slot:nth-child(2),#kb-bar .touch-block{width:44px;height:54px}
 }
 @media(max-width:450px){
 #kb-bar .touch-block{display:none!important}
 #kb-bar .kb-gear{width:50px;min-width:0}
 #kb-bar .kb-gear span:last-child{display:none}
 #kb-bar .kb-cell{width:clamp(36px,calc((100vw - 190px)/4),47px)}
 }
 @media(max-width:665px){
 #orders .t-head{flex-wrap:wrap}
 #orders .kb-rack{order:4;flex:1 1 100%;margin:0}
 #orders .kb-cell{height:43px;flex:1;justify-content:flex-start;padding-inline:10px}
 #orders .kb-cell img{margin-left:1px;width:23px;height:23px;margin-top:0}
 #orders .kb-cell em{right:5px;bottom:6px;text-align:right}
 #orders .kb-cell sup{top:2px;left:3px;font-size:9px}
 #orders .kb-cell sub{font-size:10px;top:4px}
 }
 @media(max-height:500px) and (min-width:666px){#orders .kb-cell{height:43px;width:54px}#orders .kb-cell img{width:22px;height:22px}}
 `;
 document.head.append(skin);
 const bar=document.querySelector('.hotbar');
 bar.id='kb-bar';
 const gear=bar.firstElementChild;
 gear.title='Edit quick belt';
 gear.onclick=()=>{
   if(!inventorySafe()||panelOpen)return;
   openInventory();
   const assigned=slots().indexOf(state.weapon);
   if(assigned>=0)options(assigned);
   else options(null,state.weapon)
 };
 const rack=document.createElement('div');rack.className='kb-rack';rack.id='kb-field';bar.append(rack);
 const weapon=id=>ITEMS[id]?.kind==='weapon';
 const remedy=id=>!!ITEMS[id]?.heal;
 const allowed=id=>weapon(id)||remedy(id)||id==='cloth'||id==='flask';
 const ammo=id=>id==='cedarbow'?'arrow':id==='matchlock'?'shot':null;
 const cost=id=>id===state.weapon?0:weapon(id)?1:2;
 const qty=id=>id==='flask'?state.water:held(ammo(id)||id);
 const cond=id=>state.condition?.[id]??100;
 const name=id=>ITEMS[id]?.name||'Empty';
 function slots(){
   let list=state.belt;
   if(!Array.isArray(list)||list.length!==4){
     list=state.belt=[state.weapon,null,null,null];
     state.beltEdited=false
   }
   if(!state.beltEdited&&list.includes(null)){
     for(const id of Object.keys(state.bag)){
       if((weapon(id)||remedy(id))&&!list.includes(id)&&held(id)){
         const slot=list.indexOf(null);
         if(slot<0)break;
         list[slot]=id
       }
     }
   }
   return list
 }
 function reason(id,s=state.skirmish){
   if(!allowed(id)||!held(id))return 'Not in pack';
   if(s&&(s.enemy||s.walk))return 'Wait for your turn';
   if(weapon(id)&&id===state.weapon)return 'Equipped';
   if(s&&s.ap<cost(id))return 'Need '+cost(id)+' AP';
   if(id==='flask')return !state.water?'Refill at water':state.energy>=100?'Fully rested':'';
   if(id==='cloth'&&!state.wounds)return 'No wound to dress';
   if(remedy(id)&&!state.wounds&&player.hp>=maxHP())return 'Health full';
   return ''
 }
 function brief(id){
   if(!id)return 'Choose a weapon, remedy, bandage or flask.';
   if(weapon(id))return cond(id)+'% condition'+(ammo(id)?' · '+qty(id)+(ammo(id)==='arrow'?' arrows':' charges'):'');
   if(id==='flask')return 'Restore 17 energy · '+qty(id)+'/3';
   return (id==='cloth'?'Bandage a wound':'Heal '+(ITEMS[id].heal+rankOf('medicine')*4)+' HP')+' · '+qty(id)+' left'
 }
 function cells(context){
   const inPack=context==='pack',battle=context==='battle';
   return slots().map((id,i)=>{
     const worn=id===state.weapon,missing=id&&!held(id),disabled=battle&&(!id||reason(id));
     const n=id&&(!weapon(id)||ammo(id))?qty(id):null;
     const use=!id?'Assign equipment':inPack||worn&&!battle?'Edit belt':reason(id)||(!battle?'Use':cost(id)+' AP · '+(state.skirmish.ap-cost(id))+' left');
     const title='Slot '+(i+1)+' · '+(id?name(id)+' · '+brief(id)+' · ':'')+use;
     const tag=!id?'':missing||n===0?'Empty':battle?worn?'Ready':reason(id)==='Health full'?'Full':cost(id)+' AP':'';
     return '<button type="button" data-kb="'+i+'" aria-label="'+escapeHtml(title)+'" title="'+escapeHtml(title)+'" class="kb-cell'+(worn?' kb-worn':'')+(missing||n===0?' kb-dry':'')+(!id?' kb-empty':'')+'" '+(disabled?'disabled':'')+'>'+
        '<sup>'+(i+1)+'</sup>'+(n!=null?'<sub>'+n+'</sub>':'')+
        (id?'<img src="'+itemIcon(id)+'" alt="">':'<span>＋</span>')+
        (tag?'<em>'+tag+'</em>':'')+(weapon(id)&&!missing?'<u style="--kb-n:'+cond(id)+'%;--kb-ink:'+(cond(id)<40?'#e47f70':'#ddba78')+'"></u>':'')+'</button>'
   }).join('')
 }
 function inventory(){
   return '<div class="kb-config"><div>Quick belt<small>Tap a slot to change</small></div><div class="kb-rack" id="kb-pack">'+cells('pack')+'</div></div>'
 }
 function button(id){
   if(!allowed(id))return '';
   const i=slots().indexOf(id);
   return '<button class="kb-assign" data-kit="'+id+'">'+(i<0?'Belt':'Slot '+(i+1))+'</button>'
 }
 function options(slot,id){
   if(state.skirmish||panelType!=='inventory')return;
   const filter=slot!=null;
   const title=filter?'Belt slot '+(slot+1):name(id);
   const list=filter?ordered(state.bag).filter(allowed):slots();
   let html='<p class="note">'+(filter?'Choose equipment from your pack.':'Choose a slot for this item.')+' Changing weapons costs 1 AP in combat. Remedies, bandages and water cost 2 AP.</p>';
   for(const [i,k] of list.entries()){
     const index=filter?slot:i,choice=filter?k:id,old=slots().indexOf(k);
     html+='<button class="kb-choose" data-set="'+index+'" data-ref="'+choice+'">'+
       (!filter?'<sub>'+(i+1)+'</sub>':'')+
       (k?'<img alt="" src="'+itemIcon(k)+'">':'')+'<span>'+name(k)+'<small>'+brief(k)+'</small></span>'+
       '<strong>'+(filter?old<0?'Assign':old===slot?'Here':'Slot '+(old+1):k===id?'Here':k?'Replace':'Assign')+'</strong></button>'
   }
   const previous=filter?slot:slots().indexOf(id);
   html+='<div class="frow"><button onclick="openInventory()">Back</button>'+(previous>=0&&slots()[previous]?'<button data-set="'+previous+'">Clear slot</button>':'')+'</div>';
   panel(title,'Quick belt',html,'belt');$('panelBody').scrollTop=0;sfx('click')
 }
 $('panelBody').addEventListener('click',e=>{
   const btn=e.target.closest('button');
   if(!btn||btn.disabled||state.skirmish)return;
   const d=btn.dataset;
   if(d.kb!==undefined)return options(Number(d.kb));
   if(d.kit)return options(null,d.kit);
   if(d.set===undefined||panelType!=='belt')return;
   const slot=Number(d.set),id=d.ref||null;
   if(id&&(!allowed(id)||!held(id)))return;
   const list=slots(),was=id?list.indexOf(id):-1;
   if(was>=0)list[was]=list[slot];
   list[slot]=id;state.beltEdited=true;
   sfx('click');save();sync();openInventory(false);$('panelBody').scrollTop=0
 });
 let previous='',lastUse=-Infinity,lastItem='';
 function sync(){
   if(!booted||state.skirmish)return;
   const signature=state.weapon+'|'+slots().map(id=>id?[id,held(id),qty(id),cond(id),reason(id)].join('/'):'').join('|');
   if(signature!==previous){
     rack.innerHTML=cells('field');previous=signature;
     gear.setAttribute('aria-label','Edit quick belt · '+name(state.weapon))
   }
 }
 function allowedUse(id){
   const now=performance.now();
   if(lastItem===id&&now-lastUse<350)return false;
   lastItem=id;lastUse=now;return true
 }
 function trigger(i,tap=false){
   if(paused||panelOpen||buildMode||!booted)return;
   const id=slots()[i];
   if(state.skirmish)return RuinTactics.belt(i);
   if(!id||!held(id)||tap&&id===state.weapon){openInventory(false);options(i);return}
   const why=reason(id);
   if(why){if(id!==state.weapon)toast(why);return}
   if(!allowedUse(id))return;
   if(id==='cloth'){
     if(!spendItem(id))return;
     state.wounds=0;practise('medicine');sfx('heal');animateActor('craft');toast('Wound dressed');save()
   }else{
     useGood(id);
     if(weapon(id))animateActor('equip')
   }
   sync()
 }
 rack.addEventListener('click',e=>{const b=e.target.closest('button');if(b)trigger(+b.dataset.kb,true)});
 window.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||!/^[1-4]$/.test(e.key)||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||paused||panelOpen||buildMode)return;
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)trigger(+e.key-1)
 },true);
 return Object.freeze({slots,sync,inventory,button,reason,cost,allowedUse,combat:()=>'<div class="kb-rack" id="kb-combat">'+cells('battle')+'</div>'})
})();
