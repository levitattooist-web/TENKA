'use strict';
const $=id=>document.getElementById(id),SAVE='tenkaPhysical_v4', LEGACY_SAVE='tenkaBeyondTheLantern_v1';
let graphicsMode='auto';try{let m=localStorage.getItem('tenkaGraphicsMode');if(['auto','high','performance'].includes(m))graphicsMode=m}catch{}let adaptiveLite=false,frameSamples=0,slowSamples=0,qualityWindow=0,fastWindows=0,simAccumulator=0,lastRenderTime=0;
function liteGraphics(){return graphicsMode==='performance'||graphicsMode==='auto'&&adaptiveLite}
function graphicsLabel(){return graphicsMode==='auto'?'Auto':graphicsMode==='high'?'High':'Performance'}
function cycleGraphics(){graphicsMode=graphicsMode==='auto'?'high':graphicsMode==='high'?'performance':'auto';try{localStorage.setItem('tenkaGraphicsMode',graphicsMode)}catch{}toast('Graphics · '+graphicsLabel());openJournal(false)}
const ITEMS={
 rusty:{name:'Weathered blade',kind:'weapon',rarity:'common',price:8,damage:15,icon:'sword',lore:'The blade of a forgotten foot soldier. It will have to do.'},
 ironblade:{name:'Forged katana',kind:'weapon',rarity:'uncommon',price:48,damage:23,icon:'sword',lore:'A clean edge and a balanced grip.'},
 moonblade:{name:'Moonshadow blade',kind:'weapon',rarity:'rare',price:125,damage:31,nightDamage:8,icon:'sword',lore:'Silver along the edge awakens after sunset.'},
 widow:{name:'Widow’s blade',kind:'weapon',rarity:'epic',price:210,damage:39,nightDamage:10,icon:'sword',lore:'Its maker never returned from the forest.'},
 cedarbow:{name:'Cedar war bow',kind:'weapon',rarity:'rare',price:110,damage:20,reach:3.8,icon:'bow',lore:'Strung with silk. A cautious hunter’s companion.'},
 wraps:{name:'Travel wraps',kind:'armor',rarity:'common',price:5,armor:0,icon:'armor',lore:'Little more than cloth wound tightly.'},
 coat:{name:'Padded travel coat',kind:'armor',rarity:'uncommon',price:32,armor:4,icon:'armor',lore:'Layers of quilted linen offer modest protection.'},
 lamellar:{name:'Lacquered cuirass',kind:'armor',rarity:'rare',price:120,armor:8,icon:'armor',lore:'Old lacquer conceals scars from a hundred roads.'},
 spiritmask:{name:'Mask of the exile',kind:'armor',rarity:'epic',price:175,armor:11,icon:'mask',lore:'No spirit recognises the face beneath it.'},
 herb:{name:'Mountain herb',kind:'supply',rarity:'common',price:5,heal:28,icon:'herb',lore:'Bitter leaves with remarkable healing properties.'},
 elixir:{name:'Golden tonic',kind:'supply',rarity:'rare',price:20,heal:55,icon:'potion',lore:'A remedy brewed by a secluded monk.'},
 timber:{name:'Cedar timber',kind:'material',rarity:'common',price:7,icon:'wood',lore:'Straight-grained timber for camp construction.'},
 iron:{name:'Iron ingot',kind:'material',rarity:'common',price:11,icon:'iron',lore:'A useful piece of worked iron.'},
 cloth:{name:'Fine linen',kind:'material',rarity:'common',price:8,icon:'cloth',lore:'Folded cloth, dry despite the forest rain.'},
 stone:{name:'Carved stone',kind:'material',rarity:'common',price:7,icon:'rock',lore:'Once part of a long-forgotten wall.'},
 rice:{name:'Rice ration',kind:'trade',rarity:'common',price:8,icon:'sack',lore:'Someone stored this for the winter.'},
 tea:{name:'Wild tea bundle',kind:'trade',rarity:'uncommon',price:17,icon:'herb',lore:'Fragrant leaves collected in the upper valley.'},
 copper:{name:'Old copper coins',kind:'trade',rarity:'common',price:14,icon:'coin',lore:'The faces on them have worn almost smooth.'},
 silk:{name:'Woven silk',kind:'trade',rarity:'uncommon',price:32,icon:'cloth',lore:'A fragment of exquisite brocade.'},
 jade:{name:'Jade magatama',kind:'trade',rarity:'rare',price:65,icon:'gem',lore:'A curved bead warm to the touch.'},
 pearl:{name:'River pearl',kind:'trade',rarity:'rare',price:52,icon:'gem',lore:'Nothing like it grows in this river.'},
 incense:{name:'Cracked incense burner',kind:'trade',rarity:'uncommon',price:35,icon:'vase',lore:'The scent of cedar still lingers.'},
 fan:{name:'Lacquered war fan',kind:'trade',rarity:'rare',price:75,icon:'fan',lore:'Painted with birds that once signalled a secret.'},
 comb:{name:'Ivory hair comb',kind:'trade',rarity:'uncommon',price:30,icon:'fan',lore:'Fine teeth, made for a noblewoman.'},
 charm:{name:'Forest talisman',kind:'trade',rarity:'rare',price:46,icon:'scroll',lore:'Its inscription warns against listening to the wind.'},
 ink:{name:'Sealed ink stone',kind:'trade',rarity:'uncommon',price:26,icon:'rock',lore:'A scribe’s work remains unfinished.'},
 moonpearl:{name:'Moonlit pearl',kind:'trade',rarity:'epic',price:145,icon:'gem',lore:'Its pale light survives the dawn.'},
 relic:{name:'The Lantern Testament',kind:'relic',rarity:'legendary',price:0,icon:'scroll',lore:'A record of the lost shrine. This belongs in your camp, not a merchant’s hands.'},
 seal:{name:'Crane seal',kind:'trade',rarity:'epic',price:115,icon:'seal',lore:'A seal carved for a house long erased from the maps.'},
 coin:{name:'Gold',kind:'coin',rarity:'common',price:1,icon:'coin',lore:'Gold carried through the wilderness.'}
};
const BUILD={
 tent:{name:'Travel tent',lore:'Your humble shelter.',cost:0,need:{},max:1},
 chest:{name:'Camp chest',lore:'Keeps secured discoveries and equipment safe.',cost:0,need:{},max:1},
 fire:{name:'Campfire',lore:'Rest, recover and choose your next expedition.',cost:0,need:{},max:1},
 workbench:{name:'Carpenter’s bench',lore:'Unlocks crafting a forged katana for less than buying one.',cost:35,need:{timber:2},max:1},
 storage:{name:'Supply crates',lore:'Increase expedition capacity by 5.',cost:45,need:{timber:3},max:1},
 garden:{name:'Medicinal garden',lore:'Supplies one mountain herb after each successful expedition.',cost:55,need:{timber:2,cloth:1},max:1},
 lantern:{name:'Stone lantern',lore:'A welcoming pool of light at night.',cost:20,need:{stone:1},max:6},
 stall:{name:'Trading stall',lore:'Earn 12g after each successful return; all sales +10%.',cost:90,need:{timber:4,cloth:2},max:1},
 well:{name:'Wooden well',lore:'Permanent +10 maximum health.',cost:90,need:{stone:3,timber:2},max:1},
 smith:{name:'Blacksmith’s shelter',lore:'Craft lacquered armour and improve your weapons.',cost:135,need:{iron:3,timber:4},max:1},
 rack:{name:'Weapon rack',lore:'Permanent +3 weapon damage.',cost:75,need:{timber:3,iron:1},max:1},
 cabin:{name:'Cedar cabin',lore:'Your first real home. Permanent +20 health.',cost:150,need:{timber:6,stone:2},max:1},
 trophy:{name:'Relic pedestal',lore:'Display the Lantern Testament. Finishes the first chapter.',cost:60,need:{stone:2,timber:1,relic:1},max:1}
};
const ENEMY={bandit:{name:'Road bandit',hp:38,damage:12,speed:1.6,range:1.35,wind:.62,cool:1.25},spirit:{name:'Forest wraith',hp:51,damage:15,speed:1.9,range:1.5,wind:.53,cool:1.2},guardian:{name:'Shrine guardian',hp:135,damage:24,speed:1.15,range:2.05,wind:.91,cool:1.65}};
function fresh(){return {version:2,homeRecords:{},room:null,roomDrops:[],day:1,night:false,weather:'clear',gold:35,stash:{rusty:1,wraps:1,herb:2},bag:{},carriedGold:0,weapon:'rusty',armor:'wraps',buildings:[{id:'tent-0',type:'tent',x:6.5,y:31.5},{id:'chest-0',type:'chest',x:7.5,y:33.5},{id:'fire-0',type:'fire',x:9.5,y:31.5}],seen:{},position:{x:8.4,y:32.2,hp:100,stamina:100},chestData:null,enemyData:null,dropData:[],discovered:{},hasKey:false,outing:false,outingTime:0,away:0,tripLoot:0,stats:{returns:0,deaths:0,kills:0,chests:0,nightReturns:0,totalGold:0,guardianKills:0},journal:['A forgotten camp is yours. The old road leads east.'],complete:false,sound:true,intro:true}}
let state,saveReadError=false;
try {
 const raw=localStorage.getItem(SAVE)??localStorage.getItem('tenkaLantern_v3')??localStorage.getItem('tenkaRenaissance_v2')??localStorage.getItem(LEGACY_SAVE);
 const data=raw&&JSON.parse(raw);
 if(raw&&(!data||![1,2].includes(data.version)||!Array.isArray(data.buildings)||!data.position||!data.stash||!data.bag||!data.stats))throw new Error('Unknown save');
 state={...fresh(),...data,version:2};
 if(data&&(!ITEMS[state.weapon]||!ITEMS[state.armor]||!Number.isFinite(state.position.x)||!Number.isFinite(state.position.y)||state.room&&!state.homeRecords?.[state.room]?.searched||!Array.isArray(state.dropData)||!Array.isArray(state.roomDrops)||!state.seen||!state.discovered||!state.homeRecords))throw new Error('Incomplete save');
} catch {state=fresh();saveReadError=true}
let player={...state.position,...physicalPose(),dir:0,facing:{x:.7071,y:.7071},lastDX:.7071,lastDY:.7071,moving:false,cool:0,swing:0,dodgeT:0,hitFlash:0,blockT:0,blocking:false},chests=[],enemies=[],drops=[],floaters=[],keys=new Set(),waypoints=[],pending=null,lockedTarget=null,panelOpen=false,panelType='',currentChest=null,buildMode=false,dragGhost=null,dragStart=null,newBuild=null,pressed=false,movedDrag=false,paused=state.intro,soundOn=state.sound!==false,storageWarning=false,frameTime=0,saveT=0,hudT=0,nearId=null,firstDraw=false,autoNote=false,ambient=null,tripStart=0;
makeWorld();createHollow();dressValley();loadSprites();
function buildingName(t){return BUILD[t]?.name||t}
function hasBuild(t){return state.buildings.some(b=>b.type===t)}
function maxHP(){return 100+(hasBuild('well')?10:0)+(hasBuild('cabin')?20:0)}
function cap(){return 15+(state.discovered.straps?4:0)+(hasBuild('storage')?5:0)}
function bagCount(){return Object.values(state.bag).reduce((a,b)=>a+b,0)}
function held(id){return state.stash[id]||0}
const count=(obj,id)=>obj[id]||0;
function addItem(obj,id,n=1){obj[id]=(obj[id]||0)+n;if(obj[id]<=0)delete obj[id]}
function money(n){return Math.floor(n)+'g'}
function save(){if(saveReadError){if(!storageWarning)toast('Cannot read this save. Autosave is off to protect it.',true);storageWarning=true;return}state.position={x:player.x,y:player.y,hp:Math.max(0,player.hp),stamina:player.stamina};state.chestData=chests.map(c=>({id:c.id,items:c.items,hidden:c.hidden}));state.enemyData=enemies.map(e=>({id:e.id,x:e.x,y:e.y,hp:e.hp}));state.dropData=drops.map(d=>({id:d.id,x:d.x,y:d.y,items:d.items}));state.sound=soundOn;try{localStorage.setItem(SAVE,JSON.stringify(state))}catch{if(!storageWarning)toast('Save storage is unavailable.',true);storageWarning=true}}
function note(t){state.journal.unshift(t);state.journal=state.journal.slice(0,20)}
function toast(txt,bad=false){let el=document.createElement('div');el.className='toast'+(bad?' bad':'');el.textContent=txt;$('toasts').appendChild(el);while($('toasts').children.length>3)$('toasts').firstChild.remove();setTimeout(()=>el.remove(),3400)}
function floatAt(o,text,color='#f9dfa4'){if(text.startsWith('−')||text==='Blocked')artBurst(o.x,o.y,'hit');else if(text.includes('HP'))artBurst(o.x,o.y,'heal');floaters.push({x:o.x,y:o.y,text,color,life:1})}
const sfxPools=new Map();
function sfx(k){if(!soundOn||!TENKA_ADVENTURE_ASSETS[k])return;try{let pool=sfxPools.get(k);if(!pool){pool=[];sfxPools.set(k,pool)}let a=pool.find(q=>q.paused||q.ended);if(!a&&pool.length<3){a=new Audio(TENKA_ADVENTURE_ASSETS[k]);a.preload='auto';pool.push(a)}if(!a){a=pool.shift();pool.push(a);a.pause()}a.currentTime=0;a.volume=k==='hit'?.23:k==='danger'?.17:.32;a.play().catch(()=>{})}catch{}}
function startAmbient(){if(!soundOn||!TENKA_ADVENTURE_ASSETS.ambient)return;try{if(!ambient){ambient=new Audio(TENKA_ADVENTURE_ASSETS.ambient);ambient.loop=true;ambient.volume=state.room?.085:.24}ambient.play().catch(()=>{})}catch{}}
function toggleSound(){soundOn=!soundOn;$('soundBtn').textContent=soundOn?'♪':'◌';if(soundOn)startAmbient();else{ambient?.pause();for(let pool of sfxPools.values())for(let a of pool)a.pause()}save()}
function fullscreen(){if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen){toast('For full screen on iPad, use Share → Add to Home Screen.');return}if(!document.documentElement.requestFullscreen){if(document.webkitFullscreenElement)document.webkitExitFullscreen?.();else document.documentElement.webkitRequestFullscreen();return}let p=document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.();p?.catch(()=>toast("Full screen is unavailable in this browser."))}
let iconsData={};
function itemIcon(id){
 let k='icon-'+id;if(TENKA_ADVENTURE_ASSETS['item_'+id])return TENKA_ADVENTURE_ASSETS['item_'+id];if(iconsData[id])return iconsData[id];
 let a=ITEMS[id]||ITEMS.coin,col={common:'#b6c3b1',uncommon:'#96c69a',rare:'#8dbbd5',epic:'#c19be4',legendary:'#e9c47b'}[a.rarity],gold='#dcb775',dark='#4c5656';
 let im=sprite(32,32,(c)=>{if(a.icon==='sword'){poly(c,[[8,25],[10,18],[23,5],[28,4],[27,9],[14,23]],col);line(c,11,21,26,6,'#f0e9cb',1.5);line(c,7,16,16,25,gold,3);line(c,6,26,10,22,'#8e6747',4);box2(c,4,27,4,2,gold)}
 else if(a.icon==='armor'||a.icon==='mask'){poly(c,[[7,6],[13,3],[19,3],[25,6],[28,13],[23,16],[23,28],[9,28],[9,16],[4,13]],a.icon==='mask'?'#8e5c61':col);line(c,10,10,22,10,gold,2);line(c,10,20,22,20,dark,2);if(a.icon==='mask'){box2(c,9,13,5,3,'#1d2b2c');box2(c,18,13,5,3,'#1d2b2c');box2(c,13,21,6,2,'#d6b789');}}
 else if(a.icon==='herb'){line(c,16,27,16,7,'#9fb583',2);for(let j=0;j<3;j++){poly(c,[[16,22-j*6],[5,18-j*5],[4,13-j*4],[12,15-j*4]],'#76a477');poly(c,[[16,22-j*6],[26,18-j*5],[28,13-j*4],[21,15-j*4]],'#9dc68b')}}
 else if(a.icon==='potion'||a.icon==='vase'){box2(c,12,4,8,5,gold);box2(c,13,9,6,4,col);poly(c,[[12,12],[20,12],[25,18],[25,26],[20,29],[12,29],[7,26],[7,18]],a.icon==='potion'?'#c39662':'#8fbbb4');line(c,10,18,10,24,'#dfd9ac',2);line(c,8,24,25,24,gold,1)}
 else if(a.icon==='gem'){poly(c,[[16,3],[28,12],[23,25],[16,30],[7,24],[4,12]],col);poly(c,[[16,3],[28,12],[16,18],[4,12]],'#e4dfbb');poly(c,[[16,18],[28,12],[23,25],[16,30]],'#647b8a');line(c,16,7,16,17,'#f7eaca',1)}
 else if(a.icon==='wood'){for(let j=0;j<3;j++){poly(c,[[3+j*4,19-j*5],[20+j*3,6-j*1],[28+j,11-j*1],[9+j*4,25-j*5]],'#9c7d54');ell(c,7+j*4,22-j*5,5,4,'#d4b17b');ell(c,7+j*4,22-j*5,2,2,'#80664b')}}
 else if(a.icon==='iron'||a.icon==='rock'){poly(c,[[4,13],[20,6],[28,13],[25,23],[12,28],[4,23]],a.icon==='iron'?'#8ba2a2':'#7c9386');poly(c,[[4,13],[20,6],[28,13],[13,20]],'#b9c7bd');poly(c,[[13,20],[28,13],[25,23],[12,28]],'#5e7477')}
 else if(a.icon==='cloth'||a.icon==='scroll'){poly(c,[[7,7],[25,7],[25,25],[7,25]],a.icon==='cloth'?col:'#d2be90');box2(c,5,5,4,22,gold);box2(c,23,5,4,22,'#9a784c');for(let j=0;j<3;j++)box2(c,11,10+j*4,10,1,'#686950');if(a.icon==='scroll')box2(c,14,17,4,6,'#b55e50')}
 else if(a.icon==='coin'){for(let j=0;j<3;j++){ell(c,12+j*5,22-j*5,7,5,'#9d7948');ell(c,12+j*5,20-j*5,7,5,gold);box2(c,11+j*5,19-j*5,2,2,'#634d36')}}
 else if(a.icon==='fan'){poly(c,[[16,26],[3,9],[7,5],[14,3],[22,5],[29,9]],col);for(let i=0;i<5;i++)line(c,16,25,4+i*6,8,gold,1);box2(c,14,25,4,4,'#9f754a')}
 else if(a.icon==='bow'){line(c,9,4,9,28,gold,1);poly(c,[[10,3],[22,9],[26,16],[22,24],[10,30],[17,22],[20,16],[17,10]],'#b99465');line(c,3,16,29,16,col,2)}
 else if(a.icon==='seal'){box2(c,9,5,14,19,col);box2(c,6,21,20,7,gold);box2(c,12,8,8,7,'#e8c891')}
 else{poly(c,[[10,6],[22,6],[20,10],[27,21],[24,29],[8,29],[5,21],[12,11]],'#c0ac79');line(c,9,12,23,12,gold,2)}
 });spriteCache[k]=im;return iconsData[id]=im.toDataURL()
}
function renderItem(id,n,action='',label='',priceText=''){let a=ITEMS[id];if(!a)return '';let effect=a.damage?' · '+a.damage+' damage'+(a.nightDamage?' · +'+a.nightDamage+' at night':'')+ (a.reach?' · ranged':''):a.armor!=null?' · '+a.armor+' armour':a.heal?' · '+a.heal+' HP':a.kind==='relic'?' · Keepsake':' · '+money(a.price)+' value';return '<div class="item '+a.rarity+'"><div class="item-art"><img alt="" src="'+itemIcon(id)+'"></div><div><small class="rarity">'+a.rarity+' · '+a.kind+'</small><b>'+a.name+(n>1?' ×'+n:'')+'</b><small>'+effect.replace(/^ · /,'')+'</small><div class="lore">'+a.lore+'</div></div>'+(action?'<button '+action+'>'+label+'</button>':priceText?'<small class="gold">'+priceText+'</small>':'')+'</div>'}
function panel(title,kicker,html,type=''){finishMovement();player.blocking=false;panelOpen=true;panelType=type;$('panelTitle').textContent=title;$('panelKicker').textContent=kicker;$('panelBody').innerHTML=html;$('panel').classList.add('open');waypoints=[];pending=null;keys.clear();if(type!=='build')currentChest=type==='loot'?currentChest:null}
let tradingPartner=null;
function closePanel(){panelOpen=false;panelType='';currentChest=null;tradingPartner=null;$('panel').classList.remove('open');keys.clear();sfx('click')}
function refresh(){if(panelType==='inventory')openInventory(false);else if(panelType==='merchant')openMerchant(false);else if(panelType==='build')openBuild(false);else if(panelType==='fire')openFire(false);else if(panelType==='loot'&&currentChest)openLoot(currentChest,false);else if(panelType==='smith')openCraft(false);else if(panelType==='journal')openJournal(false)}
function itemRows(obj,fn){let ks=Object.keys(obj).filter(k=>obj[k]>0);return ks.length?ks.map(k=>fn(k,obj[k])).join(''):'<p class="note">Nothing here yet.</p>'}
function dropItem(id){if(!state.bag[id]||ITEMS[id].kind==='relic')return;animateActor('pickup');addItem(state.bag,id,-1);if(inventorySafe()){addItem(state.stash,id);toast('Stored '+ITEMS[id].name)}else{let scope=state.room?state.roomDrops:drops;let old=scope.find(d=>(d.room||null)===state.room&&d.id.startsWith('drop-pack')&&dist(d,player)<.8);if(old){let q=old.items.find(v=>v.id===id);if(q)q.n++;else old.items.push({id,n:1})}else scope.push({room:state.room,id:'drop-pack-'+Date.now(),x:player.x,y:player.y,name:'Discarded satchel goods',kind:'loot',items:[{id,n:1}]});toast('Dropped '+ITEMS[id].name)}save();refresh()}
function inventorySafe(){return campAt(player.x,player.y)}
function openInventory(play=true){if(paused)return;if(play)sfx('click');let secure=inventorySafe(),html='<div class="banner">Equipped: <b>'+ITEMS[state.weapon].name+'</b> · '+ITEMS[state.armor].name+'<br>Attack '+weaponDamage()+' · Defence '+ITEMS[state.armor].armor+' · Capacity '+bagCount()+'/'+cap()+'</div><h3 class="section">Expedition satchel</h3><p class="note">Unsecured items and gold are lost if you fall. Return to your camp to secure everything.</p>'+ (state.carriedGold?'<div class="feature">Unsecured gold <b class="gold">'+money(state.carriedGold)+'</b></div>':'')+itemRows(state.bag,(k,n)=>renderItem(k,n,ITEMS[k].kind==='supply'?'onclick="heal(\''+k+'\')"':ITEMS[k].kind==='relic'?'':'onclick="dropItem(\''+k+'\')"',ITEMS[k].kind==='supply'?'Use':'Drop 1'))+'<h3 class="section">Secured chest</h3>'+(!secure?'<p class="note">Return to camp to access your secured inventory and equip gear.</p>':'')+itemRows(state.stash,(k,n)=>{let a=ITEMS[k],equip=['weapon','armor'].includes(a.kind),eq=state.weapon===k||state.armor===k;return renderItem(k,n,secure&&equip&&!eq?'onclick="equip(\''+k+'\')"':secure&&a.kind==='supply'?'onclick="packSupply(\''+k+'\')"':'',equip?'Equip':'Pack',eq?'Equipped':'')});panel('Your possessions','Inventory',html,'inventory')}
function equip(id){if(!inventorySafe()||!held(id))return;let a=ITEMS[id];if(!['weapon','armor'].includes(a.kind))return;state[a.kind]=id;animateActor('equip');toast('Equipped '+a.name);sfx('build');save();refresh()}
function packSupply(id){if(!inventorySafe()||!held(id)||ITEMS[id].kind!=='supply'||bagCount()>=cap())return;addItem(state.stash,id,-1);addItem(state.bag,id);save();refresh()}
function salePrice(id){return Math.round(ITEMS[id].price*(hasBuild('stall')?1.1:1))}
function openMerchant(play=true){if(!inventorySafe())return;if(play)sfx('click');let saleItems=Object.keys(state.stash).filter(k=>ITEMS[k].price>0&&!['rusty','wraps',state.weapon,state.armor].includes(k)),wares={ironblade:88,coat:60,herb:12,timber:12,iron:18,cloth:14,stone:10,elixir:38};let html='<p class="panel-lead">“Bring me anything the forest has forgotten. I’ll make it worth your while.”</p><div class="banner">Purse <b class="gold">'+money(state.gold)+'</b> · Trade from your secured chest.</div><button class="primary wide" onclick="sellValuables()" '+(!saleItems.some(k=>ITEMS[k].kind==='trade')?'disabled':'')+'>Sell all valuables · '+money(saleItems.filter(k=>ITEMS[k].kind==='trade').reduce((a,k)=>a+salePrice(k)*held(k),0))+'</button><h3 class="section">Sell secured items</h3>'+ (saleItems.length?saleItems.map(k=>renderItem(k,held(k),'onclick="sellItem(\''+k+'\')"','Sell '+money(salePrice(k)))).join(''):'<p class="note">Bring back goods from the wilderness.</p>')+'<h3 class="section">Sora’s wares</h3>'+Object.entries(wares).map(([k,p])=>renderItem(k,1,'onclick="buyItem(\''+k+'\','+p+')" '+(state.gold<p?'disabled':''),'Buy '+money(p))).join('');panel('Sora, travelling trader','Lantern Camp',html,'merchant')}
function sellItem(id){if(!inventorySafe()||!held(id)||!ITEMS[id].price||id===state.weapon||id===state.armor)return;addItem(state.stash,id,-1);let v=salePrice(id);state.gold+=v;state.stats.totalGold+=v;sfx('coin');toast('+'+money(v)+' · '+ITEMS[id].name);save();refresh()}
function sellValuables(){if(!inventorySafe())return;let gain=0;for(let [id,n] of Object.entries(state.stash))if(ITEMS[id].kind==='trade'){gain+=salePrice(id)*n;delete state.stash[id]}if(!gain)return;state.gold+=gain;state.stats.totalGold+=gain;toast('Sold valuables · +'+money(gain));sfx('coin');save();refresh()}
function buyItem(id,price){if(!inventorySafe()||state.gold<price)return;state.gold-=price;addItem(state.stash,id);sfx('coin');toast('Purchased '+ITEMS[id].name);save();refresh()}
function chestLoot(spec){
 let r=rng(state.day,spec.x,state.night?89:32),night=state.night,bonus=night?1.65:1;let out=[];
 const add=(id,n=1)=>out.push({id,n});
 if(spec.id==='trail'){add('coin',Math.round(16*bonus));add('timber',2);add('herb',1);add('copper');if(night)add('tea')}
 if(spec.id==='ruin'){add('coin',Math.round(32*bonus));add('timber',3);add('iron',1);add('cloth');add(r>.45?'incense':'silk');if(night)add('jade')}
 if(spec.id==='cairn'){add('coin',Math.round(22*bonus));add('tea');add('stone',2);add(r>.5?'jade':'fan');if(night)add('seal')}
 if(spec.id==='bridge'){add('coin',Math.round(22*bonus));add('iron',2);add('pearl');if(night)add('seal')}
 if(spec.id==='shrine'){add('coin',Math.round(90*bonus));add('jade');add('stone',2);add(night?'widow':'lamellar');if(!state.discovered.testament)add('relic');if(night)add('moonpearl')}
 if(spec.id==='moon'){add('coin',55);add('moonpearl');add('elixir');add(!held('moonblade')?'moonblade':'seal')}
 return out
}
function initOuting(reset=false){
 chests=chestSpecs.filter(q=>!q.night||state.night).map(q=>{let old=!reset&&state.chestData?.find(c=>c.id===q.id);return {...q,kind:'loot',hidden:old?old.hidden:!!q.secret&&!state.discovered[q.id],items:old?old.items.map(v=>({...v})):chestLoot(q)}});
 enemies=enemySpecs.filter(q=>!q.night||state.night).map(q=>{let d=ENEMY[q.type],maxHp=Math.round(d.hp*(state.night?1.29:1)),old=!reset&&state.enemyData?.find(e=>e.id===q.id);return {...q,homeX:q.x,homeY:q.y,x:old?old.x:q.x,y:old?old.y:q.y,hp:old?old.hp:maxHp,maxHp,...physicalPose(),dir:0,aggro:false,moving:false,windup:0,cool:.5,flash:0}});
 drops=!reset?state.dropData.map(d=>({...d,kind:'loot',style:'wood',name:'Fallen spoils'})):[]
}
initOuting();player.hp=clamp(player.hp,1,maxHP());cam.x=player.x;cam.y=player.y;
function nearbyStationPose(type){
  const station=state.buildings.find(b=>b.type===type&&dist(b,player)<1.19);
  animateActor('craft',station)
}
function openLoot(c,play=true){if(!state.room&&c.id!=='trail'&&enemies.some(e=>e.hp>0&&e.aggro&&dist(e,player)<2.25)){toast('Too dangerous to search. Defeat or evade nearby enemies.',true);return}if(c.locked&&!state.hasKey){toast('The coffer is sealed. Defeat the shrine guardian.',true);sfx('danger');return}if(c.hidden)return;if(play){sfx('loot');animateActor('search',c)}currentChest=c;let items=c.items;let html='<p class="panel-lead">'+(c.zone||'The belongings of a fallen foe.')+'</p><div class="banner">Satchel '+bagCount()+'/'+cap()+' · Gold does not use inventory space.</div>'+ (items.length?items.map((a,i)=>renderItem(a.id,a.n,'onclick="takeLoot('+i+')" '+(a.id!=='coin'&&bagCount()>=cap()?'disabled':''),'Take')).join(''):'<p class="note">Nothing remains.</p>')+'<button class="primary wide" onclick="takeAll()" '+(!items.length?'disabled':'')+'>Take all that fits</button>';panel(c.name,'Discovery',html,'loot')}
function takePart(c,index){let v=c.items[index];if(!v||v.n<=0)return 0;let n=v.id==='coin'?v.n:Math.min(v.n,cap()-bagCount());if(!n)return 0;if(v.id==='coin')state.carriedGold+=n;else addItem(state.bag,v.id,n);v.n-=n;state.tripLoot+=n;floatAt(c,v.id==='coin'?'+'+money(n):'+'+n+' '+ITEMS[v.id].name);if(v.id==='relic')toast('Legendary discovery · return to camp to secure it!');if(v.n<=0)c.items.splice(index,1);return n}
function finishLoot(c,was){if(was&&c.items.length===0&&!c.counted){c.counted=true;if(!c.id.startsWith('drop')){state.stats.chests++;note('Opened '+c.name+'.');if(c.id==='trail')state.discovered.trail=true;if(c.id==='cairn'||c.id==='bridge')state.discovered[c.id]=true}toast(c.id.startsWith('drop')?'Recovered spoils':'Cache opened · discoveries secured on return');sfx('loot')}save();if(c.items.length===0)closePanel();else openLoot(c,false)}
function takeLoot(i){let c=currentChest;if(!c)return;let before=c.items.length;if(takePart(c,i)){sfx('loot');animateActor('pickup',c);artBurst(c.x,c.y,'gold');finishLoot(c,before)}else toast('Your satchel is full. Return to camp.',true)}
function takeAll(){let c=currentChest;if(!c)return;let before=c.items.length,n=0;let order=[...c.items].sort((a,b)=>{let priority=v=>v.id==='coin'?9:v.id==='relic'?8:['legendary','epic','rare','uncommon','common'].indexOf(ITEMS[v.id].rarity)*-1+5;return priority(b)-priority(a)});for(let v of order){let i=c.items.indexOf(v);if(i>=0)n+=takePart(c,i)}if(!n){toast('Your satchel is full.',true);return}sfx('loot');animateActor('pickup',c);artBurst(c.x,c.y,'gold');finishLoot(c,before)}
// Collision is measured at the feet. Occupied map cells are expanded by the
// actor radius, so a door's approach lane and the A* grid share one test.
const campFootprints={
  tent:[.72,.61],cabin:[.99,.84],stall:[.72,.58],smith:[.77,.68],
  storage:[.55,.48],workbench:[.61,.44],lantern:[.31,.31],rack:[.58,.34],
  well:[.57,.51],trophy:[.39,.4],chest:[.48,.39],fire:[.44,.44]
};
function walkable(x,y,playerCheck=true){
  if(state.room)return indoorWalk(x,y);
  // Only solid furnishings occupy the service lanes. Keep low crops passable.
  if(x>4.9&&x<15.1&&y>14.5&&y<20){
    if(Math.abs(x-11.9)<.46&&Math.abs(y-19.2)<.44||
       Math.abs(x-14.4)<.47&&Math.abs(y-18.02)<.66||
       Math.abs(x-5.5)<.30&&Math.abs(y-15.2)<.56||
       Math.abs(x-10.3)<.32&&Math.abs(y-16.61)<.32||
       Math.abs(x-13.3)<.30&&Math.abs(y-17.3)<.30)return false;
  }
  // A player construction replaces a removable bench or log, just as in pruneCamp.
  if(playerCheck&&((Math.abs(x-7.5)<.31&&Math.abs(y-30.5)<.48)||
      (Math.abs(x-9.5)<.48&&Math.abs(y-34.5)<.30))){
    const bx=x<8.5?7.5:9.5,by=bx===7.5?30.5:34.5;
    if(!state.buildings.some(b=>Math.abs(b.x-bx)<.89&&Math.abs(b.y-by)<.9))return false;
  }
  // Several established enemy posts stand a tenth of a tile from a ridge.
  const r=playerCheck?.13:.09;
  if(isBlocked(x-r,y-r)||isBlocked(x+r,y-r)||isBlocked(x-r,y+r)||isBlocked(x+r,y+r))return false;
  if(playerCheck&&campAt(x,y))for(const b of state.buildings){
    let size=campFootprints[b.type];
    if(size&&Math.abs(x-b.x)<size[0]&&Math.abs(y-b.y)<size[1])return false
  }
  return true
}
function contactRange(q){
  if(q.kind==='door')return .73;
  if(q.kind==='merchant'||q.kind==='resident')return 1.26;
  if(q.kind==='building'){
    let f=campFootprints[q.type];
    return f?Math.max(.89,Math.max(...f)+.47):1.02
  }
  return q.kind==='loot'?.88:1.04
}
function canTouch(q,from=player){
  if(state.room)return canReachRoom(q,from);
  if(q.kind==='door'&&(Math.abs(from.x-q.x)>.51||from.y<q.y-.45))return false;
  if(dist(from,q)>contactRange(q))return false;
  // Stop reaching through corners. The object's own cell can be solid.
  for(let k of [.34,.62]){
    let x=from.x+(q.x-from.x)*k,y=from.y+(q.y-from.y)*k;
    if(isBlocked(x,y)&&(Math.floor(x)!==Math.floor(q.x)||Math.floor(y)!==Math.floor(q.y)))return false
  }
  return true
}
function approach(q){
  if(canTouch(q)){interact(q);return}
  if(state.room){seekInside(q);return}
  if(q.kind==='door'){moveTo(q.x,q.y,q);return}
  // Try the near side first. Round corners to an adjacent approach if
  // furniture or terrain blocks the line. Never interact from across a wall.
  const a=Math.atan2(player.y-q.y,player.x-q.x),r=contactRange(q)-.11;
  for(let sector of [0,-1,1,-2,2,-3,3,4]){
    let t=a+sector*Math.PI/4,p={x:q.x+Math.cos(t)*r,y:q.y+Math.sin(t)*r};
    if(!walkable(p.x,p.y)||!canTouch(q,p))continue;
    let route=clearFootpath(player,p)?[p]:pathfind(player,p);
    if(!route.length||!canTouch(q,route.at(-1)))continue;
    waypoints=route;pending=q;return
  }
  pending=null;waypoints=[];toast('Find a clear approach.')
}
function findNearest(){
  if(state.room)return nearestInside();
  let best=null,limit=1.5;
  function consider(q){
    let d=dist(q,player);
    if(d<limit&&canTouch(q)){limit=d;best=q}
  }
  for(let q of doors)consider(q);
  if(campAt(player.x,player.y))for(let b of state.buildings)
    if(dist(b,player)<limit)consider({...b,kind:'building',label:buildingName(b.type)});
  for(let q of staticInteractions())consider(q);
  for(let c of chests)if(!c.hidden&&c.items.length)consider(c);
  for(let c of drops)if(c.items.length)consider(c);
  return best
}

