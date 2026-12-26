/* The Strange Province • Traveller possessions, exchanges and entry */
'use strict';
const goods={
 knife:['Road knife',.45,4,'weapon','A short single edge. Fast enough if you stay close.','rusty'],
 pack:['Wicker backpack',1,12,'pack','A reed frame and hemp sash. Carries 24 kg.'],
 reinforced:['Reinforced pack',1.5,75,'pack','Iron clasps keep a 36 kg load steady.'],
 largepack:['Expedition pack',2.4,160,'pack','A padded hip belt bears up to 52 kg.'],
 flint:['Fire kit',.18,5,'kit','Strike a spark with a little dry cedar.','iron'],
 flask:['Bamboo flask',.65,6,'kit','Three drinks. Refill beside fresh water or a well.','elixir'],
 bedroll:['Straw bedroll',1,9,'kit','Keeps the damp out of a canvas tent.','cloth'],
 tent:['Canvas tent',3,22,'shelter','Pitch in a clearing. Leave up to 12 kg behind.'],
 stormtent:['Storm tent',4.5,55,'shelter','Oiled seams keep the rain out. Stores 28 kg.'],
 expedition:['Expedition tent',6,138,'shelter','A folding workbench and 50 kg of dry storage.'],
 fieldkit:['Trail chest',2.1,14,'kit','A dry place for 35 kg of supplies.'],
 pot:['Cooking pot',.8,12,'kit','Stew fish or rice with herbs over a campfire.'],
 repair:['Repair kit',.55,15,'kit','Iron fittings and oiled patches for better tents.','iron'],
 toolroll:['Folding workbench',3.8,43,'kit','Take your trade on the road.'],
 lantern:['Travelling lantern',.6,14,'kit','A small pool of amber in the blue hour.'],
 salt:['Sea salt',.4,13,'trade','Salt from the southern pans fetches a premium inland.','sack'],
 seed:['Rice seedlings',.25,9,'material','A green beginning for a kitchen garden.','herb'],
 fish:['River fish',.6,10,'food','Simmer with herbs or sell at a mountain post.','pearl'],
 ration:['Rice parcel',.35,6,'food','Half a day of food, wrapped in a bamboo leaf.','rice'],
 stew:['Camp stew',.55,17,'food','A dark broth that restores hunger, health and energy.','incense'],
 kilnseal:['Seal of the ninth firing',.28,165,'trade','A heron stamp in two clays. Stamped with a heron in flight. A unique treasure for a display or a valuable sale.'],
 woodbook:['Beams without nails',.32,58,'book','A shrine carpenter’s annotated joints. Read once to gain carpentry experience.'],
 chart:['Ferry chart',.1,22,'book','Read to mark three nearby leads in your atlas.','charm']
};
for(const [id,[name,weight,price,kind,lore]] of Object.entries(goods))ITEMS[id]={name,price,weight,kind,lore,rarity:price>=140?'epic':price>=80?'rare':price>=20?'uncommon':'common'};
Object.assign(ITEMS.knife,{damage:12,reach:1.48});
const baseWeights={timber:1.5,stone:1.85,iron:1.2,cloth:.4,coin:0,rice:.45,herb:.08,elixir:.2,tea:.2,wraps:.75,lamellar:4.8};
function itemWeight(id){return ITEMS[id]?.weight??baseWeights[id]??({weapon:1.25,armor:2,trade:.25}[ITEMS[id]?.kind]??.3)}
const kg=n=>Number(n.toFixed(2))+' kg';
const weightOf=obj=>Object.entries(obj).reduce((a,[id,n])=>a+itemWeight(id)*n,0);
function loadKg(){return weightOf(state.bag)}
function cap(){return ({pack:24,reinforced:36,largepack:52}[state.pack]||24)+(state.straps?4:0)+(hasTrait("strong")?7:hasTrait("weak")?-5:0)+(state.armor==="sashcoat"?5:0)}
function addCargo(id,n=1){
 if(id==='coin'){state.gold+=n;return n}
 if(!ITEMS[id]||!(n>0))return 0;
 const fit=Math.min(n,Math.floor((cap()-loadKg()+.00001)/itemWeight(id)));
 if(fit>0)addItem(state.bag,id,fit);return Math.max(0,fit)
}
function spendItem(id,n=1){if(held(id)<n||n<1)return false;addItem(state.bag,id,-n);return true}
function wearing(id){return [state.pack,state.weapon,state.armor,state.woodTool].includes(id)}
function freeCount(id){return Math.max(0,held(id)-(wearing(id)?1:0))}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function fieldHint(){
 if(state.room&&residenceHere())return homes[state.room].loft?'Tap stairs to return · Build to furnish':'Build to furnish or manage · Tap the mat to leave';
 if(state.room)return homes[state.room].owned?'Private home · leave by the red mat':'Search the furniture · Build to reclaim';
 if(state.food<=20)return 'Low food · eat from your pack';
 if(state.energy<=20)return 'Weary · rest under cover or drink from your flask';
 if(loadKg()>cap()-1)return 'Heavy pack · cache goods in a tent or chest';
 if(state.ruin.cave)return RuinAtlas.bearing()||'Return by the lamp · Map to retrace your steps';
 const pin=Recipes.tracked();if(pin)return pin;
 if(!state.ruin.cave&&!state.people13?.end?.sen&&state.people13?.tasks?.sen!=='aki'&&Visitors.targets().some(q=>q.id==='sen'&&dist(q,player)<4))return 'Speak to Sen · the baker';
 const near=RuinLand.closest(player.x,player.y,7);
 if(near?.id==='scout'&&!held('cedarbow')&&!state.discovered.bow)return 'Tap the bow case beside the lantern';
 if(held('cedarbow')&&state.weapon==='knife'&&!state.discovered.bow)return 'Inventory · equip the cedar war bow';
 if(near?.id==='works'&&!RuinHearth.joined()&&!enemies.some(e=>e.id.startsWith('raker')&&e.hp>0))return 'Open the freight box · help the injured joiner';
 if(RuinHearth.joined()&&!state.ruin.hearth.home&&!state.atlas.destination)return 'Build → Home · give Ren a place to work';
 if(inHollow()&&!state.atlas.destination)return 'Tap a door to enter · trade by the parasol';
 return RuinAtlas.bearing()||'Energy '+Math.round(state.energy)+'%  ·  Food '+Math.round(state.food)+'%'
}
function drawRoadProp(o){
 const p=screen(o.x,o.y);
 if(o.type==='vendor'){if(dist(o,player)<4)faceToward(o,player);drawHuman(o,'merchant',o.x,o.y);return true}
 let key=o.kit||(o.type==='post'?'post':o.type==='fire'&&held('pot')&&dist(o,player)<2?'pot':null);
 if(!key)return false;
 let fr=plateFrame('road_'+key);if(!fr)return false;
 let x=Math.round(p.x),y=Math.round(p.y);
 touchEarth(x,y,fr.w);ctx.drawImage(fr.art,x-fr.sx,y-fr.sy);
 if(key==='pot'){ctx.save();ctx.globalAlpha*=.9;flare(ctx,x,y-5,'fire',15,.72);ctx.restore()}
 return true
}
let books=[],stockAt=null,sortBy=0;
function startMenu(){
 paused=true;booted=false;caveMix();books=readBooks();
 const intro=document.querySelector('.intro');
 intro.querySelector('h2').textContent='The Strange Province';
 intro.querySelector('.intro-copy').textContent='“The baker would like to attend his own funeral.”';
 intro.querySelector('p:not(.intro-copy)').textContent='You carry a tent, a knife and four rice parcels. Look for Sen by the stone gate. Raise a Hearth Shrine on open ground, or follow the river road to the old weir.';
 intro.querySelector('footer').innerHTML='TENKA 13   ·   Local saves   ·   Gridwright art &amp; effects · Original score<br><a style="display:inline-block;padding:10px 5px;color:#ddc493" href="embers.html?v=12.1">Previous version · v12.1</a>';
 document.querySelector('.brand').title='TENKA · The Strange Province';
 intro.querySelector('.intro-keys').textContent=matchMedia('(pointer:coarse)').matches?'Tap to walk · Hold to gather · Tap a foe to engage':'WASD to move · E to interact · J to attack · 1–4 for gear';
 $('beginBtn').textContent=books.length?'Continue journey':'New Game';
 $('introCover').classList.remove('hidden');
 $('addBook')?.remove();
 $('beginBtn').insertAdjacentHTML('afterend','<div id="addBook">'+(books.length?'<select id="chooseBook" aria-label="Saved journeys">'+books.map(({book:b,key:bookKey},i)=>'<option value="'+i+'">'+(bookKey.startsWith(LEGACY_BOOK)?"Copy v12.1 · ":bookKey.startsWith(OLD_BOOK)?"Copy v12 · ":"")+'Day '+b.day+' · '+RuinLand.region(b.position.x,b.position.y).name+' · '+b.gold+'g · '+b.seed+'</option>').join('')+'</select><button class="wide" onclick="newJourney()">New Game · separate save</button>':'')+'<details><summary>World seed · optional</summary><input id="seedBox" inputmode="numeric" maxlength="6" placeholder="Random seed" aria-label="World seed"></details></div>')
}
function beginGame(){
 if(booted)return;
 const book=books[Number($('chooseBook')?.value||0)];
 if(!book)return newJourney();
 if(!book.key.startsWith(BOOK)){
   book.book.parentSlot=book.key;activate(book.book,newKey());
   if(!storageWarning)toast('Journey copied · original save preserved.');
 }else activate(book.book,book.key)
}
function newJourney(){
 if(booted)return;
 let seed=Number($('seedBox')?.value);
 showOrigin(Number.isInteger(seed)&&seed>=1&&seed<=999999?seed:undefined)
}
function activate(book,key){
 state=book;SAVE=key;resetCrossing();state.intro=false;soundOn=state.sound!==false;
 Object.assign(player,physicalPose(),state.position,{facing:{x:.7071,y:.7071},lastDX:.7071,lastDY:.7071,moving:false,action:'',cool:0,blockT:0,hitFlash:0,swing:0,dodgeT:0,blocking:false});
 panelOpen=false;floaters=[];artParticles=[];keys.clear();waypoints=[];pending=null;storageWarning=false;
 loadDistrict(state.region);
 cam.x=player.x;cam.y=player.y;restoreHollow();resize();reveal(true);
 paused=false;booted=true;$('introCover').classList.add('hidden');updateHud();save();startAmbient();caveMix();sfx('click')
}
function changeBook(){if(!save()&&!confirm('Autosave unavailable. Leave this journey anyway?'))return;closePanel();startMenu()}
// A single bearing back to a working home, or the closest camp. Never teleport.
function returnSite(){
 if(state.room||state.ruin.cave)return null;
 const list=state.buildings.filter(b=>['hearth13','cabin','deed','tent'].includes(b.type));
 return list.find(b=>b.type==='hearth13')||list.find(b=>b.id===state.ruin.hearth?.home)||list.sort((a,b)=>dist(player,a)-dist(player,b))[0]
}
function headHome(){
 const b=returnSite();if(!b)return;
 state.atlas.destination={property:b.id,x:b.x,y:b.y,name:b.name};
 lastMapSignature='';save();closePanel();toast('Homeward · '+(b.name||buildingName(b.type)))
}
function openJournal(play=true){
 if(paused||buildMode)return;if(play)sfx('click');
 panel('Road journal','Day '+state.day+' · '+clockLabel(),'<div class="banner">'+RuinLand.sites.filter(q=>state.discovered[q.id]).length+' landmarks · '+state.stats.chests+' caches · '+state.stats.kills+' victories</div><div class="frow"><button onclick="openMap()">Atlas</button>'+(returnSite()?'<button id="homeBearing" onclick="headHome()">Track home</button>':'')+'<button onclick="cycleGraphics()">Graphics · '+graphicsLabel()+'</button></div><div class="frow"><button onclick="Soundscape.settings()">Audio</button><button onclick="FieldView.help()">Display</button><button onclick="exportSave()">Export save</button><button onclick="changeBook()">New Game / Load</button></div>'+Town.journal()+Visitors.journal()+'<p class="note">World seed '+state.seed+' · '+(storageWarning?'Storage unavailable':'Saved on this device')+'</p><h3>Along the way</h3>'+state.journal.map(t=>'<p class="note">'+escapeHtml(t)+'</p>').join('')+(state.discovered.kiri?hollowJournal():'')+'<h3>Travelling</h3><p>Tap the land to walk or use WASD. Hold or right-click a glint or trunk to gather, or press E nearby. Tap a door to enter or a lamp to explore. Follow the road from the bow case across the bridge to Broken Weir. Maps can be read from your pack. Pack food, refill by the water and sleep to restore energy. The Build menu opens your tent, tools and home plans.</p><p>Assign your weapons and supplies in Inventory. Tap your weapon name or the highlighted slot to edit your belt. Use 1–4 to switch. Swapping costs 1 AP in combat. Tap a hostile or press J to engage. Spend your actions moving or striking. Guard before an enemy volley. E interacts, I opens your pack, B builds, C crafts and M opens the atlas.</p>','journal')
}
function ordered(obj){return Object.keys(obj).filter(k=>obj[k]>0).sort((a,b)=>sortBy===1?itemWeight(b)*obj[b]-itemWeight(a)*obj[a]:sortBy===2?ITEMS[b].price-ITEMS[a].price:ITEMS[a].kind.localeCompare(ITEMS[b].kind)||ITEMS[a].name.localeCompare(ITEMS[b].name))}
const act=(text,cmd,disabled=false)=>'<button '+(disabled?'disabled ':'')+'onclick="'+cmd+'">'+text+'</button>';
function openInventory(play=true){
 if(!inventorySafe())return;if(play)sfx('click');
 let html='<div class="banner">Energy '+Math.round(state.energy)+'% · Food '+Math.round(state.food)+'% · Water '+state.water+'/3</div><div class="frow">'+act('Sort · '+['Type','Weight','Price'][sortBy],'sortBy=(sortBy+1)%3;openInventory(false)')+act('Journal','openJournal()')+act('Craft','Recipes.open()')+'</div>';
 html+='<div class="frow">'+act('Character','characterSheet()')+act('Woodcraft','openForestry()',!!state.room)+'</div>';
 if(typeof RuinBelt!=='undefined')html+=RuinBelt.inventory();
 html+=RuinHearth.button()+RuinTactics.maintenance();
 html+=ordered(state.bag).map(id=>{
  const a=ITEMS[id],equipped=wearing(id);
  let cmd=equipped?'Worn':a.kind==='tool'?'Equip':id==='woodbook'?'Read':a.kind==='pack'?'Wear':a.kind==='armor'||a.kind==='weapon'?'Equip':['ration','rice','stew','bread'].includes(id)?'Eat':a.heal?'Heal':id==='chart'?'Read':id==='flask'?'Drink':['tent','stormtent','expedition','fieldkit','lantern','toolroll'].includes(id)&&!state.room?'Place':'';
  return '<div class="fitem">'+renderItem(id,held(id))+'<div class="fstack">'+(typeof RuinBelt!=='undefined'?RuinBelt.button(id):'')+(cmd?act(cmd,"useGood('"+id+"')",equipped):'')+(freeCount(id)&&id!=='relic'?act('Drop',"dropItem('"+id+"')"):'')+'</div></div>'
 }).join('');
 panel(ITEMS[state.pack].name,kg(loadKg())+' of '+kg(cap())+' · '+money(state.gold),html,'inventory')
}
function eatFood(id){
 if(!['ration','rice','stew','bread'].includes(id)||!held(id))return;
 let stew=id==='stew';spendItem(id);state.food=Math.min(100,state.food+(stew?80:42));state.energy=Math.min(100,state.energy+(stew?33:9));player.hp=Math.min(maxHP(),player.hp+(stew?26:4));animateActor('drink');sfx('heal')
}
function useGood(id){
 if(state.skirmish||!held(id))return;
 let a=ITEMS[id];
 if(a.kind==='tool')return equipLumber(id);
 if(id==='woodbook'){spendItem(id);practise('carpentry',9);sfx('unlock');save();characterSheet();return}
 if(['weapon','armor','pack'].includes(a.kind)){
   let old=state[a.kind];state[a.kind]=id;
   if(id==='cedarbow'){
    if(!state.discovered.bow&&!state.discovered.works&&(!state.atlas.destination||state.atlas.destination.id==='scout')){
     const q=RuinLand.sites.find(q=>q.id==='works');
     state.atlas.destination={id:q.id,x:q.x,y:q.y,name:q.name};toast('Broken Weir marked · follow the road over the river')
    }
    state.discovered.bow=true
   }
   if(loadKg()>cap()+.001){state[a.kind]=old;toast('Lighten your pack first.',true);return}
   sfx(a.kind==='weapon'?'draw':'equip',player)
 }else if(id==='flask'){
   if(!state.water){toast('Refill at a well or freshwater glint.');return}
   state.water--;state.energy=Math.min(100,state.energy+17);sfx('heal');animateActor('drink')
 }else if(id==='chart'){if(readChart())spendItem(id)}
 else if(a.heal)heal(id);
 else if(['rice','stew','ration','bread'].includes(id))eatFood(id);
 else{chooseBuild(id);return}
 save();if(panelType==='inventory')openInventory(false)
}
function dropItem(id){
 if(!freeCount(id)||id==='relic')return;
 let pool=state.room?state.roomDrops:drops;
 let old=pool.find(q=>(q.room||null)===state.room&&q.id.startsWith('drop-pack')&&dist(q,player)<.72);
 if(!old){old={id:'drop-pack-'+Date.now(),room:state.room,kind:'loot',name:'Trail bundle',items:[],x:player.x,y:player.y};pool.push(old)}
 let a=old.items.find(q=>q.id===id);if(a)a.n++;else old.items.push({id,n:1});
 spendItem(id);animateActor('pickup');save();openInventory(false)
}
function openStore(b,limit,tab=0){
 stockAt={b,limit,tab};let obj=tab?b.store:state.bag;
 let html='<div class="banner">Pack '+kg(loadKg())+' / '+cap()+' · Here '+kg(weightOf(b.store))+' / '+limit+'</div><div class="frow">'+act('Store goods','stockTab(0)',!tab)+act('Retrieve','stockTab(1)',tab)+act('Back','openCampObject(stockAt.b)')+'</div>';
 const rows=ordered(obj).filter(id=>tab||freeCount(id)>0).map(id=>{
   let n=tab?obj[id]:freeCount(id);
   return '<div class="fitem">'+renderItem(id,n)+'<div class="fstack">'+act(tab?'Take':'Store',"transfer('"+id+"',1)")+(n>1?act('All',"transfer('"+id+"',"+n+")"):'')+'</div></div>'
 });
 panel(b.name||buildingName(b.type),'Storage',html+(rows.join('')||'<p class="note">Nothing to transfer.</p>'),'store')
}
function stockTab(tab){openStore(stockAt.b,stockAt.limit,tab)}
function transfer(id,n){
 let {b,limit,tab}=stockAt;
 if(panelType!=='store'||(!state.buildings.includes(b)&&!(state.room&&homes[state.room]?.props.includes(b)&&b.kind==='furniture'&&canReachRoom(b))))return;
 if(tab){n=addCargo(id,Math.min(n,b.store[id]||0));if(n)addItem(b.store,id,-n)}
 else{
   n=Math.min(n,freeCount(id),Math.floor((limit-weightOf(b.store)+.00001)/itemWeight(id)));
   if(n>0){spendItem(id,n);addItem(b.store,id,n)}
 }
 if(n<=0)toast('No room for this item.',true);else sfx('loot');
 save();stockTab(tab)
}
function salePrice(id){
 let local=RuinLand.region(player.x,player.y).resource;
 let mult=id===local?.68:RuinLand.region(player.x,player.y).biome==='ridge'&&['salt','rice','fish'].includes(id)?1.55:RuinLand.region(player.x,player.y).biome==='coast'&&['iron','herb','stone'].includes(id)?1.44:1;
 return Math.max(1,Math.round(ITEMS[id].price*mult*(1+rankOf('trading')*.04)*(hasTrait('dealer')?1.18:1)*(hasBuild('stall')?1.1:1)))
}
function priceAt(id){return Math.ceil(Math.max(salePrice(id)*1.23,ITEMS[id].price*(RuinLand.region(player.x,player.y).resource===id?.87:1.23)))}
function openTrade(){tradingPartner=null;openMerchant()}
function openMerchant(play=true,mode=0){
 if(play)sfx('click');
 const m=RuinLand.region(player.x,player.y),stock=[...new Set([m.resource,'timber','stone','iron','wheat','ration','herb','cloth','seed','pot','repair','tent','fieldkit','lantern','reinforced','largepack','coat','ironblade','cedarbow','arrow','iron','stone','timber','lamellar'])];
 const sell=ordered(state.bag).filter(id=>freeCount(id)&&ITEMS[id].price&&id!=='relic');
 let html='<div class="banner">'+m.name+' · Local supply of '+ITEMS[m.resource].name.toLowerCase()+'</div><div class="frow">'+act('Sell goods','openMerchant(false,0)',!mode)+act('Buy supplies','openMerchant(false,1)',mode)+'</div>';
 if(mode)html+=stock.map(id=>renderItem(id,1,'onclick="buyItem(\''+id+'\')" '+(state.gold<priceAt(id)||loadKg()+itemWeight(id)>cap()?'disabled':''),'Buy '+money(priceAt(id)))).join('');
 else html+=sell.map(id=>renderItem(id,freeCount(id),'onclick="sellItem(\''+id+'\')"','Sell '+money(salePrice(id)))).join('')||'<p class="note">Your worn gear stays with you.</p>';
 panel(tradingPartner?.name||'Road market',money(state.gold)+' · '+kg(loadKg())+' / '+kg(cap()),html,'merchant')
}
function sellItem(id){
 if(panelType!=='merchant'||!freeCount(id)||!ITEMS[id].price)return;
 let price=salePrice(id);spendItem(id);state.gold+=price;state.stats.totalGold+=price;practise('trading');sfx('coin');save();openMerchant(false)
}
function buyItem(id){
 if(panelType!=='merchant'||state.gold<priceAt(id)||!addCargo(id))return;
 state.gold-=priceAt(id);sfx('coin');save();openMerchant(false,1)
}
const skin=document.createElement('style');
skin.textContent=`
.frow{display:flex;gap:6px;margin:10px 0}.frow button{flex:1;padding:9px 6px;min-height:44px}
.fitem{display:flex;align-items:center;border-bottom:1px solid #b8a16636;padding:7px 0;gap:7px}
#panel .fitem .item{flex:1;min-width:0;grid-template-columns:38px minmax(0,1fr);border:0;padding:6px 2px;margin:0;background:none}
.fstack{display:grid;gap:4px}.fstack button{min-width:63px;min-height:42px;padding:8px 6px}
#addBook select,#addBook input{display:block;margin:8px auto;background:#14233a;color:#efd5a2;border:1px solid #856e4d;padding:9px;width:100%;font:16px Georgia;user-select:text;-webkit-user-select:text}
#addBook summary{cursor:pointer;padding:9px 0;color:#c1cdd6;font-size:12px;letter-spacing:.6px}
#introCover .intro{max-height:94dvh;overflow:auto;pointer-events:auto}
#panelBody .item-art img{object-fit:contain}
@media (max-height:710px){#introCover .intro .intro-copy,#introCover .intro .intro-keys{display:none}}
`;document.head.append(skin);
paceControl();loadDistrict(5);cam.x=player.x;cam.y=player.y;resize();reveal(true);updateHud();startMenu();requestAnimationFrame(loop)
