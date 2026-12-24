/* Prepare immutable terrain off-thread. Mutable props and actors stay on the main
   thread. Two plates at most, with the active plate owned by drawWorld. */
'use strict';
const prepared=new Map(),pendingPlates=new Set(),plateStats={hits:0,miss:0,fail:''};
let painter=null,trailLock=true,roadPoll=0;
function resetCrossing(){trailLock=true;roadPoll=0}
function sealCrossing(){trailLock=true;roadPoll=.22}
function warmDistrict(id){
 if(id===5||!districtMeta[id]||id===state.region||plateStats.fail||!window.Worker||!window.OffscreenCanvas)return;
 let k=id+'/'+state.seed;
 if(prepared.has(k)||pendingPlates.has(k)||pendingPlates.size>=2)return;
 try{
  if(!painter){
   painter=new Worker('living-worker.js?v=11');
   painter.onmessage=({data:d})=>{
    const key=d.id+'/'+d.seed;pendingPlates.delete(key);
    if(d.seed!==state.seed||d.id===state.region){d.canvas.close();return}
    while(prepared.size>=2){let k=prepared.keys().next().value;prepared.get(k).canvas.close();prepared.delete(k)}
    prepared.set(key,d)
   };
   painter.onerror=e=>{plateStats.fail=e.message||'fallback';pendingPlates.clear();painter.terminate();painter=null;e.preventDefault()}
  }
  pendingPlates.add(k);painter.postMessage({id,seed:state.seed})
 }catch(e){plateStats.fail=e.message}
}
function preparedGround(id){
 let key=id+'/'+state.seed,ready=prepared.get(key);
 if(ready){prepared.delete(key);plateStats.hits++}else plateStats.miss++;
 return ready
}
function frontierStep(dt){
 if(state.room)return;
 roadPoll-=dt;if(roadPoll>0)return;roadPoll=.09;
 let p=null,d=Infinity;
 for(let q of getTrails()){let a=dist(q,player);if(a<d){p=q;d=a}}
 if(d>1.8)trailLock=false;
 if(d<10&&(!plateStats.fail))warmDistrict(p.to);
 if(d<.78&&!trailLock&&player.moving&&keys.size&&!pending&&!waypoints.length&&
  ({N:-player.lastDY,S:player.lastDY,W:-player.lastDX,E:player.lastDX})[p.dir]>.4&&canTouch(p)){
   crossTrail(p.to);return true
 }
}
let caveBed;
function playField(k,x=player.x,y=player.y){
 if(k==='chop'||k==='fall')scare=1.65;
 if(!soundOn||!booted)return;
 const volume=.77*clamp(1-Math.hypot(player.x-x,player.y-y)/10,0,1);
 if(!volume)return;
 const a=new Audio('living/fx/'+k+'.mp3');a.volume=volume;a.play()?.catch(()=>{})
}
function caveMix(){
 if(state.region===17&&soundOn&&booted){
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
 ctx.fillStyle=g;ctx.fillRect(0,0,viewport.w,viewport.h);ctx.restore();wildLamplight()
}