function interactNearest(){if(paused||buildMode)return;if(panelOpen){closePanel();return}let q=findNearest();if(q)interact(q);else toast('Move closer to something of interest.')}
function interact(q){
 if(paused||!q)return;
 if(!canTouch(q)){approach(q);return}
 waypoints=[];pending=null;finishMovement();faceToward(player,q);sfx('click');
 if(q.kind==='resident'){talkToResident(q);return}
 if(q.kind==='merchant'){tradingPartner=q;q.chatTime=2.5;faceToward(q,player)}
 if(q.kind==='door')animateActor('door',{x:q.x,y:q.y-.5});
 if(q.kind==='building'&&['workbench','smith','rack'].includes(q.type))animateActor('craft',q);
 if(q.kind==='building'&&['chest','storage'].includes(q.type)||q.kind==='cairn')animateActor('search',q);
 if(q.kind==='building'&&q.type==='well')animateActor('drink',q);
 if(q.kind==='door'){enterHome(q);return}if(state.room){insideInteract(q);return}if(q.kind==='loot'){let c=chests.find(c=>c.id===q.id)||drops.find(d=>d.id===q.id);if(c)openLoot(c);return}if(q.kind==='building'){if(['fire','tent','cabin','well'].includes(q.type))openFire();else if(q.type==='chest'||q.type==='storage')openInventory();else if(['workbench','smith','rack'].includes(q.type))openCraft();else if(q.type==='stall')openMerchant();else if(q.type==='trophy')openJournal();else toast(buildingName(q.type)+' · '+BUILD[q.type].lore);return}
 if(q.kind==='merchant')openMerchant();else if(q.kind==='cairn'){state.discovered.cairn=true;let c=chests.find(c=>c.id==='cairn');if(c)c.hidden=false;note('The cairn concealed a pilgrim’s cache.');toast('A stone shifts. Something gleams behind the cairn.');sfx('unlock');save()}
 else if(q.kind==='bell'){state.discovered.bell=true;const c=chests.find(c=>c.id==='bridge');if(c)c.hidden=false;state.discovered.bridge=true;note('Prayer bell inscription: a smuggler hid their goods on the upper river crossing.');toast('Inscription: “Where the old bridge meets the river, seek the stone.”');sfx('unlock');save()}
 else if(q.kind==='sign')toast(q.text==='Hollow Forest'?'The forest road leads east. Lanterns mark the shrine path.':'Woodcutter’s ruins · follow the upper trail toward the cairn.')
}
function securedReturn(){if(!state.outing)return;state.outing=false;let seconds=state.away,valuable=Object.values(state.bag).reduce((a,b)=>a+b,0),gain=state.carriedGold;for(let [id,n] of Object.entries(state.bag)){addItem(state.stash,id,n);if(id==='relic'){state.discovered.testament=true;note('The Lantern Testament returned safely. Build its pedestal to preserve it.')}}state.bag={};state.carriedGold=0;state.gold+=gain;state.stats.totalGold+=gain;state.stats.returns++;if(state.night)state.stats.nightReturns++;
 if(seconds>=15&&state.tripLoot>0){if(hasBuild('garden'))addItem(state.stash,'herb');if(hasBuild('stall')){state.gold+=12;gain+=12}}state.tripLoot=0;state.away=0;toast('Home safely · '+valuable+' items secured · +'+money(gain));sfx('coin');note('Returned to the lantern: '+valuable+' items, '+money(gain)+'.');player.hp=Math.min(maxHP(),player.hp+15);checkChapter();save()}
