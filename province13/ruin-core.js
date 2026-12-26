'use strict';
const $=id=>document.getElementById(id);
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
const ENEMY={bandit:{name:'Road bandit',hp:38,damage:12,speed:1.6,range:1.35,wind:.62,cool:1.25},spirit:{name:'Forest wraith',hp:51,damage:15,speed:1.9,range:1.5,wind:.53,cool:1.2},guardian:{name:'Iron captain',hp:74,damage:22,speed:1.15,range:2.05,wind:.91,cool:1.65}};
let state=brandNew(),SAVE='',booted=false;








let player={...state.position,...physicalPose(),dir:0,facing:{x:.7071,y:.7071},lastDX:.7071,lastDY:.7071,moving:false,cool:0,swing:0,dodgeT:0,hitFlash:0,blockT:0,blocking:false},chests=[],enemies=[],drops=[],floaters=[],keys=new Set(),waypoints=[],pending=null,lockedTarget=null,panelOpen=false,panelType='',currentChest=null,buildMode=false,dragGhost=null,dragStart=null,newBuild=null,pressed=false,movedDrag=false,paused=state.intro,soundOn=state.sound!==false,storageWarning=false,frameTime=0,saveT=0,hudT=0,nearId=null,firstDraw=false,autoNote=false,tripStart=0;
loadSprites();
function buildingName(t){return BUILD[t]?.name||t}
function hasBuild(t){return state.buildings.some(b=>b.type===t)||t==='workbench'&&FrontierCamp.bench()}
function maxHP(){return 100+(hasBuild('well')?10:0)+(hasBuild('cabin')?20:0)}

function bagCount(){return Object.values(state.bag).reduce((a,b)=>a+b,0)}
function held(id){return state.bag[id]||0}
const count=(obj,id)=>obj[id]||0;
function addItem(obj,id,n=1){obj[id]=(obj[id]||0)+n;if(obj[id]<=0)delete obj[id]}
function money(n){return Math.floor(n)+'g'}

