const OLD_BOOK='tenka.ruin.12.',LEGACY_BOOK='tenka.embers.12-1.',BOOK='tenka.province.13.', originals=JSON.stringify(homes);
function emptyDistrict(){return {stains:[],woods:{},wildlife:null,buildings:[],homeRecords:{},roomDrops:[],harvest:{},seen:{},discovered:{},chestData:[],enemyData:[],dropData:[]}}
function brandNew(seed=Math.floor(1+Math.random()*999999)){
 return {...emptyDistrict(),version:12,ruin:{generator:1,rescue:{x:621.5,y:576.5},rumours:['scout','works'],cave:null,markets:{}},traits:[],skills:{},origin:0,wounds:0,blood:1,seed,region:5,regions:{},marks:[],atlas:{destination:{x:574.5,y:577.5,id:'scout',name:'Scout’s rest'}},room:null,day:1,hour:8,night:false,weather:'clear',energy:100,food:100,water:3,
 gold:0,carriedGold:0,weapon:'knife',armor:'wraps',pack:'pack',bag:{pack:1,tent:1,bedroll:1,knife:1,flint:1,flask:1,ration:4,wraps:1},
 position:{x:562.5,y:578.5,hp:100,stamina:100},anchor:{x:562.5,y:578.5},hasKey:false,outing:true,outingTime:0,away:0,tripLoot:0,stats:{returns:0,deaths:0,kills:0,chests:0,nightReturns:0,totalGold:0,guardianKills:0},
 journal:['The ferry stopped running three centuries ago. Someone has marked a scout’s case and the Broken Weir on my map.'],complete:false,sound:true,intro:true}
}

// Pack explored coordinates as row runs. Neither untouched ground nor cached
// frames are serialised. v11 continues from its original page and key.
function encodeSurvey(seen){
 const rows={};for(let k in seen){let i=k.indexOf(',');(rows[k.slice(i+1)]??=[]).push(+k.slice(0,i))}
 const out=[];for(let y in rows){
  let a=rows[y].sort((a,b)=>a-b),start=a[0],last=start;
  for(let x of a.slice(1)){if(x!==last+1){out.push(+y,start,last);start=x}last=x}
  out.push(+y,start,last)
 }return out
}
function decodeSurvey(runs){
 const seen={};for(let i=0;i<runs.length;i+=3)for(let x=runs[i+1];x<=runs[i+2];x++)seen[keyAt(x,runs[i])]=1;return seen
}
let surveyRevision=-1,packedSurvey=null;
function rememberLocal(){
 const boxes=new Map(state.chestData.map(o=>[o.id,o])),foes=new Map(state.enemyData.map(o=>[o.id,o]));
 for(const {id,items,hidden,counted} of chests)boxes.set(id,{id,items,hidden,counted});
 for(const {id,x,y,hp,maxHp} of enemies)foes.set(id,{id,x,y,hp,maxHp});
 state.chestData=[...boxes.values()];state.enemyData=[...foes.values()];
 state.dropData=drops.filter(d=>d.items.length).map(({id,x,y,items,name})=>({id,x,y,items,name}))
}
function save(){
 if(!booted||!SAVE)return;
 RuinHearth.sync();Town.sync();rememberLocal();
 state.position={x:player.x,y:player.y,hp:Math.max(1,player.hp),stamina:player.stamina};state.sound=soundOn;
 if(surveyRevision!==explorationRevision||!packedSurvey){packedSurvey=encodeSurvey(state.seen);surveyRevision=explorationRevision}
 try{
  localStorage.setItem(SAVE,JSON.stringify({...state,seen:undefined,survey:packedSurvey,wildlife:undefined,saved:Date.now()}));
  storageWarning=false;return true
 }catch{if(!storageWarning)toast('Storage full · export your journey from the journal.',true);storageWarning=true;return false}
}
function readBooks(){
 const list=[];
 try{for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i);if(!key.startsWith(BOOK)&&!key.startsWith(LEGACY_BOOK)&&!key.startsWith(OLD_BOOK))continue;
   try{const book=JSON.parse(localStorage.getItem(key));
    if(book?.version===12&&book.ruin?.generator===1&&book.position&&book.bag&&book.survey)list.push({book,key})
   }catch{}
 }}catch{}
 const copies=new Set(list.map(({book})=>book.parentSlot).filter(Boolean));
 return list.filter(({key})=>!copies.has(key)).sort((a,b)=>Number(b.key.startsWith(BOOK))-Number(a.key.startsWith(BOOK))||b.book.saved-a.book.saved)
}
function knownPoint(q){return !!state.seen[keyAt(Math.floor(q.x),Math.floor(q.y))]}
function getTrails(){return []}
function closestHome(){if(!state.room)return state.buildings.find(b=>b.name&&dist(b,player)<3.1)}
function refreshDusk(){}
function advanceHours(n,sleeping=false){
 let old=state.night,day=state.day;
 state.hour+=n;
 if(state.hour>=24){state.day+=Math.floor(state.hour/24);state.hour%=24}
 state.night=state.hour>=18||state.hour<6;
 if(day!==state.day||old!==state.night){
   const rain=state.region===11?.5:.23;
   let roll=rng(state.day,state.seed,state.night?7:19);
   state.weather=roll<rain?'rain':roll<rain+.26?'mist':'clear';
   if(old!==state.night){for(let e of enemies)if(e.night)e.aggro=false;lastMapSignature=''}
 }
 state.food=Math.max(0,state.food-n*(sleeping?1.15:3.5)*(hasTrait("hungry")?1.38:1));
 if(!sleeping)state.energy=Math.max(0,state.energy-n*(3.25+(state.weather==='rain'&&!state.room?.8:0)+(state.food<10?1.8:0))); if(n>.01)RuinHearth.sync();if(n>.01||Math.floor(state.hour*2)!==Math.floor((state.hour-n)*2))Town.sync();
}
function restFrontier(hours,quality=1){
 quality*=hasTrait("light")?.72:hasTrait("rested")?1.26:1;advanceHours(hours,true);if(hours>=6)state.wounds=0;state.energy=Math.min(100,state.energy+hours*11*quality);
 player.hp=Math.min(maxHP(),player.hp+hours*6*quality);player.stamina=100;
 if(!state.room&&!state.ruin.cave&&walkable(player.x,player.y))state.anchor={x:player.x,y:player.y};
 if(state.room){
   const h=homes[state.room],d=h?.door||doors.find(q=>q.id===state.room);
   if(d&&Number.isFinite(d.x)&&Number.isFinite(d.y))state.anchor={x:d.x,y:d.y}
 }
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
 Object.assign(player,state.anchor);state.ruin.cave=null;streamHere(player,true);caveMix();restoreHollow();changeScene(null,player.x,player.y);note('Fell on the road.');toast(items.length?'Recovered · a bundle remains where you fell.':'Recovered six hours later.',true)
}