function openFire(play=true){if(!inventorySafe())return;if(play)sfx('click');let danger=state.night?'Night raid active':'Day expedition active';panel('Warmth of the fire','Camp', '<p class="panel-lead">A place to return to. Rest and plan how far you will go.</p><div class="banner">'+danger+' · Day '+state.day+'<br>Health '+Math.ceil(player.hp)+' / '+maxHP()+' · '+state.gold+'g secured</div><div class="feature"><h3>Rest here</h3><p>Restore all health and stamina without resetting explored caches or enemies.</p><button class="primary wide" onclick="rest()">Rest</button></div><div class="feature"><h3>Begin a fresh day expedition</h3><p>Daylight brings clearer paths and weaker enemies. The forest’s caches replenish and enemies return.</p><button class="wide" onclick="startExpedition(false)">Sleep until dawn</button></div><div class="feature"><h3>Night raid</h3><p>More dangerous spirits, tougher enemies, richer chests and a night-only cache. The moonlit offering lies southeast of the shrine.</p><button class="danger wide" onclick="startExpedition(true)">Wait until nightfall</button></div><p class="note">The wilderness resets. Homes in Kiri Hollow stay as you left them.</p>', 'fire')}
function rest(){if(!inventorySafe())return;animateActor('sit');player.hp=maxHP();player.stamina=100;toast('Rested · feeling restored');sfx('heal');save();refresh()}
function startExpedition(night){if(!inventorySafe())return;animateActor('sleep');if(state.outing)securedReturn();state.day++;state.night=!!night;state.weather=rng(state.day,9,3)<.25?'rain':rng(state.day,7,6)<.35?'mist':'clear';state.hasKey=false;state.chestData=null;state.enemyData=null;state.dropData=[];state.away=0;state.tripLoot=0;state.outing=false;initOuting(true);player.hp=maxHP();player.stamina=100;closePanel();toast(night?'Night falls · rarer loot, greater danger':'Dawn breaks · the forest awaits');note(night?'Began a night expedition.':'Began a new day expedition.');sfx('quest');save()}
function checkChapter(){if(!state.complete&&state.discovered.testament&&hasBuild('trophy')){state.complete=true;note('Chapter one complete: The Lantern Testament preserved.');toast('Chapter complete · The light endures');sfx('unlock')}}
function openJournal(play=true){if(paused)return;if(play)sfx('click');let g=state.stats;panel('A small light in the dark','Journal', '<p class="panel-lead">'+(state.complete?'You restored the memory of the forgotten shrine. There are still treasures to bring home.':'Find the forgotten shrine, defeat its guardian and bring the Lantern Testament home. Build a pedestal to preserve it.')+'</p><div class="feature"><h3>Your story</h3><p>'+g.returns+' safe returns · '+g.nightReturns+' night returns · '+g.chests+' caches · '+g.kills+' enemies defeated · '+g.deaths+' falls</p><p>'+state.buildings.length+' structures · '+money(state.gold)+' in your purse</p></div><div class="section">Kiri Hollow</div>'+hollowJournal()+'<div class="section">Expedition notes</div>'+state.journal.map(x=>'<p class="note">• '+x+'</p>').join('')+'<div class="section">Discoveries</div><p class="note">'+(state.discovered.cairn?'✓ Pilgrim cache':'○ A lonely cairn lies north of the woodcutter’s ruins.')+'</p><p class="note">'+(state.discovered.bridge?'✓ River cache':'○ A shrine bell holds a clue to another cache.')+'</p><p class="note">'+(state.discovered.testament?'✓ Lantern Testament':'○ Seek the sealed coffer at the forgotten shrine.')+'</p><p class="note">A night expedition reveals a different path to treasure near the southern torii.</p><div class="section">Game</div><div class="feature"><div class="row"><div><h3>Graphics quality</h3><p>Auto adapts decorative effects. Performance uses lighter effects and a steady 30 FPS target.</p></div><button onclick="cycleGraphics()">'+graphicsLabel()+'</button></div></div><a style="color:#d9c18e;font-size:12px" href="merchant.html">Open Merchant Dynasty mode</a><button class="wide" onclick="exportSave()">Export adventure save</button><p class="note">Environment and character art, light textures and UI sounds: <a style="color:#d9c18e" href="https://gridwrightstudio.itch.io" target="_blank" rel="noopener">Art by Gridwright</a>. Forest ambience generated for TENKA.</p>','journal')}
function openMap(play=true){if(paused)return;if(state.room){roomPlan();return}if(play)sfx('click');panel('Your hand-drawn map','Exploration','<canvas id="bigMap" class="map-large" width="360" height="328"></canvas><p class="note">Only explored terrain is drawn. Tap a revealed tile to walk there. Gold marks camp and caches. Copper marks homes you’ve entered. Your current position is ivory.</p><p class="note">Follow the road east into the Hollow Forest. The upper bridge links the woodcutter’s ruins to the shrine. The lower road leads toward the southern torii.</p>','map');let c=$('bigMap');drawMap(c.getContext('2d'),c.width,c.height,true);c.style.cursor='pointer';c.title='Click a discovered tile to walk there';c.addEventListener('click',e=>{let r=c.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*W),y=Math.floor((e.clientY-r.top)/r.height*H);if(!state.seen[keyAt(x,y)]){toast('That part of the map is still unknown.',true);return}closePanel();moveTo(x+.5,y+.5);toast('Following your map')})}
function exportSave(){save();let url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='tenka-adventure-save.json';a.click();URL.revokeObjectURL(url)}
function requirements(b){let req=Object.entries(b.need).map(([k,n])=>'<span class="'+(held(k)>=n?'positive':'red')+'">'+held(k)+'/'+n+' '+ITEMS[k].name+'</span>').join(' · ');return money(b.cost)+(req?' · '+req:'')}
function canBuild(t){let b=BUILD[t];return b&&state.gold>=b.cost&&Object.entries(b.need).every(([k,n])=>held(k)>=n)&&state.buildings.filter(v=>v.type===t).length<b.max}
function openBuild(play=true){if(paused)return;if(!inventorySafe()){toast('You can only build at your camp.',true);return}if(play)sfx('click');let html='<p class="panel-lead">Make the camp your own.</p><div class="banner">Gold '+money(state.gold)+' · New structures are placed on the ground. Drag existing structures to rearrange them.</div><button class="primary wide" onclick="beginArrange()">Arrange camp</button><h3 class="section">Construct</h3>'+Object.entries(BUILD).filter(([k])=>!['tent','chest','fire'].includes(k)).map(([k,b])=>'<div class="feature"><div class="row"><h3>'+b.name+'</h3><span class="chip">'+state.buildings.filter(v=>v.type===k).length+'/'+b.max+'</span></div><p>'+b.lore+'</p><small>'+requirements(b)+'</small><button class="wide '+(canBuild(k)?'primary':'')+'" onclick="chooseBuild(\''+k+'\')" '+(!canBuild(k)?'disabled':'')+'>Place '+b.name+'</button></div>').join('');panel('Camp development','Construction',html,'build')}
function beginArrange(){if(!inventorySafe())return;closePanel();buildMode=true;newBuild=null;dragGhost=null;$('buildBanner').style.display='block';$('buildBanner').innerHTML='Drag a structure to rearrange it. <button onclick="finishBuild()">Done</button>';toast('Arrange mode · drag any camp structure')}
function chooseBuild(t){if(!inventorySafe()||!canBuild(t))return;closePanel();buildMode=true;newBuild=t;let pos=firstFree(t);dragGhost={...pos,type:t,valid:true};$('buildBanner').style.display='block';$('buildBanner').innerHTML='Place '+buildingName(t)+' on a free grid tile. <button onclick="confirmNewBuild()">Place here</button><button onclick="finishBuild()">Cancel</button>';toast('Click a valid tile, or drag the preview.')}
function firstFree(t){for(let y=CAMP.y0+1;y<CAMP.y1-1;y++)for(let x=CAMP.x0+1;x<CAMP.x1-1;x++)if(validPlacement(t,x+.5,y+.5,null))return {x:x+.5,y:y+.5};return {x:5.5,y:30.5}}
function validPlacement(t,x,y,ignore){if(!placeAt(x,y)||isBlocked(x,y)||dist({x,y},{x:10.5,y:29.2})<1.6||dist({x,y},player)<.70||campFootprints[t]&&Math.abs(x-player.x)<campFootprints[t][0]+.02&&Math.abs(y-player.y)<campFootprints[t][1]+.02)return false;let r=t==='cabin'?1.5:t==='stall'||t==='smith'?1.0:.66;return state.buildings.every(b=>b.id===ignore||dist({x,y},b)>r+(b.type==='cabin'?1.15:.47))}
function confirmNewBuild(){if(!newBuild||!dragGhost||!dragGhost.valid||!canBuild(newBuild))return;let t=newBuild,b=BUILD[t],x=dragGhost.x,y=dragGhost.y;if(!validPlacement(t,x,y,null)){toast('Choose an unoccupied tile.',true);return}state.gold-=b.cost;for(let [id,n] of Object.entries(b.need))addItem(state.stash,id,-n);state.buildings.push({id:t+'-'+Date.now(),type:t,x,y});artBurst(x,y,'build');note('Constructed '+b.name+'.');toast('Built '+b.name);sfx('build');checkChapter();save();finishBuild()}
function finishBuild(){buildMode=false;newBuild=null;dragGhost=null;dragStart=null;pressed=false;$('buildBanner').style.display='none';save()}
const CRAFT=[{id:'ironblade',facility:'workbench',cost:38,need:{iron:2,timber:1}},{id:'coat',facility:'workbench',cost:25,need:{cloth:3}},{id:'lamellar',facility:'smith',cost:60,need:{iron:4,cloth:2}},{id:'moonblade',facility:'smith',cost:70,need:{iron:4,jade:1}}];
function canCraft(c){return hasBuild(c.facility)&&state.gold>=c.cost&&Object.entries(c.need).every(([k,n])=>held(k)>=n)}
function openCraft(play=true){if(!inventorySafe())return;if(play)sfx('click');panel('Workshop','Crafting','<p class="panel-lead">Refine what the forest has given you.</p>'+slingRecipe()+CRAFT.map((c,i)=>'<div class="feature"><h3>'+ITEMS[c.id].name+'</h3><p>'+ (ITEMS[c.id].damage?ITEMS[c.id].damage+' damage':ITEMS[c.id].armor+' armour')+' · Requires '+buildingName(c.facility)+'</p><small>'+requirements(c)+'</small><button class="wide" onclick="craft('+i+')" '+(!canCraft(c)?'disabled':'')+'>Craft</button></div>').join(''),'smith')}
function craft(i){let c=CRAFT[i];if(!inventorySafe()||!c||!canCraft(c))return;state.gold-=c.cost;for(let[id,n]of Object.entries(c.need))addItem(state.stash,id,-n);addItem(state.stash,c.id);nearbyStationPose(c.facility);toast('Crafted '+ITEMS[c.id].name);sfx('build');save();refresh()}
function weaponDamage(){return ITEMS[state.weapon].damage+(state.night?(ITEMS[state.weapon].nightDamage||0):0)+(hasBuild('rack')?3:0)}
// TENKA • gait and contact, simulation at 60 Hz. Headings increase clockwise
// from screen south. A complete cycle is two footsteps, measured in metres.
const paceTable={
  sneak:{speed:.78,stride:1.06},walk:{speed:1.25,stride:1.42},
  jog:{speed:2.7,stride:2.25},sprint:{speed:4.25,stride:2.95}
};
const actionLengths={
  door:.43,pickup:.54,search:.85,craft:1.28,equip:.67,eat:1.05,drink:1.07,
  sit:1.8,sleep:1.84,attack:.32,block:.5,dodge:.35,hurt:.26
};
function physicalPose(){
  return {heading:0,bearing:0,gait:'idle',phase:0,speed:0,action:'',actionT:0,actionLength:0}
}
function lookAlong(actor,x,y){
  let n=Math.hypot(x,y);if(n<1e-6)return;
  actor.bearing=(Math.atan2(y-x,x+y)*4/Math.PI+8)%8;
  actor.dir=Math.round(actor.bearing)%8;
  if(actor===player){actor.facing.x=x/n;actor.facing.y=y/n}
}
function faceToward(actor,target){lookAlong(actor,target.x-actor.x,target.y-actor.y)}
function turnBody(actor,dt){
  let goal=actor.bearing??actor.dir??0;
  // When a room change has explicitly reset dir, retire the old bearing.
  if(actor.dir!=null&&Math.round(goal)%8!==actor.dir)goal=actor.bearing=actor.dir;
  const start=actor.heading??goal,arc=(goal-start+12)%8-4;
  const step=dt*(actor===player?32:23);
  actor.heading=(start+clamp(arc,-step,step)+8)%8;
  actor.turning=Math.abs(arc)>step+.001;
  return Math.max(0,Math.abs(arc)-step)
}
function playPose(actor,name,length=actionLengths[name]){
  actor.action=name;actor.actionT=0;actor.actionLength=length
}
function animateActor(name,target=null){
  if(target)faceToward(player,target);
  if(actionLengths[name])playPose(player,name)
}
function tickPose(actor,dt){
  if(!actor.action)return;
  actor.actionT=Math.min(1,actor.actionT+dt/(actor.actionLength||.35));
  if(actor.actionT>=1){actor.action='';actor.actionT=0}
}
function finishMovement(){
  player.speed=0;player.moving=false;player.gait='idle'
}
function stepCycle(actor,x,y,pace){
  const distance=Math.hypot(x,y);
  actor.moving=distance>1e-6;
  if(!actor.moving)return;
  actor.gait=pace;
  actor.phase=((actor.phase||0)+distance*(state.room?SCALE.inside:SCALE.outside)/paceTable[pace].stride)%1;
  lookAlong(actor,x,y);
  if(actor===player){actor.lastDX=x/distance;actor.lastDY=y/distance}
}
// Segments are only culled if the entire swept route is clear. No diagonal
// cuts through screens. Keep the exact target, even when it shares our tile.
function clearFootpath(a,b){
  const x=b.x-a.x,y=b.y-a.y,n=Math.ceil(Math.hypot(x,y)*10);
  if(n>45)return false;
  for(let i=1;i<=n;i++){
    const px=a.x+x*i/n,py=a.y+y*i/n;
    if(!walkable(px,py)||!walkable(px-.045,py)||!walkable(px+.045,py)||
       !walkable(px,py-.045)||!walkable(px,py+.045))return false
  }
  return true
}
let preparedPath;
function easeRoute(){
  if(preparedPath===waypoints)return;
  preparedPath=waypoints;
  for(let i=waypoints.length-2;i>=0;i--)
    if(clearFootpath(i?waypoints[i-1]:player,waypoints[i+1]))waypoints.splice(i,1)
}
// Split displacement into sub-footprint sweeps, sliding each axis separately.
function sweepActor(actor,x,y){
  let n=Math.max(1,Math.ceil(Math.hypot(x,y)/.084)),hero=actor===player;
  x/=n;y/=n;
  for(let i=0;i<n;i++){
    if(x&&walkable(actor.x+x,actor.y,hero))actor.x+=x;
    if(y&&walkable(actor.x,actor.y+y,hero))actor.y+=y
  }
}
function moveVector(dx,dy,speed,dt,pace='jog'){
  let n=Math.hypot(dx,dy);
  if(n<.00001)return false;
  const ox=player.x,oy=player.y,s=speed*dt/n;
  sweepActor(player,dx*s,dy*s);
  stepCycle(player,player.x-ox,player.y-oy,pace);
  if(!player.moving)lookAlong(player,dx,dy);
  return player.moving
}
let chosenPace='jog',winded=false;
function intendedPace(){
  if(keys.has('c'))return 'sneak';
  if(player.blocking||keys.has('r'))return 'walk';
  return keys.has('shift')?'sprint':chosenPace
}
function paceControl(){
  const order=['jog','sprint','walk','sneak'];
  const controls=document.querySelector('.controls');
  if(!controls)return;
  const b=document.createElement('button');b.id='paceBtn';
  b.title='Change pace · Hold Shift to sprint, R to walk or C to sneak';
  let s=document.createElement('style');
  s.textContent=`
  #paceBtn{pointer-events:auto;align-self:flex-start;display:flex;gap:8px;align-items:center;justify-content:center;min-height:44px;min-width:107px;background:var(--r-bg);border:1px solid var(--r-faint);color:var(--r-gold);box-shadow:var(--r-shadow);font:500 16px/1.1 var(--r-serif);touch-action:manipulation}
  #paceBtn:after{content:'';border-right:1px solid currentColor;border-bottom:1px solid currentColor;height:5px;width:5px;transform:translateY(-2px) rotate(45deg)}
  #paceBtn:before{content:'';width:14px;height:18px;background:linear-gradient(to right, currentColor 0 22%,transparent 22% 38%,currentColor 38% 60%,transparent 60% 76%,currentColor 76%);clip-path:polygon(0% 65%,38% 65%,38% 38%,76% 38%,76% 10%,100% 10%,100% 95%,0% 95%)}
  #paceBtn:active{color:white}
  .r-open #paceBtn{visibility:hidden}
  @media (max-width:745px),(max-height:490px) and (orientation:landscape){.controls:has(#paceBtn){flex-direction:row;align-items:center;gap:6px}#paceBtn{order:-1;min-width:87px;font-size:14px;gap:5px;padding:8px}.controls #interactBtn{max-width:calc(100vw - 191px)}}
  `;
  b.onclick=()=>{chosenPace=order[(order.indexOf(chosenPace)+1)%order.length];reflectPace();sfx('click');b.blur()};
  document.head.append(s);
  controls.insertBefore(b,controls.querySelector('.legend'));
  const legend=controls.querySelector('.legend');
  if(legend)legend.insertAdjacentHTML('beforeend','<br><span class="key">Shift</span> Sprint · <span class="key">R</span> Walk · <span class="key">C</span> Sneak');
  reflectPace()
}
function reflectPace(){
  let b=$('paceBtn');if(!b)return;
  const mode=intendedPace(),name=mode[0].toUpperCase()+mode.slice(1);
  if(b.textContent!==name){
    b.textContent=name;b.setAttribute('aria-label','Change pace · '+name);
  }
  b.hidden=buildMode
}
function moveBody(dt,dx,dy,distance=Infinity){
  let mode=intendedPace();
  if(player.stamina<=.01)winded=true;
  if(player.stamina>=32)winded=false;
  if(mode==='sprint'&&winded)mode='jog';
  if(!dx&&!dy){
    player.speed=Math.max(0,player.speed-48*dt);
    if(!player.speed)return;
    // Short braking tail on released keys. Tap routes brake to the point.
    dx=player.lastDX;dy=player.lastDY;
    mode=player.previousPace||mode
  }else{
    lookAlong(player,dx,dy);
    // Pivot before committing feet to a reverse step.
    if(Math.abs((player.bearing-player.heading+12)%8-4)>1.34){
      player.speed=0;return
    }
    const cruise=paceTable[mode].speed;
    const speed=Math.min(cruise,Math.sqrt(75*distance));
    player.speed+=clamp(speed-player.speed,-39*dt,27*dt);
    player.previousPace=mode
  }
  const rate=Math.min(player.speed,distance/dt);
  const gait=mode==='sneak'?'sneak':rate>3.15?'sprint':rate>1.57?'jog':'walk';
  if(moveVector(dx,dy,rate,dt,gait)){
    if(player.action&&!['hurt','attack','block'].includes(player.action))player.action='';
    if(gait==='sprint')player.stamina=Math.max(0,player.stamina-16*dt)
  }else player.speed=0
}
function followRoute(dt){
  if(pending?.enemy){
    const target=enemies.find(e=>e.id===pending.id&&e.hp>0);
    if(!target||dist(player,target)<=(ITEMS[state.weapon].reach||1.85)){
      waypoints=[];pending=null;player.speed=0;
      if(target)attack(target);
      return
    }
  }
  easeRoute();
  while(waypoints.length&&dist(player,waypoints[0])<(waypoints.length>1?.05:.009))waypoints.shift();
  if(!waypoints.length){player.speed=0;return}
  const goal=waypoints[0],d=dist(player,goal);
  moveBody(dt,goal.x-player.x,goal.y-player.y,waypoints.length===1?d:Infinity);
  // Avoid oscillating at a corner when a sprint crosses a waypoint.
  let left=dist(player,goal);
  if(left<.009||waypoints.length>1&&left<.049)waypoints.shift();
  if(!waypoints.length)player.speed=0;
  if(left>=d-1e-5&&Math.abs((player.bearing-player.heading+12)%8-4)<1.34){
    player.stuckTime=(player.stuckTime||0)+dt;
    if(player.stuckTime>.25){waypoints=[];pending=null;player.stuckTime=0;toast('The way is blocked.')}
  }else player.stuckTime=0
}
function tickPlayer(dt){
  tickPose(player,dt);
  if(panelOpen||buildMode){
    turnBody(player,dt);
    if(tradingPartner&&panelType==='merchant')turnBody(tradingPartner,dt);
    return
  }
  player.cool=Math.max(0,player.cool-dt);
  player.swing=Math.max(0,player.swing-dt);
  player.hitFlash=Math.max(0,player.hitFlash-dt);
  player.blocking=keys.has('f');
  player.moving=false;
  player.gait=intendedPace()==='sneak'?'crouch':'idle';
  if(player.dodgeT>0){
    const span=Math.min(player.dodgeT,dt);
    player.dodgeT=Math.max(0,player.dodgeT-dt);
    moveVector(player.lastDX,player.lastDY,10.5,span,'sprint');
    turnBody(player,dt);return
  }
  let sx=+(keys.has('d')||keys.has('arrowright'))-+(keys.has('a')||keys.has('arrowleft')),
      sy=+(keys.has('s')||keys.has('arrowdown'))-+(keys.has('w')||keys.has('arrowup'));
  if(player.swing>.095){player.speed=0}
  else if(sx||sy){
    waypoints=[];pending=null;
    moveBody(dt,sx+sy,sy-sx)
  }else if(waypoints.length)followRoute(dt);
  else if(pending){
    let q=pending;pending=null;player.speed=0;
    if(q.enemy){
      let e=enemies.find(e=>e.id===q.id&&e.hp>0);
      if(e)moveToEnemy(e)
    }else interact(q)
  }else if(player.speed)moveBody(dt,0,0);
  if(!panelOpen&&!buildMode){
    if(keys.has('j'))attack();
    if(player.blocking&&!player.action)playPose(player,'block');
    if(player.action==='block'&&!player.blocking)player.action='';
    if(player.gait!=='sprint'&&!player.blocking)player.stamina=Math.min(100,player.stamina+dt*(player.cool>0?7:24));
  }
  turnBody(player,dt)
}