function note(t){state.journal.unshift(t);state.journal=state.journal.slice(0,20)}
function toast(txt,bad=false){
 const list=$('toasts');if(list.lastElementChild?.textContent===txt)return;
 const el=document.createElement('div');el.className='toast'+(bad?' bad':'');el.textContent=txt;
 list.appendChild(el);while(list.children.length>(state.skirmish?1:2))list.firstChild.remove();
 setTimeout(()=>el.remove(),bad?3500:2450)
}
function floatAt(o,text,color='#f9dfa4'){if(text.startsWith('−')||text==='Blocked')artBurst(o.x,o.y,'hit');else if(text.includes('HP'))artBurst(o.x,o.y,'heal');floaters.push({x:o.x,y:o.y,text,color,life:1})}
function sfx(k,pos){Soundscape.fx(k,pos)}
function startAmbient(){Soundscape.sync()}
function toggleSound(){
 soundOn=!soundOn;Soundscape.sync();$('soundBtn').textContent=soundOn?'♪':'◌';
 if(soundOn)sfx('click');save()
}
function fullscreen(){return FieldView.toggle()}
let iconsData={};
function itemIcon(id){
 if(ITEMS[id]?.image)return ITEMS[id].image.src;
 const fi=typeof forestIcon==='function'&&forestIcon(id);if(fi)return fi.src||fi.toDataURL();
 let art=valleyAtlas['road_'+(ITEMS[id]?.kind==='pack'?'pack':id)];if(art)return art[2].src;
 let k='icon-'+id;if(iconsData[id])return iconsData[id];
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
function renderItem(id,n,action='',label='',priceText=''){let a=ITEMS[id];if(!a)return '';let effect=a.damage?' · '+a.damage+' damage'+(a.nightDamage?' · +'+a.nightDamage+' at night':'')+ (id==='cedarbow'?' · ranged':''):a.armor!=null?' · '+a.armor+' armour':a.heal?' · '+a.heal+' HP':a.kind==='relic'?' · Keepsake':' · '+money(a.price)+' value';return '<div class="item '+a.rarity+'"><div class="item-art"><img alt="" src="'+itemIcon(id)+'"></div><div><small class="rarity">'+a.rarity+' · '+a.kind+'</small><b>'+a.name+(n>1?' ×'+n:'')+'</b><small>'+effect.replace(/^ · /,'')+' · '+kg(n*itemWeight(id))+'</small><div class="lore">'+a.lore+'</div></div>'+(action?'<button '+action+'>'+label+'</button>':priceText?'<small class="gold">'+priceText+'</small>':'')+'</div>'}
function panel(title,kicker,html,type=''){finishMovement();player.blocking=false;panelOpen=true;panelType=type;$('panelTitle').textContent=title;$('panelKicker').textContent=kicker;$('panelBody').innerHTML=html;$('panel').classList.add('open');waypoints=[];pending=null;keys.clear();if(type!=='build')currentChest=type==='loot'?currentChest:null}
let tradingPartner=null;
function closePanel(){panelOpen=false;panelType='';currentChest=null;tradingPartner=null;$('panel').classList.remove('open');keys.clear();sfx('click')}
function refresh(){if(panelType==='inventory')openInventory(false);else if(panelType==='merchant')openMerchant(false);else if(panelType==='build')openBuild(false);else if(panelType==='fire')openFire(false);else if(panelType==='loot'&&currentChest)openLoot(currentChest,false);else if(panelType==='smith')openCraft(false);else if(panelType==='journal')openJournal(false)}
function itemRows(obj,fn){let ks=Object.keys(obj).filter(k=>obj[k]>0);return ks.length?ks.map(k=>fn(k,obj[k])).join(''):'<p class="note">Nothing here yet.</p>'}
function inventorySafe(){return !paused&&!buildMode&&!state.skirmish}









function chestLoot(spec){
 if(spec.items)return spec.items.map(a=>({...a}));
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
 chests=chestSpecs.map(q=>{let old=!reset&&state.chestData?.find(c=>c.id===q.id);return {...q,kind:'loot',hidden:old?old.hidden:!!q.secret&&!state.discovered[q.id],items:old?old.items.map(v=>({...v})):chestLoot(q)}});
 enemies=enemySpecs.map(q=>{let d=ENEMY[q.type],maxHp=Math.round(d.hp*(state.night?1.29:1)),old=!reset&&state.enemyData?.find(e=>e.id===q.id);return {...q,homeX:q.x,homeY:q.y,x:old?old.x:q.x,y:old?old.y:q.y,hp:old?old.hp:maxHp,maxHp:old?.maxHp||maxHp,...physicalPose(),dir:0,aggro:false,moving:false,windup:0,cool:.5,flash:0}});
 drops=!reset?state.dropData.map(d=>({...d,kind:'loot',style:'wood',name:'Fallen spoils'})):[]
}

function nearbyStationPose(type){
  const station=state.buildings.find(b=>b.type===type&&dist(b,player)<1.19);
  animateActor('craft',station)
}
function openLoot(c,play=true){if(!state.room&&c.id!=='trail'&&enemies.some(e=>e.hp>0&&e.aggro&&dist(e,player)<2.25)){toast('Too dangerous to search. Defeat or evade nearby enemies.',true);return}if(c.id==='iron-ark'&&enemies.some(e=>e.id.startsWith('raker')&&e.hp>0)){toast('The Rakers still hold the freight yard.',true);return}if(c.locked&&!state.hasKey){toast('The coffer is sealed. Defeat the iron captain.',true);sfx('danger');return}if(c.hidden)return;if(play){sfx(c.id.startsWith('drop-')?'loot':'box',c);animateActor('search',c)}currentChest=c;let items=c.items;let html='<p class="panel-lead">'+(c.zone||'The belongings of a fallen foe.')+'</p><div class="banner">Pack '+kg(loadKg())+' / '+kg(cap())+' · Gold weighs nothing.</div>'+ (items.length?items.map((a,i)=>renderItem(a.id,a.n,'onclick="takeLoot('+i+')" '+(a.id!=='coin'&&loadKg()+itemWeight(a.id)>cap()+.001?'disabled':''),'Take')).join(''):'<p class="note">Nothing remains.</p>')+'<button class="primary wide" onclick="takeAll()" '+(!items.length?'disabled':'')+'>Take all that fits</button>';panel(c.name,'Discovery',html,'loot')}
function takePart(c,index){let v=c.items[index];if(!v||v.n<=0)return 0;let n=v.id==='coin'?v.n:addCargo(v.id,v.n);if(!n)return 0;if(v.id==='coin'){state.gold+=n;state.stats.totalGold+=n}if(v.id==='relic')state.discovered.testament=state.testament=true;v.n-=n;state.tripLoot+=n;floatAt(c,v.id==='coin'?'+'+money(n):'+'+n+' '+ITEMS[v.id].name);if(v.id==='relic')toast('Legendary discovery · build a pedestal for the Testament.');if(v.n<=0)c.items.splice(index,1);return n}
function finishLoot(c,was){if(was&&c.items.length===0&&!c.counted){c.counted=true;if(!c.id.startsWith('drop')){state.stats.chests++;note('Opened '+c.name+'.');if(c.id==='trail')state.discovered.trail=true;if(c.id==='cairn'||c.id==='bridge')state.discovered[c.id]=true}toast(c.id.startsWith('drop')?'Recovered spoils':'Cache searched');sfx('loot')}save();if(c.items.length===0)closePanel();else openLoot(c,false)}
function takeLoot(i){let c=currentChest;if(!c)return;let before=c.items.length;if(takePart(c,i)){sfx('loot');animateActor('pickup',c);artBurst(c.x,c.y,'gold');finishLoot(c,before)}else toast('Pack full · cache or drop something first.',true)}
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
  if(!walkHouse(x,y)||!wildWalk(x,y))return false;
  const r=playerCheck?.13:.09;
  if(isBlocked(x-r,y-r)||isBlocked(x+r,y-r)||isBlocked(x-r,y+r)||isBlocked(x+r,y+r))return false;
  for(const b of state.buildings){
    let size=campFootprints[b.type];
    if(size&&Math.abs(x-b.x)<size[0]&&Math.abs(y-b.y)<size[1])return false
  }
  return true
}
function contactRange(q){
  if(q.kind==='visitor')return 1.63;
  if(q.kind==='settler'||q.kind==='portal')return 1.4;
  if(q.kind==='tree')return 1.50;
  if(q.kind==='building'&&q.type==='cabin'&&q.level>=2)return 1.93;
  if(q.kind==='site'||q.kind==='trail')return 1.32;  if(q.kind==='door')return .73;
  if(q.kind==='merchant'||q.kind==='resident')return 1.26;
  if(q.kind==='building'){
    let f=campFootprints[q.type];
    if(Town.spec(q.type))return q.type==='wheat13'?1.7:f?Math.max(1.12,Math.max(...f)+.58):1.06;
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
  let best=null,limit=2;
  function consider(q){
    let d=dist(q,player);
    if(d<limit&&canTouch(q)){limit=d;best=q}
  }
  for(let q of doors)consider(q);
  for(let q of ruinTargets())consider(q);
  for(let q of fieldTargets())consider(q);for(let q of getTrails())consider(q);for(let b of state.buildings)if(b.type!=='deed'&&b.type!=='path13'&&b.type!=='gate13')
    if(dist(b,player)<Math.max(limit,2))consider({...b,kind:'building',label:buildingName(b.type)});
  for(let q of staticInteractions())consider(q);
  for(let c of chests)if(!c.hidden&&c.items.length)consider(c);
  for(let c of drops)if(c.items.length)consider(c);
  if(!best)for(let q of treeTargets())consider(q);
  return best
}

function interactNearest(){if(paused||buildMode)return;if(panelOpen){closePanel();return}let q=findNearest();if(q)interact(q);else toast('Move closer to something of interest.')}
function interact(q){
 if(paused||!q)return;
 if(!canTouch(q)){approach(q);return}
 waypoints=[];pending=null;finishMovement();faceToward(player,q);sfx('click');
 if(q.kind==='visitor')return Visitors.interact(q);
 if(q.kind==='settler')return RuinHearth.interact(q);
 if(q.kind==='portal')return traverseAdit(q);
 if(interactResidence(q))return;
 if(q.kind==='tree'){forestAct(q);return}
 if(q.kind==='site'){fieldInteract(q);return}if(q.kind==='trail'){passMenu(q);return}
 if(q.kind==='resident'){talkToResident(q);return}
 if(q.kind==='merchant'){tradingPartner=q;q.chatTime=2.5;faceToward(q,player)}
 if(q.kind==='door')animateActor('door',{x:q.x,y:q.y-.5});
 if(q.kind==='building'&&['workbench','smith','rack'].includes(q.type))animateActor('craft',q);
 if(q.kind==='building'&&['chest','storage'].includes(q.type)||q.kind==='cairn')animateActor('search',q);
 if(q.kind==='building'&&q.type==='well')animateActor('drink',q);
 if(q.kind==='door'){enterHome(q);return}if(state.room){insideInteract(q);return}if(q.kind==='loot'){let c=chests.find(c=>c.id===q.id)||drops.find(d=>d.id===q.id);if(c)openLoot(c);return}if(q.kind==='building'){openCampObject(state.buildings.find(b=>b.id===q.id));return}
 if(q.kind==='merchant')openMerchant();else if(q.kind==='cairn'){state.discovered.cairn=true;let c=chests.find(c=>c.id==='cairn');if(c)c.hidden=false;note('The cairn concealed a pilgrim’s cache.');toast('A stone shifts. Something gleams behind the cairn.');sfx('unlock');save()}
 else if(q.kind==='bell'){state.discovered.bell=true;const c=chests.find(c=>c.id==='bridge');if(c)c.hidden=false;state.discovered.bridge=true;note('Prayer bell inscription: a smuggler hid their goods on the upper river crossing.');toast('Inscription: “Where the old bridge meets the river, seek the stone.”');sfx('unlock');save()}
 else if(q.kind==='sign')toast(q.text==='Hollow Forest'?'The forest road leads east. Lanterns mark the shrine path.':'Woodcutter’s ruins · follow the upper trail toward the cairn.')
}





function checkChapter(){if(!state.complete&&state.testament&&hasBuild('trophy')){state.complete=true;note('Chapter one complete: The Lantern Testament preserved.');toast('Chapter complete · The light endures');sfx('unlock')}}
let openMap;

function exportSave(){save();let url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='tenka-adventure-save.json';a.click();URL.revokeObjectURL(url)}
function requirements(b){let req=Object.entries(b.need).map(([k,n])=>'<span class="'+(held(k)>=n?'positive':'red')+'">'+held(k)+'/'+n+' '+ITEMS[k].name+'</span>').join(' · ');return money(b.cost)+(req?' · '+req:'')}
let openBuild,canBuild,chooseBuild,firstFree,validPlacement,confirmNewBuild,finishBuild;







const CRAFT=[{id:'ironblade',facility:'workbench',cost:38,need:{iron:2,timber:1}},{id:'coat',facility:'workbench',cost:25,need:{cloth:3}},{id:'lamellar',facility:'smith',cost:60,need:{iron:4,cloth:2}},{id:'moonblade',facility:'smith',cost:70,need:{iron:4,jade:1}}];
function canCraft(c){return (c.facility==='workbench'?FrontierCamp.bench():state.buildings.some(b=>b.type===c.facility&&dist(b,player)<2.5))&&state.gold>=c.cost&&Object.entries(c.need).every(([k,n])=>held(k)>=n)}
function openCraft(play=true){return Recipes.open('gear',play)}
function craft(i){let c=CRAFT[i];if(!inventorySafe()||!c||!canCraft(c))return;
 if(loadKg()+itemWeight(c.id)-weightOf(c.need)>cap()+.00001){toast('Lighten your pack first.',true);return}
 state.gold-=c.cost;for(let[id,n]of Object.entries(c.need))addItem(state.bag,id,-n);addItem(state.bag,c.id);nearbyStationPose(c.facility);toast('Crafted '+ITEMS[c.id].name);sfx('build');save();refresh()}
function weaponDamage(){return rankOf('melee')*2+ITEMS[state.weapon].damage+(state.night?(ITEMS[state.weapon].nightDamage||0):0)+(hasBuild('rack')?3:0)}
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
  const lastPhase=actor.phase||0;
  actor.phase=((actor.phase||0)+distance*(state.room?SCALE.inside:SCALE.outside)/paceTable[pace].stride)%1;
  if(Math.floor(lastPhase*2)!==Math.floor(actor.phase*2))Soundscape.foot(actor);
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
    const cruise=(state.wounds?.84:1)*paceTable[mode].speed*(state.food<=0?.87:1)*(state.energy<12?.79:1);
    const speed=Math.min(cruise,Math.sqrt(75*distance));
    player.speed+=clamp(speed-player.speed,-39*dt,27*dt);
    player.previousPace=mode
  }
  const rate=Math.min(player.speed,distance/dt);
  const gait=mode==='sneak'?'sneak':rate>3.15?'sprint':rate>1.57?'jog':'walk';
  if(moveVector(dx,dy,rate,dt,gait)){
    if(player.action&&!['hurt','attack','block'].includes(player.action))player.action='';
    if(gait==='sprint')practise('athletics',dt*.34);if(gait==='sprint')player.stamina=Math.max(0,player.stamina-16*dt*(hasTrait('athlete')?.75:hasTrait('unfit')?1.4:1)*(1-.06*rankOf('athletics')))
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
    
    if(player.blocking&&!player.action)playPose(player,'block');
    if(player.action==='block'&&!player.blocking)player.action='';
    if(player.gait!=='sprint'&&!player.blocking)player.stamina=Math.min(100,player.stamina+dt*(player.cool>0?7:24));
  }
  turnBody(player,dt)
}

