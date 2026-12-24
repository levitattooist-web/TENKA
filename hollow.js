/* Kiri Hollow. Buildings use an outdoor anchor and a walkable cutaway on the same 2:1 axes.
   Store only changed contents, open screens, clues and drops. All decor is authored here. */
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
 h.props=h.objects.map(([type,x,y,label,zone,goods,clue],i)=>({type,x:x+.5,y:y+.5,label,name:label,zone,goods,clue,kind:'fixture',id:id+'-'+type+'-'+x+'-'+y}));
 h.slide={kind:'slide',id:'shoji-'+id,x:h.partition+.5,y:h.opening+.5,label:'Slide screen'};
 h.exit={kind:'exit',id:'exit-'+id,x:6.5,y:9.7,label:'Leave for Kiri Hollow'};
 h.solid=new Set(h.props.filter(o=>o.type!=='mat').map(o=>keyAt(Math.floor(o.x),Math.floor(o.y))));
}
function inHollow(){return !state.room&&player.x<15.8&&player.y>=8.3&&player.y<25.5}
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
 for(let [x,y,a,s] of [[5.15,30.97,'b_woodpile',1.2],[5.59,31.7,'b_sacks',.9],[5.6,33.05,'j_lantern_post',1.15],[8.39,30.05,'b_bench_nesw',1.1],[9.85,32.72,'b_stump',.83],[9.49,34.06,'b_log_nwse',.95],[7.9,36.28,'b_flowers_white',1.1],[3.49,32.0,'j_maple_red_large',1.76],[4.45,35.57,'j_pine_garden',1.67],[13.85,34.38,'j_bamboo_grove',1.6],[13.55,30.72,'j_maple_red_large',1.5],[2.6,29.46,'j_ginkgo_gold',1.56],[11.3,32.85,'j_tsukubai',1.02],[4.8,29.3,'j_shrub_azalea',1.3],[7.2,29.18,'b_flowers_white',.85],[9.45,28.22,'j_lantern_post',1.08]]){put(a,x,y,s,s>1.4);props.at(-1).trim=true}
 // The approach steps are part of the door hit area. Keep clutter out of this sightline.
 props=props.filter(o=>{
   if(o.tall&&o.x>14&&o.x<19&&o.y>17&&o.y<24&&o.x-o.y>-5.7&&o.x-o.y< -2.35&&tileAt(o.x,o.y)?.block){
    tileAt(o.x,o.y).block=false;return false
   }
   return true
 });
 staticBuckets=null;
}
function drawHouse(o,p){
 const h=homes[o.home],behind=player.x<o.x+2.55&&player.y<o.y+2.05&&Math.abs(p.x-screen(player.x,player.y).x)<111&&player.x+player.y<o.x+o.y+.35;
 ctx.globalAlpha=behind?.34:1;
 drawHamletArt(ctx,h.id,p.x,p.y,1,{night:state.night,open:Math.hypot(player.x-o.x,player.y-o.y-2.35)<1.46});
 ctx.globalAlpha=1;
}
function houseHit(x,y){
 for(let q of doors){
  if(!state.seen[keyAt(Math.floor(q.x),Math.floor(q.y))])continue;
  let h=homes[q.id],p=screen(h.x,h.y);
  if(Math.abs(x-p.x)/99+Math.abs(y-p.y+34)/77<1)return q;
 }
}
function restoreHollow(){
 if(!homes[state.room])state.room=null;
 if(state.room){if(!indoorWalk(player.x,player.y)){player.x=6.5;player.y=8.5}locateRoomCamera()}
 else if(!walkable(player.x,player.y)){
   for(let i=1;i<9;i++)for(let j=-i;j<=i;j++)for(let k=-i;k<=i;k++)if(walkable(Math.floor(player.x)+j+.5,Math.floor(player.y)+k+.5)){
    player.x=cam.x=Math.floor(player.x)+j+.5;player.y=cam.y=Math.floor(player.y)+k+.5;return
   }
 }
}
function changeScene(id,x,y){
 state.room=id;keys.clear();waypoints=[];pending=null;nearId=null;floaters=[];artParticles=[];
 Object.assign(player,{x,y,dir:id?5:1,moving:false,dodgeT:0,blocking:false,artAction:null,swing:0});
 cam.x=x;cam.y=y;lastMapSignature='';resize();if(id)locateRoomCamera();else reveal(true);
 if(ambient)ambient.volume=id?.085:.24;
 canvas.animate?.([{opacity:.3},{opacity:1}],{duration:220});updateHud();save()
}
function enterHome(q){
 if(player.y<q.y-.65){moveTo(q.x,q.y,q);return}
 if(enemies.some(e=>e.hp>0&&e.aggro&&dist(e,player)<2.3)){toast('Lose your pursuer first.',true);return}
 state.homeRecords[q.id]??={searched:{},slide:false};
 state.discovered.kiri=true;
 changeScene(q.id,6.5,8.5)
}
const insideBounds=(x,y)=>x>=1&&y>=1&&x<12&&y<10;
function indoorWalk(x,y){
 if(!insideBounds(x,y))return false;
 let h=homes[state.room],a=Math.floor(x),b=Math.floor(y);
 if(a===h.partition&&b<=8&&(b!==h.opening||!state.homeRecords[h.id].slide))return false;
 if(a===h.partition&&b===9)return false;
 return !h.solid.has(keyAt(a,b))
}
function activeRoomTargets(){
 const h=homes[state.room],r=state.homeRecords[h.id];
 h.slide.label=r.slide?'Close screen':'Slide screen';
 return [h.exit,h.slide,...h.props.filter(o=>o.label),...state.roomDrops.filter(d=>d.room===h.id&&d.items.length)]
}
function canReachRoom(q,from=player){
 if(q.kind==='slide')return dist(from,q)<1.7;
 let h=homes[state.room],a=h.partition;
 return dist(from,q)<1.7&&(Math.floor(from.x)===a||Math.floor(q.x)===a||(from.x<a)===(q.x<a)||state.homeRecords[h.id].slide&&Math.abs(q.y-h.opening-.5)<.8)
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
 if(q.kind==='exit'){changeScene(null,h.x,h.y+2.64);return}
 if(q.kind==='slide'){
  if(r.slide&&Math.floor(player.x)===h.partition){toast('Step clear of the screen.');return}
  r.slide=!r.slide;nearId=null;lastMapSignature='';save();return
 }
 if(q.kind==='loot'){openLoot(q);return}
 let s=r.searched[q.id]??={items:Object.entries(q.goods).map(([id,n])=>({id,n}))};
 let d=state.discovered;
 if(q.clue==='cache'){
  if(!d.pattern&&d.letter&&d.ledger){
   d.pattern=true;s.items=[{id:'jade',n:1},{id:'cloth',n:2}];artBurst(q.x,q.y,'gold');sfx('unlock');
   note('Beneath the inn mat, a folded sling pattern. A carpenter can reinforce my satchel.');
  }
 }else if(q.clue&&!d[q.clue]){d[q.clue]=true;note(q.label+' · '+q.zone);sfx('quest')}
 const description=q.clue==='cache'&&d.pattern?'Under the false board, a sling stitched with three red knots. You copied the pattern. A carpenter’s bench can now reinforce your satchel.':q.zone;
 animateActor('pickup',q);save();
 if(!s.items.length){
   panel(q.name,h.name,'<p class="panel-lead">'+description+'</p><div class="note">'+(s.counted?'Already searched · empty':q.clue&&q.clue!=='cache'?'Recorded in your journal.':q.clue==='cache'&&!d.pattern?'You need to know how the board is fastened.':'Nothing to take.')+'</div><button class="primary wide" onclick="closePanel()">Back to the room</button>','reading');return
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
 if(!state.discovered.pattern)return '';
 if(state.discovered.straps)return '<div class="feature"><h3>Ferry sling · fitted</h3><p>Four extra satchel slots.</p></div>';
 return '<div class="feature"><h3>Ferry sling</h3><p>Permanent +4 satchel capacity · Carpenter’s bench</p><small>'+requirements({cost:42,need:{cloth:2,iron:1}})+'</small><button class="primary wide" onclick="makeSling()" '+(!hasBuild('workbench')||state.gold<42||held('cloth')<2||!held('iron')?'disabled':'')+'>Sew the sling</button></div>'
}
function makeSling(){
 if(!inventorySafe()||state.discovered.straps||!state.discovered.pattern||!hasBuild('workbench')||state.gold<42||held('cloth')<2||!held('iron'))return;
 state.gold-=42;addItem(state.stash,'cloth',-2);addItem(state.stash,'iron',-1);state.discovered.straps=true;note('Fitted the ferry sling.');sfx('build');save();openCraft(false)
}
// Cutaway rendering. The footprint stays at the shared camera scale. The room can track the player on narrow screens.
function locateRoomCamera(){
 let mid=screen(6.5,5.5),p=screen(player.x,player.y),dx=clamp(p.x-mid.x,-220,220),dy=clamp(p.y-mid.y,-108,108);
 let sx=22+dx*clamp((545-viewport.w)/175,0,.95),sy=-14+dy*clamp((355-viewport.h)/110,0,.8);
 cam.x=6.5+(sx/22+sy/11)/2;cam.y=5.5+(sy/11-sx/22)/2
}
function cutawayBase(h){
 return sprite(viewport.w,viewport.h,(c,w,height)=>{
  let tone=c.createRadialGradient(w*.5,height*.5,height*.15,w*.5,height*.5,w*.74);
  tone.addColorStop(0,'#384447');tone.addColorStop(.62,'#15242d');tone.addColorStop(1,'#080f1b');c.fillStyle=tone;c.fillRect(0,0,w,height);
  // Woodland silhouettes at the edge of the cutaway
  for(let j=0;j<4;j++){
   c.globalAlpha=.18+j*.035;
   for(let i=0;i<22;i++){
    let x=rng(i,j,13)*w,y=(rng(j,i,159)*.9+.24)*height;
    if(Math.abs(x-w*.5)/w+Math.abs(y-height*.5)/height<.42)continue;
    let im=envImages[i%3===0?'j_bamboo_grove':'b_tree_pine'];
    if(im?.naturalWidth)c.drawImage(im,Math.round(x)-60,Math.round(y)-153,123,175)
   }
  }
  c.globalAlpha=1;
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
  floor(1,1,12,10,'#4e332a');
  const boards=h.id==='merchant'?['#8c5741','#9c6748','#905c40','#84543c']:['#81553d','#8a593d','#895a41','#936246'];
  for(let j=0;j<27;j++)for(let i=0;i<5;i++){
   let x=Math.max(1,i*3+.4*(j%3)-.45),y=1+j/3,u=Math.min(12,(i+1)*3+.4*(j%3)-.45);
   if(u<=x)continue;floor(x+.02,y+.025,u,y+.305,boards[Math.floor(rng(i,j,20)*4)]);
   edge(x,y+.016,u,y+.016,0,'#d89e6555');let v=x+(u-x)*rng(i,j,42);edge(v,y+.15,Math.min(v+.7,u),y+.15,0,'#44291b60')
  }
  function mat(x,y,dx,dy,other){
   floor(x,y,x+dx,y+dy,'#39332b');floor(x+.04,y+.045,x+dx-.04,y+dy-.045,other?'#c6a26b':'#baa16c');
   for(let j=1;j<12;j++){let v=j/12;edge(x+.07,y+dy*v,x+dx-.07,y+dy*v,0,j%2?'#735c353a':'#ffe59947')}
   for(let v of [x+.04,x+dx-.04])edge(v,y,v,y+dy,0,h.accent,2)
  }
  if(h.id==='merchant'){
   for(let j=0;j<3;j++)for(let i=0;i<2;i++)mat(2.5+i*2,3+j,2,1,i===1);
   for(let j=0;j<4;j++)mat(9,4+j,2,1,j%2);
   floor(2,6.4,7.6,7.45,'#613729');floor(2.08,6.46,7.52,7.38,'#54445a');
   for(let x=2.55;x<7.6;x+=.9){let q=screen(x,6.95);ell(c,q.x,q.y,5,2,'#c49254');ell(c,q.x,q.y,3,1,'#793e36')}
  }else{
   for(let x of [2,4,8,10])for(let y=3;y<9;y++)if(x>6||y<(h.id==='inn'?9:7))mat(x,y,2,1,(x/2+y)%2);
  }
  for(let i=0;i<130;i++){
   let a=1.2+rng(i,5,17)*10.6,b=1.25+rng(i,7,24)*8.4;
   if(i%3===0&&a>3&&b>4)continue;
   let q=screen(a,b);box2(c,q.x,q.y,1+i%3,1,i%2?'#fcd99038':'#46271938')
  }
  floor(5.9,8.86,7.1,10.32,'#382425');floor(5.96,8.89,7.04,10.22,'#974533');
  for(let u of [6.03,6.96])edge(u,8.9,u,10.24,0,'#ffbf67');
  for(let j of [9,9.1,10,10.1])edge(6,j,7,j,0,'#d7aa63');
  // Timber uprights, fire-darkened beams and paper windows
  for(let side=0;side<2;side++){
   let len=side?9:11;
   for(let i=0;i<len;i++){
    let x=side?1:i+1,y=side?i+1:1,u=x+1-side,v=y+side;
    let windowed=side?[2,3,6,7].includes(i):[1,2,4,7,8,9].includes(i);
    face(x,y,u,v,47,0,side?'#72503b':'#664233');face(x,y,u,v,42,12,windowed?(state.night?'#6e9192':side?'#f9d89a':'#ffebb4'):side?'#b18a61':'#be9366');
    if(windowed){
     for(let j=1;j<5;j++){
      let p=screen(x+(1-side)*j/5,y+side*j/5);
      line(c,p.x,p.y-41,p.x,p.y-12,'#603827bb')
     }
     for(let j=16;j<42;j+=5)edge(x,y,u,v,j,'#673d2aa9');
    }
    for(let j of [3,8,11,41,45,47])edge(x,y,u,v,j,j===47?'#b18256':'#38262a',j===41?3:1);
    let p=screen(x,y);box2(c,p.x-2,p.y-46,4,48,'#3e2826');box2(c,p.x,p.y-45,1,44,'#906441');
    if(i%3===0){box2(c,p.x-4,p.y-42,9,4,'#432e29');box2(c,p.x-4,p.y-43,9,1,'#d69958')}
   }
  }
  for(let side=0;side<2;side++)for(let j=0;j<10;j++)floor(1,1,side?1+j*.14:12,side?10:1+j*.14,'#24182b0d');
  if(!state.night){
   for(let i of [2,3,5,8,9,10]){
    let p=screen(i,1.1);poly(c,[[p.x,p.y],[p.x+21,p.y+11],[p.x-13,p.y+51],[p.x-34,p.y+40]],'#ffe08b30');
    for(let j=1;j<=4;j++)line(c,p.x+j*5,p.y+j*2.5,p.x+j*5-34,p.y+j*2.5+40,'#39232922')
   }
  }
  for(let j=1;j<12;j++)if(j!==6){face(j,10,j+1,10,4,0,'#382423');edge(j,10,j+1,10,4,'#a67047',2)}
  for(let j=1;j<=9;j++){face(12,j,12,j+1,4,0,'#402825');edge(12,j,12,j+1,4,'#c6864a',2)}
  // Household details: indigo dyer's hangings, ink landscape, drying bundles.
  let banner=h.id==='inn'?'#6e3232':h.id==='merchant'?'#283b57':'#455645';
  for(let j of [4,7]){
    let u=j===4?3.02:6.02,p=screen(1,u),x=p.x,y=p.y-40;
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
   box2(c,p.x-7+j*3,p.y-39+j,1,5+j%3,'#563723');
   box2(c,p.x-8+j*3,p.y-34+j,3,6-j%3,h.id==='inn'?'#ab4d32':'#92703e');
   box2(c,p.x-8+j*3,p.y-34+j,1,4,'#ecc15f')
  }
  if(h.id==='farmhouse'){drawHamletArt(c,'basket',screen(1.48,5.31).x,screen(1.48,5.31).y,.82);drawHamletArt(c,'bucket',screen(1.66,5.87).x,screen(1.66,5.87).y,.7)}
  // Threshold, leading out into the woods
  for(let j=0;j<3;j++)floor(6,10.2+j*.26,7,10.46+j*.26,'#8b6147',-j*2);
  for(let x of [6,7]){let p=screen(x,10);box2(c,p.x-2,p.y-17,5,18,'#4c3124');box2(c,p.x,p.y-17,1,18,'#df9953');box2(c,p.x-3,p.y-18,7,3,'#301f1f')}
  for(let j=1;j<10;j++){let a=screen(h.partition+.5,j),b=screen(h.partition+.5,j+1);line(c,a.x,a.y,b.x,b.y,'#271b1e',3);line(c,a.x,a.y-1,b.x,b.y-1,'#d1945d')}
  if(state.night){c.fillStyle='#1121414a';c.fillRect(0,0,w,height)}
 })
}
function screenSection(p,door,open){
 if(open&&door)return;
 let a=p.x+11,b=p.y-5.5,ht=door?31:25;
 ctx.save();
 if(!door&&player.x<homes[state.room].partition+.6&&Math.abs(p.x-screen(player.x,player.y).x)<32&&p.y>screen(player.x,player.y).y-3)ctx.globalAlpha=.32;
 poly(ctx,[[a,b],[a-22,b+11],[a-22,b-ht+11],[a,b-ht]],door?'#e9c88e':'#c19869');
 for(let i=0;i<=4;i++)line(ctx,a-i*5.5,b+i*2.75,a-i*5.5,b+i*2.75-ht,i===0?'#492921':'#955e36',!i?3:1);
 for(let j=0;j<=ht;j+=5)line(ctx,a,b-j,a-22,b-j+11,'#845131');
 for(let j of [ht,0])line(ctx,a,b-j,a-22,b-j+11,'#402621',3);
 line(ctx,a,b-ht-1,a-22,b-ht+10,'#bc8353');
 if(door){box2(ctx,p.x-6,p.y-17,3,8,'#552d27');box2(ctx,p.x-5,p.y-16,1,6,'#f5c584')}
 ctx.restore()
}
function drawInside(dt){
 visualTime+=dt;locateRoomCamera();
 let h=homes[state.room],r=state.homeRecords[h.id],origin=screen(1,1),k= Math.round(origin.x)+','+Math.round(origin.y);
 if(!cachedInterior||cachedInterior.key!==k)cachedInterior={key:k,art:cutawayBase(h)};
 ctx.drawImage(cachedInterior.art,0,0);
 let draws=[...h.props,...state.roomDrops.filter(o=>o.room===h.id&&o.items.length),player];
 for(let j=1;j<=9;j++)draws.push({x:h.partition+.5,y:j+.5,type:'partition',door:j===h.opening});
 draws.sort((a,b)=>a.x+a.y-b.x-b.y);
 const pp=screen(player.x,player.y);
 for(let o of draws){
  let p=screen(o.x,o.y);
  if(o===player){drawHuman(player,'player',player.x,player.y,1.25);continue}
  if(o.type==='partition'){screenSection(p,o.door,r.slide);continue}
  if(o.type==='mat'){
   drawHamletArt(ctx,'mat',p.x,p.y,1,{open:!!state.discovered.pattern,shadow:false})
  }else{
   if(p.y>pp.y&&p.y-pp.y<34&&Math.abs(p.x-pp.x)<16)ctx.globalAlpha=.45;
   drawHamletArt(ctx,o.type||'sacks',p.x,p.y,1.07,{open:!!r.searched[o.id]&&!r.searched[o.id].items.length});ctx.globalAlpha=1;
   if(o.type==='table'&&o.clue)drawHamletArt(ctx,'scroll',p.x,p.y-10,.84,{shadow:false})
  }
 }
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let o of h.props)if(o.type==='lamp'){
  let p=screen(o.x,o.y),f=o.type==='lamp',s=f?67:37;
  ctx.globalAlpha=(f?.86:.35)+.09*Math.sin(visualTime*4+o.y);
  ctx.drawImage(lightStamp(s,'fire'),Math.round(p.x-s),Math.round(p.y-s-(f?18:7)))
 }
 ctx.restore();
 for(let i=0;i<16;i++){
  let a=screen(2+rng(i,37)*8,1.6+rng(i,86)*3),t=visualTime*.52+i;
  box2(ctx,a.x+Math.sin(t)*8,a.y+Math.cos(t*.82)*9-14,1,1,'#ffe6ab93')
 }
 const targets=activeRoomTargets(),near=nearestInside();
 let door=screen(6.5,10.35);
 for(let j=0;j<2;j++){let x=door.x-j*3,y=door.y+j*1.5;line(ctx,x+1,y-4,x-5,y,'#ffdb92');line(ctx,x-5,y,x+2,y+2,'#ffdb92')}
 for(let o of targets){
   if(o.kind==='fixture'&&r.searched[o.id]&&!r.searched[o.id].items.length&&!(o.clue==='cache'&&!state.discovered.pattern))continue;
   if(o.kind==='exit'||o.kind==='slide'&&r.slide)continue;
   let p=screen(o.x,o.y),y=p.y-(o.type==='mat'?4:o.kind==='slide'?36:['shelf','cabinet'].includes(o.type)?35:22);
   let glow=Math.sin(visualTime*2.5+o.y);
   if(glow<-.6&&o.kind!=='slide')continue;
   box2(ctx,p.x-2,y,5,1,'#f5cf82');box2(ctx,p.x,y-2,1,5,'#ffebb8');box2(ctx,p.x,y,1,1,'#ffffff')
 }
 paintArtFeedback(dt);
 if(waypoints.length){let q=waypoints.at(-1),p=screen(q.x,q.y);ell(ctx,p.x,p.y,5,2,'#ffe9abbb')}
 if(near&&!panelOpen){
  let p=screen(near.x,near.y);
  ctx.strokeStyle='#ffdfa7bc';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(p.x,p.y+1,13,6,0,0,Math.PI*2);ctx.stroke()
 }
 for(let f of floaters){let p=screen(f.x,f.y);ctx.globalAlpha=clamp(f.life,0,1);ctx.font='bold 9px Georgia';ctx.fillStyle='#fff0ae';ctx.textAlign='center';ctx.fillText(f.text,p.x,p.y-33-(1-f.life)*17);ctx.globalAlpha=1}
}
function drawRoomPlan(c,w,h){
 let a=homes[state.room],r=state.homeRecords[a.id],dx=w/13,dy=h/11;
 c.fillStyle='#131d27';c.fillRect(0,0,w,h);c.fillStyle='#82664a';c.fillRect(dx,dy,11*dx,9*dy);
 for(let x=1;x<12;x++)for(let y=1;y<10;y++)if(!indoorWalk(x+.5,y+.5)){c.fillStyle=x===a.partition?'#201c20':'#4a3832';c.fillRect(x*dx,y*dy,dx+.5,dy+.5)}
 c.fillStyle='#ca6450';c.fillRect(6*dx,9.33*dy,dx,dy);
 c.fillStyle='#fff1b5';c.beginPath();c.arc(player.x*dx,player.y*dy,Math.max(2,w*.015),0,Math.PI*2);c.fill()
}
function roomPlan(){panel(homes[state.room].name,'Floor plan','<canvas id="floorPlan" class="map-large" width="364" height="308"></canvas><p class="note">Your position is ivory. The red mat marks the exit. Tap the sliding screen to open the next room.</p>','map');drawRoomPlan($('floorPlan').getContext('2d'),364,308)}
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