function dodge(){if(paused||panelOpen||buildMode||player.dodgeT>0||player.stamina<24)return;let sx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),sy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);if(sx||sy){player.lastDX=sx+sy;player.lastDY=sy-sx}else if(!state.room){let threat=enemies.filter(e=>e.hp>0&&dist(player,e)<3.4).sort((a,b)=>dist(player,a)-dist(player,b))[0];if(threat){player.lastDX=player.x-threat.x;player.lastDY=player.y-threat.y}}player.stamina-=24;player.dodgeT=.35;player.speed=0;animateActor('dodge');lookAlong(player,player.lastDX,player.lastDY);player.cool=Math.max(player.cool,.19);waypoints=[];pending=null;sfx('dodge')}
function hitEnemy(e,dmg){if(e.hp<=0)return;e.hp=Math.max(0,e.hp-dmg);e.flash=.2;playPose(e,'hurt');e.aggro=true;if(e.windup<=0)e.cool=Math.max(e.cool,.16);floatAt(e,'−'+dmg,'#f3d4a3');sfx('hit');if(e.hp<=0){state.stats.kills++;let items=[],mul=state.night?1.65:1,def=ENEMY[e.type];items.push({id:'coin',n:Math.round((e.type==='guardian'?50:e.type==='spirit'?22:14)*mul)});let r=rng(e.x,e.y,state.day);if(e.type==='bandit')items.push({id:r<.33?'cloth':r<.66?'iron':'timber',n:1});if(e.type==='spirit')items.push({id:state.night&&r>.5?'charm':r<.45?'herb':'tea',n:1});if(e.type==='guardian'){state.hasKey=true;state.stats.guardianKills++;items.push({id:'iron',n:2},{id:'herb',n:1});toast('Shrine guardian defeated · coffer unsealed');note('The shrine guardian yielded its key.');sfx('unlock')}else if(state.night&&r>.79)items.push({id:'jade',n:1});drops.push({id:'drop-'+e.id+'-'+state.day,x:e.x,y:e.y,name:'Spoils of '+def.name,kind:'loot',items});save()}}
function attack(preferred=null){if(state.room||paused||panelOpen||buildMode||player.cool>0||player.dodgeT>0)return;if(player.stamina<13){toast('Catch your breath.',true);return}let reach=ITEMS[state.weapon].reach||1.85,near=enemies.filter(e=>e.hp>0&&dist(player,e)<=reach).sort((a,b)=>dist(player,a)-dist(player,b));let e=preferred&&near.includes(preferred)?preferred:near[0];player.stamina-=13;player.cool=.42;player.swing=.19;finishMovement();animateActor('attack',e);player.stroke={x:e?.x??(player.x+player.facing.x*reach),y:e?.y??(player.y+player.facing.y*reach),bow:state.weapon==='cedarbow',hue:state.weapon==='moonblade'?'#a6f3fe':state.weapon==='widow'?'#fdbad5':'#fff0c8'};if(e){hitEnemy(e,weaponDamage());let second=near.find(o=>o!==e);if(!ITEMS[state.weapon].reach&&second&&dist(e,second)<1.1)hitEnemy(second,Math.round(weaponDamage()*.60))}else sfx('dodge')}
function heal(preferred=null){if(paused||player.hp>=maxHP())return;let id=preferred&&ITEMS[preferred]?.heal?preferred:state.bag.herb?'herb':state.bag.elixir?'elixir':inventorySafe()&&held('herb')?'herb':inventorySafe()&&held('elixir')?'elixir':null;if(!id){toast('No healing supplies in your satchel.',true);return}let from=state.bag[id]?state.bag:inventorySafe()&&held(id)?state.stash:null;if(!from){toast('Pack healing supplies before leaving camp.',true);return}addItem(from,id,-1);let n=Math.min(maxHP()-player.hp,ITEMS[id].heal);player.hp+=n;animateActor(id==='elixir'?'drink':'eat');floatAt(player,'+'+Math.round(n)+' HP','#a8dbad');sfx('heal');save();if(panelOpen)refresh()}
function playerHit(dmg,e){if(player.dodgeT>0||campAt(player.x,player.y))return;let reduced=Math.max(3,dmg-ITEMS[state.armor].armor);if(player.blocking&&player.stamina>=15){player.stamina-=15;reduced=Math.max(1,Math.floor(reduced*.24));floatAt(player,'Blocked','#9ce0d1')}else floatAt(player,'−'+Math.round(reduced),'#f0a797');player.hp=Math.max(0,player.hp-reduced);player.hitFlash=.25;animateActor(player.blocking?'block':'hurt');sfx('danger');if(player.hp<=0)die()}
function die(){finishMovement();player.action='';state.stats.deaths++;let lost=bagCount(),g=state.carriedGold;state.bag={};state.carriedGold=0;state.outing=false;state.away=0;state.tripLoot=0;player.x=8.4;player.y=32.2;cam.x=player.x;cam.y=player.y;player.hp=maxHP();player.stamina=100;player.dodgeT=0;waypoints=[];pending=null;keys.clear();note('Fell in the wilderness. Lost '+lost+' unsecured items and '+money(g)+'.');for(let e of enemies){e.x=e.homeX;e.y=e.homeY;Object.assign(e,physicalPose());e.moving=false;e.returnPath=null;e.aggro=false;e.windup=0;e.cool=1;if(e.hp>0)e.hp=e.maxHp}save();panel('The lantern still burns','Returned wounded','<p class="panel-lead">You were found near the forest road and brought back to your fire.</p><div class="banner">Lost '+lost+' unsecured items and '+money(g)+'. Your secured gold, equipment and camp are untouched.</div><button class="primary wide" onclick="closePanel()">Rise again</button>','death');sfx('danger')}
// Offscreen units at home need no locomotion simulation. Returning enemies
// cache a route at the first obstacle instead of warping back to their posts.
function enemyWalk(e,target,speed,dt){
  const x=e.x,y=e.y,dx=target.x-x,dy=target.y-y,d=Math.hypot(dx,dy);
  if(d<1e-4)return;
  lookAlong(e,dx,dy);
  if(Math.abs((e.bearing-e.heading+12)%8-4)>1.34){e.speed=0;return}
  e.speed=Math.min(e.speed+14*dt,speed);
  const step=Math.min(e.speed*dt/d,1);
  sweepActor(e,dx*step,dy*step);
  stepCycle(e,e.x-x,e.y-y,e.speed>1.55?'jog':'walk')
}
function enemyUpdate(dt){
  for(let e of enemies){
    if(e.hp<=0)continue;
    const d=dist(player,e),def=ENEMY[e.type];
    e.flash=Math.max(0,e.flash-dt);e.cool=Math.max(0,e.cool-dt);
    e.moving=false;e.gait='idle';tickPose(e,dt);
    if(campAt(player.x,player.y)||d>9||Math.hypot(e.x-e.homeX,e.y-e.homeY)>7.8){
      e.aggro=false;e.windup=0;
      if(Math.hypot(e.x-e.homeX,e.y-e.homeY)>.15){
        const home={x:e.homeX,y:e.homeY};
        if(!e.returnPath)e.returnPath=pathfind(e,home);
        let target=e.returnPath[0]||home;
        enemyWalk(e,target,1.42,dt);
        if(dist(e,target)<.1)e.returnPath.shift();
        turnBody(e,dt)
      }else{e.speed=0;e.returnPath=null}
      continue
    }
    const sight=(state.night?5:3.5)*(['sneak','crouch'].includes(player.gait)?.72:1);
    if(d<sight)e.aggro=true;
    if(!e.aggro)continue;
    e.returnPath=null;
    if(e.windup>0){
      e.windup=Math.max(0,e.windup-dt);
      if(!e.windup){
        e.cool=def.cool;playPose(e,'attack');
        if(d<=def.range+.37){playerHit(Math.round(def.damage*(state.night?1.28:1)),e);if(panelOpen)return}
      }
    }else if(e.cool<=0&&d<def.range+.1){
      e.windup=def.wind;e.speed=0;faceToward(e,player)
    }else if(d>def.range*.85)enemyWalk(e,player,def.speed*(state.night?1.08:1),dt);
    else{e.speed=0;faceToward(e,player)}
    turnBody(e,dt)
  }
}

