/* One resident district, a ledger of changes for the others. Save keys are
   unique per journey. Copy v10 into a separate journal before writing. */
'use strict';
const OLD_BOOK='tenka.frontier.10.', BOOK='tenka.living.11.', originals=JSON.stringify(homes);
function emptyDistrict(){return {stains:[],woods:{},wildlife:null,buildings:[],homeRecords:{},roomDrops:[],harvest:{},seen:{},discovered:{},chestData:[],enemyData:[],dropData:[]}}
function brandNew(seed=Math.floor(1+Math.random()*999999)){
 return {...emptyDistrict(),version:11,traits:[],skills:{},origin:0,wounds:0,blood:1,seed,region:5,regions:{},marks:[],atlas:{},room:null,day:1,hour:8,night:false,weather:'clear',energy:100,food:100,water:3,
 gold:0,carriedGold:0,weapon:'knife',armor:'wraps',pack:'pack',bag:{pack:1,tent:1,bedroll:1,knife:1,flint:1,flask:1,ration:4,wraps:1},
 position:{x:10.35,y:32.4,hp:100,stamina:100},anchor:{x:10.35,y:32.4},hasKey:false,outing:true,outingTime:0,away:0,tripLoot:0,stats:{returns:0,deaths:0,kills:0,chests:0,nightReturns:0,totalGold:0,guardianKills:0},
 journal:['Kiri Hollow · I left the ferry road with four rice parcels and no coin.'],complete:false,sound:true,intro:true}
}
const regionFields=Object.keys(emptyDistrict());
function recordDistrict(){
 state.position={x:player.x,y:player.y,hp:Math.max(1,player.hp),stamina:player.stamina};
 state.chestData=allCoffers.map(c=>({id:c.id,items:c.items,hidden:c.hidden,counted:c.counted}));
 state.enemyData=allFoes.map(e=>({id:e.id,x:e.x,y:e.y,hp:e.hp,maxHp:e.maxHp}));
 state.dropData=drops.filter(d=>d.items.length).map(({id,x,y,items})=>({id,x,y,items}));
 state.sound=soundOn;
 state.regions[state.region]=Object.fromEntries(regionFields.map(k=>[k,state[k]]))
}
function save(){
 if(!booted||!SAVE)return;
 recordDistrict();
 let whole={...state,saved:Date.now()};
 for(const k of regionFields)delete whole[k];
 try{localStorage.setItem(SAVE,JSON.stringify(whole));storageWarning=false;return true}
 catch{if(!storageWarning)toast('Storage unavailable · use Export in your journal.',true);storageWarning=true;return false}
}
function readBooks(){
 const list=[];
 try{for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i);if(!key.startsWith(BOOK)&&!key.startsWith(OLD_BOOK))continue;
   try{let book=JSON.parse(localStorage.getItem(key));
    if(((book.version===10&&key.startsWith(OLD_BOOK))||(book.version===11&&key.startsWith(BOOK)))&&book.position&&book.bag&&book.regions[book.region]?.buildings&&districtMeta[book.region])list.push({book,key})
   }catch{}
 }}catch{}
 return list.sort((a,b)=>b.book.saved-a.book.saved)
}
function knownPoint(q){return !!state.seen[keyAt(Math.floor(q.x),Math.floor(q.y))]}
const routes=new Map();
function getTrails(id=state.region){
 if(routes.has(id))return routes.get(id);
 if(id>=16){let paths=wildTrails(id);routes.set(id,paths);return paths}
 let exits=id===5?[[21.5,4.5],[42.5,20.5],[20.5,38.5],[2.5,25.5]]:[[22.5,2.5],[43.5,20.5],[22.5,39.5],[2.5,20.5]];
 let list=[];
 for(let [i,[x,y]] of exits.entries()){
   if(![id>=4,id%4!==3,id<12,id%4!==0][i])continue;
   let to=id+[-4,1,4,-1][i],dir='NESW'[i];
   const link={'1-5':16,'5-1':16,'4-0':18,'0-4':18,'6-2':19,'2-6':19};
   to=link[id+'-'+to]??to;
   list.push({id:'post-'+id+'-'+to,type:'post',x,y,dir,kind:'trail',to,label:dir+' · '+districtMeta[to].name})
 }
 routes.set(id,list);return list
}
function arrangeHouses(){
 const library=JSON.parse(originals);
 for(let k in homes)delete homes[k];
 if(state.region===5)Object.assign(homes,library);
 else for(let spec of provinceHomes){
   let h=homes[spec.id]=Object.assign(library[spec.id],spec);
   h.exit.label='Leave for '+districtMeta[state.region].name;
   props.push({type:'home',x:h.x,y:h.y,home:h.id});
   let res=districtMeta[state.region].resource;
   const diary=['The mountain relay closed before the first snow.','The assay master stopped writing halfway through a weight.','Paper pressed with the white crane of the abbey.','A watch roster, the same two names on every line.','A debt to the sawyer, never collected.','','The flood marks on the doorframe reach my shoulder.','A torn strip of a once immense banner.','There is the soft smell of camphor in the lining.','A ferryman’s tally, paid in fish.','Cocoon prices, in a quick and practised hand.','A reed mat rolled tight against the damp.','An old waterline cuts the room in half.','A dried peel, curled like a sleeping fox.','The salt has eaten through the latch.','A prayer for a boat still out at sea.'][state.region];
   for(let [i,q] of h.props.filter(q=>q.label).entries()){
     q.clue=null;q.zone=diary;
     q.goods=i===0?{[res]:1,ration:1}:i===1?{cloth:1}:i===2?{coin:6+state.region}:i===3?{[['chart','iron','tea','repair','seed','jade','pot','fieldkit'][state.region%8]]:1}:{};
     if(h.owned){q.goods={};q.label=null}
   }
 }
 doors.length=0;
 for(let h of Object.values(homes))doors.push({id:h.id,kind:'door',x:h.x,y:h.y+2.5,label:'Enter '+h.name.replace(/^The /,'the ')})
}
function loadDistrict(id){
 state.region=id;
 Object.assign(state,emptyDistrict(),state.regions[id]||{});
 cameraLift=0;groundAtlas?.close?.();
 groundAtlas=null;cachedInterior=null;staticBuckets=null;campSilhouette='';screenLamps.length=0;campCordEnds.length=0;lastMovingGroup='';nearId=null;lastMapSignature='';lastSeason=null;
 revealX=revealY=Infinity;fogWorldCtx.globalCompositeOperation='source-over';fogWorldCtx.clearRect(0,0,fogWidth,fogHeight);fogWorldCtx.fillStyle='#11233885';fogWorldCtx.fillRect(0,0,fogWidth,fogHeight);
 if(id===5){
   provinceHomes=[];provinceSites=[];provinceRoads=[];provinceBridges=[];provinceFields=[];provinceRipples=[];
   arrangeHouses();makeWorld();createHollow();dressValley();
   for(let p of getTrails()){
     let t=tileAt(p.x,p.y);t.block=false;
     props=props.filter(q=>!q.tall||dist(q,p)>1.2)
   }
   for(let y=28;y<=30;y++)for(let x=10;x<=11;x++)tiles[y][x].owned=true
 }else{if(id>=16)makeWilds(id,state.seed);else makeProvince(id,state.seed);arrangeHouses()}
 props.push(...getTrails().map(q=>({...q})));
 wildFoes();initOuting();syncDusk();
 for(let k of Object.keys(state.seen)){let [x,y]=k.split(',').map(Number);stampExplored(x,y)}
 initForest();initFieldSites();syncResidences();initFauna();buildStaticIndex();updateLife(0);
}
function closestHome(){
 if(state.room)return null;
 return state.buildings.find(b=>b.name&&dist(b,player)<3.1)
}
function passMenu(p){
 warmDistrict(p.to);const m=districtMeta[p.to],time=journeyHours(p.to);
 panel(m.name,'Mountain roads · '+p.dir,'<p class="panel-lead">'+m.desc+'</p><div class="banner">'+time+' hours on foot · Arrive '+clockLabel((state.hour+time)%24)+'</div><p>'+((state.food<time*4||state.energy<time*5)?'Your pace will suffer. Consider resting or eating first.':'Your shelters and their contents stay here.')+'</p><button class="primary wide" onclick="crossTrail('+p.to+')">Take the road</button><button class="wide" onclick="closePanel()">Stay here</button>','road')
}
function journeyHours(id){if(id===17||state.region===17)return 0.5;return (id<4||id===11?6:4)+(state.energy<15?2:0)+(state.weather==='rain'?1:0)}
function crossTrail(id){
 let p=getTrails().find(q=>q.to===id);
 if(!p||state.room||!canTouch(p))return;
 let from=state.region,dest=getTrails(id).find(q=>q.to===from);
 sealCrossing();closePanel();save();advanceHours(journeyHours(id));recordDistrict();
 Object.assign(player,{x:dest.x,y:dest.y});state.anchor={x:dest.x,y:dest.y};
 loadDistrict(id);caveMix();practise("navigation",1);player.hp=Math.min(player.hp,maxHP());restoreHollow();
 if(state.atlas.destination===id)delete state.atlas.destination;
 note('Day '+state.day+' · '+districtMeta[id].name+'. '+districtMeta[id].desc);
 changeScene(null,player.x,player.y);toast(districtMeta[id].name+' · '+clockLabel());sfx('quest')
}
let allFoes=[],allCoffers=[];
function syncDusk(){
 allFoes=enemies;allCoffers=chests;refreshDusk()
}
function refreshDusk(){
 enemies=allFoes.filter(e=>!e.night||state.night);
 chests=allCoffers.filter(c=>!c.night||state.night)
}
function advanceHours(n,sleeping=false){
 let old=state.night,day=state.day;
 state.hour+=n;
 if(state.hour>=24){state.day+=Math.floor(state.hour/24);state.hour%=24}
 state.night=state.hour>=18||state.hour<6;
 if(day!==state.day||old!==state.night){
   const rain=state.region===11?.5:.23;
   let roll=rng(state.day,state.seed,state.night?7:19);
   state.weather=roll<rain?'rain':roll<rain+.26?'mist':'clear';
   if(old!==state.night){refreshDusk();for(let e of enemies)if(e.night)e.aggro=false;lastMapSignature=''}
 }
 state.food=Math.max(0,state.food-n*(sleeping?1.15:3.5)*(hasTrait("hungry")?1.38:1));
 if(!sleeping)state.energy=Math.max(0,state.energy-n*(3.25+(state.weather==='rain'&&!state.room?.8:0)+(state.food<10?1.8:0)));
}
function restFrontier(hours,quality=1){
 quality*=hasTrait("light")?.72:hasTrait("rested")?1.26:1;advanceHours(hours,true);if(hours>=6)state.wounds=0;state.energy=Math.min(100,state.energy+hours*11*quality);
 player.hp=Math.min(maxHP(),player.hp+hours*6*quality);player.stamina=100;
 if(!state.room&&walkable(player.x,player.y))state.anchor={x:player.x,y:player.y};
 toast('Day '+state.day+' · '+clockLabel()+' · '+Math.round(state.energy)+'% energy');save()
}
function clockLabel(hour=state.hour){
 const t=Math.floor((hour+1e-6)*60)%1440;
 return (hour>=18||hour<6?'Night ':'')+String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
}
function tickFrontier(dt){
 advanceHours(dt/(player.moving?15:45));state.away+=dt;
 if(!state.room&&campAt(player.x,player.y)&&state.away>12&&state.tripLoot){
   state.stats.returns++;if(state.night)state.stats.nightReturns++;state.away=state.tripLoot=0;save()
 }
}
function die(){
 let lost=Math.floor(state.gold*.18),items=lost?[{id:'coin',n:lost}]:[];
 state.wounds=0;state.gold-=lost;state.stats.deaths++;
 for(let id of Object.keys(state.bag))if(['trade','material'].includes(ITEMS[id].kind)){
    const n=Math.ceil(held(id)/2);items.push({id,n});spendItem(id,n)
 }
 if(items.length)drops.push({id:'drop-pack-'+Date.now(),x:player.x,y:player.y,name:'Lost goods',kind:'loot',items});
 finishMovement();player.hp=maxHP();player.stamina=100;advanceHours(6);
 for(let e of enemies){e.aggro=false;e.x=e.homeX;e.y=e.homeY;e.windup=0}
 Object.assign(player,state.anchor);restoreHollow();changeScene(null,player.x,player.y);note('Fell on the road.');toast(items.length?'Recovered · a bundle remains where you fell.':'Recovered six hours later.',true)
}