function dodge(){if(paused||panelOpen||buildMode||player.dodgeT>0||player.stamina<24)return;let sx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),sy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);if(sx||sy){player.lastDX=sx+sy;player.lastDY=sy-sx}else if(!state.room){let threat=enemies.filter(e=>e.hp>0&&dist(player,e)<3.4).sort((a,b)=>dist(player,a)-dist(player,b))[0];if(threat){player.lastDX=player.x-threat.x;player.lastDY=player.y-threat.y}}player.stamina-=24;player.dodgeT=.35;player.speed=0;animateActor('dodge');lookAlong(player,player.lastDX,player.lastDY);player.cool=Math.max(player.cool,.19);waypoints=[];pending=null;sfx('dodge')}
function hitEnemy(e,dmg){if(e.hp<=0)return;e.hp=Math.max(0,e.hp-dmg);if(!['cedarbow','matchlock'].includes(state.weapon))practise('melee');impactAt(e);e.flash=.2;playPose(e,'hurt');e.aggro=true;if(e.windup<=0)e.cool=Math.max(e.cool,.16);floatAt(e,'−'+dmg,'#f3d4a3');sfx(e.type==='guardian'?'armour':'impact',e);if(e.hp<=0){state.stats.kills++;let items=[],mul=state.night?1.65:1,def=ENEMY[e.type];if(e.type==='boar')items.push({id:'tusk',n:1});else items.push({id:'coin',n:Math.round((e.type==='guardian'?50:e.type==='spirit'?22:14)*mul)});let r=rng(e.x,e.y,state.day);if(e.type==='bandit')items.push({id:r<.33?'cloth':r<.66?'iron':'timber',n:1});if(e.type==='spirit')items.push({id:state.night&&r>.5?'charm':r<.45?'herb':'tea',n:1});if(e.type==='guardian'){state.hasKey=true;state.stats.guardianKills++;items.push({id:'iron',n:2},{id:'herb',n:1});toast('Iron captain defeated · coffer unsealed');note('The iron captain yielded its key.');sfx('unlock')}else if(state.night&&r>.79)items.push({id:'jade',n:1});drops.push({id:'drop-'+e.id+'-'+state.day,x:e.x,y:e.y,name:'Spoils of '+def.name,kind:'loot',items});save()}}
function attack(preferred=null){
 if(!state.room&&!paused&&!panelOpen&&!buildMode&&!RuinTactics.start(preferred))toast('Move within sight of an enemy.')
}
function heal(preferred=null){if(paused||state.skirmish)return;if(player.hp>=maxHP()&&!state.wounds){toast('Already at full health.');return}let id=preferred&&ITEMS[preferred]?.heal?preferred:state.bag.herb?'herb':state.bag.elixir?'elixir':inventorySafe()&&held('herb')?'herb':inventorySafe()&&held('elixir')?'elixir':null;if(!id){toast('No healing supplies in your satchel.',true);return}let from=state.bag[id]?state.bag:inventorySafe()&&held(id)?state.bag:null;if(!from){toast('Pack healing supplies before leaving camp.',true);return}addItem(from,id,-1);let n=Math.min(maxHP()-player.hp,ITEMS[id].heal+rankOf('medicine')*4);state.wounds=0;practise('medicine');player.hp+=n;animateActor(id==='elixir'?'drink':'eat');floatAt(player,'+'+Math.round(n)+' HP','#a8dbad');sfx('heal');save();if(panelOpen)refresh()}
function playerHit(dmg,e){if(player.dodgeT>0||campAt(player.x,player.y))return;let reduced=Math.max(3,dmg-ITEMS[state.armor].armor);if(player.blocking&&player.stamina>=15){player.stamina-=15;reduced=Math.max(1,Math.floor(reduced*.24));floatAt(player,'Blocked','#9ce0d1')}else floatAt(player,'−'+Math.round(reduced),'#f0a797');if(reduced>4)impactAt(player);if(reduced>=(hasTrait('delicate')?7:12)&&!state.wounds){state.wounds=1;toast('Wounded · use medicine, sleep or bandage in Character.',true)}player.hp=Math.max(0,player.hp-reduced);player.hitFlash=.25;animateActor(player.blocking?'block':'hurt');sfx('danger');if(player.hp<=0)die()}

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
let revealX=Infinity,revealY=Infinity,revealNight=null;
function reveal(force=false){if(state.room)return;if(!force&&revealNight===state.night&&Math.hypot(player.x-revealX,player.y-revealY)<.24)return;revealX=player.x;revealY=player.y;revealNight=state.night;
 let r=(state.night?5.6:7.5)+(hasTrait('keen')?2:0)-(hasTrait('dim')&&state.night?2:0)+rankOf('navigation')*.42,changed=false;for(let y=Math.max(0,Math.floor(player.y-r));y<Math.min(H,player.y+r);y++)for(let x=Math.max(0,Math.floor(player.x-r));x<Math.min(W,player.x+r);x++)if(Math.hypot(x+.5-player.x,y+.5-player.y)<r){let k=keyAt(x,y);if(!state.seen[k]){state.seen[k]=1;stampExplored(x,y);changed=true}}
 if(changed||force)explorationRevision++}