let revealX=Infinity,revealY=Infinity,revealNight=null;
function reveal(force=false){if(state.room)return;if(!force&&revealNight===state.night&&Math.hypot(player.x-revealX,player.y-revealY)<.24)return;revealX=player.x;revealY=player.y;revealNight=state.night;
 let r=state.night?5.6:7.5,changed=false;for(let y=Math.max(0,Math.floor(player.y-r));y<Math.min(H,player.y+r);y++)for(let x=Math.max(0,Math.floor(player.x-r));x<Math.min(W,player.x+r);x++)if(Math.hypot(x+.5-player.x,y+.5-player.y)<r){let k=keyAt(x,y);if(!state.seen[k]){state.seen[k]=1;stampExplored(x,y);changed=true}}
 if(changed||force)explorationRevision++}
function update(dt){
 if(paused)return;
 const roomBefore=state.room;
 tickPlayer(dt);
 if(panelOpen||buildMode||state.room!==roomBefore)return;
 if(typeof updateLife==='function')updateLife(dt);
 // A held movement key can cross a threshold. Tapping the door uses the same transition.
 if(player.moving&&keys.size&&!pending&&!waypoints.length&&player.dodgeT<=0){
  if(state.room&&player.y>=9.72&&player.lastDY>.42&&Math.abs(player.x-6.5)<.52){insideInteract(homes[state.room].exit);return}
  if(!state.room&&player.lastDY<-.42)for(let q of doors)if(Math.abs(player.x-q.x)<.51&&player.y>=q.y-.5&&player.y<q.y-.26){enterHome(q);return}
 }
 const atCamp=campAt(player.x,player.y);
 if(!atCamp&&!state.outing){let need=Math.max(0,2-count(state.bag,'herb')-count(state.bag,'elixir')),n=Math.min(need,held('herb'),cap()-bagCount());if(n){addItem(state.stash,'herb',-n);addItem(state.bag,'herb',n)}state.outing=true;state.away=0;if(state.night)toast('Beyond the lantern · night raid');state.tripLoot=0;sfx('quest')}
 if(atCamp&&state.outing)securedReturn();
 if(state.outing){state.away+=dt;state.outingTime+=dt}
 if(!state.room){enemyUpdate(dt);reveal();if(!state.discovered.kiri&&inHollow()){state.discovered.kiri=true;note("Kiri Hollow. The ferry village stands empty north of the fire.");save()}}
 for(let i=floaters.length-1;i>=0;i--){floaters[i].life-=dt*.8;if(floaters[i].life<=0)floaters.splice(i,1)}
}
function areaInfo(){if(state.room)return [homes[state.room].name,'Kiri Hollow'];if(inHollow())return ['Kiri Hollow','The abandoned ferry village'];if(campAt(player.x,player.y))return ['Lantern Camp','Your small refuge'];if(player.x>31&&player.y<17)return ['The Forgotten Shrine','Weathered gates · ancient guardian'];if(player.x>30&&player.y>27)return ['Moonlit Hollow',state.night?'Something stirs beyond the torii':'The path is quiet until nightfall'];if(player.y<16&&player.x<23)return ['Pilgrim’s Ridge','Stones remember what men forget'];if(player.x>16&&player.x<23&&player.y<22)return ['Woodcutter Ruins','The last inhabitants never returned'];return ['Hollow Forest','Follow the old road · listen for danger']}
let hudLastWeapon='',lastMapSignature='';
function hudText(id,val){let e=$(id),s=String(val);if(e.textContent!==s)e.textContent=s}
function hudWidth(id,val){let e=$(id),s=val+'%';if(e.style.width!==s)e.style.width=s}
function updateHud(){reflectPace();let hp=Math.max(0,Math.ceil(player.hp)),mp=maxHP();hudText('hpText',hp+' / '+mp);hudWidth('hpFill',Math.round(clamp(hp/mp*100,0,100)));hudText('stText',Math.floor(player.stamina));hudWidth('stFill',Math.floor(player.stamina));hudText('goldText',state.gold+'g'+(state.carriedGold?' (+'+state.carriedGold+')':''));hudText('bagText',bagCount()+'/'+cap());hudText('clockText','Day '+state.day+' · '+(state.night?'Night':'Daylight'));hudText('weatherText',state.room?'Under shelter':seasonLabel());
 if(hudLastWeapon!==state.weapon){hudLastWeapon=state.weapon;let name=ITEMS[state.weapon].name;hudText('weaponName',name.length>19?name.slice(0,17)+'…':name);$('weaponIcon').innerHTML='<img src="'+itemIcon(state.weapon)+'" alt="" width="24" height="24">'}
 hudText('healCount',(state.bag.herb||0)+(state.bag.elixir||0)+(inventorySafe()?(held('herb')+held('elixir')):0));let [title,sub]=areaInfo();if($('areaText').textContent!==title){hudText('areaText',title);$('areaText').animate([{opacity:.2,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:350})}hudText('areaSub',sub);
 document.documentElement.classList.toggle('indoors',!!state.room);let q=state.complete?'Chapter complete · seek rarer treasures':state.discovered.testament?'Build a relic pedestal in your camp':state.hasKey?'Open the shrine’s sealed coffer':state.discovered.trail?'Explore the ruins and seek the shrine guardian':'Search the road east for the trailside cache';if(state.room)q=state.homeRecords[state.room].slide?'Search the room · exit by the red mat':'Tap furniture to search · slide the paper screen';else if(inHollow())q='Tap a doorway to step inside';else if(inventorySafe()&&!state.discovered.kiri)q='Follow the lanterns up and right to Kiri Hollow';else if(inventorySafe()&&state.discovered.pattern&&!state.discovered.straps)q='Sew the ferry sling at a carpenter’s bench';if(state.outing&&bagCount()>=cap()-2)q='Satchel nearly full · return safely to camp';hudText('objective',q);
 let near=findNearest(),id=near?.id||near?.label||near?.kind||'';if(id!==nearId){nearId=id;$('interactBtn').disabled=!near;$('interactBtn').classList.toggle('unavailable',!near);$('interactBtn').innerHTML='<span class="key">E</span> '+(near?near.label||near.name||buildingName(near.type):'Nothing nearby')}
 $('buildBtn').disabled=!inventorySafe();let sig=state.room+':'+explorationRevision+':'+Math.round(player.x*2)+':'+Math.round(player.y*2)+':'+chests.map(c=>c.hidden||!c.items.length?0:1).join('');
 if(sig!==lastMapSignature){lastMapSignature=sig;drawMap(miniCtx,96,96)}hudText('soundBtn',soundOn?'♪':'◌')
}
function beginGame(){paused=false;state.intro=false;$('introCover').classList.add('hidden');if(!state.stats.returns&&!state.outing&&!state.discovered.trail&&bagCount()===0){let n=Math.min(2,held('herb'));if(n){addItem(state.stash,'herb',-n);addItem(state.bag,'herb',n)}}startAmbient();sfx('click');save()}
function moveTo(x,y,q=null){
  const goal={x:clamp(x,.7,W-.7),y:clamp(y,.7,H-.7)};
  const p=clearFootpath(player,goal)?[goal]:pathfind(player,goal);
  waypoints=p;pending=p.length?q:null;
  if(!p.length&&q&&!q.enemy){
    if(canTouch(q))interact(q);else toast('The way is blocked.')
  }
}
function moveToEnemy(e){
  const reach=ITEMS[state.weapon].reach||1.85,d=dist(player,e);
  if(d<=reach){waypoints=[];pending=null;attack(e);return}
  const r=reach*.78/d;
  moveTo(e.x+(player.x-e.x)*r,e.y+(player.y-e.y)*r,{enemy:true,id:e.id,x:e.x,y:e.y})
}
function pointFromEvent(e){let r=canvas.getBoundingClientRect();return {sx:(e.clientX-r.left)*canvas.width/r.width,sy:(e.clientY-r.top)*canvas.height/r.height}}
function clickCandidates(){if(state.room)return activeRoomTargets();return [...doors.filter(q=>state.seen[keyAt(Math.floor(q.x),Math.floor(q.y))]),...state.buildings.map(b=>({...b,kind:'building',label:buildingName(b.type)})),...staticInteractions(),...chests.filter(c=>!c.hidden&&c.items.length),...drops.filter(c=>c.items.length),...enemies.filter(e=>e.hp>0).map(e=>({...e,kind:'enemy'}))]}
function pick(sx,sy,candidates){let hit=[];for(let q of candidates){let p=screen(q.x,q.y),height=q.type==='guardian'?49:q.kind==='enemy'||q.kind==='merchant'||q.kind==='resident'?35:q.kind==='building'&&['tent','cabin','stall','smith'].includes(q.type)?40:q.type==='bell'?40:23;let d=Math.hypot((sx-p.x)/1.3,(sy-(p.y-height*.52)));if(d<17||Math.hypot(sx-p.x,sy-p.y)<12)hit.push({q,d})}hit.sort((a,b)=>a.d-b.d);return hit[0]?.q||(state.room&&typeof pickTallRoom==='function'?pickTallRoom(sx,sy,candidates):undefined)}
canvas.addEventListener('pointerdown',e=>{if(paused||panelOpen)return;e.preventDefault();let {sx,sy}=pointFromEvent(e),p=worldAt(sx,sy);if(buildMode){canvas.setPointerCapture(e.pointerId);pressed=true;movedDrag=false;if(newBuild){dragGhost={x:Math.floor(p.x)+.5,y:Math.floor(p.y)+.5,type:newBuild,valid:validPlacement(newBuild,Math.floor(p.x)+.5,Math.floor(p.y)+.5,null)};dragStart={new:true,sx,sy};return}let q=pick(sx,sy,state.buildings.map(b=>({...b,kind:'building'})));if(q){dragStart={...q,sx,sy};dragGhost={...q,valid:true}}return}
 let q=pick(sx,sy,clickCandidates());if(state.room){if(q)seekInside(q);else if(insideBounds(p.x,p.y))moveTo(p.x,p.y);return}
 if(!q)q=houseHit(sx,sy);
 if(q?.kind==='enemy'){let found=enemies.find(a=>a.id===q.id);if(found)moveToEnemy(found);return}
 if(q)approach(q);else moveTo(p.x,p.y)
});
canvas.addEventListener('pointermove',e=>{if(!buildMode||!pressed||!dragStart)return;let {sx,sy}=pointFromEvent(e);if(Math.hypot(sx-dragStart.sx,sy-dragStart.sy)>3)movedDrag=true;let p=worldAt(sx,sy),x=Math.floor(p.x)+.5,y=Math.floor(p.y)+.5,t=newBuild||dragStart.type;dragGhost={x,y,type:t,valid:validPlacement(t,x,y,dragStart.id)}});
canvas.addEventListener('pointerup',e=>{if(!buildMode||!pressed)return;pressed=false;if(!dragStart)return;if(newBuild){if(dragGhost?.valid)confirmNewBuild();else if(dragGhost&&!dragGhost.valid)toast('That tile is occupied.',true);dragStart=null;return}else if(dragGhost?.valid&&movedDrag){let b=state.buildings.find(b=>b.id===dragStart.id);if(b){b.x=dragGhost.x;b.y=dragGhost.y;artBurst(b.x,b.y,'build');toast('Moved '+buildingName(b.type));sfx('build');save()}}else if(movedDrag)toast('Choose an empty tile in the camp.',true);dragGhost=null;dragStart=null});
window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;let k=e.key.toLowerCase();if(['w','a','s','d','j','f',' ','arrowup','arrowdown','arrowleft','arrowright','e','q','i','m','b','r','c','escape'].includes(k))e.preventDefault();keys.add(k);if(e.repeat)return;if(paused){if(k==='enter')beginGame();return}if(k==='escape'){if(buildMode)finishBuild();else if(panelOpen)closePanel();else openJournal();return}if(k==='i')openInventory();if(k==='m')openMap();if(k==='b')openBuild();if(k==='e')interactNearest();if(k==='j')attack();if(k===' ')dodge();if(k==='q')heal()});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{keys.clear();save()});window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{if(document.hidden)save();frameTime=0;lastRenderTime=0;simAccumulator=0});document.addEventListener('pointerdown',e=>{if(!paused&&soundOn&&(!ambient||ambient.paused))startAmbient()},{passive:true});
function loop(t){let actual=frameTime?Math.max(0,(t-frameTime)/1000):1/60,dt=Math.min(.12,actual);frameTime=t;
 qualityWindow+=actual;frameSamples++;if(actual>.0265)slowSamples++;if(qualityWindow>=2){let ratio=slowSamples/Math.max(1,frameSamples);if(graphicsMode==='auto'){if(ratio>.37){adaptiveLite=true;fastWindows=0}else if(ratio<.10&&adaptiveLite){if(++fastWindows>=3){adaptiveLite=false;fastWindows=0}}else fastWindows=0}qualityWindow=0;frameSamples=0;slowSamples=0}
 simAccumulator=Math.min(.15,simAccumulator+dt);let steps=0;while(simAccumulator>=1/60&&steps++<7){update(1/60);simAccumulator-=1/60}
 if(graphicsMode!=='performance'||t-lastRenderTime>=32){let rd=lastRenderTime?Math.min(.12,(t-lastRenderTime)/1000):dt;drawWorld(rd);lastRenderTime=t}
 hudT+=dt;saveT+=dt;if(hudT>.17){hudT=0;updateHud()}if(saveT>5){saveT=0;if(!paused)save()}requestAnimationFrame(loop)}
paceControl();
for(let k of Object.keys(state.seen)){let [x,y]=k.split(',').map(Number);stampExplored(x,y)}restoreHollow();resize();reveal();updateHud();if(!state.intro){$('introCover').classList.add('hidden');paused=false}else if(state.stats.returns)$('beginBtn').textContent='Continue adventure';requestAnimationFrame(loop);
