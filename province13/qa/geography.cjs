/* Run node province13/qa/geography.cjs. No server, DOM, dependency, or local save required.
   Test terrain reachability independently of combat and route length caps. */
'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f.startsWith('ruin-')?'..':'../..',f+'.js'),'utf8');
function part(f,start,end){
 const s=read(f),i=s.indexOf(start),j=s.indexOf(end,i);
 assert(i>=0&&j>i,'Missing runtime boundary '+f+' '+start);
 return s.slice(i,j)
}
// Run the shipping generator, streaming and persistence routines. Rendering, sound
// and interactive picking indices are deliberately outside this geometry test.
const game=new Function([
 "'use strict';let state,props,chestSpecs,enemySpecs,chests,enemies,drops,campSilhouette;",
 "function buildStaticIndex(){} function initFieldSites(){} function initForest(){}",
 part('ruin-world','const W=','const CAMP='),
 read('ruin-land'),
 part('ruin-state','function emptyDistrict(','function save('),
 part('ruin-world','function tileAt(','const canvas='),
 part('living-house','function walkHouse(','function drawResidence('),
 part('living-wilds','function wildWalk(','let wildFalls'),
 part('ruin-core','const ENEMY=','let state='),
 part('living-fauna','ENEMY.boar=','ITEMS.tusk='),
 part('ruin-core','function physicalPose(','function lookAlong('),
 part('ruin-core','function chestLoot(','function nearbyStationPose('),
 part('ruin-core','const campFootprints=','function approach('),
 part('ruin-stream','function streamHere(','function frontierStep('),
 `return {W,H,RuinLand,walkable,canTouch,pathfind,encodeSurvey,decodeSurvey,
 init(seed){state=brandNew(seed);state.wildlife=[];chests=[];enemies=[];drops=[];RuinLand.init(seed);return state},
 load(p,initial=false){streamHere(p,true,initial);return {chests,enemies,props}}}`
].join('\n'))();
const {W,H,RuinLand:land,walkable,canTouch}=game;
const seeds=[1,999999,4217,22042,...Array.from({length:32},(_,i)=>((i+1)*618037)%999999+1)];
const cell=q=>Math.floor(q.x)+W*Math.floor(q.y);
const marks=new Uint8Array(W*H),queue=new Int32Array(W*H),directions=[1,-1,W,-W];
const report={seeds:seeds.length,mainSites:0,doorsteps:0,caves:0,openingBridgeCrossings:0,longestOpeningRoute:0,streamRoundTrips:0};
const failures=[];
function check(ok,seed,label){
 if(!ok){const msg='Seed '+seed+' · '+label;failures.push(msg);console.error(msg)}
}
// Positive proof is a chain of cardinally adjacent free tile centres, valid
// clearance for the 0.13 radius on a new world without placed buildings.
// Visit roads and site approaches first, then try overland approaches as needed.
function survey(start){
 marks.fill(0);
 let head=0,tail=0,bridge=false;
 function visit(i){
  if(marks[i])return;
  marks[i]=1;
  const x=i%W,y=(i/W)|0,t=land.sample(x,y);
  if(t.block||!(t.road||land.closest(x+.5,y+.5,11)))return;
  if(t.kind==='bridge'&&x>580&&x<600&&Math.abs(y-578)<12)bridge=true;
  marks[i]=2;queue[tail++]=i
 }
 visit(cell(start));
 while(head<tail){
  const i=queue[head++];
  for(let d of directions)visit(i+d)
 }
 return bridge
}
// A blocked road need not be a dead end. Search from the destination through
// any traversable ground until it connects to the established network.
function reached(q){
 const begin=cell(q);
 if(marks[begin]===2)return true;
 if(!walkable(q.x,q.y))return false;
 let h=0,t=1;queue[0]=begin;marks[begin]=3;
 while(h<t&&t<60000){
  const i=queue[h++];
  for(let d of directions){
   const n=i+d;
   if(marks[n]===2){for(let j=0;j<t;j++)marks[queue[j]]=2;return true}
   if(marks[n]===3)continue;
   if(!land.sample(n%W,(n/W)|0).block){marks[n]=3;queue[t++]=n}
  }
 }
 for(let j=0;j<t;j++)marks[queue[j]]=1;
 return false
}
function underground(start){
 const points=new Set([cell(start)]);
 for(const i of points){
  for(let d of directions){
   const n=i+d;
   if(!points.has(n)&&walkable(n%W+.5,((n/W)|0)+.5))points.add(n)
  }
 }
 return points
}
const important=['kiri','scout','works','shaft','lantern','lock','tide','quay','tea','red','forge','drain','drum','dune'];
function run(seed){
 const s=game.init(seed),start=s.position,site=id=>land.sites.find(q=>q.id===id);
 const catalogue=JSON.stringify(land.sites);
 const test=(ok,msg)=>check(ok,seed,msg);
 const touch=(q,p=q)=>walkable(p.x,p.y)&&reached(p)&&canTouch(q,p);
 const stocked=(q,id,n)=>q.items.some(a=>a.id===id&&a.n>=n);
 const opening=game.load(start,true);
 test(walkable(start.x,start.y),'blocked spawn');
 test(survey(start),'missing bridge');
 let from=start,total=0;
 for(const id of ['scout','works','shaft']){
  const to=site(id),route=game.pathfind(from,to);
  test(route.length&&cell(route.at(-1))===cell(to),'A* endpoint '+id);
  if(id==='works')test(route.some(p=>land.tile(p.x,p.y).kind==='bridge'),'A* route bypassed bridge');
  for(const step of route){
   test(walkable(step.x,step.y)&&walkable((from.x+step.x)*.5,(from.y+step.y)*.5),'A* blocked step to '+id);
   from=step
  }
  total+=route.length;
 }
 report.longestOpeningRoute=Math.max(report.longestOpeningRoute,total);
 report.openingBridgeCrossings++;
 for(const id of important){
  const q=site(id);
  test(q&&walkable(q.x,q.y)&&reached(q),'unreached named site '+id);
  report.mainSites++;
  s.seen[Math.floor(q.x)+','+Math.floor(q.y)]=1
 }
 for(const id of ['farmhouse','merchant','inn']){
  const h=land.huts.find(q=>q.id===id),door={kind:'door',id,x:h.x,y:h.y+2.5};
  test(walkable(door.x,door.y)&&touch(door,{x:h.x,y:h.y+3}),'blocked door '+id);
  report.doorsteps++
 }
 const bow=opening.chests.find(q=>q.id==='scout-pack');
 test(bow&&touch(bow)&&stocked(bow,'cedarbow',1)&&stocked(bow,'arrow',8),'Scout’s rest bow');
 bow.items=[];bow.counted=true;
 const tree=opening.props.find(q=>q.woodId);
 const t=land.tile(tree.x,tree.y),snapshot={...t};
 test(t.tree&&t.block,'initial solid tree');s.woods[tree.woodId]={empty:true};
 const yard=game.load(site('works')),ark=yard.chests.find(q=>q.id==='iron-ark');
 test(ark&&touch(ark)&&stocked(ark,'iron',2)&&stocked(ark,'cloth',2),'freight box');
 test(touch({...s.ruin.rescue,kind:'settler'}),'Ren');
 for(const id of ['raker1','raker2']){
  const enemy=yard.enemies.find(e=>e.id===id);
  test(enemy&&reached(enemy)&&walkable(enemy.x,enemy.y),id);
  enemy.hp=0
 }
 ark.items=ark.items.filter(q=>q.id==='chart');
 for(const p of land.portals.filter(q=>!q.out)){
  const id=p.id.slice(3);
  test(touch(p),'portal '+id);
  const inside=game.load(p.to),seen=underground(p.to);
  const exit=land.portals.find(q=>q.id==='out-'+id);
  test(exit&&cell(exit)===cell(p.to)&&walkable(exit.x,exit.y)&&cell(exit.to)===cell(p)&&walkable(p.x,p.y+.5),'exit '+id);
  for(const key of ({millrace:['rice-ticket','sluice-altar'],queue:['brass-ticket','counterweight']})[id]||['box-'+id,'spool-'+id]){
   const c=inside.chests.find(q=>q.id===key);
   test(c&&seen.has(cell(c))&&canTouch(c,c),'cave chest '+key);
   if(c.id==='spool-shaft')test(stocked(c,'matchlock',1)&&stocked(c,'shot',4),'Cinder Shaft firearm')
  }
  report.caves++
 }
 test(![...land.chunks.values()].some(c=>c.tiles.includes(t)),'spawn chunk retained');
 const back=game.load(start),stump=land.tile(tree.x,tree.y),case2=back.chests.find(q=>q.id===bow.id);
 test(stump!==t&&stump.tree&&!stump.block,'cleared tree state on return');
 assert.deepEqual({...stump,block:true},snapshot);
 test(case2&&case2.counted&&!case2.items.length,'bow case refilled on return');
 const revisit=game.load(site('works')),ark2=revisit.chests.find(c=>c.id===ark.id);
 test(ark2?.items.length===1&&ark2.items[0].id==='chart','partial box state on return');
 test(revisit.enemies.filter(q=>q.id.startsWith('raker')&&q.hp===0).length===2,'guards respawned');
 const packed=JSON.stringify(game.encodeSurvey(s.seen));
 assert.deepEqual(game.decodeSurvey(JSON.parse(packed)),s.seen);
 land.init(seed);test(JSON.stringify(land.sites)===catalogue,'site layout changed');
 report.streamRoundTrips++
}
for(const seed of seeds)run(seed);
report.peakChunks=land.stats.peak;
assert(report.peakChunks<=25);
console.log(JSON.stringify({...report,failures:failures.length}));
if(failures.length)process.exitCode=1
