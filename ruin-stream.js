/* Restore a bounded window from the exploration ledger. Unloading an anchor never
 * rerolls treasure or heals a guard. Keep actors by identity across overlapping windows. */
'use strict';
function resetCrossing(){surveyRevision=-1;packedSurvey=null}
function loadDistrict(){
 if(!state.seen)state.seen=decodeSurvey(state.survey);delete state.survey;
 const lib=JSON.parse(originals);
 RuinLand.init(state.seed);RuinPaint.reset();
 for(let k of Object.keys(homes))delete homes[k];doors.length=0;
 for(const spec of RuinLand.huts){
   let h=homes[spec.id]=Object.assign(JSON.parse(JSON.stringify(lib[spec.style])),spec);
   if(h.id!==spec.style){
    h.name=h.owned?'Merchant household':spec.style==='merchant'?'Abandoned counting house':'Tenant’s farmhouse';
    h.exit.label='Return to the road';
    let m=RuinLand.region(h.x,h.y);
    for(const [i,q] of h.props.filter(a=>a.label).entries()){
     q.clue=null;q.id=h.id+'-'+i;
     q.zone=['The shutters were nailed shut from within.','Someone kept provisions for the crossing.','The register stops at the Year of Ash.','A ferry toll, wrapped in paper.'][i%4];
     q.goods=i===0?{[m.resource]:2}:i===1?{ration:1}:i===2?{chart:1}:i===3?{coin:9}:i===4?{iron:1,cloth:1}:{};
     if(h.owned)q.label=null
    }
   }
   doors.push({kind:'door',id:h.id,x:h.x,y:h.y+2.5,label:'Enter '+h.name})
 }
 syncResidences();
 tracks=[];spray=[];scare=0;
 chests=[];enemies=[];drops=state.dropData.map(q=>({...q,kind:'loot'}));state.wildlife=[];
 revealX=revealY=Infinity;nearId=null;cachedInterior=null;lastMapSignature='';lastSeason=null;
 let here=homes[state.room]||player;
 streamHere(here,true,true);
 cameraLift=heightAt(here.x,here.y);
 RuinHearth.init();RuinTactics.reset()
}
function streamHere(pos,force=false,initial=false){
 const chunks=RuinLand.stream(pos,force);if(!chunks)return false;
 if(!initial)rememberLocal();
 const oldEnemies=new Map(enemies.map(q=>[q.id,q])),oldAnimals=new Map(state.wildlife.map(a=>[a.id,a]));
 props=[];chestSpecs=[];enemySpecs=[];state.wildlife=[];
 for(const c of chunks.values()){
   for(const o of c.out){
    if(o.type==='coffer')chestSpecs.push(o);
    else if(o.type==='bandit'||o.type==='boar'||o.type==='guardian')enemySpecs.push(o);
    else props.push(o)
   }
   for(const q of c.fauna)if(!tileAt(q.x,q.y).block)state.wildlife.push(oldAnimals.get(q.id)||{...physicalPose(),...q,rest:1,home:q,step:0,rethink:0,track:0})
 }
 initOuting();
 for(let i=0;i<enemies.length;i++)enemies[i]=oldEnemies.get(enemies[i].id)||enemies[i];
 for(let c of chests)c.counted=!!state.chestData.find(q=>q.id===c.id)?.counted;
 campSilhouette='';buildStaticIndex();initFieldSites();initForest();
 return true
}
function frontierStep(){
 if(state.room)return;
 streamHere(player);
 let q=RuinLand.closest(player.x,player.y,6.5);
 if(q&&!state.discovered[q.id]){
   state.discovered[q.id]=true;practise('navigation',2);
   note('Day '+state.day+' · '+q.name+'. '+q.desc+'.');
   toast(q.name+' · '+q.desc);sfx('quest');save()
 }
}
function ruinTargets(){return state.room?[]:[...RuinHearth.targets(),...RuinLand.portals.filter(q=>dist(q,player)<9)]}
function traverseAdit(q){
 if(!canTouch(q)||RuinTactics.active())return;
 state.ruin.cave=q.out?null:q.id.slice(3);
 const to=q.out?{x:q.to.x,y:q.to.y+.5}:q.to;
 finishMovement();streamHere(to,true);changeScene(null,to.x,to.y);cameraLift=heightAt(to.x,to.y);caveMix();
 toast(q.out?'Daylight':'Buried line · follow the split in the rock');sfx('quest')
}
function inHollow(){return !state.room&&Math.hypot(player.x-549,player.y-576)<11}
function houseStep(x,y){return 0}
function drawHouse(o,p){
 const h=homes[o.home],u=player.x-o.x,v=player.y-o.y;
 if(u+v<.35&&u+v>-13&&Math.abs(u-v)<5)ctx.globalAlpha=.22+.78*clamp((Math.abs(u-v)*22-64)/42,0,1);
 drawHamletArt(ctx,h.style,p.x,p.y,1,{night:state.night,snow:valleySeason()==='winter',open:Math.hypot(u,v-2.35)<1.46});
 ctx.globalAlpha=1
}
function heightAt(x,y){return RuinLand.height(x,y)}

let caveBed;
function playField(k,x=player.x,y=player.y){
 if(k==='chop'||k==='fall')scare=1.65;
 if(!soundOn||!booted)return;
 const volume=.77*clamp(1-Math.hypot(player.x-x,player.y-y)/10,0,1);
 if(!volume)return;
 const a=new Audio('living/fx/'+k+'.mp3');a.volume=volume;a.play()?.catch(()=>{})
}
function caveMix(){
 if(state.ruin.cave&&soundOn&&booted){
  ambient?.pause();
  if(!caveBed){caveBed=new Audio('living/fx/cave.mp3');caveBed.loop=true;caveBed.volume=.39}
  caveBed.play()?.catch(()=>{});
 }else{caveBed?.pause();if(soundOn&&booted)startAmbient()}
}
function kilnDark(p){
 const radius=held('lantern')?208:106;
 ctx.save();
 const g=ctx.createRadialGradient(p.x,p.y-12,14,p.x,p.y-12,radius);
 g.addColorStop(0,held('lantern')?'#faac452c':'#617f901a');g.addColorStop(.47,'#07192944');g.addColorStop(1,'#030914db');
 ctx.fillStyle=g;ctx.fillRect(0,0,viewport.w,viewport.h);ctx.restore();
}