function update(dt){
 if(paused||Survey.active())return;
 if(!state.room&&!panelOpen&&!buildMode&&RuinTactics.tick(dt)){
   for(let i=floaters.length-1;i>=0;i--)if((floaters[i].life-=dt*.8)<=0)floaters.splice(i,1);
   reveal();return
 }
 const roomBefore=state.room;
 tickPlayer(dt);houseTick(dt);
 if(panelOpen||buildMode||state.room!==roomBefore)return;
 forestTick(dt);if(frontierStep(dt))return;Manor.tick(dt);faunaTick(dt);
 if(typeof updateLife==='function')updateLife(dt);
 // A held movement key can cross a threshold. Tapping the door uses the same transition.
 if(player.moving&&keys.size&&!pending&&!waypoints.length&&player.dodgeT<=0){
  if(state.room&&player.y>=9.72&&player.lastDY>.42&&Math.abs(player.x-6.5)<.52){insideInteract(homes[state.room].exit);return}
  if(!state.room&&player.lastDY<-.42)for(let q of doors)if(Math.abs(player.x-q.x)<.51&&player.y>=q.y-.5&&player.y<q.y-.26){enterHome(q);return}
 }
 tickFrontier(dt);
 if(!state.room){reveal();tickField(dt);RuinHearth.tick(dt);}




 for(let i=floaters.length-1;i>=0;i--){floaters[i].life-=dt*.8;if(floaters[i].life<=0)floaters.splice(i,1)}
}
function areaInfo(){
 if(state.room)return [homes[state.room].name,'Under shelter'];
 const m=RuinLand.region(player.x,player.y),site=RuinLand.closest(player.x,player.y,10),b=closestHome();
 const estate=Town.here();if(estate){
    const n=Industry.people(estate).length,s=estate.store;
    return [estate.name,n+' / '+Industry.limit(estate)+' residents · '+(s.bread||0)+' bread · '+(s.timber||0)+' timber']
 }
 if(b)return [b.name,m.name];
 if(site?.id==='works'){
   const n=enemies.filter(e=>e.id.startsWith('raker')&&e.hp>0).length;
   return [site.name,n===0?'Freight yard · cleared':n===1?'Freight yard · one Raker':site.desc]
 }
 if(site)return [site.name,site.desc];
 return [m.name,m.desc]
}
let hudLastWeapon='',lastMapSignature='';
function hudText(id,val){let e=$(id),s=String(val);if(e.textContent!==s)e.textContent=s}
function hudWidth(id,val){let e=$(id),s=val+'%';if(e.style.width!==s)e.style.width=s}
function updateHud(){reflectPace();let hp=Math.max(0,Math.ceil(player.hp)),mp=maxHP();hudText('hpText',hp+' / '+mp);hudWidth('hpFill',Math.round(clamp(hp/mp*100,0,100)));hudText('stText',Math.floor(player.stamina));hudWidth('stFill',Math.floor(player.stamina));hudText('goldText',state.gold+'g'+(state.carriedGold?' (+'+state.carriedGold+')':''));hudText('bagText',Number(loadKg().toFixed(1))+'/'+cap()+' kg');hudText('clockText','Day '+state.day+' · '+(clockLabel()));hudText('weatherText',state.room?'Under shelter':seasonLabel());
 if(hudLastWeapon!==state.weapon){hudLastWeapon=state.weapon;let name=ITEMS[state.weapon].name;hudText('weaponName',name.length>19?name.slice(0,17)+'…':name);$('weaponIcon').innerHTML='<img src="'+itemIcon(state.weapon)+'" alt="" width="24" height="24">'}
 hudText('healCount',(state.bag.herb||0)+(state.bag.elixir||0));let [title,sub]=areaInfo();if($('areaText').textContent!==title){hudText('areaText',title);$('areaText').animate([{opacity:.2,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:350})}hudText('areaSub',sub);
 document.documentElement.classList.toggle('indoors',!!state.room);hudText('objective',fieldHint());
 let near=findNearest(),id=near?.id||near?.label||near?.kind||'';if(id!==nearId){nearId=id;$('interactBtn').disabled=!near;$('interactBtn').classList.toggle('unavailable',!near);$('interactBtn').innerHTML='<span class="key">E</span> '+(near?escapeHtml(near.label||near.name||buildingName(near.type)):'Nothing nearby')}
 $('buildBtn').disabled=!inventorySafe();let sig=state.room+':'+explorationRevision+':'+Math.round(player.x*2)+':'+Math.round(player.y*2)+':'+chests.map(c=>c.hidden||!c.items.length?0:1).join('');
 if(sig!==lastMapSignature){lastMapSignature=sig;drawMap(miniCtx,96,96)}hudText('soundBtn',soundOn?'♪':'◌');if(typeof RuinBelt!=='undefined')RuinBelt.sync()
}

function moveTo(x,y,q=null){
  const goal={x:clamp(x,.7,W-.7),y:clamp(y,.7,H-.7)};
  const p=clearFootpath(player,goal)?[goal]:pathfind(player,goal);
  waypoints=p;pending=p.length?q:null;
  if(!p.length&&q&&!q.enemy){
    if(canTouch(q))interact(q);else toast('The way is blocked.')
  }
}
function moveToEnemy(e){
  if(RuinTactics.start(e))return;
  const reach=ITEMS[state.weapon].reach||1.85,d=dist(player,e);
  if(d<=reach){waypoints=[];pending=null;attack(e);return}
  const r=reach*.78/d;
  moveTo(e.x+(player.x-e.x)*r,e.y+(player.y-e.y)*r,{enemy:true,id:e.id,x:e.x,y:e.y})
}
function pointFromEvent(e){let r=canvas.getBoundingClientRect();return {sx:(e.clientX-r.left)*canvas.width/r.width,sy:(e.clientY-r.top)*canvas.height/r.height}}
function clickCandidates(){if(state.room)return activeRoomTargets();return [...ruinTargets(),...doors.filter(q=>state.seen[keyAt(Math.floor(q.x),Math.floor(q.y))]),...getTrails().filter(knownPoint),...fieldTargets().filter(knownPoint),...state.buildings.filter(b=>b.type!=="deed"&&b.type!=="path13"&&b.type!=="gate13").map(b=>({...b,kind:'building',label:buildingName(b.type)})),...staticInteractions(),...chests.filter(c=>!c.hidden&&c.items.length),...drops.filter(c=>c.items.length),...enemies.filter(e=>e.hp>0).map(e=>({...e,kind:'enemy'})),...treeTargets()]}
function pick(sx,sy,candidates){let hit=[];for(let q of candidates){let p=screen(q.x,q.y),height=q.type==='guardian'?49:q.kind==='visitor'||q.kind==='enemy'||q.kind==='merchant'||q.kind==='resident'?35:q.kind==='building'&&Town.spec(q.type)?Town.height(q.type):q.kind==='building'&&['tent','cabin','stall','smith'].includes(q.type)?40:q.type==='bell'?40:23;let d=Math.hypot((sx-p.x)/1.3,(sy-(p.y-height*.52)));if(d<17||Math.hypot(sx-p.x,sy-p.y)<12)hit.push({q,d})}hit.sort((a,b)=>a.d-b.d);return hit[0]?.q||(state.room&&typeof pickTallRoom==='function'?pickTallRoom(sx,sy,candidates):undefined)}
// Resources never auto-collect from a ground tap. Keep them in the world
// index for the nearest-action prompt, long press and secondary click.
const FieldPointer=(()=>{
 const menu=document.createElement('div');
 menu.id='fieldChoice';menu.hidden=true;menu.setAttribute('role','group');
 menu.setAttribute('aria-label','Field actions');
 menu.innerHTML='<button class="primary" id="fieldUse"></button><button id="fieldWalk">Walk here</button><button id="fieldCancel">Cancel</button>';
 document.body.appendChild(menu);
 const action=menu.firstChild,holdMs=440;
 let press=null,timer=0,choice=null,hover=null,mouse=null,hoverTime=0;
 const resource=q=>q.kind==='site'||q.kind==='tree';
 const idle=()=>!Survey.active()&&!paused&&!buildMode&&!panelOpen&&!RuinTactics.active();
 function targetName(q){
  if(q.kind==='tree')return 'Inspect '+q.label.toLowerCase();
  if(q.kind==='enemy')return 'Engage '+(q.role==='archer'?'bowman':ENEMY[q.type].name);
  if(q.kind==='loot')return 'Search '+(q.name||'cache');
  return q.label||q.name||buildingName(q.type)||'Interact'
 }
 function crosshair(e){
  const {sx,sy}=pointFromEvent(e),p=worldAt(sx,sy);
  const all=state.room?activeRoomTargets():clickCandidates().filter(q=>q.kind==='building'||q.kind==='settler'||knownPoint(q));
  let q=pick(sx,sy,all);
  // A door or chest must still be reachable where a glint overlaps it.
  let tap=q;
  if(q&&resource(q))tap=pick(sx,sy,all.filter(o=>!resource(o)));
  if(!q&&!state.room)tap=q=houseHit(sx,sy);
  return {p,q,tap,sx,sy,x:e.clientX,y:e.clientY,id:e.pointerId,room:state.room}
 }
 function clearPress(){clearTimeout(timer);press=null}
 function dismiss(){choice=null;menu.hidden=true;hover=mouse=null;clearPress()}
 function stop(){waypoints=[];pending=null;finishMovement()}
 function walk(p){
  if(!state.room||insideBounds(p.x,p.y))moveTo(p.x,p.y)
 }
 function use(q){
  if(state.room){seekInside(q);return}
  if(q.kind==='enemy'){
   const e=enemies.find(a=>a.id===q.id&&a.hp>0);
   if(e)moveToEnemy(e);
   return
  }
  approach(q)
 }
 function show(t){
  clearPress();
  if(!idle()||t.room!==state.room)return;
  stop();choice=t;
  action.hidden=!t.q;
  action.textContent=t.q?targetName(t.q):'';
  menu.hidden=false;
  const w=menu.offsetWidth,h=menu.offsetHeight;
  // Prefer an edge of the object, leaving the character and tool visible.
  const side=t.x+w+46<innerWidth?1:t.x>w+46?-1:0;
  const left=side>0?t.x+36:side<0?t.x-w-36:t.x-w/2;
  const top=side?t.y-h*.18:t.y-h>26?t.y-h-14:t.y+18;
  menu.style.left=clamp(left,9,innerWidth-w-9)+'px';
  menu.style.top=clamp(top,9,innerHeight-h-9)+'px';
  sfx('click')
 }
 menu.onclick=e=>{
  const t=choice;dismiss();
  if(!t||!idle()||t.room!==state.room)return;
  if(e.target===action&&t.q)use(t.q);
  else if(e.target.id==='fieldWalk')walk(t.p)
 };
 document.addEventListener('pointerdown',e=>{
  if(!menu.contains(e.target)&&e.target!==canvas)dismiss()
 },true);
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerdown',e=>{
  if(paused||panelOpen||Survey.active())return;
  e.preventDefault();
  if(e.isPrimary===false){clearPress();return}
  const wasOpen=choice;dismiss();
  if(wasOpen&&e.button!==2)return;
  const {sx,sy}=pointFromEvent(e),p=worldAt(sx,sy);
  if(RuinTactics.active()){if(e.button===0)RuinTactics.handleTap(sx,sy);return}
  if(buildMode){
   if(e.button!==0||houseInput(sx,sy,p)||forestInput(sx,sy,p))return;
   canvas.setPointerCapture(e.pointerId);pressed=true;dragStart={sx,sy};pointGhost(p);return
  }
  if(e.button===2||(e.ctrlKey&&e.button===0)){show(crosshair(e));return}
  if(e.button!==0)return;
  // Resolve the point against the camera at press time. Waiting for release
  // keeps a long press from also issuing a move or a gathering command.
  const t=press=crosshair(e);
  if(waypoints.length||pending)stop();
  canvas.setPointerCapture(e.pointerId);
  if(e.pointerType!=='mouse')timer=setTimeout(()=>{if(t===press)show(t)},holdMs)
 });
 canvas.addEventListener('pointermove',e=>{
  if(buildMode&&pressed){const {sx,sy}=pointFromEvent(e);pointGhost(worldAt(sx,sy));return}
  if(press&&e.pointerId===press.id){
    if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>13)clearPress();
    return
  }
  if(e.pointerType==='mouse'&&!choice&&!e.buttons&&idle())mouse=e
 });
 canvas.addEventListener('pointerleave',()=>{mouse=hover=null});
 canvas.addEventListener('pointerup',e=>{
   pressed=false;dragStart=null;
   if(!press||press.id!==e.pointerId)return;
   const t=press;clearPress();
   if(!idle()||t.room!==state.room||Math.hypot(t.x-e.clientX,t.y-e.clientY)>13)return;
   if(houseInput(t.sx,t.sy,t.p)||forestInput(t.sx,t.sy,t.p))return;
   if(t.tap)use(t.tap);else walk(t.p)
 });
 for(let end of ['pointercancel','lostpointercapture'])canvas.addEventListener(end,e=>{
   pressed=false;dragStart=null;
   if(press?.id===e.pointerId)clearPress()
 });
 for(const ev of ['blur','resize'])window.addEventListener(ev,dismiss);
 document.addEventListener('visibilitychange',dismiss);
 window.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&(choice||press||idle()&&(waypoints.length||pending))){
     dismiss();stop();e.preventDefault();e.stopImmediatePropagation()
   }else if(!menu.contains(e.target))dismiss()
 },true);
 function draw(){
   if(!idle()||choice&&choice.room!==state.room){if(choice||press||hover||mouse)dismiss();return}
   // Hover work is bounded, with no picking work for unattended touch devices.
   if(mouse&&Math.abs(visualTime-hoverTime)>.085){
     hover=crosshair(mouse);hoverTime=visualTime
   }
   const mark=choice?.q||hover?.q,goal=waypoints.at(-1);
   if(!mark&&!goal)return;
   ctx.save();
   if(goal){
     const a=screen(goal.x,goal.y),r=10+Math.sin(visualTime*5)*1.7;
     ctx.fillStyle='#e7c17344';ctx.strokeStyle='#ffe7a8';ctx.lineWidth=1;
     ctx.beginPath();ctx.moveTo(a.x-r,a.y);ctx.lineTo(a.x,a.y-r*.5);ctx.lineTo(a.x+r,a.y);ctx.lineTo(a.x,a.y+r*.5);ctx.closePath();ctx.fill();ctx.stroke()
   }
   if(mark){
     const a=screen(mark.x,mark.y);
     ctx.strokeStyle=mark.kind==='enemy'?'#ffa27c':'#ffdd99';ctx.lineWidth=1;
     ctx.beginPath();ctx.ellipse(a.x,a.y,13,6.5,0,0,Math.PI*2);ctx.stroke();
     if(!choice&&!goal&&(!canTouch(mark)||resource(mark))){
      const label=(resource(mark)?'Right click · ':'')+targetName(mark);
      ctx.font='bold 8px sans-serif';ctx.textAlign='center';
      const w=Math.min(166,ctx.measureText(label).width+12),x=clamp(a.x,w/2+3,viewport.w-w/2-3),y=clamp(a.y+10,4,viewport.h-18);
      box2(ctx,x-w*.5,y,w,14,'#111d2dee');box2(ctx,x-w*.5,y,w,1,'#d2b16d');
      ctx.fillStyle='#ffe3a9';ctx.fillText(label,x,y+10,w-6)
     }
   }
   ctx.restore()
 }
 return {draw,dismiss}
})();
function pointGhost(p){if(!buildMode||!dragGhost)return;dragGhost.x=Math.floor(p.x)+.5;dragGhost.y=Math.floor(p.y)+.5;FrontierCamp.check()}
window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;let k=e.key.toLowerCase();if(!paused&&RuinTactics.active()){if(!e.repeat)RuinTactics.key(k);e.preventDefault();return}if(['w','a','s','d','j','f',' ','arrowup','arrowdown','arrowleft','arrowright','e','q','i','m','b','r','c','escape'].includes(k))e.preventDefault();keys.add(k);if(e.repeat)return;if(paused){if(k==='enter')beginGame();return}if(k==='escape'){if(buildMode)finishBuild();else if(panelOpen)closePanel();else openJournal();return}if(k==='c'&&!panelOpen&&!buildMode)Recipes.open();if(k==='i')openInventory();if(k==='m')openMap();if(k==='b')openBuild();if(k==='e')interactNearest();if(k==='j')attack();if(k===' ')dodge();if(k==='q')heal()});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{keys.clear();save()});document.addEventListener('visibilitychange',()=>{if(document.hidden)save();frameTime=0;lastRenderTime=0;simAccumulator=0});
function loop(t){Soundscape.poll();let actual=frameTime?Math.max(0,(t-frameTime)/1000):1/60,dt=Math.min(.12,actual);frameTime=t;
 qualityWindow+=actual;frameSamples++;if(actual>.0265)slowSamples++;if(qualityWindow>=2){let ratio=slowSamples/Math.max(1,frameSamples);if(graphicsMode==='auto'){if(ratio>.37){adaptiveLite=true;fastWindows=0}else if(ratio<.10&&adaptiveLite){if(++fastWindows>=3){adaptiveLite=false;fastWindows=0}}else fastWindows=0}qualityWindow=0;frameSamples=0;slowSamples=0}
 simAccumulator=Math.min(.15,simAccumulator+dt);let steps=0;while(simAccumulator>=1/60&&steps++<7){update(1/60);simAccumulator-=1/60}
 if(graphicsMode!=='performance'||t-lastRenderTime>=32){let rd=lastRenderTime?Math.min(.12,(t-lastRenderTime)/1000):dt;drawWorld(rd);if(RuinTactics.active())RuinTactics.draw();FieldPointer.draw();lastRenderTime=t}
 hudT+=dt;saveT+=dt;if(hudT>.17){hudT=0;updateHud()}if(saveT>5){saveT=0;if(!paused)save()}requestAnimationFrame(loop)}

