// The Living Frontier • A house stores only what changed. The outdoor building is
// the owner of the cellar ledger. Its floor records own the placed furnishings.
'use strict';
const fittings={
 table:['Writing table',4,12,{timber:2},'Lay a treasured object on its polished surface.'],
 stool:['Elm stool',1.8,5,{timber:1},'A perch by the door. A place to put down a small find.'],
 bedding:['Hemp futon',2.4,10,{cloth:2},'Sleeping under woven hemp improves recovery.'],
 lamp:['Paper lamp',.8,8,{timber:1,cloth:1},'An amber pool of light after dusk.'],
 screen:['Cedar partition',3,9,{timber:1,cloth:1},'Arrange several to divide a room. Keep a gap to walk through.'],
 shelf:['Display shelf',5,17,{timber:2},'Set a keepsake between the scrolls.'],
 chest:['Iron-bound chest',6,25,{timber:2,iron:1},'A private 25 kg store, separate from the household vault.'],
 cabinet:['Lacquer cabinet',8,31,{timber:3,iron:1},'A 40 kg store. Display a discovery on the lid.'],
 trunk:['Travelling trunk',4.2,13,{timber:2},'Carry it empty. Holds 15 kg when unpacked.'],
 jar:['Salt-glazed jar',3.3,9,{stone:2},'A mark of the river kilns. Decorate a quiet corner.']
};
const surfaceHeight={table:10,stool:8,shelf:43,cabinet:35,chest:15,trunk:12};
const furnitureCapacity={chest:25,cabinet:40,trunk:15};
for(const [type,[name,weight,price,materials,lore]] of Object.entries(fittings)){
 const id='join_'+type;
 ITEMS[id]={name,price,weight,kind:'furniture',rarity:price>=20?'uncommon':'common',lore:lore+' Unpack under Build → Furnish in your home.'};
}
function fitIcons(){
 let pending=false;
 for(let type of Object.keys(fittings)){
  const a=ITEMS['join_'+type];if(a.image)continue;
  const art=document.createElement('canvas');art.width=art.height=64;
  if(!drawHamletArt(art.getContext('2d'),type,32,['shelf','cabinet','screen'].includes(type)?54:43,1.04,{shadow:false})){pending=true;continue}
  art.src=art.toDataURL();a.image=art
 }
 if(pending&&fitIcons.tries++<12)setTimeout(fitIcons,200)
}
fitIcons.tries=0;setTimeout(fitIcons,100);
let furnishGhost=null;
const loftKey=b=>b.id+'-up';
const residenceHere=()=>state.buildings.find(b=>b.type==='cabin'&&homes[state.room]?.buildingId===b.id||b.type==='deed'&&b.room===state.room);
function residenceDoor(b){
 const n=b.level>=2?1.91:1.52;
 return {id:b.id,cabin:true,kind:'door',x:b.x+(b.flip?n:0),y:b.y+(b.flip?0:n),label:'Enter '+b.name}
}
function expansionProblem(b){
 if(b.level>=2){
  if(state.room===b.id&&player.x<=3.51&&player.y<5.1)return 'Stand away from the back left wall to build the stairs.';
  if(state.roomDrops.some(d=>d.room===b.id&&d.x<=3.51&&d.y<5.1&&d.items?.length))return 'Clear any loose packs from the back left corner.';
  return ''
 }
 if(!state.room&&Math.abs(player.x-b.x)<1.4&&Math.abs(player.y-b.y)<1.4)return 'Move clear of the walls or upgrade from inside.';
 for(let a of [-1,0,1])for(let d of [-1,0,1]){
  const t=tileAt(b.x+a,b.y+d);
  if(!t||t.block||t.owned||t.kind==='water'||t.slope)return 'Clear the ground around the hut before expanding.'
 }
 if(state.buildings.some(q=>q!==b&&Math.abs(q.x-b.x)<1.42+(campFootprints[q.type]?.[0]||.45)&&Math.abs(q.y-b.y)<1.42+(campFootprints[q.type]?.[1]||.45)))return 'Move nearby equipment to make room for the new walls.';
 return ''
}
function walkHouse(x,y){
 for(let b of state.buildings)if(b.type==='cabin'&&b.level>=2&&Math.abs(x-b.x)<1.4&&Math.abs(y-b.y)<1.4)return false;
 return true
}
function drawResidence(o,p){
 if(o.type!=='cabin')return false;
 const stage=o.level||1,dx=player.x-o.x,dy=player.y-o.y;
 ctx.save();
 if(dx+dy<.25&&Math.abs(dx-dy)<(stage===1?2.3:3.35)&&dx+dy>-(stage===3?12:8))ctx.globalAlpha*=.38;
 if(o.flip){ctx.translate(2*p.x,0);ctx.scale(-1,1)}
 const ok=drawHamletArt(ctx,['','farmhouse','merchant','inn'][stage],p.x,p.y,[0,.56,.72,.78][stage],{night:state.night,snow:valleySeason()==='winter',open:Math.hypot(o.flip?dy:dx,(o.flip?dx:dy)-1.7)<1});
 ctx.restore();return ok
}
function cabinetObject(type,x,y){
 return {type,x,y,id:'fs-'+Math.random().toString(36).slice(2),kind:'furniture',label:fittings[type][0],name:fittings[type][0],store:{}}
}
function syncResidences(){
 cachedInterior=null;
 for(const key of Object.keys(homes))if(homes[key].cabin)delete homes[key];
 for(let i=doors.length-1;i>=0;i--)if(doors[i].cabin)doors.splice(i,1);
 for(const b of state.buildings){
  if(b.type!=='cabin')continue;
  const door=residenceDoor(b);
  doors.push(door);
  for(let loft of b.level>=3?[false,true]:[false]){
   const id=loft?loftKey(b):b.id,small=b.level<2;
   const r=state.homeRecords[id]??={slide:true,searched:{}};
   if(!r.furniture)r.furniture=loft?[cabinetObject('bedding',10.5,3.5),cabinetObject('lamp',10.5,2.5),cabinetObject('shelf',5.5,1.5)]:[];
   const h=homes[id]={id,cabin:true,buildingId:b.id,loft,small,name:b.name+(loft?' · upper floor':''),x:b.x,y:b.y,door,accent:loft?'#994c3d':'#536773',partition:small?16:8,opening:5,props:[],decor:[]};
   h.exit={kind:'exit',id:'exit-'+id,x:6.5,y:9.7,label:'Leave '+b.name};
   h.slide={kind:'slide',id:'shoji-'+id,x:8.5,y:5.5,label:'Slide screen'};
   if(b.level>=3){
    h.stairs={kind:'stairs',id:'stairs-'+id,x:2.5,y:loft?2.5:4.5,label:loft?'Go downstairs':'Climb stairs'};
    h.decor=[{type:'sacks',x:1.5,y:3.5,scale:.87},{type:'basket',x:1.5,y:4.5,scale:.92},{type:'jar',x:3.5,y:loft?5.5:1.5,scale:.82},{type:'woodpile',x:3.5,y:loft?4.5:2.5,scale:.8}]
   }
  }
 }
 for(let h of Object.values(homes)){
  const r=state.homeRecords[h.id];
  h.original??=h.props;
  h.props=h.original.filter(q=>!r?.removed?.[q.id]).concat(r?.furniture||[]);
  h.colliders=h.props.concat(h.decor).filter(o=>!['mat','scroll','exhibit'].includes(o.type)).map(({type,x,y,scale=1,flip})=>{
   let [hw,hd]=({shelf:[.69,.49],cabinet:[.64,.49],screen:[.81,.46],bedding:[.86,.62],table:[.76,.55],trunk:[.59,.46],stove:[.66,.59],chest:[.64,.52],lamp:[.46,.46],stool:[.45,.45],basket:[.46,.46],jar:[.46,.46],bucket:[.46,.46]})[type]||[.56,.52];
   return {x,y,hw:(flip?hd:hw)*scale,hd:(flip?hw:hd)*scale}
  })
 }
 lastMapSignature='';nearId=null
}
function comfortScore(b){
 if(!b||!['deed','cabin'].includes(b.type))return 0;
 const parts=[...(homes[b.room||b.id]?.props||[]),...(homes[loftKey(b)]?.props||[])];
 let score=parts.some(o=>o.display)?1:0;
 for(const group of [['lamp'],['bedding'],['table','stool'],['cabinet','trunk','chest','shelf'],['jar','screen']])if(parts.some(o=>group.includes(o.type)))score++;
 return score
}
function cancelFurnish(){furnishGhost=null}
function openFurnish(){Dwelling.page()}
function houseInput(sx,sy,p){
 if(furnishGhost){
  Object.assign(furnishGhost,{x:Math.floor(p.x)+.5,y:Math.floor(p.y)+.5});Dwelling.test();return true
 }
 const h=homes[state.room];
 if(h?.stairs&&!buildMode){
  const u=screen(2.5,h.loft?3.5:3);
  if(Math.abs(sx-u.x)<27&&sy>u.y-(h.loft?12:60)&&sy<u.y+14){seekInside(h.stairs);return true}
 }
 return false
}
function interactResidence(q){
 if(!state.room)return false;
 if(q.kind==='furniture'){Dwelling.manage(q);return true}
 if(q.kind==='stairs'){switchStorey();return true}
 return false
}
// A real three-tile stair. Feet rise with the traversed distance. Approaching
// either end with a tap uses the same path as keyboard and stick movement.
function stairBlock(x,y){
 const upper=homes[state.room].loft;
 if(x>3.51||y<(upper?2:1)||y>(upper?5.51:5))return false;
 return x<2.13||x>2.87||(upper?y>4.77:y<2.24)
}
function stairHeight(h){
 if(!h.stairs||Math.abs(player.x-2.5)>.38)return 0;
 if(h.loft)return player.y>=2&&player.y<=4.77?-Math.max(0,(player.y-2.5)*14):0;
 return player.y<=4.77?Math.min(52,Math.max(0,(4.75-player.y)*23)):0
}
function switchStorey(){
 const h=homes[state.room];if(!h?.stairs)return;
 const x=2.5,y=h.loft?4.5:2.5;
 if(dist(player,{x,y})>.54){moveTo(x,y);return}
 changeScene(h.loft?h.buildingId:h.buildingId+'-up',2.5,h.loft?5.5:1.5);
 toast(h.loft?'Ground floor':'Upper floor · sleeping chamber')
}
function houseTick(dt){
 if(buildMode||paused||panelOpen)return;
 const h=homes[state.room];
 if(!h&&player.moving&&keys.size&&player.lastDX<-.42){
  for(const d of doors)if(d.cabin&&homes[d.id].x!==d.x&&Math.abs(player.y-d.y)<.48&&Math.abs(player.x-d.x+.35)<.13){enterHome(d);return}
 }
 if(h?.stairs&&Math.abs(player.x-2.5)<.39&&(h.loft?player.y>4.36&&player.y<4.8:player.y<2.64&&player.y>2.2)){switchStorey()}
}
function drawStaircase(h){
 const origin=screen(2.5,5),point=(x,y,z)=>[origin.x+(x-y)*22,origin.y+(x+y)*11-z];
 const quad=(a,b,c,d,col)=>poly(ctx,[a,b,c,d],col);
 const tread=(i,z,c)=>{let y=-i*.25;quad(point(-.5,y,z),point(.5,y,z),point(.5,y-.25,z),point(-.5,y-.25,z),c)};
 if(h.loft) {
  for(let j=0;j<12;j++)tread(j,1,['#160f19','#20131a','#261720','#321f22','#4a2b20','#71442c','#7d4f2c','#88532d','#966033','#a7733c','#b27b42','#c88d55'][j])
 }else for(let i=11;i>=0;i--){
  let y=-i*.25,z=i*4;
  quad(point(-.5,y,z),point(.5,y,z),point(.5,y,z+4),point(-.5,y,z+4),'#41272a');
  quad(point(.5,y,0),point(.5,y-.25,0),point(.5,y-.25,z+4),point(.5,y,z+4),i%2?'#442529':'#5c372e');
  tread(i,z+4,i%2?'#996039':'#b27242');
  line(ctx,...point(-.5,y,z+4),...point(.5,y,z+4),'#e4aa64')
 }
 for(const x of [-.5,.5]){
  const top=h.loft?14:62;
  for(let i=0;i<=3;i++){
   const z=h.loft?14:14+i*16;
   line(ctx,...point(x,-i,0),...point(x,-i,z),'#3d2021',3);
   line(ctx,...point(x,-i,0),...point(x,-i,z),'#91502e')
  }
  line(ctx,...point(x,0,14),...point(x,-3,top),'#431f22',4);
  line(ctx,...point(x,0,15),...point(x,-3,top+1),'#d89953')
 }
}
const Dwelling=(()=>{
 let chosen=null;
 const rec=()=>state.homeRecords[state.room],room=()=>homes[state.room];
 const all=()=>rec().furniture??=[];
 const row=(...s)=>'<div class="field-actions">'+s.join('')+'</div>';
 const hint=s=>'<p class="note">'+s+'</p>';
 const call=(text,cmd,ok=true)=>'<button '+(!ok?'disabled':'')+' onclick="Dwelling.'+cmd+'">'+text+'</button>';
 function enter(id){
  const b=state.buildings.find(b=>b.id===id),d=doors.find(q=>q.id===(b?.room||id));
  if(!d||state.room)return;
  closePanel();approach(d)
 }
 const cost=type=>Object.entries(fittings[type][3]);
 const canCraft=type=>cost(type).every(([id,n])=>freeCount(id)>=n);
 function page(){
  const b=residenceHere();if(!b)return;
  const score=comfortScore(b);
  let html='<div class="banner">Comfort '+score+' / 6 · +'+(score*5)+'% rest & recovery</div>'+hint('Each of six comforts improves rest. Add bedding, light, a seat or table, storage, a screen or jar, and a keepsake.');
  html+=row(call('Display from pack','chooseDisplay()'),call('Manage house','house()'));
  if(room().stairs)html+=row(call(room().loft?'Walk downstairs':'Walk upstairs','climb()'));
  html+=hint('Tap a piece in the room to use, move or pack it. Keep the doors and stairs clear.');
  for(const [type,[name,weight,,materials,lore]] of Object.entries(fittings)){
   const id='join_'+type,ready=held(id);
   const needs=cost(type).map(([k,n])=>'<span class="'+(freeCount(k)>=n?'positive':'red')+'">'+freeCount(k)+'/'+n+' '+ITEMS[k].name+'</span>').join(' · ');
   html+='<div class="feature"><img class="field-icon" style="float:right" src="'+itemIcon(id)+'" alt=""><h3>'+name+'</h3><p>'+lore+'</p><small>'+(ready?ready+' packed · '+kg(weight)+' each':needs)+'</small>'+row(call((ready?'Unpack ':'Make ')+name.toLowerCase(),"begin('"+type+"')",ready||canCraft(type)))+'</div>'
  }
  panel('Furnish',room().name,'<div class="field">'+html+'</div>','camp');$('panelBody').scrollTop=0
 }
 function house(){if(residenceHere())FrontierCamp.show(residenceHere().id)}
 function climb(){if(room()?.stairs){closePanel();seekInside(room().stairs)}}
 function begin(type,moving=null,display=null){
  if(!residenceHere()||!type||moving&&!all().includes(moving))return;
  closePanel();waypoints=[];pending=null;finishMovement();keys.clear();
  const h=room();
  const q=moving?{...moving}:type==='exhibit'?{type,display,label:ITEMS[display].name,kind:'furniture',id:'ex-'+Date.now(),store:{}}:cabinetObject(type,0,0);
  furnishGhost={...q,room:state.room,moving,valid:false};
  buildMode=true;dragGhost=null;newBuild=null;pressed=false;
  if(!moving){
   let best=Infinity;
   for(let x=1.5;x<12;x++)for(let y=1.5;y<10;y++){
    const distance=dist({x,y},player);
    if(distance>=best||warning({...q,x,y}))continue;
    best=distance;furnishGhost.x=x;furnishGhost.y=y
   }
   if(!isFinite(best)){furnishGhost.x=6.5;furnishGhost.y=8.5}
  }
  const banner=$('buildBanner');banner.classList.add('field-banner');banner.style.display='block';
  document.documentElement.classList.add('field-building');
  banner.innerHTML='<b>'+q.label+'</b><br><span id="furnishStatus"></span>'+row('<button onclick="finishBuild()">Cancel</button>',call('Rotate','turn()'),'<button id="furnishConfirm" class="primary" onclick="Dwelling.commit()">Place here</button>');
  test()
 }
 function warning(q){
  const h=room(),{x,y}=q;
  if(x<(h.small?4:1)||x>=(h.small?9:12)||y<(h.small?5:1)||y>=10)return 'Choose an indoor floor tile';
  // Protect the future doorway, screen and stair landing before adding a storey.
  if(x===6.5&&y>=8||x===h.partition+.5||Math.abs(x-h.partition-.5)<=1&&y===h.opening+.5||h.small&&x===8.5||h.cabin&&x<=3.5&&y<6||h.loft&&x===4.5&&y<3||h.small&&x===7.5&&y===5.5)return 'Keep this passage clear';
  if(h.props.concat(h.decor).some(o=>o!==q.moving&&Math.abs(o.x-x)<.93&&Math.abs(o.y-y)<.93)||state.roomDrops.some(o=>o.room===state.room&&o.items.length&&dist(o,q)<.84))return 'Another object occupies this tile';
  if(Math.abs(x-player.x)<.92&&Math.abs(y-player.y)<.92)return 'Leave room for your feet';
  // Flood the potential plan from the threshold with its paper screen open.
  // Reject a closed ring even when the player is standing outside it.
  const map=new Set(),wall=h.partition+.5;
  for(let i=h.small?4.5:1.5;i<(h.small?9:12);i++)for(let j=h.small?5.5:1.5;j<10;j++){
   if(i===wall&&j!==h.opening+.5||i===x&&j===y&&q.type!=='exhibit'||h.stairs&&stairBlock(i,j))continue;
   if(h.props.some(o=>o!==q.moving&&o.type!=='exhibit'&&o.type!=='mat'&&o.x===i&&o.y===j))continue;
   map.add(i*20+j)
  }
  const todo=[6.5*20+9.5];map.delete(todo[0]);
  for(let i=0;i<todo.length;i++)for(let step of [-20,-1,1,20])if(map.delete(todo[i]+step))todo.push(todo[i]+step);
  if(map.size)return 'Leave a path between rooms';
  if(h.props.some(o=>o!==q.moving&&o.kind==='furniture'&&![1,-1,20,-20].some(s=>todo.includes(o.x*20+o.y+s))))return 'Keep furniture accessible';
  return ''
 }
 function test(){
  const q=furnishGhost;if(!q)return;
  const msg=warning(q);q.valid=!msg;
  const status=$('furnishStatus');status.textContent=msg||'Tap the floor to place · R to turn';status.className=msg?'red':'positive';$('furnishConfirm').disabled=!!msg
 }
 function turn(){if(furnishGhost){furnishGhost.flip=!furnishGhost.flip;test();sfx('click')}}
 function refresh(msg,q,action='craft'){
  closePanel();syncResidences();animateActor(action,q);sfx('build');save();toast(msg)
 }
 function commit(){
  const q=furnishGhost;
  if(!q||!residenceHere()||q.room!==state.room||warning(q))return;
  const {moving,room:roomKey,valid,...piece}=q;
  if(moving){
   if(!all().includes(moving))return;
   Object.assign(moving,piece)
  }else{
   if(piece.type==='exhibit'){
    if(!freeCount(q.display)||!spendItem(q.display))return
   }else if(!spendItem('join_'+q.type)){
    if(!canCraft(q.type))return;
    for(const [k,n] of cost(q.type))spendItem(k,n);
    practise('carpentry');advanceHours(craftTime(.5))
   }
   all().push(piece)
  }
  finishBuild();refresh(q.label+' placed.',piece)
 }
 function manage(q){
  if(!room()?.props.includes(q)||!canReachRoom(q)||!residenceHere())return;
  chosen=q;
  const cap=furnitureCapacity[q.type],isFloor=q.type==='exhibit',hasGoods=weightOf(q.store)>0;
  let html=hint(isFloor?ITEMS[q.display].lore:fittings[q.type][4]);
  if(cap)html+=row(call('Storage · '+kg(weightOf(q.store))+' / '+cap+' kg','store()'));
  if(q.display){
   html+='<div class="banner">'+(isFloor?'On the floor':'On display')+' · '+ITEMS[q.display].name+'</div>'+row(call('Take '+ITEMS[q.display].name,'recover()'))
  }else if(surfaceHeight[q.type])html+=row(call('Display a keepsake','chooseDisplay(true)'));
  if(q.type==='bedding')html+=row(call('Rest here','house()'));
  html+=row(call('Move or rotate','move()',!hasGoods));
  if(!isFloor)html+=row(call('Pack · '+kg(fittings[q.type][1]),'pack()',!hasGoods&&!q.display),call('Dismantle','pack(true)',!hasGoods&&!q.display));
  if(hasGoods||!isFloor&&q.display)html+=hint('Empty this piece before packing or dismantling it.');
  panel(q.label,room().name,html,'camp')
 }
 const active=()=>chosen&&room()?.props.includes(chosen)&&canReachRoom(chosen)&&residenceHere();
 function store(){if(active()&&furnitureCapacity[chosen.type])openStore(chosen,furnitureCapacity[chosen.type])}
 function move(){if(active()&&!weightOf(chosen.store))begin(chosen.type,chosen)}
 function pack(dismantle=false){
  if(!active()||chosen.display||weightOf(chosen.store)>0)return;
  remove(chosen,dismantle)
 }
 function remove(q,broken){
  let id=broken?Object.keys(fittings[q.type][3])[0]:'join_'+q.type;
  if(!addCargo(id))return toast('Free '+kg(itemWeight(id))+' in your pack first.',true);
  if(q.kind==='fixture'){(rec().removed??={})[q.id]=true}
  else all().splice(all().indexOf(q),1);
  advanceHours(broken?.5:.25);refresh((broken?'Salvaged ':'Packed ')+ITEMS[id].name+'.',q,'pickup')
 }
 function salvageButtons(q){
  if(room().owned||q.clue||!fittings[q.type])return '';
  const id=Object.keys(fittings[q.type][3])[0];
  return hint('Unclaimed furniture · '+fittings[q.type][0])+row(call('Pack · '+kg(fittings[q.type][1]),"salvage('"+q.id+"')"),call('Recover '+ITEMS[id].name,"salvage('"+q.id+"',true)"))
 }
 function salvage(id,broken=false){
  const q=room()?.props.find(o=>o.id===id);
  if(!q||room().owned||q.kind!=='fixture'||q.clue||!fittings[q.type]||rec().searched[id]?.items?.length!==0||!canReachRoom(q))return;
  remove(q,broken)
 }
 const canDisplay=id=>freeCount(id)&&id!=='relic'&&!id.startsWith('join_')&&itemWeight(id)<=3;
 function chooseDisplay(surface=false){
  if(!residenceHere()||surface&&!active())return;
  if(!surface)chosen=null;
  const rows=ordered(state.bag).filter(canDisplay).map(id=>'<div class="fitem">'+renderItem(id,freeCount(id))+call('Display',"display('"+id+"')")+'</div>');
  panel('Set out an object',surface?chosen.label:'On the floor',hint('Place one loose item of up to 3 kg. Tap it later to recover it.')+(rows.join('')||hint('Nothing suitable in your pack.')),'camp')
 }
 function display(id){
  if(!residenceHere()||!canDisplay(id))return;
  if(!chosen){begin('exhibit',null,id);return}
  if(!active()||chosen.display||!surfaceHeight[chosen.type]||!spendItem(id))return;
  chosen.display=id;refresh(ITEMS[id].name+' on display.',chosen,'pickup')
 }
 function recover(){
  if(!active()||!chosen.display)return;
  const id=chosen.display;if(!addCargo(id))return toast('No room in your pack.',true);
  if(chosen.type==='exhibit')all().splice(all().indexOf(chosen),1);
  else delete chosen.display;
  refresh('Recovered '+ITEMS[id].name+'.',chosen,'pickup')
 }
 return {page,house,climb,enter,begin,test,turn,commit,manage,chooseDisplay,display,recover,move,pack,store,salvageButtons,salvage}
})();
const displayArt=new Map();
function drawParcel(o,p,pp){
 if(o===furnishGhost?.moving)return;
 ctx.save();
 if(pp&&p.y>pp.y&&p.y-pp.y<48&&Math.abs(p.x-pp.x)<22)ctx.globalAlpha*=.41;
 ctx.translate(Math.round(p.x),Math.round(p.y));
 if(o.flip)ctx.scale(-1,1);
 if(o.type==='exhibit')ell(ctx,0,1,8,3,'#24142671');
 else drawHamletArt(ctx,o.type,0,0,1,{open:!!o.display});
 if(o.display){
  let im=displayArt.get(o.display);
  if(!im){im=new Image();im.src=itemIcon(o.display);displayArt.set(o.display,im)}
  if(im.naturalWidth){
   let dy=surfaceHeight[o.type]||0;
   ell(ctx,0,-dy,7,3,'#3015228c');
   ctx.drawImage(im,-10,-dy-17,21,21)
  }
 }
 ctx.restore()
}
function drawFurnishPreview(){
 if(!furnishGhost)return;
 const h=homes[state.room],q=furnishGhost,p=screen(q.x,q.y);
 for(let i=h.small?4.5:1.5;i<(h.small?9:12);i++)for(let j=h.small?5.5:1.5;j<10;j++)if(indoorWalk(i,j))drawDiamondAt(i,j,'#ffdf963d',true);
 if(!insideBounds(q.x,q.y))return;
 drawDiamondAt(q.x,q.y,q.valid?'#7ac7a294':'#f25040ab');
 drawDiamondAt(q.x,q.y,q.valid?'#d8ffd4':'#ff654c',true);
 ctx.save();ctx.globalAlpha=.82;drawParcel(q,p);ctx.restore()
}
// A 5 × 5 cutaway at the same 44 × 22 projection as the full house.
// Board ends, paper lattice and forge-blackened pins are cached with the garden.
function hutPlate(h,season){
 const w=Math.max(820,viewport.w+72),height=Math.max(520,viewport.h+70);
 const screen=(x,y)=>({x:Math.floor(w/2)+(x-y-1)*22,y:Math.floor(height/2)+(x+y-12)*11});
 return sprite(w,height,c=>{
  gardenPlate(c,w,height,screen,h,season);
  const point=(x,y,z=0)=>{const p=screen(x,y);return [p.x,p.y-z]};
  const tile=(x,y,u,v,col,z=0)=>poly(c,[point(x,y,z),point(u,y,z),point(u,v,z),point(x,v,z)],col);
  const edge=(x,y,u,v,z,col,d=1)=>line(c,...point(x,y,z),...point(u,v,z),col,d);
  const face=(x,y,u,v,z,t,col)=>poly(c,[point(x,y,z),point(u,v,z),point(u,v,t),point(x,y,t)],col);
  for(let i=0;i<8;i++)tile(3.85,4.85,9.15,10.15,'#0c0d1c20',-i*3);
  for(let i=0;i<6;i++)tile(6,10+i*.3,7,10.3+i*.3,i%2?'#8d6a49':'#916f4b',-i*2);
  for(let i=0;i<5;i++){
   const x=4+i,y=5+i;
   face(x,10,x+1,10,0,-12,'#48262a');face(9,y,9,y+1,0,-12,'#301f25');
   for(let z of [0,-6]){
    edge(x,10,x+1,10,z,'#a76b42');edge(9,y,9,y+1,z,'#70412b')
   }
  }
  tile(4,5,9,10,'#37212a');
  for(let j=0;j<15;j++)for(let i=0;i<2;i++){
   const x=i?6.25+j%3*.3:4,y=5+j/3,u=i?9:6.25+j%3*.3;
   tile(x+.02,y+.015,u-.02,y+.32,['#9c633d','#855036','#996039','#774435'][(i+j)%4]);
   edge(x,y+.02,u,y+.02,0,'#f4c18494');
   for(let k=0;k<15;k++){
    const a=x+rng(i,j,k)*(u-x),v=y+.025+.28*rng(j,k,i);
    edge(a,v,Math.min(a+.6*rng(k,i,j),u),v,0,k%2?'#20151e3b':'#f9b86842')
   }
  }
  for(let i=0;i<2;i++){
   const x=5+i;
   tile(x,6,x+1,8,'#36252b');tile(x+.045,6.05,x+.95,7.95,i?'#b19258':'#b69860');
   for(let j=1;j<27;j++)edge(x+.05,6+.071*j,x+.95,6+.071*j,0,'#563a2837')
  }
  for(let side of [0,1])for(let n=0;n<5;n++){
   const x=4+(side?0:n),y=5+(side?n:0),u=x+1-side,v=y+side;
   face(x,y,u,v,0,60,side?'#44282c':'#4d2c29');
   for(let z=1;z<60;z+=4)edge(x,y,u,v,z,side?'#6c4334':'#966044',2);
   if(n===1||n===2||n===3){
    face(x,y,u,v,12,51,state.night?'#df9952':side?'#bca278':'#eed5a0');
    for(let j=1;j<4;j++){
     const a=x+j*(1-side)/4,b=y+j*side/4;
     line(c,...point(a,b,12),...point(a,b,51),'#6b382e')
    }
    for(let z=12;z<=51;z+=6)edge(x,y,u,v,z,'#64372b')
   }
   for(const z of [0,11,52,59]){
    edge(x,y,u,v,z,'#321d22',4);edge(x,y,u,v,z+1,'#a96b41')
   }
   for(let [a,b] of [[x,y],[u,v]]){
    let p=screen(a,b);box2(c,p.x-2,p.y-61,5,62,'#3b2021');box2(c,p.x-1,p.y-60,2,59,'#8a5435');box2(c,p.x,p.y-59,1,56,'#b27443');
    for(const z of [9,53,60]){box2(c,p.x-3,p.y-z,7,3,'#271b22');box2(c,p.x,p.y-z,1,1,'#b59560')}
   }
   for(let j=0;j<7;j++)tile(x+.1*j,y+.1*j,u+.1*j,v+.1*j,'#20112216')
  }
  for(let x of [6,7]){
   let p=screen(x,10);box2(c,p.x-2,p.y-17,5,23,'#502b26');box2(c,p.x-1,p.y-16,2,17,'#b57236');box2(c,p.x-3,p.y-17,7,3,'#251827')
  }
  edge(6,10,7,10,0,'#e5ae6e',2);
  for(const [x,y,art,scale] of [[3.4,10.1,'woodpile',1],[5.1,10.6,'bucket',.93],[8.4,10.7,'jar',.85],[10,6,'gardenLamp',1],[3.8,10.6,'gardenLamp',1]]){
   const p=screen(x,y);drawHamletArt(c,art,p.x,p.y,scale)
  }
  if(state.night){c.fillStyle='#11214729';c.fillRect(0,0,w,height)}
 })
}
function craftTime(hours){return typeof workDuration==='function'?workDuration(hours):hours}
