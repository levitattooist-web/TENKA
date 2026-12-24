/* Kiri Hollow. Buildings use an outdoor anchor and a walkable cutaway on the same 2:1 axes.
   Store only changed contents, open screens, clues and drops. All decor is authored here. */
// 44x22 projected floor diamonds in this cutaway. A 1.70m figure projects to
// 49px and clears the 56px sliding screens. Keep this in sync with the shared rig.
const ROOM_PPM=29;
let cachedInterior=null;
const homes={
  farmhouse:{name:'The reed cutter’s house',x:6.5,y:20,accent:'#758656',partition:7,opening:5,
    objects:[
      ['cabinet',2,2,'Winter cupboard','Two bowls, one chipped. A twist of rice straw keeps the doors shut.',{rice:2,herb:1}],
      ['stove',4,2,'Cold hearth','A crayfish shell lies in the ash. The last pot boiled dry.',{}],
      ['basket',5,2],['lamp',6,2],['jar',2,3],['table',4,5,'Folded letter','“Hana, the boat never came. I left three lamps in the inn as we agreed. Hide the sling pattern under the torn mat until we get back.”',{},'letter'],
      ['stool',4,6],['sacks',2,7,'Seed sacks','Wet through. Only the linen wrapping survived.',{cloth:1}],
      ['woodpile',2,8],['shelf',9,2,'Tool shelf','The adze is still sharp. A piece of worked iron lies beneath it.',{iron:1}],
      ['screen',10,3],['bedding',10,5,'Child’s quilt','A reed boat in the folds, no longer than a thumb.',{}],
      ['trunk',10,7,'Wicker trunk','Dried tea and a comb with a tooth missing.',{tea:1,comb:1}],['lamp',8,8],['bucket',5,9]
    ]},
  merchant:{name:'The toll keeper’s house',x:12.5,y:14,accent:'#536773',partition:8,opening:6,
    objects:[
      ['shelf',2,2,'Accounts shelf','“Passage cancelled on the sixth day. River too low.” Below, a different hand has entered three fares on the seventh. A sketch shows the inn’s far room, beside the blue jar.',{ink:1},'ledger'],
      ['cabinet',4,2,'Lacquer drawers','A drawer has been prised open. Several coppers lie in its runner.',{coin:9}],
      ['lamp',5,2],['screen',2,4],['table',4,5,'Counting table','There are tide marks on the legs, well above the last recorded flood.',{copper:1}],
      ['stool',3,5],['basket',2,7],['screen',6,3],['sacks',7,2],['trunk',7,8,'Porter’s box','A cargo label reads “West bank, no return”.',{timber:1}],['sacks',2,8,'Broker’s bundles','Empty silk wrappers, bleached to the colour of bone.',{}],
      ['chest',9,2,'Brass-bound coffer','A muslin pouch sewn shut with red thread.',{silk:1,coin:14}],['jar',10,2],
      ['shelf',11,4,'Delivery shelf','A roll of linen bears the stamp of a ferry with no oars.',{cloth:2}],
      ['bedding',9,5],['lamp',11,6],['trunk',10,8,'Travelling case','Only a small bottle remains in its fitted case.',{elixir:1}],['jar',9,9]
    ]},
  inn:{name:'Inn of Three Lamps',x:4.5,y:12,accent:'#994c3d',partition:7,opening:4,
    objects:[
      ['stove',2,2,'Iron kettle','A ring of white salt inside. The sea is many days away.',{}],['basket',3,2],['shelf',5,2,'Tea shelf','An unbroken clay pot still holds the scent of roasted leaves.',{tea:1}],
      ['lamp',6,2],['table',3,4,'Guest book','Three names. Beside each, the same ink drawing of a boat with no oars. The final page has been cut away.',{},'book'],
      ['stool',4,4],['table',5,7,'Supper table','Three pairs of chopsticks lie across untouched bowls.',{rice:1}],['stool',4,7],
      ['lamp',2,6],['lamp',5,8],['cabinet',2,8,'Serving cabinet','The smell of cedar clings to the drawers.',{timber:2}],
      ['screen',9,2],['bedding',10,3,'Unmade bed','A heavy pillow stuffed with husks. Nothing inside.',{}],
      ['bedding',10,5],['jar',11,7,'Blue water jar','The floor creaks at the edge of the worn mat.',{}],
      ['mat',10,7,'Frayed tatami','A hairline seam crosses the weave. Two small pegs hold the board in place.',{},'cache'],
      ['trunk',9,9,'Pilgrim’s trunk','A red cord and a small sachet for the journey.',{herb:1,cloth:1}]
    ]}
};
const doors=Object.entries(homes).map(([id,h])=>({id,kind:'door',x:h.x,y:h.y+2.5,label:'Enter '+h.name.replace(/^The /,'the ')}));
for(const [id,h] of Object.entries(homes)){
 h.id=id;
 const farm=id==='farmhouse',merchant=id==='merchant';
 h.decor=[];
 // Keep physical dressing on the same depth plane as searched furniture.
 // Loose pages remain walkable. Large jars, bales and baskets occupy space.
 function piece(type,x,y,scale=1){h.decor.push({type,x,y,scale})}
  if(farm){
   piece('basket',1.46,5.18,.76);piece('bucket',1.33,5.74,.76);
   piece('woodpile',1.45,8.9,.95);piece('basket',1.56,9.55,.9);
   piece('sacks',1.48,1.54,.91);piece('silkRoll',11.47,4.44,.77);
  }else if(merchant){
   piece('silkRoll',1.55,6.1,.91);piece('silkRoll',1.52,6.88,.93);
   piece('silkRoll',1.51,1.46,.88);piece('silkRoll',1.45,5.49,.84);
   piece('jar',11.4,9.4,.89);
   piece('jar',10.5,9.52,.8);
   for(let [x,y] of [[4.35,1.5],[4.9,1.38],[11.47,1.53],[11.65,1.85]])piece('scroll',x,y,.84)
  }else{
   piece('sake',1.56,2.95,1);piece('sake',1.46,3.58,.89);piece('basket',1.45,4.25,.95);
   piece('sake',1.46,8.93,1);piece('jar',1.48,9.56,.83);
   piece('silkRoll',11.5,2.3,.83);piece('silkRoll',11.47,1.73,.81);
   piece('scroll',11.48,8.29,.88);piece('scroll',11.19,8.41,.89);
   piece('jar',11.42,6.98,.82)
  }

 h.props=h.objects.map(([type,x,y,label,zone,goods,clue],i)=>({type,x:x+.5,y:y+.5,label,name:label,zone,goods,clue,kind:'fixture',id:id+'-'+type+'-'+x+'-'+y}));
 h.slide={kind:'slide',id:'shoji-'+id,x:h.partition+.5,y:h.opening+.5,label:'Slide screen'};
 h.exit={kind:'exit',id:'exit-'+id,x:6.5,y:9.7,label:'Leave for Kiri Hollow'};
 // Rounded footprint margins leave centre-to-centre tap paths intact. Mats are
 // always walkable; rolled bedding can be stepped on at the edge, away from pillows.
 h.colliders=h.props.concat(h.decor).filter(o=>o.type!=='mat'&&o.type!=='scroll').map(({type,x,y,scale=1})=>{
  let [hw,hd]=({shelf:[.69,.49],cabinet:[.64,.49],screen:[.81,.46],bedding:[.86,.62],
    table:[.76,.55],trunk:[.59,.46],stove:[.66,.59],chest:[.64,.52],lamp:[.46,.46],
    stool:[.45,.45],basket:[.46,.46],jar:[.46,.46],bucket:[.46,.46]})[type]||[.56,.52];
  return {x,y,hw:hw*scale,hd:hd*scale}
 })

}
function inHollow(){return state.region===5&& !state.room&&player.x<15.8&&player.y>=8.3&&player.y<25.5}
function createHollow(){
 const clear=(x,y)=>x>=1&&x<15.7&&y>=8&&y<25.8||y>=25&&y<30&&Math.abs(x-7)<1.6;
 props=props.filter(o=>!(clear(o.x,o.y)&&['pine','maple','rock','bush','scenery'].includes(o.type)&&!(o.x>13&&o.y<11.3)));
 for(let y=1;y<H;y++)for(let x=1;x<W;x++)if(clear(x+.5,y+.5))tiles[y][x]={kind:'grass',block:false};
 const set=(x,y,k,b=false)=>{tiles[Math.floor(y)][Math.floor(x)]={kind:k,block:b}};
 function trail(points){
   for(let i=1;i<points.length;i++){let [x,y]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-x,v-y)*4);
    for(let j=0;j<=n;j++){let a=Math.floor(x+(u-x)*j/n),b=Math.floor(y+(v-y)*j/n);set(a,b,'path');if(rng(a,b,19)>.62)set(a+1,b,'path')}}
 }
 trail([[7,29],[7,27],[6,24],[6,22],[9,22],[10,19],[10,17],[12,16],[15,17],[18,19]]);
 trail([[10,17],[8,16],[5,16],[4,14]]);trail([[4,16],[2,18],[2,22],[5,23]]);
 const put=(art,x,y,size=1,tall=false)=>props.push({type:'scenery',art,x,y,size,tall});
 for(let h of Object.values(homes)){
   for(let j=-2;j<2;j++)for(let i=-2;i<=2;i++)set(h.x+i,h.y+j,'ruinstone',true);
   for(let i=-1;i<=1;i++)set(h.x+i,h.y+2,'stone');
   props.push({type:'home',x:h.x,y:h.y,home:h.id});
 }
 // Enclose the abandoned strips of cultivated land. Hand-planted corners keep thresholds legible.
 for(let [x,y,art,s] of [
  [3,9,'j_sakura_weeping',1.65],[6,8,'b_tree_pine',1.85],[7.6,10,'j_maple_red_large',1.55],[9.3,11,'b_tree_oak_large',1.26],
  [12,10,'j_ginkgo_gold',1.45],[1.6,15,'b_tree_pine',1.65],[2.4,16.3,'j_bamboo_grove',1.25],
  [1.8,20.1,'j_pine_garden',1.45],[3.2,23.8,'j_maple_red_large',1.64],[4.3,25.3,'j_bamboo_grove',1.45],
  [10.6,24.6,'j_sakura_weeping',1.4],[11.7,24.8,'b_tree_pine',1.53],[15.7,22.2,'j_ginkgo_gold',1.38],
  [9.3,14,'j_bamboo_grove',1.48],[14.8,18.2,'b_tree_oak_large',1.13],[15.4,20.4,'b_tree_pine',1.45],
  [5.2,26.3,'j_pine_garden',1.4],[8.8,26.1,'j_maple_red_large',1.4],[11.4,10.7,'j_shrub_red',1.18]
 ]){if(!tileAt(x,y)?.block&&tileAt(x,y)?.kind==='grass'){put(art,x,y,s,true);tileAt(x,y).block=true}}
 for(let [x,y] of [[6.12,28.8],[7.94,26.1],[5.26,24.65],[8.1,22.66],[9.07,18.32],[5.9,14.36],[11.08,16.55],[13.87,16.7]])put('j_stone_lantern',x,y,1.11);
 for(let [x,y,a,s] of [
 [3.4,21.4,'b_woodpile',1.3],[4.4,22.33,'b_sacks',1.1],[8.3,21.9,'b_barrel',.91],[2.3,14.45,'j_sake_barrels_se',1],
 [6.3,15.63,'j_parasol_bench_se',.94],[10.3,16.61,'b_crate',.92],[14.4,16.3,'b_sacks',1.15],
 [13.3,17.3,'b_barrel',1.06],[7.4,15.45,'j_tsukubai',1.16],[11.9,19.2,'b_well',1.2],[5.15,22.96,'b_bucket',.75],
 [8.26,16.9,'j_rocks_zen',1],[9.5,23.4,'j_shrub_azalea',1.05],[4.85,24.4,'j_shrub_round',1.22],[5.8,26.4,'b_flowers_white',1],
 [3.1,17.6,'b_stump',.86],[3.1,18.4,'b_log_nwse',1.12],[9.4,21,'j_shrub_red',1.2],[1.7,21.4,'b_rock_mossy',.97],
 [9.2,25.5,'j_shrub_azalea',1.22],[8.88,24.77,'b_flowers_white',1.16],[7.8,17.4,'b_reeds',.92],[5.5,15.2,'b_bench_nesw',1.1]
 ])if(TENKA_ENV_ART[a])put(a,x,y,s);
 for(let i=0;i<4;i++){
   put('j_fence_bamboo_05',11.63+i,22.53,1);
   put('j_fence_bamboo_05',4.42+i,17.53,1);
   put('b_flowers_yellow',11.6+i,22.9,.65);
 }
 for(let x=11;x<=13;x++)for(let y=20;y<=21;y++){put('f_soil_dry_15',x+.5,y+.5,1);put(rng(x,y,10)<.4?'b_grass_tall':'f_crop_wheat_stage4',x+.5,y+.5,.95)}
 // Low, varied camp edges, warm work lights and sight lines to the trail.
 for(let [x,y,a,s] of [[5.15,30.97,'b_woodpile',1.2],[5.59,31.7,'b_sacks',.9],[5.6,33.05,'j_lantern_post',1.15],[7.50,30.50,'b_bench_nesw',1.1],[9.85,32.72,'b_stump',.83],[9.50,34.50,'b_log_nwse',.95],[7.9,36.28,'b_flowers_white',1.1],[3.49,32.0,'j_maple_red_large',1.76],[4.45,35.57,'j_pine_garden',1.67],[13.85,34.38,'j_bamboo_grove',1.6],[13.55,30.72,'j_maple_red_large',1.5],[2.6,29.46,'j_ginkgo_gold',1.56],[11.3,32.85,'j_tsukubai',1.02],[4.8,29.3,'j_shrub_azalea',1.3],[7.2,29.18,'b_flowers_white',.85],[9.45,28.22,'j_lantern_post',1.08]]){put(a,x,y,s,s>1.4);props.at(-1).trim=true}
 // The approach steps are part of the door hit area. Keep clutter out of this sightline.
 props=props.filter(o=>{
   if(o.tall&&o.x>14&&o.x<19&&o.y>17&&o.y<24&&o.x-o.y>-5.7&&o.x-o.y< -2.35&&tileAt(o.x,o.y)?.block){
    tileAt(o.x,o.y).block=false;return false
   }
   return true
 });
 staticBuckets=null;
}
// The centre 1.4m of the four-tread approach belongs to the entrance.
// Coordinates are the exact plan of the carved stone plate (22 axis px/tile).
function houseStep(x,y){
 if(x>14||x<3||y<13.98||y>22.55)return 0;
 for(let i=0;i<doors.length;i++){
  const q=doors[i],t=(y-q.y+.5)*22;
  if(t>=0&&t<12&&Math.abs(x-q.x)<.69)return 6-2*Math.floor(t/4)
 }
 return 0
}
function drawHouse(o,p){
 const h=homes[o.home],u=player.x-o.x,v=player.y-o.y;
 // Keep eaves at full opacity outside the actor's silhouette. A roof several
 // streets away must not dissolve just because it sits on the same diagonal.
 if(u<2.55&&v<2.05&&u+v<.35){
  const lateral=Math.abs((u-v)*22),height=-(u+v)*11;
  const ridge=h.id==='inn'?144:h.id==='farmhouse'?118:107;
  ctx.globalAlpha=.26+.74*clamp(Math.max((lateral-76)/38,(height-ridge+Math.max(0,lateral-45)*.73)/27),0,1)
 }
 drawHamletArt(ctx,h.id,p.x,p.y,1,{night:state.night,snow:typeof valleySeason==='function'&&valleySeason()==='winter',open:Math.hypot(player.x-o.x,player.y-o.y-2.35)<1.46});
 ctx.globalAlpha=1;
}
function houseHit(x,y){
 for(let q of doors){
  if(!state.seen[keyAt(Math.floor(q.x),Math.floor(q.y))])continue;
  let h=homes[q.id],p=screen(h.x,h.y);
  if(h.cabin&&Math.abs(x-p.x)/(h.small?46:72)+Math.abs(y-p.y+27)/(h.small?40:63)>=1)continue;
  if(Math.abs(x-p.x)/99+Math.abs(y-p.y+34)/77<1)return q;
 }
}
// Old saves could place feet or satchels within newly physical objects.
// Move only obstructed coordinates, to the nearest clear centre on that
// side of the room. Item totals, identities and searched states stay intact.
function settleIndoorFeet(){
 const wall=homes[state.room].partition+.5;
 function settle(o){
  if(indoorWalk(o.x,o.y))return;
  let at={x:6.5,y:8.5},best=Infinity;
  for(let x=1.5;x<12;x++)for(let y=1.5;y<10;y++){
   const d=(x-o.x)**2+(y-o.y)**2+((o.x-wall)*(x-wall)<0?200:0);
   if(d<best&&indoorWalk(x,y)){at={x,y};best=d}
  }
  o.x=at.x;o.y=at.y
 }
 settle(player);
 for(const d of state.roomDrops)if(d.room===state.room&&d.items.length)settle(d)
}
function restoreHollow(){
 if(!homes[state.room])state.room=null;
 if(state.room){settleIndoorFeet();locateRoomCamera()}
 else if(!walkable(player.x,player.y)){
   for(let i=1;i<9;i++)for(let j=-i;j<=i;j++)for(let k=-i;k<=i;k++)if(walkable(Math.floor(player.x)+j+.5,Math.floor(player.y)+k+.5)){
    player.x=cam.x=Math.floor(player.x)+j+.5;player.y=cam.y=Math.floor(player.y)+k+.5;return
   }
 }
}
function changeScene(id,x,y){
 if((id||state.room)&&typeof playField==='function')playField('door',player.x,player.y);
 if(id&&typeof cameraLift!=='undefined')cameraLift=0;
 if(id)state.homeRecords[id]??={slide:false,searched:{}};
 state.room=id;keys.clear();waypoints=[];pending=null;nearId=null;floaters=[];artParticles=[];
 Object.assign(player,{x,y,dir:id?5:1,heading:id?5:1,bearing:id?5:1,facing:{x:0,y:id?-1:1},lastDX:0,lastDY:id?-1:1,stuckTime:0,speed:0,gait:'idle',action:'door',actionT:0,actionLength:.42,moving:false,dodgeT:0,blocking:false,artAction:null,swing:0});
 cam.x=x;cam.y=y;lastMapSignature='';
 // Resizing clears the backing buffer. Even in performance mode, paint this frame.
 resize();lastRenderTime=0;
 if(id){settleIndoorFeet();locateRoomCamera()}else reveal(true);
 if(ambient)ambient.volume=id?.085:.24;
 canvas.animate?.([{opacity:.3},{opacity:1}],{duration:220});updateHud();save()
}
function enterHome(q){
 if(player.y<q.y-.65){moveTo(q.x,q.y,q);return}
 if(enemies.some(e=>e.hp>0&&e.aggro&&dist(e,player)<2.3)){toast('Lose your pursuer first.',true);return}
 state.homeRecords[q.id]??={searched:{},slide:false};
 if(!q.cabin&&state.region===5)state.discovered.kiri=true;
 
 changeScene(q.id,6.5,8.5)
}
const insideBounds=(x,y)=>x>=1&&y>=1&&x<12&&y<10;
function indoorWalk(x,y){
 if(!insideBounds(x,y)||x<1.26||x>11.74||y<1.26)return false;
 if(y>9.72&&Math.abs(x-6.5)>.52)return false;
 const h=homes[state.room],a=h.partition;
 if(h.small&&(x<4.26||x>8.74||y<5.26))return false;
 if(h.stairs&&stairBlock(x,y))return false;
 if(x>=a&&x<a+1&&(!state.homeRecords[h.id].slide||Math.abs(y-h.opening-.5)>.34))return false;
 for(const o of h.colliders){
  const dx=Math.abs(x-o.x),dy=Math.abs(y-o.y);
  if(dx<o.hw&&dy<o.hd&&dx+dy<o.hw+o.hd-.07)return false
 }
 return true
}
function pickTallRoom(sx,sy,targets){
 // Prefer the feet of overlapping furniture. This extra pass covers high
 // lintels and shelf tops after the main hit test has exhausted its targets.
 let best,front=-Infinity;
 for(let q of targets){
  const tall=q.kind==='slide'&&!state.homeRecords[state.room].slide?56:q.type==='shelf'?48:q.type==='cabinet'?39:0;
  if(!tall)continue;
  const p=screen(q.x,q.y),dx=sx-p.x;
  if(Math.abs(dx)>14)continue;
  const dz=p.y-sy+dx*(q.kind==='slide'?-.5:.5);
  if(dz<-3||dz>tall+4||p.y<front)continue;
  best=q;front=p.y
 }
 return best
}
function activeRoomTargets(){
 const h=homes[state.room],r=state.homeRecords[h.id];
 h.slide.label=r.slide?'Close screen':'Slide screen';
 return [...(h.loft?[]:[h.exit]),...(h.small?[]:[h.slide]),...(h.stairs?[h.stairs]:[]),...h.props.filter(o=>o.label),...state.roomDrops.filter(d=>d.room===h.id&&d.items.length)]
}
function canReachRoom(q,from=player){
 if(q.kind==='exit')return from.y>=9.23&&Math.abs(from.x-6.5)<=.52;
 const d=dist(from,q);
 if(q.kind==='slide')return d<1.22&&Math.abs(from.y-q.y)<.55;
 if(d>(q.kind==='loot'?1.18:1.32))return false;
 const h=homes[state.room],wall=h.partition+.5;
 if((q.x-wall)*(from.x-wall)>=0)return true;
 if(!state.homeRecords[h.id].slide)return false;
 let y=from.y+(q.y-from.y)*(wall-from.x)/(q.x-from.x);
 return Math.abs(y-h.opening-.5)<.47
}
function nearestInside(){return activeRoomTargets().filter(q=>canReachRoom(q)).sort((a,b)=>dist(a,player)-dist(b,player))[0]}
function seekInside(q){
 if(canReachRoom(q)){waypoints=[];pending=null;interact(q);return}
 let best=null;
 for(let x=Math.floor(q.x)-1;x<=Math.floor(q.x)+1;x++)for(let y=Math.floor(q.y)-1;y<=Math.floor(q.y)+1;y++){
  let p={x:x+.5,y:y+.5};if(!indoorWalk(p.x,p.y)||!canReachRoom(q,p))continue;
  let path=pathfind(player,p);if(!path.length)continue;
  if(!best||path.length<best.length)best=path
 }
 if(best){waypoints=best;pending=q}
 else toast('Slide the paper screen open first.')
}
function insideInteract(q){
 let h=homes[state.room],r=state.homeRecords[h.id];
 if(!canReachRoom(q)){seekInside(q);return}
 if(q.kind==='exit'){
  // changeScene plays the door sound while it still knows the previous room.
  if(!h.loft)changeScene(null,h.door?.x??h.x,h.door?.y??(h.y+2.64));
  return
 }
 if(q.kind==='slide'){
  if(r.slide&&Math.floor(player.x)===h.partition){toast('Step clear of the screen.');return}
  animateActor('door',q);
  r.slide=!r.slide;nearId=null;lastMapSignature='';
  if(cachedInterior)cachedInterior.slide={time:visualTime,open:r.slide};
  save();return
 }
 if(h.owned&&q.kind!=='loot'){toast('Occupied · leave the household goods in place.');return}
 if(q.kind==='loot'){animateActor('pickup',q);openLoot(q);return}
 let s=r.searched[q.id]??={items:Object.entries(q.goods).map(([id,n])=>({id,n}))};
 let d=state.discovered;
 if(q.clue==='cache'){
  if(!d.pattern&&d.letter&&d.ledger){
   state.pattern=d.pattern=true;s.items=[{id:'jade',n:1},{id:'cloth',n:2}];artBurst(q.x,q.y,'gold');sfx('unlock');
   note('Beneath the inn mat, a folded sling pattern. A carpenter can reinforce my satchel.');
  }
 }else if(q.clue&&!d[q.clue]){d[q.clue]=true;note(q.label+' · '+q.zone);sfx('quest')}
 const description=q.clue==='cache'&&d.pattern?'Under the false board, a sling stitched with three red knots. You copied the pattern. A carpenter’s bench can now reinforce your satchel.':q.zone;
 animateActor('search',q);save();
 if(!s.items.length){
   panel(q.name,h.name,'<p class="panel-lead">'+description+'</p><div class="note">'+(s.counted?'Already searched · empty':q.clue&&q.clue!=='cache'?'Recorded in your journal.':q.clue==='cache'&&!d.pattern?'You need to know how the board is fastened.':'Nothing to take.')+'</div>'+Dwelling.salvageButtons(q)+'<button class="primary wide" onclick="closePanel()">Back to the room</button>','reading');return
 }
 openLoot(Object.assign(s,{name:q.name,id:q.id,x:q.x,y:q.y,zone:description}))
}
function hollowJournal(){
 let d=state.discovered;
 if(!d.kiri)return '<p class="note">Stone lanterns mark a trail leading up and right from the campfire.</p>';
 let entries=Object.values(homes).flatMap(h=>h.props.filter(q=>q.clue&&q.clue!=='cache'&&d[q.clue]).map(q=>'<p class="note"><b>'+q.label+'</b> · '+q.zone+'</p>'));
 if(d.pattern)entries.push('<p class="note">Ferry sling pattern · '+(d.straps?'Satchel reinforced':'Use at the carpenter’s bench')+'</p>');
 return entries.join('')||'<p class="note">Three deserted homes above the river. Their doors still slide.</p>'
}
function slingRecipe(){
 if(!state.pattern)return '';
 if(state.straps)return '<div class="feature"><h3>Ferry sling · fitted</h3><p>Four extra kilograms.</p></div>';
 return '<div class="feature"><h3>Ferry sling</h3><p>Permanent +4 satchel capacity · Carpenter’s bench</p><small>'+requirements({cost:42,need:{cloth:2,iron:1}})+'</small><button class="primary wide" onclick="makeSling()" '+(!hasBuild('workbench')||state.gold<42||held('cloth')<2||!held('iron')?'disabled':'')+'>Sew the sling</button></div>'
}
function makeSling(){
 if(!inventorySafe()||state.straps||!state.pattern||!hasBuild('workbench')||state.gold<42||held('cloth')<2||!held('iron'))return;
 animateActor('craft');state.gold-=42;addItem(state.bag,'cloth',-2);addItem(state.bag,'iron',-1);state.straps=true;note('Fitted the ferry sling.');sfx('build');save();openCraft(false)
}
// Cutaway rendering. The footprint stays at the shared camera scale. The room can track the player on narrow screens.
function locateRoomCamera(){
 let dx=clamp((player.x-player.y-1)*22,-220,220),dy=clamp((player.x+player.y-12)*11,-108,108);
 // Centre the full floor including its 2.4m rear wall. Track only at enlarged zoom.
 let sx=dx*clamp((540-viewport.w)/188,0,.95),sy=-23+dy*clamp((388-viewport.h)/128,0,.92);
 if(homes[state.room].small){sx-=44*(1-clamp((540-viewport.w)/188,0,.95));sy+=22*(1-clamp((388-viewport.h)/128,0,.92))}
 cam.x=6.5+(sx/22+sy/11)/2;cam.y=5.5+(sy/11-sx/22)/2
}
// Draw the outside of the cutaway into the same cached plate as the room. A dark
// peripheral garden retains the home's position in the woods as the roof opens.
function falloff(c,x,y,w,h,col){
 c.save();c.translate(x,y);c.scale(w,h);
 let g=c.createRadialGradient(0,0,0,0,0,1);
 for(let [u,t] of col)g.addColorStop(u,t);
 // A vignette with a tinted outer stop must cover portrait and wide edges.
 c.fillStyle=g;
 if(col.at(-1)[1].endsWith('00'))c.fillRect(-1,-1,2,2);
 else c.fillRect(-x/w,-y/h,c.canvas.width/w,c.canvas.height/h);
 c.restore()
}
function gardenPlate(c,w,height,screen,h,season){
 const night=state.night,moon=season==='winter',wet=state.weather==='rain';
 const floor=(x,y,u,v,t,z=0)=>{
  let p=[[x,y],[u,y],[u,v],[x,v]].map(([a,b])=>{let p=screen(a,b);return[p.x,p.y-z]});poly(c,p,t)
 };
 const bed=moon?'#738988':night?'#2c3a37':'#515337';
 c.fillStyle=bed;c.fillRect(0,0,w,height);
 const stone=moon?['#91958e','#a5a9a1','#b0b9ae']:['#786e59','#867963','#706957','#635947'];
 const patio=(u,v,d,a,z=0)=>{
  let x=u+.03,y=v+.04,b=u+d-.03,f=v+a-.03;
  floor(u,v,u+d,v+a,'#322f2b',z-2);floor(x,y,b,f,stone[Math.floor(rng(u,v,77)*stone.length)],z);
  floor(x,y,b,y+.065,'#e2cf9985',z);floor(x,y,x+.08,f,'#fffac33e',z);
  for(let j=0;j<5;j++){
   let p=screen(x+rng(u,j,v)*(b-x),y+rng(v,j,u)*(f-y));box2(c,p.x,p.y-z,1+j%3,1,j&1?'#ffdfac36':'#17192452')
  }
 };
 // Small patches and scattered leaves woven around the paved verandah.
 for(let i=0;i<410;i++){
  let x=rng(i,23)*w,y=rng(i,35)*height;
  ell(c,x,y,8+rng(i,33)*32,6+rng(i,9)*13,['#15152327','#25302246','#a1a05b29','#3d584535'][i%4])
 }
 for(let i=0;i<3900;i++){
  let x=rng(i,21)*w,y=rng(i,32)*height;
  if(Math.abs(x-w/2)+2*Math.abs(y-height/2)<200)continue;
  box2(c,x,y,i%3+1,1,i%5<2?'#b49c5c59':i%5<4?'#15191f65':'#8da06357');
  if(i%6===0){box2(c,x+1,y-3,1,3,'#212b214d');box2(c,x,y-4,1,2,'#bdaf6668')}
 }
 for(let i=-1;i<14;i++)for(let j=0;j<2;j++)patio(i,10+j*.5,1,.5);
 for(let j=-1;j<10;j++)for(let i=0;i<2;i++)patio(12+i*.5,j,.5,1);
 for(let j=0;j<10;j++)for(let i=0;i<4;i++)patio(5.55+i*.5,11+j*.5,.5,.5,-Math.min(j,3)*2);
 for(let i=0;i<10;i++){
  let x=13.3+(i%2)*.9,y=.52+Math.floor(i/2)*.96;
  if(h.id==='merchant')patio(x,y,.85,.9);
  if(h.id==='farmhouse')floor(x,y,x+.8,y+.8,'#372d26');
 }
 const fence=(x,y,d,n)=>{
  for(let j=0;j<n;j++){
   let a=screen(x+j*d,y+j*(1-d)),b=screen(x+(j+1)*d,y+(j+1)*(1-d));
   for(let i=0;i<7;i++){
    let u=a.x+(b.x-a.x)*i/7,v=a.y+(b.y-a.y)*i/7,k=13+Math.floor(rng(i,j,98)*4);
    box2(c,u,v-k,3,k,'#2b211d');box2(c,u,v-k,1,k,'#835b38')
   }
   for(let z of [4,12,16]){
    line(c,a.x,a.y-z,b.x,b.y-z,'#302322',3);line(c,a.x,a.y-z-1,b.x,b.y-z-1,moon?'#d9e1cd':'#996940')
   }
   box2(c,a.x-2,a.y-20,5,20,'#211d1d');box2(c,a.x-1,a.y-19,2,18,'#895836');box2(c,a.x-2,a.y-20,5,2,'#b18354')
  }
 };
 fence(-1,-1.1,1,14);fence(-1,-1.1,0,12);fence(15,-.8,0,6);
 fence(-1,12.6,1,6);fence(8.5,12.7,1,6);
 let fringe=[];
 for(let i=-6;i<=23;i++){
  for(let d=0;d<2;d++){
   let min=-1.54-rng(i,d)*2.4;
   fringe.push([d?min:i,d?i:min,['b_tree_pine','j_maple_red_large','b_tree_oak_large','j_pine_garden','b_tree_pine','j_bamboo_grove'][Math.floor(rng(i,54,d)*6)],1.1+rng(i,34,d)*.33]);
   if(i< -1||i>17)continue;
   let m=(d?14:16)+rng(i,34,d)*2;
   if((!d||i<5||i>8)&&i!==10&&i!==15)fringe.push([d?i:m,d?m:i,['j_ginkgo_gold','b_tree_pine','j_pine_garden','j_sakura_weeping','b_tree_oak_large','j_bamboo_grove'][Math.floor(rng(i,71,d)*6)],.88])
  }
 }
 let plants=['b_rock_mossy','j_shrub_red','j_shrub_round','b_reeds','b_flowers_white','j_shrub_azalea','b_rock_small','j_rocks_zen'];
 for(let i=0;i<30;i++){
  let t=i*.52-1.8;
  for(let d=0;d<2;d++){
   if(d&&t>5.5&&t<7.6)continue;
   let m=(d?11.12:13.18)+rng(i,1,d)*1.1;
   fringe.push([d?t:m,d?m:t,plants[Math.floor(rng(i,53,d)*plants.length)],.7+rng(i,1,d)*.42])
  }
 }
 fringe.push([3.75,11.35,'gardenLamp',1],[8.15,11.32,'gardenLamp',1],[13.56,6.9,'gardenLamp',1],[13.58,1,'gardenLamp',.93]);
 for(let [x,y,art,size] of fringe.sort((a,b)=>a[0]+a[1]-b[0]-b[1])){
  let p=screen(x,y);
  if(p.x< -95||p.y< -8||p.x>w+95||p.y>height+175)continue;
  if(art==='gardenLamp'){
   drawHamletArt(c,art,p.x,p.y,size);
   falloff(c,p.x,p.y-19,33,28,[[0,'#fff5b4da'],[.17,'#ffac438e'],[1,'#c9611300']]);
  }else if(typeof groveFrame==='function'){
   let o=groveFrame({art,x,y,size},season);
   if(o)c.drawImage(o.art,Math.round(p.x-o.sx),Math.round(p.y-o.sy))
  }
 }
 for(let j=0;j<210;j++){
  let x=1+rng(j,13)*12,y=10.2+Math.pow(rng(j,23),2)*1.8;
  if(x>5.5&&x<7.4)continue;
  let p=screen(x,y);box2(c,p.x,p.y,1+j%3,1,j%2?'#b5612a':'#e6be64')
 }
 c.fillStyle=night?'#0b192981':wet?'#0f213362':'#12242b4a';c.fillRect(0,0,w,height);
 falloff(c,w*.5,height*.5,410,265,[[0,'#04081000'],[.5,'#0612213c'],[1,'#040d18d4']]);
 // A recessed retaining wall gives the visible floor a solid, elevated foundation.
 for(let i=0;i<2;i++)for(let j=0;j<(i?9:11);j++){
  let x=i?12:1+j,y=i?1+j:10;
  for(let k=0;k<2;k++)for(let n=0;n<2;n++){
   let u=x+(1-i)*n*.5,v=y+i*n*.5,a=screen(u,v),b=screen(u+(1-i)*.5,v+i*.5),z=10+4*k;
   poly(c,[[a.x,a.y+z],[b.x,b.y+z],[b.x,b.y+z+4],[a.x,a.y+z+4]],stone[Math.floor(rng(j,n,k)*stone.length)]);
   line(c,a.x,a.y+z+4,b.x,b.y+z+4,'#312e2e');line(c,a.x,a.y+z,a.x,a.y+z+4,'#252827')
  }
 }
}
function cutawayBase(h,season){
 let w=Math.max(820,viewport.w+72),height=Math.max(520,viewport.h+70);
 let screen=(x,y)=>({x:Math.floor(w*.5)+(x-y-1)*22,y:Math.floor(height*.5)+(x+y-12)*11});
 return sprite(w,height,(c,w,height)=>{
  gardenPlate(c,w,height,screen,h,season);
  function floor(x,y,u,v,color,z=0){let a=screen(x,y),b=screen(u,y),d=screen(x,v),e=screen(u,v);poly(c,[[a.x,a.y-z],[b.x,b.y-z],[e.x,e.y-z],[d.x,d.y-z]],color)}
  function edge(x,y,u,v,z,col,l=1){let a=screen(x,y),b=screen(u,v);line(c,a.x,a.y-z,b.x,b.y-z,col,l)}
  function face(x,y,u,v,z,t,col){let a=screen(x,y),b=screen(u,v);poly(c,[[a.x,a.y-z],[b.x,b.y-z],[b.x,b.y-t],[a.x,a.y-t]],col)}
  for(let j=0;j<9;j++)floor(.65, .65,12.35,10.35,'#02061119',-j*3);
  floor(.86,.86,12.14,10.14,'#251e22',-12);
  for(let i=0;i<2;i++){
   let len=i?9:11;
   for(let j=0;j<len;j++){
    let a=i?12:j+1,b=i?j+1:10,u=a+1-i,v=b+i;
    face(a,b,u,v,1,-12,i?'#39272a':'#52352c');edge(a,b,u,v,-4,'#261d24',2);edge(a,b,u,v,-1,'#99613c');
    let p=screen(a,b);box2(c,p.x-2,p.y,4,11,'#291f21');box2(c,p.x-1,p.y,2,9,'#855335')
   }
  }
  const inn=h.id==='inn',farm=h.id==='farmhouse',merchant=h.id==='merchant',night=state.night;
  const accent=inn?'#8f3025':merchant?'#253e4e':'#425039';
  const seed=inn?187:farm?382:81;
  function pool(x,y,z,w,h,stops){
   let p=screen(x,y);falloff(c,p.x,p.y-z,w,h,stops)
  }
  floor(1,1,12,10,'#332023');
  const boards=merchant?['#6d3d2c','#79523b','#74412b','#76462f']:farm?['#75533f','#85533c','#875b41','#78543f']:['#713f2a','#7e4c34','#714637','#79402e'];
  for(let j=0;j<27;j++)for(let i=0;i<5;i++){
   let x=Math.max(1,i*3+.4*(j%3)-.45),y=1+j/3,u=Math.min(12,(i+1)*3+.4*(j%3)-.45);
   if(u<=x)continue;floor(x+.02,y+.025,u,y+.305,boards[Math.floor(rng(i,j,20)*4)]);
   edge(x,y+.024,u,y+.024,0,'#d79d6557');edge(x,y+.30,u,y+.30,0,'#28172886');
   for(let k=0;k<12;k++){
    let v=x+(u-x)*rng(i,j,k),b=y+.04+.25*rng(i*j,5,k);
    edge(v,b,Math.min(v+rng(j,i,k)*.84,u),b,0,k%3?'#27172753':'#fcc17950')
   }
   if(i&&j%2===0){let p=screen(x+.07,y+.18);box2(c,p.x,p.y,1,1,'#351f1e')}
  }
  function mat(x,y,dx,dy,other){
   let long=dx>dy,pal=farm?['#b89a66','#c69c67','#b28d53','#a9844a']:merchant?['#af9460','#b6a169','#b5a66d','#b6985f']:['#b78b59','#cc9d5d','#ca995d','#d5ad6c'];
   floor(x,y,x+dx,y+dy,'#39281e');
   floor(x+.03,y+.03,x+dx-.03,y+dy-.03,pal[(other+Math.floor(rng(x,y,47)*3))%4]);
   // Dense woven-rush grain. Joint threads are laid parallel to the narrow ends.
   for(let j=0;j<42;j++){
    let t=.045+j/43*1.94;
    let a=long?t:.07,b=long?.07:t,u=long?t:.93,v=long?.93:t;
    edge(x+a,y+b,x+u,y+v,0,j%2?'#634b3135':'#ffe7ac5e');
    let q=screen(x+(long?t:rng(j,y,x)),y+(long?rng(j,x,y):t));box2(c,q.x,q.y,1,1,j%3?'#643d236e':'#ffe7b791')
   }
   for(let p of [.045,.955]){
    edge(x+(long?0:p),y+(long?p:0),x+(long?2:p),y+(long?p:2),0,'#352122',2);
    edge(x+(long?0:p),y+(long?p:0),x+(long?2:p),y+(long?p:2),0,accent,1);
    for(let j=0;j<18;j++){
     let q=screen(x+(long?j/9:p),y+(long?p:j/9));
     box2(c,q.x,q.y,1,1,j%2?'#dca557aa':'#221b2383')
    }
   }
  }
  function pair(x,y,vertical){
   for(let i=0;i<2;i++)mat(x+(vertical?i:0),y+(vertical?0:i),vertical?1:2,vertical?2:1,i)
  }
  function set(x,y){
   mat(x,y,2,1,0);mat(x+2,y,2,1,1);
   mat(x,y+1,1,2,1);mat(x+3,y+1,1,2,0);
   pair(x+1,y+1,false);
   mat(x,y+3,2,1,0);mat(x+2,y+3,2,1,1)
  }
  function cushion(x,y,col){
   floor(x-.35,y-.35,x+.35,y+.35,'#3d2123',1);
   floor(x-.34,y-.34,x+.34,y+.34,col,3);
   for(let i=0;i<2;i++){
    edge(x-.32,y-.28+.56*i,x+.32,y-.28+.56*i,3,'#b28d55');
    edge(x-.28+.56*i,y-.32,x-.28+.56*i,y+.32,3,'#d4ae68')
   }
   let q=screen(x,y);
   for(let j=0;j<4;j++)box2(c,q.x+Math.sin(j*Math.PI*.5)*3,q.y-3+Math.cos(j*Math.PI*.5)*2,2,1,'#d4a664')
  }
  if(merchant){
   set(2.4,2.9);pair(9,3,true);pair(9,5,false);pair(9,7,true);
   floor(2,7,7.6,8,'#422726');floor(2.08,7.04,7.52,7.95,'#344155');
   for(let x=2.4;x<7.55;x+=.48){
    let q=screen(x,7.5);ell(c,q.x,q.y,6,3,'#ba8e4c');ell(c,q.x,q.y,5,2,'#4a3b37');ell(c,q.x,q.y,2,1,'#be944a')
   }
   for(let j=0;j<2;j++)edge(2.1,7.15+j*.69,7.5,7.15+j*.69,0,'#c69756');
   cushion(4.6,4.6,'#6e362b');cushion(5.4,5.4,accent);cushion(10,6.5,accent)
  }else if(inn){
   set(2,2.55);pair(2,6.55,true);pair(4,6.55,false);
   set(8,2.55);pair(8,6.55,false);pair(10,6.55,true);
   cushion(3.5,5.42,accent);cushion(5.5,6.54,accent);cushion(4.6,7.5,'#28465a');cushion(9.25,3.5,'#5c6447')
  }else{
   set(2,3);set(8,3);pair(9,7,true);
   for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    let x=2+i*1.27,y=7.36+j*.62;
    floor(x,y,x+1.25,y+.59,'#574234');
    for(let k=1;k<16;k++)edge(x+k/13,y+.04,x+k/13,y+.52,0,k%2?'#ad804ad9':'#926331a4');
    edge(x+.08,y+.09,x+1.16,y+.09,0,'#b8935c')
   }
   cushion(3.5,5.5,accent);cushion(9.5,5.45,accent)
  }
  // Scratches, scattered hulls and tracks leading to the hearth change in each room.
  for(let i=0;i<165;i++){
   let a=1.2+rng(i,5,seed)*10.6,b=1.25+rng(i,7,seed)*8.4;
   if(i%3===0&&a>3&&b>4)continue;
   let q=screen(a,b);box2(c,q.x,q.y,1+i%3,1,i%2?'#fcd99038':'#46271938')
  }
  for(let j=0;j<(farm?5:3);j++){
   let x=1.85+rng(j,seed)*9,y=1.5+rng(j,14,seed)*8;
   pool(x,y,0,25,12,[[0,'#2a17285e'],[1,'#31151f00']]);
   for(let i=0;i<23;i++){
    let u=x+rng(i,j)*.89-.44,v=y+rng(j,i)*.9-.45;
    edge(u,v,u+.09,v+.08,0,i%3?'#452b1e70':'#e7b35c83')
   }
  }
  floor(5.9,8.86,7.1,10.32,'#382425');floor(5.96,8.89,7.04,10.22,accent);
  for(let u of [6.03,6.96])edge(u,8.9,u,10.24,0,'#ffbf67');
  for(let j of [9,9.1,10,10.1])edge(6,j,7,j,0,'#d7aa63');
  for(let j=0;j<5;j++){let a=j*6.283/5,q=screen(6.5+Math.cos(a)*.16,9.56+Math.sin(a)*.16);ell(c,q.x,q.y,2.6,1.6,'#ffdc81')}
  // Timber uprights, smoke-darkened transoms, lattice and luminous rice paper.
  for(let side=0;side<2;side++){
   let len=side?9:11;
   for(let i=0;i<len;i++){
    let x=side?1:i+1,y=side?i+1:1,u=x+1-side,v=y+side;
    let windowed=side?[1,2,3,6,7].includes(i):[1,2,4,7,8,9].includes(i);
    if(farm&&!side&&i===2)windowed=false;
    let p=screen(x,y),d=side?-1:1;
    c.save();c.translate(Math.round(p.x),Math.round(p.y));c.transform(d,.5,0,1,0,0);
    // Vertical coordinates are converted from traditional 52-course wall
    // patterns. Snap the courses so neighbouring screens share pixel edges.
    const high=z=>Math.round(z*(farm?68:merchant?73:71)/52);
    let R=(x,z,w,h,color)=>box2(c,x,-high(z),w,high(z)-high(z-h),color);
    R(0,52,22,52,side?'#553528':'#432924');
    for(let j=0;j<8;j++){
     R(j*3,11,2,11,j%2?'#714734':'#633922');R(j*3,11,1,11,'#916039')
    }
    R(1,43,21,31,side?'#b18556':'#bd9167');
    for(let j=0;j<46;j++)R(1+rng(i,j,12)*19,16+rng(j,i,seed)*25,1+j%2,1,j%3?'#62372b33':'#f5d28854');
    if(windowed){
     let g=c.createLinearGradient(0,-44,0,-10),
      pal=night?['#223b4d','#679095','#8eaca0','#384352']:state.weather==='rain'?['#7d7455','#c2bb90','#efe1ab','#a78964']:['#966548','#ffe6a4','#fff4c4','#ca8f52'];
     for(let j=0;j<4;j++)g.addColorStop(j/3,pal[j]);
     R(0,43,22,32,g);
     // The cutter repaired paper only where rain blew through. Small wet
     // paper patches catch a different tint from the valuable silk screens.
     if(farm&&i%3!==1){
      let u=3+rng(i,side,5)*8;
      R(u,29,7,8,night?'#6b726b':'#b48555');
      R(u+1,29,6,7,night?'#8b9383':'#eac68a');
      R(u+2,27,4,1,'#b5886268')
     }
     if(farm&&i===7){
      R(10,25,3,5,'#432514');R(11,28,2,8,'#534139');R(8,25,6,2,'#392321')
     }
     for(let j=4;j<22;j+=4){R(j,43,1,32,'#61412cc2');R(j+1,43,1,32,'#ab633c58')}
     for(let j=16;j<43;j+=5){R(1,j,21,1,'#512c229f');R(1,j-1,21,1,'#ae73452c')}
    }
    R(0,44,22,4,'#3b19232f');R(0,13,22,2,'#402520');R(1,13,20,1,'#a77547');
    for(let j=0;j<7;j++)R(3*j+1,49,2,6,'#362021');
    for(let j=0;j<6;j++)R(3*j+1,48,1,4,j%2?'#956039':'#865132');
    for(let j of [2,10,42,50]){
     R(0,j+2,22,3,'#27191b');R(0,j+2,22,1,j>45?'#d5a066':'#9d6842')
    }
    R(-2,52,5,53,'#23181b');R(-1,51,3,50,'#543323');R(-1,52,1,52,'#ab6a3d');
    for(let j=0;j<7;j++)R(1,3+rng(i,j,seed)*43,1,5,'#744127');
    if(i%2===0){
     R(-4,47,9,4,'#271a1c');R(-4,47,9,1,'#ae7342');R(-2,43,5,4,'#422520');R(-1,43,3,1,'#936538');
     R(-3,6,7,6,'#312020');R(-3,6,7,1,'#aa8454');R(-2,3,5,2,'#5a4438')
    }
    // Read status from the lintel. Rough reed ties, patterned lacquer
    // brackets and the inn's row of blue ceramic roof nails are distinct.
    if(farm){
     for(let u=2;u<=18;u+=4)R(u,46,1,4+rng(i,u)*2,'#b3794277');
     if(windowed&&i%2===0){
      for(let j=0;j<7;j++){
       R(2,41-j,19,1,j%2?'#a5723f':'#593527');
       if(j>4)R(4+i%4,41-j,7+rng(j,i)*8,1,'#c99b55')
      }
      for(let u of [4,17])R(u,43,1,u===4?12:16,'#553523')
     }
    }else if(merchant){
     R(2,49,19,5,'#233641');
     for(let u=4;u<21;u+=6){
      R(u,48,2,3,'#99603b');R(u-1,47,4,1,'#c98a4b');R(u,47,1,1,'#ffe3a8')
     }
     R(1,14,20,1,'#c79856')
    }else{
     for(let u=3;u<21;u+=5){
      R(u,47,2,2,'#304755');R(u,47,1,1,'#90a192')
     }
    }
    c.restore()
   }
  }
  // Recessed service bays hold crockery, toll registers, rolled bolts or bundles of reeds.
  function alcove(side,i,style){
   let p=screen(side?1:i+1,side?i+1:1);
   c.save();c.translate(Math.round(p.x),Math.round(p.y));c.transform(side?-1:1,.5,0,1.29,0,0);
   let R=(x,z,w,h,t)=>box2(c,x,-z,w,h,t);
   R(2,41,18,37,'#2c1a19');R(3,40,16,34,'#493226');
   for(let z of [7,18,29,40]){R(2,z,18,3,'#24171a');R(2,z,18,1,'#b57847')}
   for(let row=0;row<3;row++){
    let z=8+row*11;
    if((row+style)%3===1){
     for(let n=0;n<3;n++){
      let u=n*5+4;R(u,z+5,4,5,['#76352e','#446265','#a4783d'][n]);
      R(u+1,z+7,2,2,'#825e3d');R(u,z+7,4,1,'#f4d28d');R(u+1,z+4,1,2,'#d3a357')
     }
    }else if((row+style)%3===0){
     for(let n=0;n<5;n++){
      let u=4+n*3,h=5+Math.floor(rng(n,i,seed)*4);
      R(u,z+h,2,h,['#a76231','#264954','#955039','#546243','#66312a'][n]);R(u,z+h-1,2,1,'#e8bd6a')
     }
    }else{
     for(let n=0;n<3;n++){R(4+n,z+n*3+2,11,2,n%2?'#ba9d62':'#796246');R(6+n,z+n*3+2,1,2,'#402a2b')}
    }
   }
   c.restore()
  }
  if(inn){alcove(0,0,1);alcove(0,3,1);alcove(1,8,0);alcove(0,10,2)}
  if(merchant){alcove(0,0,2);alcove(0,5,0);alcove(1,4,1);alcove(0,10,2)}
  if(farm){alcove(0,2,1);alcove(1,8,1)}
  for(let side=0;side<2;side++)for(let j=0;j<10;j++)floor(1,1,side?1+j*.14:12,side?10:1+j*.14,'#24182b0d');
  for(let j=1;j<12;j++)if(j!==6){face(j,10,j+1,10,4,0,'#382423');edge(j,10,j+1,10,4,'#a67047',2)}
  for(let j=1;j<=9;j++){face(12,j,12,j+1,4,0,'#402825');edge(12,j,12,j+1,4,'#c6864a',2)}
  // Household details: indigo dyer's hangings, ink landscape, drying bundles.
  let banner=h.id==='inn'?'#6e3232':h.id==='merchant'?'#283b57':'#455645';
  for(let j of [4,7]){
    let u=j===4?3.02:6.02,p=screen(1,u),x=p.x,y=p.y-53;
    c.save();c.translate(Math.round(x),Math.round(y));c.transform(1,-.5,0,1,0,0);
    box2(c,-21,-1,21,2,'#342327');
    if(j===4){
     box2(c,-18,1,15,27,banner);box2(c,-16,3,11,22,'#d0b07b');
     ell(c,-10,8,3,3,'#af4937');
     poly(c,[[-16,20],[-13,12],[-11,16],[-9,12],[-5,22],[-16,22]],'#515747');
     line(c,-15,24,-7,24,'#a48153');box2(c,-20,27,18,2,'#392721')
    }else{
     for(let i=0;i<3;i++){box2(c,-20+i*7,0,6,18+i%2,banner);box2(c,-20+i*7,16,6,1,'#d5ae71')}
     for(let i=0;i<5;i++){let a=i*6.283/5;ell(c,-10+Math.cos(a)*3,8+Math.sin(a)*3,1.8,1.8,'#f5cd84')}
    }c.restore()
  }
  for(let j=0;j<5;j++){
   let p=screen(h.id==='farmhouse'?4.3:7.4,1.02);
   box2(c,p.x-7+j*3,p.y-51+j,1,5+j%3,'#563723');
   box2(c,p.x-8+j*3,p.y-46+j,3,6-j%3,h.id==='inn'?'#ab4d32':'#92703e');
   box2(c,p.x-8+j*3,p.y-46+j,1,4,'#ecc15f')
  }
  if(farm){
   // A reed punt in miniature, left by the child who slept here.
   let p=screen(10.5,4.72);
   poly(c,[[p.x-7,p.y-3],[p.x+1,p.y-1],[p.x+9,p.y-4],[p.x+5,p.y],[p.x-4,p.y+1]],'#dfa965');
   line(c,p.x,p.y-2,p.x,p.y-10,'#473023');poly(c,[[p.x-1,p.y-10],[p.x-6,p.y-3],[p.x-1,p.y-4]],'#efe2b1')
  }
  // Small pairs of sandals face the same way out. The inn's third pair is missing.
  for(let j=0;j<(inn?2:farm?1:2);j++){
   let x=4.61+.51*j;
   for(let d of [0,.19]){
    floor(x+d,9.21,x+d+.16,9.67,'#2a1b20',1);
    floor(x+d,9.22,x+d+.16,9.6,'#cea566',2);
    edge(x+d,9.39,x+d+.15,9.39,2,'#563422',2);
    edge(x+d+.07,9.26,x+d+.07,9.51,2,'#382529')
   }
  }
  // A lacquered boat motif repeats on the paper of the hidden-room screen.
  function paintedPanel(x,y,d,width,mode){
   let p=screen(x,y);p.y-=13;
   c.save();c.translate(Math.round(p.x),Math.round(p.y));c.transform(d,.5,0,1,0,0);
   let R=(x,z,w,h,t)=>box2(c,x,-z,w,h,t);
   R(0,42,width,2,'#271c1b');R(2,43,width-4,1,'#c29458');
   if(mode==='noren'){
    for(let i=0;i<5;i++){
     R(i*width/5+1,41,width/5-1,19+i%2,accent);R(i*width/5+1,24-i%2,width/5-1,1,'#d7a963');
     R(i*width/5+3,39,1,16,'#f7cc9326')
    }
    let u=width/2;ell(c,u,-32,6,6,'#f3ca77');ell(c,u,-32,5,5,accent);ell(c,u+1,-34,1.9,1.9,'#ecc47b');
    poly(c,[[u-4,-32],[u+4,-32],[u+2,-30],[u-2,-30]],'#f5cb84');
    for(let i=0;i<3;i++)R(u-3+i*2,29,2,1,'#e7a95b')
   }else if(mode==='coat'){
    R(5,39,9,23,accent);R(3,40,13,14,accent);
    R(3,28,14,2,'#b58948');R(5,20,10,2,'#bc9b65');
    line(c,4,-40,13,-29,'#d7b378');line(c,14,-40,9,-33,'#dba25f');
    for(let i=0;i<12;i++){let a=i*1.4;R(9+Math.cos(a)*4,34+Math.sin(a)*4,1,1,'#fff5bd')}
   }else{
    for(let i=0;i<4;i++){
     let x=3+i*4,j=Math.floor(rng(i,seed)*5);
     R(x,42,1,11+j,'#533126');R(x-1,34-j,3,13,['#a34825','#945326','#987934','#845633'][i]);
     R(x-1,34-j,1,11,['#d68b46','#bd6144','#d7ae53','#bf8a48'][i]);R(x-1,31-j,3,1,'#63412d')
    }
   }
   c.restore()
  }
  if(inn){paintedPanel(1,1,-1,22,'coat');paintedPanel(5,1,1,42,'noren')}
  if(merchant){paintedPanel(1,1,-1,22,'coat');paintedPanel(6,1,1,42,'noren')}
  if(farm){paintedPanel(1,1,-1,22,'reeds');paintedPanel(1,5,-1,22,'coat');paintedPanel(11,1,1,22,'reeds')}
  function lampion(x,y,kind){
   let p=screen(x,y),u=p.x,v=p.y-44;
   let R=(x,z,w,h,t)=>box2(c,u+x,v+z,w,h,t);
   R(-1,-24,2,19,'#291b1e');R(-3,-11,7,3,'#60382a');R(-5,-8,11,16,'#4b1d1b');R(-6,-6,13,12,'#652726');
   R(-4,-8,9,16,kind?'#df8c38':'#aa3020');R(-5,-6,11,12,kind?'#fbaa3e':'#d94326');
   R(-3,-6,6,12,kind?'#ffdd63':'#ff782a');R(-3,-6,3,10,kind?'#fff9b0':'#ffc451');R(0,9,1,7,'#c55927');
   for(let j=-6;j<8;j+=3)R(-5,j,11,1,'#6e352579');
   R(-3,7,7,2,'#44201d');R(-1,9,3,2,'#d5822e');R(-1,13,3,4,'#bd4425');
   falloff(c,u,v,32,35,[[0,'#fff3b581'],[.32,'#ff832941'],[1,'#ff6b1200']])
  }
  if(inn){lampion(1.35,4.85,0);lampion(7,1.31,0);lampion(11,1.35,0)}
  if(merchant){lampion(1.35,2.37,1);lampion(11.37,1.35,1)}
  if(farm)lampion(5.31,1.42,1);
  // Sun and lamps throw diffuse contact shadows across the tatami, painted once per room.
  for(let o of h.props){
   let heavy=['shelf','cabinet','screen','trunk','stove','table','bedding'].includes(o.type);
   let p=screen(o.x,o.y);
   if(o.type==='mat')continue;
   let sign=farm?-1:1;
   if(!night)poly(c,[[p.x-9,p.y-4],[p.x+10,p.y+3],[p.x+18,p.y+4],[p.x+3,p.y+11],[p.x-12,p.y+7]],'#24142a38');
   let a=heavy?30:18;
   falloff(c,p.x+3*sign,p.y+3,a,a*.38,[[0,'#180f1cd3'],[.43,'#2517277c'],[1,'#1e142100']])
  }
  for(let j=0;j<12;j++){
   let u=h.partition+.51+j*.052;
   floor(u,1,u+.1,9.93,'#21122235')
  }
  for(let side=0;side<2;side++)for(let i=0;i<(side?10:12);i+=2){
   let x=side?12:1+i,y=side?1+i:10;
   if(x===7&&y===10)continue;
   let q=screen(x,y);
   box2(c,q.x-2,q.y-10,5,15,'#30181b');box2(c,q.x-1,q.y-10,3,12,'#7e492b');box2(c,q.x-2,q.y-11,5,1,'#cc8844');
   box2(c,q.x-3,q.y-12,7,2,'#412523');box2(c,q.x-2,q.y-12,5,1,'#9d6543')
  }
  // Threshold, leading out into the woods
  if(!h.loft)for(let j=0;j<3;j++)floor(6,10.2+j*.26,7,10.46+j*.26,'#8b6147',-j*2);
  for(let x of [6,7]){let p=screen(x,10);box2(c,p.x-2,p.y-17,5,18,'#4c3124');box2(c,p.x,p.y-17,1,18,'#df9953');box2(c,p.x-3,p.y-18,7,3,'#301f1f')}
  for(let j=1;j<10;j++){let a=screen(h.partition+.5,j),b=screen(h.partition+.5,j+1);line(c,a.x,a.y,b.x,b.y,'#271b1e',3);line(c,a.x,a.y-1,b.x,b.y-1,'#d1945d')}
  if(state.night){c.fillStyle='#11214726';c.fillRect(0,0,w,height)}
 })
}
// A single directional light veil across objects and actors keeps their feet on the floor.
// The beam geometry is only regenerated when changing rooms, weather, time or viewport.
function cutawayLight(h,w,height){
 const night=state.night,dim=state.weather==='rain';
 return sprite(w,height,c=>{
  const at=(x,y)=>[Math.floor(w*.5)+(x-y-1)*22,Math.floor(height*.5)+(x+y-12)*11];
  const inside=h.small?[at(4,5),at(9,5),at(9,10),at(4,10)]:[at(1,1),at(12,1),at(12,10),at(1,10)];
  c.save();c.beginPath();for(let [x,y] of inside)c.lineTo(x,y);c.closePath();c.clip();
  c.fillStyle=night?'#11162a5d':dim?'#1420393a':'#21102120';c.fillRect(0,0,w,height);
  c.globalCompositeOperation='destination-out';
  for(let o of h.props)if(o.type==='lamp'||!night&&o.type==='table'){
   let [x,y]=at(o.x,o.y);
   falloff(c,x,y-9,84,59,[[0,'#000000ff'],[.52,'#00000066'],[1,'#00000000']])
  }
  c.globalCompositeOperation='source-over';
  for(let i of [2,3,5,8,9,10]){
   if(i===3&&h.id==='farmhouse')continue;
   let [x,y]=at(i,1.08);
   for(let j=0;j<2;j++){
    let d=45+36*j;
    poly(c,[[x,y],[x+22,y+11],[x+22-d*.48,y+11+d],[x-d*.48,y+d]],night?'#6297aa13':dim?'#fce2a611':'#ffd77727')
   }
   for(let j=1;j<=4;j++)line(c,x+j*5,y+j*2.5,x+j*5-33,y+j*2.5+69,'#38232724');
   for(let j=0;j<7;j++)line(c,x-j*5,y+j*10,x+22-j*5,y+11+j*10,'#251d2822')
  }
  c.restore();
  if(night)for(let [u,v] of (h.id==='inn'?[[1.35,4.85],[7,1.31],[11,1.35]]:h.id==='farmhouse'?[[5.31,1.42]]:[[1.35,2.37],[11.37,1.35]])){
   let [x,y]=at(u,v);falloff(c,x,y-44,44,42,[[0,'#ffae4b55'],[.25,'#fd732036'],[1,'#e16c1400']])
  }
  for(let j of [2.5,4.5,8.6,10.5]){
   let [x,y]=at(j,1.07);
   falloff(c,x-9,y-8,61,56,[[0,night?'#93bcda32':'#ffeb964d'],[.42,night?'#8476a31b':'#ffd77e2a'],[1,'#f8e7b000']])
  }
  for(let o of h.props)if(o.type==='lamp'){
   let [x,y]=at(o.x,o.y);
   falloff(c,x,y-5,66,39,[[0,night?'#ffba4874':'#ffce673c'],[.45,night?'#f47c2132':'#ff8f1f13'],[1,'#c4521900']])
  }
 })
}
// A repeated fishing boat and a plum branch run along the cedar rail. Baked
// panel by panel to preserve one-pixel joints and single-pass occlusion.
function screensFor(h){
 return Array.from({length:9},(_,index)=>{
   const i=index+1,door=i===h.opening;
   const art=sprite(26,73,c=>{
    let [x,y]=[13,66],top=door?56:55;
    c.translate(x,y);c.transform(-1,.5,0,1,11,-5.5);
    let R=(u,z,w,d,t)=>box2(c,u,-z,w,d,t);
    let g=c.createLinearGradient(0,-top,0,0);
    let pal=door?['#bf894b','#f8dc9c','#eed299','#a66430']:['#8c5536','#c99359','#dec084','#935e3a'];
    if(!door&&h.id==='merchant')pal=['#98704a','#d1ad6d','#e1c281','#734729'];
    if(!door&&h.id==='farmhouse')pal=['#805233','#b59257','#d6b47f','#845332'];
    if(state.night&&!door)pal=['#6b4434','#9e6547','#da995c','#744830'];
    pal.forEach((col,j)=>g.addColorStop(j/3,col));R(0,top,22,top,g);
    if(!door){
     let b=index*22;
     for(let u=0;u<22;u++){
      let t=b+u,j=5+Math.sin(t*.15)*2+Math.sin(t*.058)*2+rng(t,43);
      R(u,j+5,1,6,'#85593747');R(u,j+3,1,4,'#67574273');
      R(u,5+Math.sin(t*.11)+rng(t,i)*1.5,1,4,'#573f2c7b')
     }
     if(i===3||i===8){
      ell(c,11,-18,3.5,3.5,'#b24226a4');
      poly(c,[[5,-10],[10,-9],[17,-10],[14,-7],[8,-7]],'#3e393488');
      line(c,12,-10,12,-16,'#3e3934a8');poly(c,[[11,-15],[11,-11],[7,-11]],'#ead397ad')
     }
     if(i===1||i===6||i===9){
      for(let j=0;j<3;j++){
       let u=3+j*6,v=19+rng(i,j,22)*13;
       R(u,v,1,v-7,'#46382ea5');
       for(let k=0;k<5;k++)R(u-k*.56,v-k*1.83,k+1,2,'#4c4633af')
      }
     }
    }
    // A single bent branch crosses two leaves of the shoji. The painted
    // persimmons are a landmark for the hidden room even with the door shut.
    if(!door){
     const base=index*22;
     for(let j=0;j<22;j++){
      let t=base+j, z=34+Math.sin(t*.056)*6+Math.sin(t*.2)*1.5;
      R(j,z,1,2,'#603626be');
      if((t+5)%15===0){R(j-1,z+1,1,5,'#624028');ell(c,j-1,4-z,2.4,2.5,'#a3391f');R(j-1,z-2,1,1,'#ef9853')}
      if(t%9===2){R(j,z+2,2,2,'#586344');R(j+1,z+4,2,2,'#716833')}
     }
    }
    for(let i=0;i<=4;i++)R(i*5.5,top,i===0?2:1,top,i===0?'#452320':'#5d362892');
    for(let i=4;i<top;i+=6)R(0,i,22,1,'#63332387');
    if(!door&&h.id==='merchant'){
     // Navy brocade runs along the lower rails. Star studs echo the
     // lacquer cabinet and the brass-bound coffer in the next room.
     R(0,13,22,10,'#263745');R(0,13,22,1,'#d3a35f');
     for(let i=4;i<22;i+=7){R(i,10,1,4,'#8e7b4f');R(i-1,9,3,1,'#e1b070')}
    }else if(!door&&h.id==='inn'){
     R(0,10,22,8,'#62332e');R(0,10,22,1,'#a36140');
     for(let i=3;i<21;i+=4)R(i,9,1,5,'#8a4630')
    }
    R(-1,top,3,top,'#321e21');R(0,top,1,top,'#915231');
    R(0,4,22,4,'#45231f');R(0,4,22,1,'#af6735');
    R(0,top+1,22,3,'#321e20');R(0,top+1,22,1,'#d5924b');
    if(door){
     R(21,56,2,56,'#3c2423');R(19,30,3,10,'#4b2921');R(19,29,1,8,'#db9c4c');
     R(2,51,17,2,'#733b26');R(2,6,17,1,'#713f2f');
     R(9,43,5,12,'#6e3126');R(10,42,3,10,'#ad4626');
     for(let j of [35,39]){R(11,j+1,1,3,'#f4d797');R(10,j,3,1,'#f4d797')}
    }
   });
   return {x:h.partition+.5,y:i+.5,type:'partition',art,door}
 })
}
function screenSection(o,p,pp,open){
 let crop=0;
 if(o.door){
  const motion=cachedInterior.slide;
  if(motion){
   const t=clamp((visualTime-motion.time)/.32,0,1);
   crop=Math.round(26*(motion.open?t:1-t)**2*(motion.open?3-2*t:1+2*t));
   if(t===1)cachedInterior.slide=null
  }else crop=open?26:0;
  if(crop===26)return;
 }
 const overlap=player.x<homes[state.room].partition+.6&&p.y>=pp.y-5?
   clamp((32-Math.abs(p.x-pp.x))*.075,0,1)*clamp((65-p.y+pp.y)*.055,0,1):0;
 if(overlap)ctx.globalAlpha=1-overlap*(o.door?.53:.83);
 ctx.drawImage(o.art,0,0,26-crop,73,Math.round(p.x)-13+crop,Math.round(p.y)-66-Math.round(crop/2),26-crop,73);
 if(overlap)ctx.globalAlpha=1
}
function drawInside(dt){
 visualTime+=dt;locateRoomCamera();
 let h=homes[state.room],r=state.homeRecords[h.id],origin=screen(6.5,5.5),season=typeof valleySeason==='function'?valleySeason():'autumn',k=[state.room,state.night,season,state.weather].join('/');
 if(!cachedInterior||cachedInterior.key!==k)cachedInterior={key:k,art:h.small?hutPlate(h,season):cutawayBase(h.cabin?{...h,id:h.loft?'inn':'merchant'}:h,season),fixtures:h.props.concat(h.decor,h.small?[]:screensFor(h)).sort((a,b)=>a.x+a.y-b.x-b.y)};
 let plate=cachedInterior.art;
 ctx.drawImage(plate,Math.round(origin.x)-Math.floor(plate.width*.5),Math.round(origin.y)-Math.floor(plate.height*.5));
 if(h.stairs)drawStaircase(h);
 let draws=cachedInterior.fixtures.slice();
 for(let obj of [player,...state.roomDrops]){
  if(obj!==player&&(obj.room!==h.id||!obj.items.length))continue;
  let i=draws.findIndex(o=>o.x+o.y>obj.x+obj.y);if(i<0)draws.push(obj);else draws.splice(i,0,obj)
 }
 const pp=screen(player.x,player.y);
 // A tatami panel lies flat even when the player approaches it from
 // behind. Paint it before all feet, including dropped goods.
 for(let o of h.props)if(o.type==='mat'){
  let p=screen(o.x,o.y);drawHamletArt(ctx,'mat',p.x,p.y,1,{open:!!state.pattern,shadow:false})
 }
 for(let o of draws){
  let p=screen(o.x,o.y);
  if(o===player){ctx.save();ctx.translate(0,-stairHeight(h));drawHuman(player,'player',player.x,player.y,1.25);ctx.restore();continue}
  if(o.kind==='furniture'){drawParcel(o,p,pp);continue}
  if(o.items&&o.room){drawObj({...o,type:'drop'});continue}
  if(o.type==='partition'){screenSection(o,p,pp,r.slide);continue}
  if(o.type!=='mat'){
   let tall=['screen','shelf','cabinet'].includes(o.type),blocked=p.y>pp.y&&p.y-pp.y<(tall?48:16)&&Math.abs(p.x-pp.x)<(tall?22:14);
   if(blocked)ctx.globalAlpha=tall?.38:.74;
   let art=o.type==='table'&&h.id==='inn'&&!o.clue?'supper':o.type==='table'&&h.id==='merchant'?'accounts':o.type==='bedding'&&h.id==='inn'&&o.label?'futon':o.type==='bedding'&&h.id==='farmhouse'?'quilt':o.type;
   drawHamletArt(ctx,art||'sacks',p.x,p.y,o.scale||1,{open:!!r.searched[o.id]&&!r.searched[o.id].items.length});ctx.globalAlpha=1;
   if(o.type==='table'&&o.clue)drawHamletArt(ctx,'scroll',p.x,p.y-10,.84,{shadow:false})
  }
 }
 cachedInterior.light??=cutawayLight(h,plate.width,plate.height);
 ctx.drawImage(cachedInterior.light,Math.round(origin.x)-Math.floor(plate.width*.5),Math.round(origin.y)-Math.floor(plate.height*.5));
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let o of h.props)if(o.type==='lamp'){
  let p=screen(o.x,o.y),s=state.night?43:33;
  const direct=player.x<h.partition||o.x>h.partition||r.slide&&Math.abs(o.y-h.opening-.5)<1;
  const visible=direct?1:.24;
  ctx.globalAlpha=visible*((state.night?.67:.45)+.08*Math.sin(visualTime*4+o.y));
  ctx.drawImage(lightStamp(s,'fire'),Math.round(p.x-s),Math.round(p.y-s-13));ctx.drawImage(lightStamp(19,'lamp'),Math.round(p.x-19),Math.round(p.y-31))
 }
 ctx.restore();
 for(let i=0;i<16;i++){
  let a=screen(2+rng(i,37)*8,1.6+rng(i,86)*3),t=visualTime*.52+i;
  box2(ctx,a.x+Math.sin(t)*8,a.y+Math.cos(t*.82)*9-14,1,1,'#ffe6ab93')
 }
 // A night moth circles the standing lamp in the entrance.
 if(!liteGraphics()&&state.night){
  let first=h.props.find(o=>o.type==='lamp');
  if(first){
   const p=screen(first.x,first.y),a=visualTime*2.27;
   let x=p.x+Math.sin(a)*13,y=p.y-21+Math.cos(1.7*a)*6;
   box2(ctx,x,y,1,2,'#6f5039');box2(ctx,x-1,y+Math.sin(a*9),1,1,'#f6d486');box2(ctx,x+1,y+Math.sin(a*9),1,1,'#ffe1b2')
  }
 }
 const targets=activeRoomTargets(),near=nearestInside();
 let door=screen(6.5,10.35);
 if(!h.loft)for(let j=0;j<2;j++){let x=door.x-j*3,y=door.y+j*1.5;line(ctx,x+1,y-4,x-5,y,'#ffdb92');line(ctx,x-5,y,x+2,y+2,'#ffdb92')}
 for(let o of targets){
   if(o.kind==='fixture'&&r.searched[o.id]&&!r.searched[o.id].items.length&&!(o.clue==='cache'&&!state.pattern))continue;
   if(o.kind==='furniture'||o.kind==='exit'||o.kind==='slide'&&r.slide)continue;
   let p=screen(o.x,o.y),y=p.y-(o.type==='mat'?4:o.kind==='slide'?58:o.type==='shelf'?51:o.type==='cabinet'?43:22);
   // Never place a loot glint over the actor's hat or silhouette.
   if(Math.abs(p.x-pp.x)<14&&y>pp.y-56&&y<pp.y+3)continue;
   let glow=Math.sin(visualTime*2.5+o.y);
   if(glow<-.6&&o.kind!=='slide')continue;
   box2(ctx,p.x-2,y,5,1,'#f5cf82');box2(ctx,p.x,y-2,1,5,'#ffebb8');box2(ctx,p.x,y,1,1,'#ffffff')
 }
 drawFurnishPreview();
 paintArtFeedback(dt);
 if(waypoints.length){let q=waypoints.at(-1),p=screen(q.x,q.y);ell(ctx,p.x,p.y,5,2,'#ffe9abbb')}
 if(near&&!panelOpen){
  let p=screen(near.x,near.y);
  ctx.strokeStyle='#ffdfa7bc';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(p.x,p.y+1,13,6,0,0,Math.PI*2);ctx.stroke()
 }
 for(let f of floaters){let p=screen(f.x,f.y);ctx.globalAlpha=clamp(f.life,0,1);ctx.font='bold 9px Georgia';ctx.fillStyle='#fff0ae';ctx.textAlign='center';ctx.fillText(f.text,p.x,p.y-51-(1-f.life)*17);ctx.globalAlpha=1}
}
function drawRoomPlan(c,w,h){
 let a=homes[state.room],r=state.homeRecords[a.id],dx=w/13,dy=h/11;
 c.fillStyle='#131d27';c.fillRect(0,0,w,h);c.fillStyle='#82664a';c.fillRect(dx,dy,11*dx,9*dy);
 for(let x=1;x<12;x++)for(let y=1;y<10;y++)if(!indoorWalk(x+.5,y+.5)){c.fillStyle=x===a.partition?'#201c20':'#4a3832';c.fillRect(x*dx,y*dy,dx+.5,dy+.5)}
 if(a.stairs){
  c.fillStyle='#dfbd77';for(let i=0;i<6;i++)c.fillRect(2*dx,(2+i*.5)*dy,dx,.34*dy)
 }
 if(!a.loft){c.fillStyle='#ca6450';c.fillRect(6*dx,9.33*dy,dx,dy)}

 c.fillStyle='#fff1b5';c.beginPath();c.arc(player.x*dx,player.y*dy,Math.max(2,w*.015),0,Math.PI*2);c.fill()
}
function roomPlan(){panel(homes[state.room].name,'Floor plan','<canvas id="floorPlan" class="map-large" width="364" height="308"></canvas><p class="note">Your position is ivory. '+(homes[state.room].loft?'The gold steps lead downstairs.':'The red mat marks the exit.')+(homes[state.room].small?'':' Tap the sliding screen to open the next room.')+'</p>','map');drawRoomPlan($('floorPlan').getContext('2d'),364,308)}
// The ground is painted once. Speckles stay put when the camera scrolls.
function paintVerge(c){
 const tuft=['#283e2e','#748e4c','#9cac57','#475e35','#586d39'];
 for(let y=-2;y<H+2;y++)for(let x=-2;x<W+2;x++){
  let tile=tileAt(x,y);if(!tile||!['grass','camp','moss'].includes(tile.kind))continue;
  let px=(x-y)*HALF+atlasOX,py=(x+y+1)*HH+atlasOY;
  if(visualTerrain(x,y)==='camp'||(x<15&&y<25&&tile.kind==='path'))continue;
  let shade=.5+.25*Math.cos(.51*x-.96*y)+.25*Math.cos(.88*x+.41*y);
  if(shade<.32)continue;
  let n=tile.block?11:shade>.7?7:3;
  for(let j=0;j<n;j++){
   let u=rng(x*9+y,j,86)-.5,v=rng(x*y+13,j,15)-.5,a=px+Math.round((u-v)*22),b=py+Math.round((u+v)*11);
   let dry=y<15&&x<22,cl=dry?'#c8984a':tuft[(x+2*j+y)%4+1];
   c.fillStyle='#26382266';c.fillRect(a-2,b,6,1);
   if(j%3===0){c.fillStyle=tuft[0]+'99';c.fillRect(a,b-3,1,3);c.fillRect(a+1,b-2,1,2);c.fillStyle=cl;c.fillRect(a-1,b-3,1,2);c.fillRect(a+2,b-2,1,2)}
   else{c.fillStyle=cl;c.fillRect(a,b-1,2,1)}
   if(j===1&&shade>.8){c.fillStyle='#edd78d';c.fillRect(a+1,b-3,1,1);c.fillRect(a+4,b-2,2,1)}
  }
 }
 // Copper leaf drifts below maple canopies
 for(let o of props){
  if(!/maple_red|oak_autumn|sakura|ginkgo/.test(o.art)||o.distant)continue;
  let x=(o.x-o.y)*HALF+atlasOX,y=(o.x+o.y)*HH+atlasOY;
  const pal=o.art.includes('sakura')?['#ebd6ac','#d697ab','#ecbba4']:['#b77935','#ce6826','#dfac42'];
  c.globalAlpha=.67;
  for(let i=0;i<34;i++){
   let a=rng(i,o.x,42)*Math.PI*2,r=8+rng(i,o.y,22)*36;
   let px=Math.round(x+Math.sin(a)*r)+9,py=Math.round(y+Math.cos(a)*r*.48);
   c.fillStyle=pal[i%3];c.fillRect(px,py,1+i%3,1);if(i%4===1)c.fillRect(px+1,py-1,1,1)
  }
  c.globalAlpha=1
 }
}
let lastMovingGroup='',windClumps=[];
function hollowAir(){
 if(liteGraphics())return;
 let night=state.night;
 if(!night&&state.weather==='clear'){
  ctx.save();ctx.globalCompositeOperation='screen';
  let p=screen(player.x,player.y);
  let glow=lightStamp(144,'lamp');
  ctx.globalAlpha=.29;ctx.drawImage(glow,Math.round(p.x-200),Math.round(p.y-192));
  ctx.restore()
 }
 const windGroup=viewIndexKey;
 if(windGroup!==lastMovingGroup){
  lastMovingGroup=windGroup;
  windClumps=viewportList.filter(o=>o.art&&/maple_red|oak_autumn|sakura|ginkgo|b_reeds|b_grass_tall|f_crop_wheat/.test(o.art))
 }
 for(let o of windClumps){
  let p=screen(o.x,o.y);
  if(p.x< -28||p.x>viewport.w+28||p.y< -14||p.y>viewport.h+83)continue;
  if(/reeds|grass|crop/.test(o.art)){
   let t=visualTime*1.7+o.x/2+o.y,s=Math.round(Math.sin(t)*1.8);
   for(let i=0;i<4;i++){
    let a=Math.round(p.x-8+i*4),b=Math.round(p.y-2-i%2*2);box2(ctx,a,b-2,1,3,'#667d39');box2(ctx,a+s,b-4,1,2,'#a2a74a')
   }
  }else{
   let j=(visualTime*.18+o.x*3.91+o.y*.3)%1,dx=p.x+Math.sin(j*10+o.y)*9+j*18-13,dy=p.y-59+j*56;
   ctx.globalAlpha=.75*Math.sin(j*3.14159);box2(ctx,dx,dy,2,1,o.art.includes('sakura')?'#ffcebe':'#ffc45e');box2(ctx,dx+1,dy-1,1,1,o.art.includes('sakura')?'#f5a7a5':'#df772c');ctx.globalAlpha=1
  }
 }
 // Reeds catch reflected light on the moving river.
 if(night||state.weather!=='clear')return;
 for(let i=0;i<3;i++){
  let u=visualTime*.39+i*2.4,p=screen(6.85+Math.sin(u*1.65)*2.1,24.6+Math.cos(u*.88)*2.18);
  if(p.x<-10||p.y<0||p.x>viewport.w||p.y>viewport.h)continue;
  let y=p.y-10+Math.sin(u*4)*4,w=Math.sin(u*19)>0?2:1;
  box2(ctx,p.x-w,y,w,2,'#f8d992');box2(ctx,p.x+1,y-1,w,2,'#ffefbb');box2(ctx,p.x,y,1,2,'#554236')
 }
}
