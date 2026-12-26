/* TENKA 12 • Skirmishes run on the real terrain. Orders, AP and turn cursor
   live with the journey. The hot path has no DOM writes between decisions. */
'use strict';
const RuinTactics=(()=>{
 const style=document.createElement('style');
 style.textContent=`
 #orders{display:none}
 html.in-battle :is(.tools,.mini,.hotbar,.controls,.area,#bagBtn){display:none!important}
 .in-battle #orders{display:block;position:fixed;bottom:max(13px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:18;
  width:min(768px,96vw);padding:11px 13px 12px;box-sizing:border-box;color:#fff0d2;font:14px/1.25 system-ui,sans-serif;
  background:linear-gradient(150deg,#192d44fa,#101d30fc);border:1px solid #b39866;border-radius:4px;
  box-shadow:0 4px 18px #05101d8c,inset 0 0 0 3px #111f31,inset 0 0 0 4px #9c825339}
 #orders .t-head,#orders .t-guide{display:flex;align-items:center;gap:10px}
 #orders .t-guide{padding:6px 0 8px;color:#c8d6d4;font-size:13px;min-height:1.35em}
 #orders .t-guide em{margin-left:auto;font-style:normal;color:#f8cb9b}
 #orders .t-turn{font:17px var(--r-serif,Georgia);color:#f0d29d;letter-spacing:.04em}
 #orders .t-ap{display:flex;gap:3px;align-items:center;font-weight:600;color:#f4e6bc;font-size:13px;white-space:nowrap}
 #orders i{display:block;width:12px;height:12px;transform:skewX(-18deg);background:#f2cf86;box-shadow:0 0 4px #efbc7247}
 #orders i.spent{background:#0d1623;box-shadow:inset 0 0 0 1px #67707b}
 #orders i:last-child{margin-right:4px}
 #orders .t-foe{margin-left:auto;padding:0 6px;font-size:14px;min-height:29px;background:transparent;border-color:transparent;color:#ffbf9d}
 #orders .t-foe:disabled{opacity:1;cursor:default}
 #orders .t-actions{display:grid;grid-template-columns:1.27fr 1.17fr 1fr 1fr 1fr 1fr;gap:5px}
 #orders .t-actions button{padding:7px 2px;font:16px var(--r-serif,Georgia);min-height:50px;white-space:normal;line-height:1.15;touch-action:manipulation}
 #orders small{display:block;font:11px/1.25 system-ui,sans-serif;opacity:.86;margin-top:3px;letter-spacing:0}
 #orders button:disabled{opacity:.51}
 #orders .t-warning{color:#ffb1a2}
 #orders .t-head{min-height:44px}
 #orders .t-foe{max-width:190px;min-height:42px;padding:0 3px;text-align:right}
 #orders .t-foe small{color:#efce98;font-size:12px}
 #orders .t-speed{padding:4px 6px;min-width:40px;min-height:42px;font-size:13px;touch-action:manipulation}
 #orders .t-guide{display:grid;grid-template-columns:minmax(0,1fr) auto;line-height:1.3}
 #orders .t-ap i.cost{background:linear-gradient(115deg,#825843,#bb764d);box-shadow:0 0 0 1px #f6d79c99 inset}
 #orders .t-guide em{color:#e9d9b7}
 #orders .t-actions button{font-size:15px}
 #orders .t-actions button small{font-size:11px}
 @media(max-width:810px){#orders .t-ap i{width:6px}#orders .t-head{gap:6px}#orders .t-guide{font-size:12px}}
 @media(max-width:665px){#orders .t-guide{display:flex;flex-wrap:wrap}#orders .t-foe small{font-size:11px}#orders .t-guide em{margin-left:0}}
 @media(max-width:500px){#orders .t-turn{font-size:13px}#orders .t-ap i{width:4px}#orders .t-foe{flex:1;line-height:1.15}#orders .t-guide em{display:none}#orders .t-guide{display:block;font-size:11px}}
 @media(max-height:500px){#orders .t-head{min-height:38px}#orders .t-speed{min-height:33px}#orders .t-foe{min-height:36px}}
 @media(max-width:650px){#orders .t-actions{grid-template-columns:repeat(3,1fr)}
 #orders .t-actions button{font-size:14px;min-height:43px;padding:5px 2px}
 #orders .t-turn{font-size:15px}#orders .t-ap i{width:6px}#orders .t-head{gap:7px}#orders .t-foe{font-size:12px;padding:0}
 #orders .t-guide{font-size:12px;gap:5px;flex-wrap:wrap}
 .in-battle #orders{padding:6px 10px 9px}}
 @media(max-height:500px){.in-battle #orders{padding:4px 9px 7px;bottom:3px}
 #orders .t-actions{grid-template-columns:repeat(6,1fr)} #orders .t-actions button{font-size:13px;min-height:38px;padding:2px}
 #orders .t-guide{padding:0 0 4px;font-size:12px}#orders .t-foe{min-height:22px}}
 `;
 document.head.append(style);
 const tray=document.createElement('section');
 tray.id='orders';tray.setAttribute('aria-label','Combat orders');document.body.append(tray);
 const itemArt=fn=>{
   const c=document.createElement('canvas');c.width=c.height=38;
   const g=c.getContext('2d');g.translate(19,19);g.rotate(-Math.PI/4);fn(g);
   c.src=c.toDataURL();return c
 };
 const cartridge=itemArt(g=>{
   for(let j of [-6,4]){g.fillStyle='#382b34';g.fillRect(-11,j-4,22,9);
     g.fillStyle='#bc985b';g.fillRect(-10,j-3,15,7);g.fillStyle='#efd69b';g.fillRect(-10,j-2,15,2);
     g.fillStyle='#88939c';g.fillRect(6,j-3,3,7);g.fillRect(9,j-2,2,5)}
 });
 const arrow=itemArt(g=>{
   for(let j of [-5,4]){
     g.fillStyle='#a46839';g.fillRect(-14,j,27,3);g.fillStyle='#efc077';g.fillRect(-14,j,28,1);
     g.fillStyle='#a3bac7';g.beginPath();g.moveTo(10,j-3);g.lineTo(20,j+1);g.lineTo(10,j+5);g.fill();
     g.fillStyle='#eedab3';g.fillRect(-16,j-2,7,2);g.fillRect(-16,j+3,7,2);
     g.fillStyle='#b64d44';g.fillRect(-9,j-2,2,7)
   }
 });
 const rifle=itemArt(g=>{
   g.fillStyle='#45292a';g.fillRect(-20,-2,28,6);g.fillRect(-20,3,11,4);
   g.fillStyle='#a95732';g.fillRect(-19,0,24,3);g.fillStyle='#c28646';g.fillRect(-19,2,10,3);
   g.fillStyle='#374150';g.fillRect(-8,-5,29,5);g.fillStyle='#a2aebe';g.fillRect(-8,-5,29,2);
   g.fillStyle='#efbb6c';g.fillRect(-8,-5,2,8);g.fillRect(4,-5,2,7);g.fillRect(17,-5,2,5);
   g.fillRect(-5,-8,3,6);g.fillRect(-5,3,5,1)
 });
 Object.assign(ITEMS.cedarbow,{reach:6.4,lore:'Silk string, split cedar. Three AP per shot. High ground improves damage. Needs arrows.'});
 Object.assign(ITEMS,{
   arrow:{name:'Reed arrow',weight:.06,kind:'ammo',price:2,rarity:'common',image:arrow,lore:'Heron fletching, pinched with red thread. For the cedar bow.'},
   shot:{name:'Powder charge',weight:.12,kind:'ammo',price:15,rarity:'rare',image:cartridge,lore:'A lead ball and a twist of dry powder for a matchlock.'},
   matchlock:{name:'Salt Road matchlock',weight:3.4,kind:'weapon',price:175,damage:46,reach:7.6,rarity:'epic',image:rifle,lore:'A cold iron barrel on a new pearwood stock. Five AP and one powder charge. Punches through armour.'}
 });
 if(typeof skillInfo!=='undefined')skillInfo.marksmanship=['Marksmanship','+2 ranged damage'];
 const battle=()=>state.skirmish;
 const equip=()=>state.weapon;
 const ammunition=k=>k==='cedarbow'?'arrow':k==='matchlock'?'shot':null;
 const price=k=>k==='knife'?2:k==='matchlock'?5:3;
 const condition=k=>state.condition?.[k]??100;
 function wear(k,n){
   if(k==='wraps')return;
   state.condition??={};state.condition[k]=Math.max(0,condition(k)-n);
 }
 function maintenance(){
   let worn=[equip(),state.armor].filter(k=>condition(k)<100);
   if(!worn.length)return '';
   return '<div class="banner">'+worn.map(k=>ITEMS[k].name+' '+condition(k)+'%').join(' · ')+'<br>Below 40% condition, gear loses effectiveness.<div class="frow"><button '+(!held('repair')?'disabled':'')+' onclick="RuinTactics.mend()">Mend equipped gear · 1 repair kit</button></div></div>'
 }
 function mend(){
   if(battle()||panelType!=='inventory'||![equip(),state.armor].some(k=>condition(k)<100)||!spendItem('repair'))return;
   state.condition[equip()]=state.condition[state.armor]=100;save();sfx('unlock');openInventory(false)
 }
 // Local tactical calculations use the same feet, heights and collision as walking.
 const z=p=>heightAt(p.x,p.y);
 function lineClear(a,b){
   const n=Math.ceil(dist(a,b)*5),h=z(a),rise=z(b)-h;
   for(let i=1;i<n;i++){
     const f=i/n,x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f,t=tileAt(x,y);
     if(!t||t.block&&t.kind!=='water'||heightAt(x,y)>h+rise*f+14)return false
   }
   return !state.buildings.some(q=>{
     if(!['cabin','tent','stall','smith'].includes(q.type)&&!Town.solid(q.type)||dist(a,q)>dist(a,b)+1)return false;
     const dx=b.x-a.x,dy=b.y-a.y,u=clamp(((q.x-a.x)*dx+(q.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
     return Math.hypot(a.x+dx*u-q.x,a.y+dy*u-q.y)<(Town.solid(q.type)?campFootprints[q.type][0]:q.type==='cabin'?.92:.62)
   })
 }
 function cover(a,b){
   const d=dist(a,b);if(d<2)return false;
   // A flanking shot can bypass the cover a defender leans on.
   const dx=(a.x-b.x)/d,dy=(a.y-b.y)/d;
   for(let s of [-.68,.68]){
     const t=tileAt(b.x+.67*dx+s*dy,b.y+.67*dy-s*dx);
     if(t?.block&&t.kind!=='water')return true
   }
   return false
 }
 const foe=id=>enemies.find(e=>e.id===id&&e.hp>0);
 const alive=()=>battle().ids.map(foe).filter(Boolean);
 const name=e=>e.role==='archer'?'Bowman':ENEMY[e.type].name;
 function select(){
   const s=battle(),e=foe(s.target)||alive().sort((a,b)=>dist(a,player)-dist(b,player))[0];
   s.target=e?.id;return e
 }
 function budget(){return Math.max(4,6-(state.energy<20?1:0)-(player.stamina<15?1:0))}
 // Stable grid relative to feet, avoiding an initial snap to a different cell.
 // Four neighbours per tile, one AP each. Only regenerate after an order.
 const steps=[[1,0],[0,1],[-1,0],[0,-1]];
 function flood(a,limit){
   const actors=[player,...enemies.filter(e=>e.hp>0&&dist(e,a)<limit+1)].filter(e=>e!==a);
   const start={x:a.x,y:a.y,i:0,j:0,cost:0},seen=new Set(['0,0']),queue=[start];
   for(let p of queue){
     if(p.cost>=limit)continue;
     for(let [dx,dy] of steps){
       const i=p.i+dx,j=p.j+dy,k=i+','+j;
       if(seen.has(k))continue;
       const x=a.x+i,y=a.y+j;
       if(!walkable(x,y,a===player)||actors.some(e=>Math.hypot(e.x-x,e.y-y)<.67))continue;
       let safe=true;
       for(let f of [.25,.5,.75])if(!walkable(p.x+dx*f,p.y+dy*f,a===player)){safe=false;break}
       if(!safe)continue;
       seen.add(k);queue.push({x,y,i,j,cost:p.cost+1,prev:p})
     }
   }
   return queue
 }
 function path(p){
   const out=[];
   for(;p?.prev;p=p.prev)out.unshift({x:p.x,y:p.y});
   return out
 }
 function plan(a,e){
   const k=equip(),ammo=ammunition(k),d=dist(a,e),cost=price(k);
   if(d>(ITEMS[k].reach||1.85))return {why:'Out of reach'};
   if(!lineClear(a,e))return {why:'No clear line'};
   const high=z(a)-z(e),shelter=ammo&&cover(a,e);
   const roll=ammo?ITEMS[k].damage+rankOf('marksmanship')*2:weaponDamage();
   const armour=e.type==='guardian'&&k!=='matchlock'?5:0;
   let modifier=high>=5?4:high<=-5?-3:0;
   if(shelter)modifier-=6;
   if(ammo&&d<1.65)modifier-=8;
   let damage=Math.max(3,Math.round(roll*(condition(k)<40?.7:1))+modifier-armour);
   return {cost,damage,terrain:shelter?'Cover':high>=5?'High ground':high<=-5?'Uphill':ammo&&d<1.65?'Crowded':''}
 }
 let moveSet=[],order=null,delay=0,scan=0,preview=null;
 // Forecast only actions the selected foe can currently see and reach.
 const willYield=a=>a.type==='bandit'&&a.hp<=6&&battle().ids.length>1&&alive().length===1&&player.hp>40;
 function intent(a){
   if(willYield(a))return 'Wavering';
   const d=dist(player,a),archer=a.role==='archer',clear=lineClear(a,player);
   if(archer&&d<2.5)return 'Seeking distance';
   if(clear&&d<=(archer?5.75:ENEMY[a.type].range+.19))return archer?'Taking aim':'Ready to strike';
   return archer?'Seeking a shot':a.type==='boar'?'Charging':a.type==='guardian'?'Advancing':'Closing in'
 }
 function motion(amplitude){
   if(matchMedia('(prefers-reduced-motion: reduce)').matches||!canvas.animate||liteGraphics())return;
   canvas.animate([{translate:'0px 0px'},{translate:amplitude+'px -1px'},{translate:-amplitude*.5+'px 1px'},{translate:'0px 0px'}],{duration:128,easing:'ease-out'})
 }
 function previewCost(cost){
   const s=battle();
   if(!s||s.walk||s.enemy)return;
   for(const [i,el] of tray.querySelectorAll('.t-ap i').entries())el.classList.toggle('cost',i<s.ap&&i>=s.ap-cost)
 }
 function point(sx,sy){
   let best=null,least=1.16;
   for(let i=1;i<moveSet.length;i++){
     const p=moveSet[i],q=screen(p.x,p.y),d=Math.abs(sx-q.x)/HALF+Math.abs(sy-q.y)/HH;
     if(d<least){least=d;best=p}
   }
   return best
 }
 canvas.addEventListener('pointermove',evt=>{
   const s=battle();if(!s||s.walk||s.enemy||evt.pointerType==='touch')return;
   const {sx,sy}=pointFromEvent(evt),p=point(sx,sy);
   if(p===preview)return;preview=p;previewCost(p?.cost||0)
 });
 canvas.addEventListener('pointerleave',()=>{if(preview){preview=null;previewCost(0)}});
 tray.addEventListener('pointerover',evt=>{
   const b=evt.target.closest('button');if(!b||b.disabled)return;
   const slot=b.dataset.kb;
   previewCost(slot!==undefined?RuinBelt.cost(RuinBelt.slots()[+slot]):({'t-strike':order?.cost,'t-swap':1,'t-guard':1,'t-treat':2,'t-retreat':2})[b.id]||0)
 });
 tray.addEventListener('pointerout',()=>previewCost(0));
 function forecast(e){
   const s=battle(),ammo=ammunition(equip());
   if(ammo&&!held(ammo))return {why:'No '+(ammo==='arrow'?'arrows':'powder')+' · swap weapons'};
   const now=plan(player,e);
   if(now.damage)return now.cost<=s.ap?now:{why:'Need '+now.cost+' AP'};
   for(const p of moveSet){
     if(p.cost+price(equip())>s.ap)break;
     const strike=plan(p,e);
     if(strike.damage)return {...strike,move:p,cost:strike.cost+p.cost}
   }
   return now
 }
 function refresh(){
   const s=battle();if(!s)return;
   const e=select();if(!e){finish('The ground is yours. Search the fallen.');return}
   const ready=!s.enemy&&!s.walk,ammo=ammunition(equip()),med=held('herb')?'herb':held('elixir')?'elixir':state.wounds&&held('cloth')?'cloth':null;
   preview=null;moveSet=ready?flood(player,s.ap):[];
   order=ready?forecast(e):null;
   const targets=alive(),cap=s.max;
   const exposed=!s.guard&&targets.some(a=>dist(player,a)<1.65&&lineClear(player,a));
   let headline=s.enemy?'Their turn':s.walk?'Moving':'Your turn';
   let hint=s.enemy?s.detail||'Watch their footing.':s.walk?'Taking position…':
     s.ap===0?'End turn to recover AP.':order.damage?(order.move?'Step in and strike':ammo?'Shot':'Strike')+' · '+order.damage+' damage'+(order.terrain?' · '+order.terrain:''):order.why;
   if(s.guard&&!s.enemy)hint+=' · Guarding';
   else if(ready&&targets.some(a=>a.role==='archer'&&cover(a,player)))hint+=' · In cover';
   if(ready&&order?.damage){
     hint+=' · '+(s.ap-order.cost)+' AP left'
   }
   const reach=(ITEMS[equip()].reach||1.85).toFixed(1);
   const sight=ready?lineClear(player,e):false;
   const spacing=dist(player,e).toFixed(1)+' / '+reach+' tiles'+(!sight?' · Blocked':'');
   const low=condition(equip())<40?' · worn':'';
   const weapon=ITEMS[equip()].name.replace(/Cedar war bow/,'War bow').replace('Salt Road ','').replace('Weathered blade','Old blade').replace('Forged katana','Katana').replace('Moonshadow blade','Moonblade');
   const button=(id,label,cmd,off,main=false)=>'<button type="button" id="t-'+id+'"'+(main?' class="primary"':'')+(off||!ready?' disabled':'')+'>'+label+'<small>'+cmd+'</small></button>';
   const swapping=weapons().length>1;
   tray.innerHTML='<div class="t-head"><strong class="t-turn">'+headline+' · '+s.turn+'</strong><span class="t-ap">'+
     Array.from({length:cap},(_,i)=>'<i class="'+(i>=s.ap?'spent':'')+'"></i>').join('')+s.ap+' AP</span>'+
     RuinBelt.combat()+
     '<button id="t-next" class="t-foe" title="Next target · Tab" '+(targets.length===1||!ready?'disabled':'')+'>'+escapeHtml(name(e))+' · '+e.hp+' HP'+(targets.length>1?' ›':'')+'<small>'+intent(e)+'</small></button>'+
     '<button id="t-speed" class="t-speed" title="Enemy speed" aria-label="Enemy speed" aria-pressed="'+!!state.fastFoes+'">'+(state.fastFoes?'2×':'1×')+'</button></div>'+
     '<div class="t-guide" aria-live="polite"><span>'+hint+(state.wounds?' · Bleeding −2':'')+'</span><em>'+(ready?spacing+' · 1 AP / step':'')+'</em></div>'+
     '<div class="t-actions">'+button('strike',order?.move?'Move + hit':ammo?'Shoot':'Strike',(order?.cost||price(equip()))+' AP'+(ammo?' · '+held(ammo)+' left':''),!order?.damage,true)+
     button('swap',weapon,(swapping?'Swap · 1 AP':condition(equip())+'%')+low,s.ap<1||!swapping)+
     button('guard','Guard',s.guard?'Braced':'1 AP · −70%',s.ap<1||s.guard)+
     button('treat',med==='cloth'?'Bandage':'Treat',med?'2 AP · '+(med==='elixir'?'tonic':med):'No remedy',s.ap<2||!med||!state.wounds&&player.hp>=maxHP())+
     button('retreat','Retreat',exposed?'2 AP · risk hit':'2 AP · flee',s.ap<2)+button('end','End turn','Recover AP',false,s.ap===0)+'</div>';
 }
 function weapons(){
   const list=RuinBelt.slots().filter(k=>ITEMS[k]?.kind==='weapon'&&held(k));
   // The held weapon stays available even if its slot is replaced before a fight.
   if(!list.includes(equip()))list.unshift(equip());
   return list
 }
 function belt(i){
   const s=battle();if(!s||s.walk||s.enemy)return false;
   const id=RuinBelt.slots()[i];
   if(!id)return false;
   return quick(id)
 }
 function quick(id){
   const s=battle();
   if(!s||s.walk||s.enemy||!held(id))return false;
   const why=RuinBelt.reason(id);
   if(why){if(why!=='Equipped')toast(why,true);return false}
   if(!RuinBelt.allowedUse(id))return false;
   const ap=RuinBelt.cost(id);
   if(ITEMS[id].kind==='weapon'){
     state.weapon=id;animateActor('equip');sfx('draw',player)
   }else if(id==='flask'){
     state.water--;state.energy=Math.min(100,state.energy+17);animateActor('drink');sfx('heal',player)
   }else{
     if(!spendItem(id))return false;
     const n=id==='cloth'?0:ITEMS[id].heal+4*rankOf('medicine');
     const restore=Math.min(n,maxHP()-player.hp);
     player.hp+=restore;state.wounds=0;practise('medicine');
     animateActor(id==='cloth'?'craft':id==='herb'?'eat':'drink');
     floatAt(player,restore>0?'+'+Math.round(restore)+' HP':'Dressed','#a9deb8');sfx('heal',player)
   }
   s.ap-=ap;
   refresh();save();return true
 }
 function quiet(){
   keys.clear();finishMovement();pending=null;waypoints=[];player.dodgeT=player.cool=player.swing=0;
   player.blocking=false;player.action='';order=null;moveSet=[];scan=0;delay=0
 }
 function show(){
   const s=battle();if(!s)return;
   document.documentElement.classList.add('in-battle');
   for(const e of alive()){e.aggro=true;e.windup=0;e.moving=false;e.gait='idle';faceToward(e,player)}
   player.blocking=s.guard;refresh()
 }
 function reset(){
   if(battle()&&!state.room){quiet();show()}
   else{document.documentElement.classList.remove('in-battle');tray.replaceChildren();scan=0;delay=0}
 }
 function start(e,ambush=false){
   if(battle())return true;
   if(!booted||paused||buildMode||panelOpen||state.room)return false;
   const near=enemies.filter(a=>a.hp>0&&dist(a,player)<=8).sort((a,b)=>dist(player,a)-dist(player,b));
   e=e||near.find(a=>lineClear(player,a));
   if(!e||!near.includes(e)||!lineClear(player,e))return false;
   // The yard crew call for help even when the boiler blocks sight.
   // They still need an unobstructed firing line for each attack.
   const watch=e.id.startsWith('raker');
   const others=enemies.filter(a=>a!==e&&a.hp>0&&a.type!=='boar'&&e.type!=='boar'&&(
     watch&&a.id.startsWith('raker')&&dist(player,a)<12||
     near.includes(a)&&dist(e,a)<5.5&&lineClear(a,e)
   )).sort((a,b)=>dist(player,a)-dist(player,b)).slice(0,3);
   const max=budget();
   state.skirmish={turn:1,ids:[e.id,...others.map(q=>q.id)],target:e.id,guard:false,ap:max,max,enemy:false};
   quiet();faceToward(player,e);reveal(true);show();sfx('danger');
   if(ambush&&(state.night||player.stamina<12)&&!hasTrait('quiet')){
     state.skirmish.ap=Math.max(3,max-2);floatAt(player,'Surprised · −2 AP','#e29879');refresh()
   }
   save();return true
 }
 function finish(txt,peace=0){
   if(!battle())return;
   for(const e of alive()){e.aggro=false;e.windup=0;e.moving=false;e.gait='idle'}
   state.disengage=peace;
   delete state.skirmish;
   player.blocking=false;finishMovement();keys.clear();
   reset();reveal(true);
   if(txt)toast(txt);
   save()
 }
 function useTurn(){
   const s=battle();s.enemy=true;s.cursor=0;s.ap=0;s.detail='';
   delay=.24;refresh();save()
 }
 function beginWalk(a,p,withStrike=false){
   const s=battle();
   if(a===player)s.ap-=p.cost;
   s.walk={id:a===player?null:a.id,route:path(p),strike:!!withStrike};
   s.detail=a===player?'':name(a)+' moves';
   refresh();save()
 }
 function playerStrike(){
   const s=battle(),e=select();
   if(!e)return refresh();
   const o=plan(player,e),ammo=ammunition(equip());
   if(!o.damage||o.cost>s.ap||ammo&&!spendItem(ammo))return refresh();
   s.ap-=o.cost;
   player.stamina=Math.max(0,player.stamina-o.cost*3);
   player.blocking=false;s.guard=false;
   animateActor('attack',e);
   sfx(ammo==='shot'?'shot':ammo?'arrow':'slash',player);
   if(ammo==='shot'){motion(2.7);if(held('shot'))setTimeout(()=>{if(booted&&battle()===s)sfx('reload',player)},480)}
   else if(!ammo&&o.damage>=22)motion(1.35);
   player.stroke={x:e.x,y:e.y,bow:!!ammo,firearm:ammo==='shot',hue:'#fff1bf'};
   wear(equip(),ammo?ammo==='shot'?7:3:2);
   if(ammo)practise('marksmanship');
   delay=.29;
   hitEnemy(e,o.damage);
   if(!e.hp&&e.role==='archer'){
     const purse=drops.at(-1);
     if(purse&&dist(purse,e)<.01)purse.items.push({id:'arrow',n:3});
   }
   if(!e.hp&&alive().length)floatAt(e,'Fallen','#f6d594');
   refresh();save()
 }
 function takeHit(e,n){
   const s=battle();
   let armor=ITEMS[state.armor].armor*(condition(state.armor)<40?.5:1);
   const loss=Math.max(1,Math.round(Math.max(3,n-armor)*(s.guard?.30:1)));
   if(armor)wear(state.armor,3);
   s.detail=(e.role==='archer'?'Arrow':'Strike')+' · −'+loss+' HP'+(s.guard?' through guard':'');
   player.hp=Math.max(0,player.hp-loss);
   floatAt(player,'−'+loss+(s.guard?' guard':''),s.guard?'#9ee3d8':'#f4a996');
   player.hitFlash=s.guard?0:.22;
   if(!s.guard){impactAt(player);animateActor('hurt')}
   if(loss>=(hasTrait('delicate')?7:12)&&!state.wounds){state.wounds=1;floatAt(player,'Wound','#ef946e')}
   sfx(s.guard?'parry':armor?'armour':'impact',player);
   if(loss>8)motion(loss>16?2:1.35);
   if(!player.hp){
     finish('',7);die();return false
   }
   return true
 }
 function command(k){
   const s=battle();if(!s||s.enemy||s.walk||delay>0&&k==='strike')return;
   if(k==='next'){
     const list=alive();s.target=list[(list.indexOf(select())+1)%list.length].id;
     faceToward(player,select())
   }else if(k==='strike'&&order?.damage){
     if(order.move)return beginWalk(player,order.move,true);
     return playerStrike()
   }else if(k==='swap'&&s.ap>0&&weapons().length>1){
     const list=weapons();return quick(list[(list.indexOf(equip())+1)%list.length])
   }else if(k==='guard'&&s.ap>0&&!s.guard){
     s.guard=player.blocking=true;s.ap--;animateActor('block');sfx('click');
   }else if(k==='treat'&&s.ap>=2){
     const med=held('herb')?'herb':held('elixir')?'elixir':state.wounds&&held('cloth')?'cloth':null;
     if(!med||player.hp>=maxHP()&&!state.wounds)return;
     return quick(med)
   }else if(k==='retreat'&&s.ap>=2){
     const close=alive().find(e=>dist(player,e)<1.65&&lineClear(player,e));
     if(close&&!s.guard&&!takeHit(close,8))return;
     player.stamina=Math.max(0,player.stamina-18);sfx('flee',player);
     finish('Breaking away · move clear within 5 seconds.',5);return
   }else if(k==='end')return useTurn();
   else return;
   refresh();save()
 }
 tray.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   if(b.dataset.kb!==undefined)return belt(+b.dataset.kb);
   if(b.id==='t-speed'){
     state.fastFoes=!state.fastFoes;refresh();save();return
   }
   command(b.id.slice(2))
 });
 function enemyAttack(a){
   const s=battle(),ranged=a.role==='archer',d=dist(player,a);
   if(!lineClear(a,player)||d>(ranged?5.75:ENEMY[a.type].range+.19))return false;
   let dmg=ENEMY[a.type].damage,high=z(a)-z(player);
   if(ranged){
     dmg=d<1.75?6:cover(a,player)?7:13;
   }
   if(high>=5)dmg+=4;else if(high<=-5)dmg-=3;
   if(state.night)dmg+=2;
   faceToward(a,player);playPose(a,'attack');sfx(ranged?'arrow':a.type==='boar'?'danger':'slash',a);
   s.detail=name(a)+(ranged?' shoots':' strikes');
   if(ranged){
     // A browser can close between release and impact. This pending order is
     // serialised with the enemy cursor so a reload neither cancels nor repeats it.
     s.shot={from:a.id,x:a.x,y:a.y,t:0,dmg};
     delay=.32;floatAt(a,'Arrow','#ffd4a4')
   }else{
     delay=.52;takeHit(a,dmg)
   }
   return true
 }
 function enemiesAct(){
   const s=battle();
   if(s.cursor>=s.ids.length){
     if(state.wounds){
       player.hp=Math.max(1,player.hp-2);floatAt(player,'−2 wound','#fbab96')
     }
     player.stamina=Math.min(100,player.stamina+13);
     state.energy=Math.max(0,state.energy-.42);
     s.turn++;s.guard=player.blocking=false;s.max=s.ap=budget();s.enemy=false;delay=0;
     if(!alive().some(e=>dist(player,e)<8&&lineClear(e,player)))return finish('You broke contact.',3);
     refresh();save();return
   }
   const a=foe(s.ids[s.cursor++]);if(!a)return;
   // Bowmen hold range and backstep. Captains are slow, boars close fast.
   const ranged=a.role==='archer',d=dist(a,player),span=a.type==='boar'?4:a.type==='guardian'?2:3;
   if(willYield(a)){
     a.hp=0;a.aggro=false;
     drops.push({id:'drop-surrender-'+a.id,x:a.x,y:a.y,name:'Discarded pouch',kind:'loot',items:[{id:'cloth',n:1}]});
     note('A wounded highwayman threw down his pouch and ran.');return finish('The last bandit yielded.')
   }
   if((!ranged||d>=2.5)&&enemyAttack(a)){
     if(battle()){refresh();save()}return
   }
   const ideal=ranged?4.5:a.type==='guardian'?1.85:1.05;
   const options=flood(a,span);
   const metric=p=>Math.abs(dist(p,player)-ideal)+p.cost*.08+(lineClear(p,player)?0:ranged?4:1.2)-(ranged&&cover(player,p)?.74:0);
   let p=options[0],best=metric(p);
   for(const q of options){const score=metric(q);if(score<best){best=score;p=q}}
   if(p.cost)return beginWalk(a,p,p.cost<span);
   if(!enemyAttack(a))s.detail=name(a)+' waits';
   if(battle()){refresh();save()}
 }
 function advanceWalk(dt){
   const s=battle(),m=s.walk,a=m.id===null?player:foe(m.id);
   if(!a||!m.route.length){delete s.walk;refresh();return}
   const q=m.route[0],d=dist(q,a),speed=a===player?5:a.type==='boar'?6:4;
   const u=d?Math.min(1,dt*speed/d):1,x=(q.x-a.x)*u,y=(q.y-a.y)*u;
   a.x+=x;a.y+=y;stepCycle(a,x,y,'jog');
   if(u<1)return;
   m.route.shift();
   if(m.route.length)return;
   a.moving=false;a.gait='idle';delete s.walk;
   if(a===player)reveal(true);
   if(m.strike){
     if(a===player)return playerStrike();
     enemyAttack(a)
   }
   if(battle()){refresh();save()}
 }
 function scout(dt){
   if(state.room||panelOpen||buildMode||!booted)return false;
   if(state.disengage>0)state.disengage=Math.max(0,state.disengage-dt);
   scan-=dt;
   const checkSight=scan<=0;
   if(checkSight)scan=.12;
   const safe=campAt(player.x,player.y)||state.disengage>0;
   const sight=(hasTrait('quiet')?.68:hasTrait('noisy')?1.34:1)*(state.night?5:3.5)*(player.gait==='sneak'?.72:1);
   for(const e of enemies){
     if(e.hp<=0||e.night&&!state.night)continue;
     const d=dist(player,e);if(d>16)continue;
     tickPose(e,dt);e.flash=Math.max(0,e.flash-dt);
     if(checkSight&&!safe&&d<(e.role==='archer'?sight*1.25:sight)&&lineClear(player,e))return start(e,true);
     if(d>12||e.type==='guardian'||e.stationary){e.moving=false;e.gait='idle';continue}
     const n=e.type==='boar'?1.22:1.8,phase=(visualTime+(e.homeX||e.x)+state.seed%31)*.4;
     const dest={x:(e.homeX??e.x)+n*Math.cos(phase),y:(e.homeY??e.y)+n*.66*Math.sin(phase)};
     e.gait='idle';e.moving=false;
     if(dist(e,dest)>.35)enemyWalk(e,dest,.74,dt);
     turnBody(e,dt)
   }
   return false
 }
 function tick(dt){
   const s=battle();if(!s)return scout(dt);
   if(s.enemy&&state.fastFoes)dt*=2;
   delay=Math.max(0,delay-dt);
   if(typeof spray!=='undefined')for(let i=spray.length-1;i>=0;i--){
     const m=spray[i];m.x+=dt*m.vx;m.y+=dt*m.vy;if((m.t+=dt)>.39)spray.splice(i,1)
   }
   for(let a of [player,...alive()]){
     tickPose(a,dt);turnBody(a,dt);
     if(a===player)a.hitFlash=Math.max(0,a.hitFlash-dt);
     else a.flash=Math.max(0,a.flash-dt)
   }
   if(!select()){finish('The fighting is over.');return true}
   if(s.shot){
      const m=s.shot;
      if((m.t+=dt)<.32)return true;
      delete s.shot;
      if(!takeHit(foe(m.from)||{role:'archer'},m.dmg))return true;
      delay=.48;refresh();save()
   }else if(s.walk)advanceWalk(dt);
   else if(s.enemy&&!delay)enemiesAct();
   return true
 }
 function handleTap(sx,sy){
   const s=battle();if(!s)return false;
   if(s.walk||s.enemy||delay)return true;
   const a=alive().map(e=>{
     const p=screen(e.x,e.y);
     return {e,d:Math.hypot((sx-p.x)*1.2,sy-p.y+17)}
   }).sort((a,b)=>a.d-b.d)[0];
   if(a?.d<=19){
     if(s.target===a.e.id&&order?.damage)command('strike');
     else{s.target=a.e.id;faceToward(player,a.e);refresh()}
     return true
   }
   const goal=point(sx,sy);
   if(goal)beginWalk(player,goal);
   else toast('Tap a lit tile or your target.');
   return true
 }
 function key(k){
   if(!battle())return false;
   const action={j:'strike',e:'strike',enter:'end',' ':'end',q:'treat',f:'guard',r:'retreat',x:'swap',tab:'next'}[k];
   if(action)command(action);
   const dirs={w:[-1,-1],d:[1,-1],s:[1,1],a:[-1,1],arrowup:[-1,-1],arrowright:[1,-1],arrowdown:[1,1],arrowleft:[-1,1]};
   if(dirs[k]&&!battle()?.enemy&&!battle()?.walk&&!delay){
     const [i,j]=dirs[k];
     const m=moveSet.find(p=>p.i===i&&p.j===j&&p.cost===2)||moveSet.find(p=>p.cost===1&&(p.i===i||p.j===j));
     if(m)beginWalk(player,m)
   }
   return true
 }
 function drawTiles(){
   if(!battle())return;
   const s=battle();
   ctx.save();
   if(moveSet.length>1){
     for(let i=1;i<moveSet.length;i++){
       const p=moveSet[i];
       drawDiamondAt(p.x,p.y,p.cost<=s.ap-price(equip())?'#98e8be37':'#abc8da21');
       drawDiamondAt(p.x,p.y,'#d3ecdc4d',true)
     }
     if(preview||order?.move)for(const p of path(preview||order.move))drawDiamondAt(p.x,p.y,'#ffdb8d96',true);
     if(preview)drawDiamondAt(preview.x,preview.y,'#ffc46271')
   }
   ctx.restore()
 }
 function draw(){
   const s=battle();if(!s)return;
   ctx.save();
   const focus=foe(s.target);
   if(preview&&!s.walk&&!s.enemy){
     const q=screen(preview.x,preview.y);
     const n=preview.cost+' AP · '+(s.ap-preview.cost)+' left';
     ctx.font='bold 10px system-ui';ctx.textAlign='center';
     const w=ctx.measureText(n).width+14;
     box2(ctx,q.x-w/2,q.y+9,w,15,'#112036e0');
     ctx.fillStyle='#ffdda1';ctx.fillText(n,Math.round(q.x),Math.round(q.y+20))
   }
   if(focus&&ammunition(equip())&&!s.enemy&&!s.walk){
     const a=screen(player.x,player.y),b=screen(focus.x,focus.y);
     ctx.lineWidth=1;ctx.strokeStyle=order?.damage?'#ffe3a69e':'#d46d6870';ctx.setLineDash([3,4]);
     ctx.beginPath();ctx.moveTo(a.x,a.y-19);ctx.lineTo(b.x,b.y-17);ctx.stroke();ctx.setLineDash([])
   }
   if(s.shot){
     const a=screen(s.shot.x,s.shot.y),b=screen(player.x,player.y),u=clamp((s.shot.t-.05)/.27,0,1);
     const x=t=>a.x+(b.x-a.x)*t,y=t=>a.y-16+(b.y-a.y)*t-7*Math.sin(Math.PI*t);
     const tail=Math.max(0,u-.23);
     line(ctx,x(tail),y(tail),x(u),y(u),'#1d1619',3);
     line(ctx,x(tail),y(tail),x(u),y(u),'#ffc689',1.5);
     ell(ctx,x(u),y(u),1.6,1.6,'#fff2d1')
   }
   if(player.hitFlash>.01){
     const p=screen(player.x,player.y);
     ctx.globalAlpha=Math.min(.55,player.hitFlash*2.45);
     ctx.beginPath();ctx.ellipse(p.x,p.y-1,19-31*player.hitFlash,8,0,0,Math.PI*2);
     ctx.strokeStyle='#eb6c50';ctx.lineWidth=2;ctx.stroke();
     ctx.globalAlpha=1
   }
   for(const e of [player,...alive()]){
     const p=screen(e.x,e.y),selected=e===focus;
     ctx.strokeStyle=e===player?s.guard?'#a4e7e3':'#ffe59c':selected?'#ff9770':'#d27a63';
     ctx.lineWidth=selected?1.75:1;
     ctx.beginPath();ctx.ellipse(p.x,p.y,11,5.6,0,0,2*Math.PI);ctx.stroke();
     if(selected){
       const y=p.y-(e.type==='guardian'?70:51)+Math.sin(visualTime*4);
       poly(ctx,[[p.x-5,y-5],[p.x,y+1],[p.x+5,y-5]],'#ffd193')
     }
   }
   ctx.restore()
 }
 return Object.freeze({active:()=>!!battle(),tick,drawTiles,draw,start,handleTap,key,reset,maintenance,mend,belt})
})();
