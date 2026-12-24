/* TENKA • Working woodland
   The original prop is the stable anchor. Untouched trees have no save cost.
   Only changes to a stem, its deposited wood or its growing season are written. */
'use strict';
const Woodlot=(()=>{
 const stock={
  hatchet:['Stone hatchet',1.2,8,'tool','Bind a river stone to a split haft. Chops full-grown trees and splits their logs.'],
  fellingAxe:['Forged felling axe',1.85,34,'tool','A heavy iron wedge bites twice as deeply into hardwood.'],
  handsaw:['Pull saw',.85,24,'kit','Cut on the draw stroke to recover more timber from a log.'],
  branch:['Fallen bough',.38,2,'material','Three straight lengths can be lashed into one timber.'],
  bark:['Inner bark',.1,2,'material','Soak and twist two strips into a useful length of fibre for cloth.'],
  seedling:['Nursery sapling',.35,5,'material','Replant a cleared stump site. New trees mature in seven days.'],
  cedarlog:['Cedar log',4.7,8,'material','Light and fragrant. Saw into two timbers or mill three.'],
  oaklog:['Oak log',6.5,12,'material','A dense, straight grain. Saw into three timbers or mill four.'],
  bamboopole:['Bamboo pole',1.9,4,'material','A light culm that splits readily into one timber.'],
  maplelog:['Maple log',5.1,11,'material','A cabinetmaker’s favourite. Saw into two timbers or mill three.'],
  resin:['Pine resin',.15,6,'material','A sticky amber bead. Mix with bark to make a waterproof repair kit.']
 };
 for(const [id,[name,weight,price,kind,lore]] of Object.entries(stock))
  ITEMS[id]={name,weight,price,kind,lore,icon:id,rarity:price>=20||id==='resin'?'uncommon':'common'};
 const species={
  b_tree_pine:['Mountain cedar','cedarlog',4,2],
  j_pine_garden:['Black pine','cedarlog',4,2],
  b_tree_oak_large:['Valley oak','oaklog',6,2],
  b_tree_oak_autumn:['Copper oak','oaklog',5,2],
  j_ginkgo_gold:['Ginkgo','maplelog',4,2],
  j_maple_red_large:['Scarlet maple','maplelog',4,2],
  j_bamboo_grove:['Bamboo stand','bamboopole',3,3],
  b_tree_dead:['Standing deadwood','cedarlog',2,1]
 };
 const logs=['cedarlog','oaklog','maplelog','bamboopole'];
 const tools=['hatchet','fellingAxe'];
 const recipes={
  hatchet:[{stone:1,timber:1},.4],
  fellingAxe:[{iron:2,timber:1},1.2,true],
  handsaw:[{iron:1,timber:1},.75,true],
  timber:[{branch:3},.2],
  cloth:[{bark:2},.5],
  repair:[{bark:1,resin:1},.3]
 };
 const millCost={handsaw:1,timber:3,iron:1};
 const cells=new Map(), groups=new Map(), images=new Map();
 const category=t=>t.log==='bamboopole'?'Culm':t.log==='oaklog'?'Hardwood':t.log==='maplelog'?'Fine grain':'Softwood';
 const axe=()=>tools.includes(state.woodTool)&&held(state.woodTool)?state.woodTool:null;
 const bench=()=>state.room?null:state.buildings.find(b=>b.type==='workbench'&&!b.kit&&dist(player,b)<2.5);
 const mills=()=>state.room?[]:state.buildings.filter(b=>b.mill&&b.type==='workbench');
 const station=()=>mills().find(b=>dist(b,player)<2.5);
 const rank=()=>rankOf('woodcutting');
 const bites=()=>Number(axe()==='fellingAxe')+1+Number(skill()>=4);
 const skill=()=>Math.min(5,rank()+Number(hasTrait('woodsman')));
 const output=id=>id==='bamboopole'?1:station()?id==='oaklog'?4:3:held('handsaw')?id==='oaklog'?3:2:1;
 const mass=items=>weightOf(items);
 const enough=need=>Object.entries(need).every(([id,n])=>held(id)>=n);
 const pay=need=>{for(const [id,n] of Object.entries(need))spendItem(id,n)};
 const store=t=>state.woods[t.id];
 const record=t=>state.woods[t.id]??={};
 const elapsed=()=>state.day+state.hour/24;
 let focus=null,focusDepth=0;
 let active=null,fall=null,chopping=null,flakes=[],side=1,lastDay=-1,revision='',targets=[],extras=[],layouts='';
 function invalidate(){revision='';lastMapSignature='';nearId=null;layouts=''}
 function ready(t){return !store(t)?.cut&&!store(t)?.empty&&!store(t)?.planted}
 function title(t){
   const r=store(t);
   return r?.empty?'Cleared earth':r?.planted?'Young '+t.name.toLowerCase():r?.cut?Object.keys(r.stock).length?'Felled '+t.name.toLowerCase():'Tree stump':t.name
 }
 function label(t){return {...t,kind:'tree',label:title(t)}}
 function used(t){
   return state.buildings.some(b=>b.type!=='deed'&&Math.abs(t.x-b.x)<1.08&&Math.abs(t.y-b.y)<1.08)
 }
 function renew(){
  for(let [id,r] of Object.entries(state.woods)){
   if(!r.planted&&!r.cut)continue;
   let t=cells.get(id);if(!t)continue;
   if(r.cut&&r.felled+18<=elapsed()&&!Object.keys(r.stock).length&&t.art!=='b_tree_dead')state.woods[id]=r={planted:r.felled+18};
   if(r.planted&&r.planted+7<=elapsed()&&!used(t))delete state.woods[id];
  }
  lastDay=state.day;invalidate()
 }
 function init(){
  state.woods??={};cells.clear();groups.clear();active=chopping=fall=null;flakes.length=0;
  const noDig=['water','bridge','stone','ruinstone'];
  // Index only anchors inside the district. A full scan per stem makes
  // every road crossing cost O(trees × scenery), including the distant fringe.
  const houses=[],obstacles=new Map();
  for(const prop of props){
   if(prop.type==='home')houses.push(prop);
   if(prop.type==='scenery'&&prop.tall&&!prop.distant){
    const key=(prop.y|0)*W+(prop.x|0);
    if(!obstacles.has(key))obstacles.set(key,[]);
    obstacles.get(key).push(prop)
   }
  }
  for(const o of props){
   let sp=species[o.art],tile=tileAt(o.x,o.y);
   if(!sp||o.distant||!tile||(!tile.block&&!o.woodId)||tile.owned||tile.slope||noDig.includes(tile.kind)||o.x<1||o.x>W-1||o.y<1||o.y>H-1)continue;
   if(o.type!=='pine'&&o.type!=='maple'&&(!o.tall||Math.abs(o.x%1-.5)>.06||Math.abs(o.y%1-.5)>.06))continue;
   const x=Math.floor(o.x),y=Math.floor(o.y),id='stem-'+(W*y+x);
   if(cells.has(id)||houses.some(a=>Math.abs(a.x-o.x)<2.6&&Math.abs(a.y-o.y)<2.1)
    ||obstacles.get(y*W+x)?.some(a=>a!==o&&a.art!==o.art&&Math.hypot(a.x-o.x,a.y-o.y)<.45))continue;
   const [name,log,strength,volume]=sp;
   let t={id,x:o.x,y:o.y,name,log,strength,volume,art:o.art};
   cells.set(id,t);o.woodId=id;
   if(store(t)?.empty)tile.block=false;
   const bin=(x>>3)+(y>>3)*8;if(!groups.has(bin))groups.set(bin,[]);
   groups.get(bin).push(t)
  }
  renew()
 }
 function nearby(){
  if(state.room)return [];
  const sig=[Math.floor(player.x),Math.floor(player.y),explorationRevision,state.buildings.length,state.day,!!held('seedling')].join('/');
  if(revision!==sig){
   revision=sig;targets=[];
   for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
    let g=groups.get((player.x>>3)+u+((player.y>>3)+v)*8);if(!g)continue;
    for(const t of g)if(state.seen[keyAt(t.x|0,t.y|0)]&&!used(t)&&dist(t,player)<7.8&&(!store(t)?.empty||held('seedling')))targets.push(label(t))
   }
  }
  return targets
 }
 function clickable(t){
  if(!t||state.room||!cells.has(t.id)||used(t)||dist(t,player)>1.51)return false;
  return canTouch(label(t))
 }
 function possible(t){
  if(clickable(t))return true;
  for(let [u,v] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   let p={x:t.x+u,y:t.y+v};
   if(walkable(p.x,p.y)&&canTouch(t,p)&&pathfind(player,p).length)return true
  }
  return false
 }
 const button=(name,code,ok=true,main=false)=>'<button '+(!ok?'disabled ':'')+(main?'class="primary" ':'')+'onclick="Woodlot.'+code+'">'+name+'</button>';
 const row=(...html)=>'<div class="frow">'+html.join('')+'</div>';
 const hint=t=>'<p class="note">'+t+'</p>';
 const heading=t=>'<h3 class="section">'+t+'</h3>';
 const req=need=>Object.entries(need).map(([id,n])=>'<span class="'+(held(id)>=n?'positive':'red')+'">'+held(id)+'/'+n+' '+ITEMS[id].name+'</span>').join(' · ');
 const inv=id=>'<img alt="" src="'+itemIcon(id)+'" width="32" height="32" style="vertical-align:middle;object-fit:contain;image-rendering:pixelated">';
 function kit(){
  const ids=tools.filter(id=>held(id));
  return ids.length?row(...ids.map(id=>button((axe()===id?'Equipped · ':'Equip ')+ITEMS[id].name,"equip('"+id+"')",axe()!==id))):''
 }
 function supplies(){
  let near=[];
  for(const id of ['stone','timber']){
   if(held(id))continue;
   const site=fieldTargets().filter(a=>a.good===id&&dist(a,player)<12).sort((a,b)=>dist(a,player)-dist(b,player))[0];
   if(site)near.push(button(site.label,"gather('"+site.id+"')"))
  }
  return near.length?row(...near):''
 }
 function gather(id){
  let q=fieldTargets().find(q=>q.id===id);
  if(q){closePanel();approach(q)}
 }
 function recipe(id){
  let [need,hours,work]=recipes[id],ok=enough(need)&&(!work||FrontierCamp.bench());
  return '<div class="feature"><b>'+inv(id)+' '+ITEMS[id].name+'</b><p>'+req(need)+(work?' · Workbench':'')+'</p>'+row(button('Make '+ITEMS[id].name.toLowerCase(),"make('"+id+"')",ok,ok))+'</div>'
 }
 function open(tab='wood'){
  if(paused||buildMode)return;active=null;
  let header=row(button('Trees',"open('wood')",tab!=='wood'),button('Tools',"open('tools')",tab!=='tools'),button('Process',"open('mill')",tab!=='mill'));
  let html=header;
  if(tab==='wood'){
   if(!axe()){
    html+=kit();
    if(!held('hatchet')&&!held('fellingAxe'))html+=hint('Bind one stone to a timber haft. Gather nearby glints here, or look for more on your map.')+supplies()+recipe('hatchet')
   }else html+=hint('Choose a nearby trunk. Each swing leaves a deeper cut. Walking away will stop your work.');
   const candidates=[];
   for(const t of nearby().slice().sort((a,b)=>dist(player,a)-dist(player,b))){
    if(possible(t))candidates.push(t);
    if(candidates.length===7)break
   }
   for(const t of candidates){
     let info=store(t),caption=info?.cut&&Object.keys(info.stock).length?'Collect':info?.empty?'Plant':'Inspect',tiles=Math.max(1,Math.round(dist(t,player)));
     html+=row(button(inv(t.log)+' '+title(t)+' · '+tiles+(tiles===1?' tile · ':' tiles · ')+caption,"visit('"+t.id+"')"))
   }
   if(!candidates.length)html+=hint(state.room?'Step outside to inspect the grove.':'No free-standing trees in reach. Explore the woodland beyond the road.')
  }else if(tab==='tools'){
   html+=kit()+hint('A pull saw is used automatically. A forged axe cuts twice as deep as a stone edge.')+recipe('hatchet')+recipe('fellingAxe')+recipe('handsaw')
  }else{
   let saw=station(),b=bench();
   html+=hint(saw?'Sawbench ready · extra yield per log.':held('handsaw')?'Your pull saw recovers extra boards.':'A hatchet will split logs in the field. A pull saw saves more of the grain.');
   for(let id of logs)if(held(id))html+=row(button('Cut '+ITEMS[id].name.toLowerCase()+' → '+output(id)+' timber',"cut('"+id+"')",!!axe()||held('handsaw')||!!saw,true));
   if(!logs.some(id=>held(id)))html+=hint('Logs in your pack will appear here.');
   if(!saw)html+=heading('Sawbench')+hint('Fit a fixed carpenter’s bench with a permanent saw. Process heavy oak at the source for four timbers each.')+req(millCost)+row(button('Fit sawbench','fit()',!!b&&enough(millCost)));
   html+=recipe('timber')+recipe('cloth')+recipe('repair')
  }
  panel('Woodland craft','Woodcutting '+rank()+' · '+kg(loadKg())+' / '+kg(cap()),html,'woodland')
 }
 function visit(id){
  const t=cells.get(id);if(!t)return;
  closePanel();approach(label(t))
 }
 function inspect(q){
  let t=cells.get(q.id);if(!clickable(t))return;
  active=t;let r=store(t),html='';
  faceToward(player,t);
  if(r?.empty){
   html+=hint('The roots are gone. Build on this plot, or plant a sapling and let it grow for seven days.');
   html+=row(button('Plant sapling','plant()',!!held('seedling'),true))
  }else if(r?.planted){
   html+=hint('The sapling is taking root. It will reach maturity in '+Math.max(1,Math.ceil(r.planted+7-elapsed()))+' days.')
  }else if(r?.cut){
   if(Object.keys(r.stock).length){
    html+='<div class="banner">Pack '+kg(loadKg())+' / '+kg(cap())+'</div>';
    if(r.stock[t.log])html+=row(button('Split log here → '+output(t.log)+' timber',"cut('"+t.log+"',true)",!!axe()||held('handsaw')||!!station()));
    html+=row(button('Gather what fits','collect()',true,true));
    for(const [id,n]of Object.entries(r.stock))html+=renderItem(id,n,'onclick="Woodlot.collect(\''+id+'\')"','Take one')
   }else{
    html+=hint('Pull the roots out to make room for a structure. An undisturbed stump can send up a new shoot in eighteen days.');
    html+=row(button('Clear stump','clear()',!!axe(),true))
   }
  }else{
   let left=t.strength-(r?.damage||0);
   html+='<p class="panel-lead">'+ITEMS[t.log].lore+'</p><div class="banner">'+left+' / '+t.strength+' grain · '+t.volume+' × '+ITEMS[t.log].name.toLowerCase()+'</div>';
   if(axe()){
    side=screen(t.x,t.y).x>screen(player.x,player.y).x?1:-1;
    html+=row(button('Fell left','lean(-1)'),button('Fell right','lean(1)'))+'<div id="woodStrike"></div>'+kit();
   }else html+=held('hatchet')||held('fellingAxe')?kit():hint('You need an axe. Collect a timber and a stone from the glints on your map.')+supplies()+recipe('hatchet')
  }
  html+=row(button('Tools',"open('tools')"),button('Process wood',"open('mill')"));
  panel(title(t),category(t)+' · Woodcutting '+rank(),html,'woodland');
  if($('woodStrike'))lean(side)
 }
 function lean(which){
  if(!active||!$('woodStrike'))return;
  side=which;let n=Math.ceil((active.strength-(store(active)?.damage||0))/bites());
  $('woodStrike').innerHTML=row(button('Chop '+(which<0?'left':'right')+' · '+n+(n===1?' swing':' swings'),'start()',true,true))
 }
 function equip(id){
  if(!tools.includes(id)||!held(id))return;
  state.woodTool=id;animateActor('equip');save();sfx('click');
  if(panelType==='woodland'&&clickable(active))inspect(active);else if(panelType==='inventory')openInventory(false);else open('tools')
 }
 function make(id){
  let recipe=recipes[id];if(!recipe)return;
  let [need,hours,work]=recipe;
  if(!enough(need)||work&&!FrontierCamp.bench())return;
  if(loadKg()-mass(need)+itemWeight(id)>cap()+1e-5)return toast('Make space in your pack first.',true);
  pay(need);addCargo(id);advanceHours(hours);practise('carpentry',1);animateActor('craft');sfx('build');
  if(tools.includes(id))state.woodTool=id;
  save();toast(ITEMS[id].name+(axe()===id?' equipped':' made'));
  if(clickable(active))inspect(active);else open(tools.includes(id)?'wood':id==='handsaw'?'tools':'mill')
 }
 function fit(){
  const b=bench();if(!b||b.mill||!enough(millCost))return;
  pay(millCost);b.mill=true;practise('carpentry',2);advanceHours(1);animateActor('craft',b);invalidate();sfx('build');save();open('mill')
 }
 function cut(id,local=false){
  const r=active&&store(active);
  if(!logs.includes(id)||!(axe()||held('handsaw')||station()))return;
  const n=output(id);
  if(local){
   if(!clickable(active)||!r?.cut||!r.stock[id])return;
   addItem(r.stock,id,-1);addItem(r.stock,'timber',n)
  }else{
   if(!held(id))return;
   if(loadKg()-itemWeight(id)+n*itemWeight('timber')>cap()+1e-5)return toast('Too heavy for your pack.',true);
   spendItem(id);addCargo('timber',n)
  }
  playPose(player,'chop',.58);playField('chop',player.x,player.y);advanceHours(station()?.1:.22);practise('woodcutting',1);save();
  if(local)inspect(active);else open('mill')
 }
 function collect(id){
  let t=active;if(!clickable(t))return;
  const r=store(t);if(!r?.cut)return;
  let total=0;
  for(const [k,v] of Object.entries(r.stock)){
   if(id&&k!==id)continue;
   let fit=addCargo(k,id?1:v);
   if(fit){addItem(r.stock,k,-fit);total+=fit}
  }
  if(!total)return toast('Pack full · split a log or leave it here.',true);
  sfx('loot');animateActor('pickup',t);invalidate();save();inspect(label(t))
 }
 function clear(){
  let t=active;if(!clickable(t))return;
  const r=store(t);if(!r?.cut||Object.keys(r.stock).length||!axe())return;
  state.woods[t.id]={empty:true};tileAt(t.x,t.y).block=false;
  closePanel();animateActor('farm',t);playField('chop',t.x,t.y);advanceHours(.35);practise('woodcutting',1);
  invalidate();save();toast('Roots cleared · ready for building')
 }
 function plant(){
  let t=active;if(!clickable(t)||!store(t)?.empty||!held('seedling'))return;
  if(Math.abs(t.x-player.x)<.74&&Math.abs(t.y-player.y)<.74)return toast('Step off the soil before planting.',true);
  if(isBlocked(t.x,t.y)||!walkable(t.x,t.y))return toast('The roots need open ground.',true);
  spendItem('seedling');state.woods[t.id]={planted:elapsed()};tileAt(t.x,t.y).block=true;
  closePanel();animateActor('farm',t);advanceHours(.12);sfx('build');invalidate();save();toast('Sapling planted · seven days to maturity')
 }
 function start(){
  let t=active;if(!clickable(t)||!ready(t)||!axe()||chopping||fall)return;
  closePanel();finishMovement();pending=null;waypoints=[];faceToward(player,t);
  chopping={tree:t,time:0,hit:false,cycle:.84-skill()*.045,side};
  swing(chopping)
 }
 function swing(task){
  task.time=0;task.hit=false;faceToward(player,task.tree);
  playPose(player,'chop',task.cycle);player.cool=task.cycle*.8
 }
 function chips(t,dir,n){
  for(let i=0;i<n;i++){
   let vel=14+rng(i,t.x,n)*33;
   flakes.push({x:t.x,y:t.y,forest:true,kind:'chip',t:0,vx:(i%3?dir:-dir)*vel,vy:-11-rng(i,t.y,17)*36,light:i%3})
  }
 }
 function impact(task){
  let t=task.tree,r=record(t);
  task.hit=true;r.damage=(r.damage||0)+bites();
  playField('chop',t.x,t.y);chips(t,task.side,9);advanceHours(.05);
  if(r.damage>=t.strength){
   // Persist the deposit before animating the fall. A reload can never duplicate a log.
   let bundle={[t.log]:t.volume,branch:2+(skill()>=2?1:0)};
   if(t.log!=='bamboopole')bundle.bark=1;
   if(t.art!=='b_tree_dead'&&rng(t.x,t.y,state.seed+state.day)<.42+.08*skill())bundle.seedling=1;
   if(t.log==='cedarlog'&&rng(t.y,t.x,state.day)<.33+.06*skill())bundle.resin=1;
   Object.assign(r,{cut:true,stock:bundle,side:task.side,felled:elapsed()});delete r.damage;
   fall={tree:t,time:0,side:task.side};chopping=null;invalidate();
   practise('woodcutting',2);playField('fall',t.x,t.y)
  }else practise('woodcutting',1);
  save()
 }
 function tick(dt){
  if(state.day!==lastDay)renew();
  if(flakes.length)flakes=flakes.filter(o=>(o.t+=dt)<.55);
  if(fall&&(fall.time+=dt)>1.03){
   let t=fall.tree;chips(t,fall.side,12);fall=null;
   if(!state.room&&dist(player,t)<2)floatAt(t,'Felled · '+t.volume+' logs')
  }
  if(!chopping)return;
  let a=chopping,t=a.tree;
  if(player.moving||waypoints.length||['a','s','d','w','arrowup','arrowdown','arrowright','arrowleft','f'].some(k=>keys.has(k))||player.swing||player.action==='hurt'||player.dodgeT>0||!axe()||!clickable(t)){
   if(player.action==='chop')player.action='';
   chopping=null;return
  }
  a.time+=dt;
  if(!a.hit&&a.time>=a.cycle*.55)impact(a);
  if(chopping&&a.time>=a.cycle)swing(a)
 }
 function draw(o,v,x,y){
  if(!o.woodId)return false;
  const id=o.woodId,r=state.woods[id],cx=x+v.sx,cy=y+v.sy;
  if(r?.empty)return true;
  if(r?.planted){
   let scale=.17+clamp((elapsed()-r.planted)/7,0,1)*.53;
   ctx.drawImage(v.art,Math.round(cx-v.sx*scale),Math.round(cy-v.sy*scale),Math.round(v.w*scale),Math.round(v.h*scale));return true
  }
  if(r?.cut){
   packDraw('b_stump',o.x,o.y,.84);
   if(fall?.tree.id===id){
    const k=Math.min(1,fall.time/1.03);
    ctx.save();ctx.translate(cx,cy-3);ctx.rotate(k*k*1.56*fall.side);
    ctx.globalAlpha=clamp((1-k)*5,0,1)*.88;
    ctx.scale(1,1-.46*k*k);ctx.drawImage(v.art,-v.sx,-v.sy);ctx.restore();
   }else if(Object.keys(r.stock).length){
    let log=cells.get(id).log,n=r.stock[log]||0;
    ell(ctx,cx+r.side*15,cy+2,16,6,'#30201b50');
    if(n){
     for(let i=0;i<n;i++)packDraw('b_log_nwse',o.x+(r.side===1?.43:-.25)+i*.18,o.y+(r.side===1?-.25:.43)+i*.18,.88)
    }else{
     let k=Object.keys(r.stock)[0];
     if(k==='timber')packDraw('b_woodpile',o.x+.15,o.y-.32,.52);
     else ctx.drawImage(icon(k),Math.round(cx+r.side*12-10),cy-13,20,20)
    }
    const ax=cx+r.side*14,ay=cy-14+Math.sin(visualTime*3)*1.6;
    box2(ctx,ax-1,ay-3,3,7,'#63402599');
    box2(ctx,ax-3,ay,7,1,'#f1ac48');box2(ctx,ax,ay-3,1,7,'#ffe088');box2(ctx,ax-1,ay-1,3,3,'#fff0c2')
   }
   return true
  }
  if(chopping?.tree.id===id&&chopping.hit){
   let f=(chopping.time/chopping.cycle-.55);
   ctx.save();ctx.translate(cx,cy);
   ctx.rotate(Math.sin(f*23)*.024*Math.max(0,1-f*2.4)*chopping.side);
   if(o.x+o.y>player.x+player.y)ctx.globalAlpha=.34;
   ctx.drawImage(v.art,-v.sx,-v.sy);ctx.restore();return true
  }
  return false
 }
 // Extend the camera's occlusion target from the actor to one active
 // deposit. The renderer owns the actual opacity curve and its recovery.
 function sight(o,v,px,py){
  if(!focus||o.depth<focusDepth||py<focus.y-2||py-focus.y>v.sy+6)return 1;
  const d=Math.abs(px-focus.x);
  if(d>v.w*.5+15)return 1;
  return .06+.94*clamp((d-18)/(v.w*.5+2),0,1)
 }
 function foreground(){
  if(state.room)return [];
  focus=null;
  let selected=fall?.tree||chopping?.tree;
  if(!selected){
   let nearest=2.6;
   for(let t of targets)if(store(t)?.cut){
    let distance=dist(player,t);
    if(distance<nearest){nearest=distance;selected=t}
   }
  }
  if(selected){
   focus=screen(selected.x,selected.y);focus.x+=(store(selected)?.side||0)*10;
   focusDepth=selected.x+selected.y+.01
  }
  let key=state.buildings.length+'-'+player.x.toFixed(0)+'-'+player.y.toFixed(0);
  if(layouts!==key){
   layouts=key;extras=mills().filter(b=>dist(b,player)<22).map(b=>({x:b.x+.03,y:b.y+.03,forest:true,kind:'mill'}))
  }
  if(!chopping&&!flakes.length)return extras;
  const result=extras.concat(flakes);
  if(chopping)result.push({...chopping.tree,forest:true,kind:'progress'});
  return result
 }
 function drawObject(o,p){
  if(o.kind==='mill'){ctx.drawImage(icon('handsaw'),Math.round(p.x)-11,Math.round(p.y)-33,25,25);return}
  if(o.kind==='progress'){
   let left=Math.ceil(26*(1-(store(o)?.damage||0)/o.strength));
   box2(ctx,p.x-14,p.y+7,28,4,'#1c1720');box2(ctx,p.x-13,p.y+8,left,2,'#f1bb6d');return
  }
  if(o.kind==='chip'){
   let x=p.x+o.vx*o.t,y=p.y-11+o.vy*o.t+110*o.t*o.t;
   if(y<=p.y+2)box2(ctx,x,y,2,1,o.light?'#ebc680':'#905838')
  }
 }
 function icon(id){
  if(!Object.prototype.hasOwnProperty.call(stock,id))return null;
  if(!images.has(id))images.set(id,sprite(32,32,c=>{
   const ink='#2e2020',light='#efcb82',dark='#774027',steel='#748489',silver='#dfebdb';
   const stroke=(a,b,x,y,col,w=1)=>line(c,a,b,x,y,col,w);
   const oval=(a,b,r,h,col)=>ell(c,a,b,r,h,col);
   const shape=(pts,col)=>poly(c,pts,col);
   if(logs.includes(id)||id==='branch'||id==='bark'){
    const bamboo=id==='bamboopole',r=id==='oaklog'?7:id==='branch'||bamboo?3:5;
    const bark=id==='oaklog'?'#623722':id==='maplelog'?'#8b3825':bamboo?'#718044':'#93512c';
    let stem=(n)=>{
     let y=21+n,x=9-n;
     stroke(x,y,x+14,y-12,ink,r*2+2);
     stroke(x,y,x+14,y-12,bark,r*2);
     stroke(x-r*.55,y-r*.56,x+14-r*.55,y-12-r*.56,bamboo?'#b6c26c':'#c58145',2);
     for(let k=1;k<4;k++){
      if(bamboo)stroke(x+4*k-2,y-3.5*k-2,x+4*k+2,y-3.5*k+2,'#e2bb6b',1);
      else stroke(x+4*k-1,y-3*k,x+4*k+1,y-3*k-2,k%2?dark:'#d39d5e')
     }
     oval(x,y,r+1,r,ink);oval(x,y,r,r-1,light);oval(x,y,r*.61,r*.46,bamboo?'#484832':'#bd7440');oval(x,y,1,1,dark)
    };
    if(id==='branch'||bamboo)stem(-6);stem(1);if(id==='branch')stroke(8,20,5,11,dark,2);
    if(id==='bark'){stroke(14,26,26,15,ink,5);stroke(14,26,26,15,'#bc7643',3);stroke(14,25,25,15,light)}
   }else if(id==='seedling'){
    oval(15,25,6,3,ink);oval(15,24,5,2,'#997143');
    stroke(15,24,17,7,dark,2);
    for(let [x,y,d] of [[17,14,-1],[16,19,1],[17,10,1],[16,21,-1]]){
     shape([[x,y],[x+d*6,y-1],[x+d*10,y-8],[x+d*4,y-7]],'#263e32');
     stroke(x+d*1,y-2,x+d*7,y-6,'#88a34a',3);stroke(x+d*3,y-5,x+d*8,y-7,'#cade75')
    }
   }else if(id==='resin'){
    shape([[19,3],[27,19],[24,26],[12,29],[6,24],[6,18]],ink);
    shape([[19,5],[25,19],[22,25],[12,27],[8,23],[8,18]],'#bc5420');
    shape([[19,7],[22,21],[17,25],[9,23],[10,17]],'#f59e27');stroke(11,19,16,11,'#fff4aa',3);stroke(15,23,20,21,light,2)
   }else if(id==='handsaw'){
    shape([[9,18],[23,3],[30,10],[14,22]],ink);shape([[10,18],[23,5],[28,10],[14,21]],steel);stroke(12,18,24,6,silver,2);
    for(let i=0;i<6;i++)stroke(15+i*2,21-i*1.7,16+i*2,22-i*1.7,silver);
    stroke(4,28,12,19,ink,6);stroke(4,28,12,19,dark,4);stroke(3,27,11,18,light)
   }else{
    stroke(6,28,22,5,ink,5);stroke(6,28,22,5,'#b7733c',3);stroke(5,27,21,4,light);
    let forged=id==='fellingAxe';
    shape([[11,7],[16,3],[28,10],[28,17],[23,22],[20,14]],ink);
    shape([[13,7],[16,5],[26,11],[26,16],[23,19],[21,13]],forged?steel:'#82796b');
    stroke(23,19,26,15,forged?silver:'#cbbdaf',2);stroke(26,15,26,11,forged?silver:'#cbbdaf',2);
    stroke(20,6,16,11,ink,3);stroke(20,6,17,11,forged?light:'#dbc186');stroke(18,5,15,10,light)
   }
  }));
  const image=images.get(id);
  if(!image.src)image.src=image.toDataURL();
  return image
 }
 return {open,gather,visit,inspect,lean,equip,make,fit,cut,collect,clear,plant,start,init,nearby,tick,draw,foreground,sight,drawObject,icon,busy:()=>!!chopping}
})();
function initForest(){Woodlot.init()}
function treeTargets(){return Woodlot.nearby()}
function forestAct(q){Woodlot.inspect(q)}
function forestTick(dt){Woodlot.tick(dt)}
function drawTree(o,frame,x,y){return Woodlot.draw(o,frame,x,y)}
function forestSight(o,v,px,py){return Woodlot.sight(o,v,px,py)}
function forestExtras(){return Woodlot.foreground()}
function drawForestObject(o,p){Woodlot.drawObject(o,p)}
function openForestry(tab){Woodlot.open(tab)}
function equipLumber(id){Woodlot.equip(id)}
function forestIcon(id){return Woodlot.icon(id)}
function forestBusy(){return Woodlot.busy()}
function forestInput(){return false}
