/* The Age of Ruin • world generator v1. The seed and site ids are part of the save contract.
 * Only the route skeleton and named locations are global. Terrain is sampled by absolute
 * coordinates and split into 16×16 cells. Northern bedrock contains isolated adit layers. */
'use strict';
const RuinLand=(()=>{
 const sites=[],chunks=new Map(),places=new Map(),propsAt=new Map(),solids=new Set(),routes=[],huts=[],portals=[],beasts=[];
 const stats={built:0,active:0,shifts:0,peak:0};
 const regions={
 cedar:['Black Needle Wood','Old cedar stands · resin & timber','timber'],bamboo:['The Reed Sea','Bamboo groves · medicinal plants','herb'],
 ridge:['Kurogane Range','Switchbacks · exposed iron','iron'],wood:['Amber Foothills','Old relay road · gathered tea','tea'],
 farm:['Awa Basin','Irrigated terraces · grain','rice'],lake:['Lake of the Bell','Reed islands · fishing','fish'],
 marsh:['The Silt March','Drowned causeways · marsh herbs','herb'],coast:['White Shoals','Salt wind · broken piers','salt'],
 under:['The buried line','No daylight · iron and copper','iron']};
 for(let [biome,[name,desc,resource]] of Object.entries(regions))regions[biome]={biome,name,desc,resource};
 let seed=0,s=0,cx=-100,cy=-100;
 const bin=(x,y)=>(y>>4)*1024+(x>>4), cell=(x,y)=>Math.floor(y)*W+Math.floor(x);
 function rand(x,y,k=0){
  let a=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed+k,1597334677)|0;
  a=Math.imul(a^a>>>13,1274126177);return ((a^a>>>16)>>>0)/4294967296
 }
 function noise(x,y,p,k){
  let a=Math.floor(x/p),b=Math.floor(y/p),u=x/p-a,v=y/p-b;u*=u*(3-2*u);v*=v*(3-2*v);
  return (rand(a,b,k)*(1-u)+rand(a+1,b,k)*u)*(1-v)+(rand(a,b+1,k)*(1-u)+rand(a+1,b+1,k)*u)*v
 }
 const naturalLane=x=>578+3*Math.sin((x-560)*.083)+14*Math.sin((x-560)*.021)*Math.min(1,Math.abs(x-560)/145)+Math.min(1,Math.abs(x-560)/95)*6*Math.sin(x*.04+s);
 const pass=y=>554+Math.sin((y-578)*.038)*8+Math.sin((y-578)*.012)*21+Math.max(0,Math.min(1,(400-y)/100))*Math.sin(y*.078+s)*21;
 const lane=x=>580.5+(naturalLane(x)-580.5)*clamp((Math.abs(x-589)-7)/7,0,1);
 const strand=y=>589+3*Math.sin((y-578)*.043)+Math.min(1,Math.abs(y-578)/90)*(35*Math.sin((y-578)*.012+s)+9*Math.cos(y*.04));
 const lower=x=>867+Math.sin(x*.024+s)*23,high=x=>253+Math.sin(x*.022+s)*16;
 const west=y=>238+Math.sin(y*.025+s)*25,east=y=>887+Math.sin(y*.019+s)*27;
 const biomeAt=(x,y)=>y<67?'under':y<344+36*Math.sin(x*.02+s)?'ridge':y>963+26*Math.cos(x*.03+s)?'coast':x>736&&y>691?'marsh':x<380&&y>691?'lake':x<420+35*Math.sin(.023*y+s)?'bamboo':y>642+22*Math.sin(.021*x)||x>814&&y>390?'farm':x<495||y<500||x>654?'cedar':'wood';
 function region(x,y){return regions[biomeAt(x,y)]}
 function closest(x,y,r=12){
  let found=null;for(let a of places.get(bin(x,y))||[]){const d=(x-a.x)**2+(y-a.y)**2;if(d<r*r){r=Math.sqrt(d);found=a}}return found
 }
 function add(q){
  sites.push(q);
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++){let k=bin(q.x,q.y)+x+y*1024;if(!places.has(k))places.set(k,[]);places.get(k).push(q)}
 }
 function thing(type,x,y,data={},block=false){
  const obj={x,y,type,...data},k=bin(x,y);
  if(!propsAt.has(k))propsAt.set(k,[]);propsAt.get(k).push(obj);
  if(block)solids.add(cell(x,y));return obj
 }
 const art=(id,x,y,size=1,tall=false,block=false)=>thing('scenery',x,y,{art:id,size,tall},block);
 const node=(good,x,y)=>thing('node',x,y,{node:good,id:good+'-'+cell(x,y)});
 function chest(id,x,y,name,zone,lots,rare=false){
  thing('coffer',x,y,{id,name,zone,style:rare?'gold':'wood',items:Object.entries(lots).map(([id,n])=>({id,n}))})
 }
 function guard(id,x,y,type='bandit',role=''){thing('enemySeed',x,y,{id,type,role})}
 function home(id,style,x,y,owned=false){
  huts.push({id,style,x,y,owned});thing('home',x,y,{home:id});
  for(let u=-2;u<=2;u++)for(let v=-2;v<=1;v++)solids.add(cell(x+u,y+v))
 }
 function site(id,type,name,x,y,desc){
  x=Math.floor(x)+.5;y=Math.floor(y)+.5;
  const q={id,x,y,name,desc,type};add(q);
  if(type==='village'){
   let central=id==='kiri',mkt=central||id==='tide'||id==='quay'||id==='tea';
   home(central?'farmhouse':id+'-farm','farmhouse',x-5,y-4);
   home(central?'merchant':id+'-office','merchant',x+4,y-5,!central&&mkt);
   if(mkt){
    home(central?'inn':id+'-hall','inn',x-6,y+5);
    art('j_market_stall_se',x+2,y+2.8,1.25,false,true);
    thing('vendor',x+.8,y+2.4,{name:central?'Ito · ferry trader':'Aya · '+name,id:'trader-'+id});
    art('j_sake_barrels_se',x+3.3,y+3.3);art('j_parasol_bench_se',x-2,y+2.4);
   }else{art('b_woodpile',x+2,y+3);guard(id+'-b',x-1,y+4)}
   for(let [u,v] of [[-6,-1.5],[5,-2.55],[3,2.3],[-3,4.6]])art('j_lantern_post',x+u,y+v);
   for(let i=0;i<4;i++)art('j_fence_bamboo_05',x+5+i*.92,y+4.3,.93);
   art('j_sakura_weeping',x-1.7,y-4.3,1.32,true,true);
   art('j_tsukubai',x-3,y-1.8);art('j_shrub_azalea',x-3.45,y-2);
   art('j_ginkgo_gold',x+7,y-2.8,1.16,true,true);node('rice',x+5,y+2);
  }else if(type==='works'){
   art('wild_kiln',x+2,y-4,1.22,true,true);art('wild_spire',x-4,y-4,1.15,true,true);
   for(const [u,v] of [[-2,-3],[3,2],[5,-3],[-4,2]])art('j_rock_mossy',x+u,y+v,1.1,false,true);
   thing('ruinMachinery',x,y-3,{tall:true},true);art('b_barrel',x+2,y-1);art('b_sacks',x+1,y-1.6);
   guard('raker1',x-3,y);guard('raker2',x+.5,y-1.3,'bandit','archer');
   chest('iron-ark',x+1,y,'Sealed freight box','The lid reads PUMP No. 4. Two iron hoops, intact cloth and a folded cadastral chart. A wounded joiner waits by the sacks. Keep two iron and both linen sheets.',{iron:2,cloth:2,chart:1,coin:24,ration:2,repair:1},true);
   node('iron',x+4,y+1);art('j_lantern_post',x+3.4,y-1);
  }else if(type==='shrine'){
   art('province_pagoda',x+.1,y-4,1.1,true,true);art('j_torii_red_se',x-1,y+1.4,1.32,true);
   for(let i of [-1,1]){art('j_stone_lantern',x+i*2,y+.9);art('j_maple_red_large',x+i*3.7,y-4,1.2,true,true)}
   art('j_ema_rack_se',x-2,y-1);art('j_offering_box_se',x+2,y-2);
   chest(id+'-vow',x,y-1,'Pilgrim’s reliquary','In place of a prayer, a numbered list of households evacuated before the flash.',id==='lantern'?{relic:1,tea:2,incense:1}:{herb:2,tea:1,coin:8},true)
  }else if(type==='cave'){
   art('wild_mouth',x,y-2,1.3,true,true);
   for(let i of [-1,1]){art('province_crag',x+3*i,y-3,1,true,true);art('wild_ore',x+i*2,y-.8)}
   art('j_stone_lantern',x-1.4,y);node('iron',x+2,y+.6);
   const a=54.5+portals.length*32,b=34.5;
   const inside={id:'out-'+id,x:a,y:b,kind:'portal',label:'Return to daylight',out:true,to:q};
   portals.push({id:'in-'+id,x,y,kind:'portal',label:'Descend · '+name,to:{x:a,y:b}},inside);
   art('j_stone_lantern',a+1,b);
   if(id==='millrace'||id==='queue'){
    fitVault(id,x,y,a,b);
    return q
   }
   art('wild_spire',a+10,b-10,1,true,true);art('wild_kiln',a-10,b-13,.9,true,true);
   node('iron',a-7,b-9);node('iron',a+9,b-7);
   chest('box-'+id,a+10,b-8,'Geometer’s safe','An oilskin ledger carries the same crane stamp as the freight lifts.',{copper:2,chart:1,elixir:1,iron:2},true);
   chest('spool-'+id,a-11,b-10,'Dry powder locker','The last charge was packed long after the pumping stopped.',id==='shaft'?{matchlock:1,shot:4,kilnseal:1}:{shot:2,coin:32,silk:1},true);
   guard('keeper-'+id,a-6,b-10,'bandit','archer');
   // Separate container identities keep the contents of v12 saves intact.
   if(id==='shaft')chest('heirloom-haori',a+12,b-12,'Surveyor’s peg locker','Two names share a work coat. A thin paper pattern for a second sash is still pinned to the lining.',{sashcoat:1},true);
  }else if(type==='fort'||type==='tower'){
   art(type==='fort'?'province_mine':'wild_spire',x,y-3,1.25,true,true);
   thing('ruinMachinery',x-2,y-2,{tall:true},true);art('b_woodpile',x+2,y-2);
   for(let i=0;i<3;i++)art('b_fence_wood_10',x+1+i,y+1.7,.9);
   guard(id+'-p',x-2,y,type==='fort'?'guardian':'bandit');guard(id+'-s',x+2,y-1,'bandit','archer');
   chest(id+'-arm',x,y,'Relay strongbox','A watch roster cut short mid-shift. The issue gear is still wrapped in paper.',type==='fort'?{lamellar:1,shot:3,seal:1,coin:52}:{ironblade:1,repair:1,coin:18},true)
  }else{
   art('b_sacks',x-1,y-1);art('b_woodpile',x+1,y-1);art('j_lantern_post',x-1.2,y-.6);art('wild_pilgrim',x-2,y-2);
   chest(id+'-pack',x,y,id==='scout'?'Scout’s bow case':'Oilcloth satchel',id==='scout'?'Eight arrows. Beyond the bridge, two Rakers hold the freight yard. One carries a bow. A third voice calls from inside. Equip the bow in Inventory.':'A scrap of the old route survey, folded around dried rice.',id==='scout'?{cedarbow:1,arrow:8,herb:2,coat:1}:{chart:1,cloth:1,ration:2,arrow:3},id==='scout')
  }
  if(id==='lantern')chest('heirloom-night',x+3,y+1,'Last watch','Under the bell, the night watch left a scabbard tied shut with a single white hair.',{nightsteel:1},true);
  if(id==='lock')chest('heirloom-reach',x-3,y+1,'Lock keeper’s sword box','The long blade has the same notch as the tow chains. On the lid a child has scratched a boat with three sails.',{reedblade:1},true);
  return q
 }
 // The two later vaults have their own tunnel plans. Each centre is
 // another 64 tiles east in the band under the northern bedrock.
 function fitVault(id,x,y,a,b){
  if(id==='millrace'){
   art('j_torii_red_se',x-1,y+2,.98,true);
   art('j_torii_red_se',a,b-4,1.1,true);
   for(const sign of [-1,1]){
    for(const r of [4,8,12])art('j_stone_lantern',a+sign*6,b-r,.79);
    art('b_sacks',a+sign*2,b-15);
    art('j_ema_rack_se',a+sign*3,b-18);
   }
   art('wild_spire',a-3,b-8,.87,true,true);
   art('j_offering_box_se',a,b-19,1.2);
   node('iron',a+8,b-8);
   chest('rice-ticket',a-7,b-8,'A pilgrim’s lunch','A prayer is written inside the lid. “When the river wakes, ask it to remember the way back to our field.”',{ration:2,tea:1,lantern:1});
   chest('sluice-altar',a,b-17,'The keeper’s account','There are no gods on the altar. There are thirty-six fields, a watercourse and a gate drawn in red ink. The same gate still fits the mill below.',{plans:1,flour:3,seed:2},true)
  }else{
   art('j_ema_rack_se',x-2,y+2);
   art('j_lantern_post',x+2,y+1);
   for(const n of [2,5,8]){
    art('b_fence_wood_10',a+n,b-4,.87);
    art('j_ema_rack_se',a+n,b-7,.77)
   }
   art('wild_kiln',a+11,b-8,.9,true,true);
   art('j_stone_lantern',a+7,b-11);
   art('b_barrel',a+6,b-15);art('b_woodpile',a-5,b-16);
   thing('ruinMachinery',a-7,b-18,{tall:true},true);
   art('b_sacks',a-10,b-17);node('iron',a-10,b-14);
   chest('brass-ticket',a+8,b-8,'The last ticket','A stack of brass tokens. Number 4,024. The sign over the counter says NOW SERVING 4,023.',{copper:2,elixir:1,arrow:6});
   guard('ticket-holder',a+2,b-15,'bandit','archer');
   chest('counterweight',a-8,b-15,'Window four','The clerk’s seat has grown into the floor. Three hundred years have passed. The hand inside the service bell is still trying to lift its hammer.',{mechanism:1,iron:2,copper:1},true)
  }
 }
 function vaultPlan(index,u,v){
  // Interior silhouettes vary by seed only at the edges of these passages.
  // The first path is a ring around a dry cistern. The next doubles back
  // from the ticket room to the old customs office.
  const room=(x,y,w,h)=>Math.max(Math.abs(u-x)-w,Math.abs(v-y)-h);
  if(index===5)return Math.min(room(0,-1,2,3),room(0,-3,7,1),room(-7,-8,2,5),
    room(7,-8,2,5),room(0,-13,7,1),Math.hypot(u,v+17)-4.6);
  return Math.min(room(0,-2,2,4),room(5,-5,5,1),Math.hypot(u-10,v+6)-4.2,
    room(9,-11,1,4),room(2,-15,7,1),room(-7,-15,4,4))
 }
 function extendRoads(){
  // Resolve old occupied plots exactly once for this journey, after every
  // legacy landmark is laid down. Never roll again when the player builds.
  const saved=state.ruin.anchors13??={};
  const free=(x,y,r)=>!state.buildings.some(b=>Math.hypot(x-b.x,y-b.y)<r);
  for(const [index,id,name,desc] of [[0,'millrace','The Sleeping River','Six lanterns under a dry mill'],[1,'queue','Office of Lost Hours','A numbered ticket nailed to the cliff']]){
   if(!saved[id]){
    // First along the southern farm track, the other on the old cedar road.
    // Keep enough space for earlier villages, grave caches and their trails.
    for(let k=0;k<280;k++){
     const offset=(rand(k,index,1401)-.5)*(k>120?440:104);
     const y=index?null:713+offset;
     let u=index?759+offset:pass(y),v=index?lane(u):y;
     if(index)v-=7+rand(k,index,1402)*2;else u-=7+rand(k,index,1402)*2;
     const x=Math.floor(u)+.5,z=Math.floor(v)+.5;
     if(sites.some(q=>Math.hypot(x-q.x,z-q.y)<(k>100?19:31))||!free(x,z,11))continue;
     if(beasts.some(q=>Math.hypot(x-q.x,z-q.y)<10)||Math.abs(x-strand(z))<15||sample(x-.5,z-.5).shore<3)continue;
     saved[id]={x,y:z};break
    }
   }
   const pos=saved[id];if(pos)site(id,'cave',name,pos.x,pos.y,desc)
  }
  if(!saved.cart){
   outer:for(let r=0;r<=15;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
    if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;
    const x=568.5+i,y=589.5+j;
    if(!free(x,y,3.5)||tile(x,y)?.block||tile(x-1,y)?.block||tile(x,y-1)?.block||tile(x+1,y)?.block)continue;
    saved.cart={id:'cart',name:'Abandoned timber cart',x,y};break outer
   }
  }
  if(saved.cart){
   const {x,y}=saved.cart;
   art('b_woodpile',x-1,y-1);art('b_sacks',x+.88,y-.45);art('j_lantern_post',x-1.1,y+.1);
   chest('cart',x,y,'Abandoned timber cart','On the order slip a careful hand has written “First delivery. No address yet.” There is enough here to raise a Hearth Shrine.',{timber:4,stone:2,cloth:1})
  }
 }
 function init(key){
  seed=key;s=(key%997)/159;cx=cy=-100;chunks.clear();places.clear();propsAt.clear();solids.clear();
  for(let a of [sites,huts,portals,beasts])a.length=0;
  site('kiri','village','Kiri Crossing',549,576,'Ferry trader · empty houses');
  site('scout','camp','Scout’s rest',574,577,'An open bow case by the lamp');
  site('works','works','Broken Weir',619,575,'Occupied freight yard · two Rakers');
  site('shaft','cave','The Cinder Shaft',657,lane(657)-3,'A cool draft below the ore shed');
  site('lantern','shrine','Temple of Last Names',pass(484)+2,484,'Names carved beneath the bell');
  site('lock','tower','The Water Office',pass(682)-2,682,'Relays under armed guard');
  site('tide','village','Saltwind Quay',east(973),973,'Salt merchants · ferry toll');
  site('quay','village','Reed Landing',west(775),775,'The lake fishers’ harbour');
  site('tea','village','Tsurugi Gate',pass(260),260,'Mountain exchange · imported food');
  site('red','fort','Red Sash Keep',east(250),250,'The levy takes its cut here');
  site('forge','cave','Iron Chapel',343,high(343),'A gate riveted into the cliff');
  site('drain','cave','Siltworks',820,lower(820),'A sunken maintenance shaft');
  site('drum','cave','The Silent Drum',pass(156),156,'A seam of blue ore');
  site('dune','cave','Salt Galleries',975,lower(975),'Tracks below the seawall');
  // Rare sites follow the trading roads. Deliberate gaps are longer than sight range.
  const names=['Kite','Reed','Fox','Salt','Cypress','Seven','Rain','Bell','White','Pear','Ink','River','Heron','Winter','Copper','Crane'];
  for(let j=0;j<6;j++){
   const line=[lane,pass,west,east,lower,high][j];
   for(let d=83,k=0;d<1050;d+=60+Math.floor(rand(j,k++,76)*108)){
    let edge=(rand(j,k,777)-.5)*14,u=line(d)+edge;
    let [x,y]=[1,2,3].includes(j)?[u,d]:[d,u];
    if(y<116||y>990||Math.abs(x-strand(y))<17||sites.some(a=>Math.hypot(a.x-x,a.y-y)<48))continue;
    let kind=['camp','shrine','village','tower','fort'][Math.floor(rand(d,j,32)*5)];
    site('way'+j+'-'+k,kind,names[(j*5+k)%16]+' '+({camp:'Bivouac',shrine:'Sanctuary',village:'Hamlet',tower:'Relay',fort:'Hold'})[kind],x,y,'Old route '+(j+1)+' · '+regions[biomeAt(x,y)].name)
   }
  }
  for(let i=0;i<78;i++){
   let x=80+Math.floor(rand(i,2)*995),y=120+Math.floor(rand(i,3)*845);
   if(sites.some(a=>Math.hypot(a.x-x,a.y-y)<37)||Math.abs(x-strand(y))<17||Math.hypot((x-306)*.72,y-800)<70)continue;
   let k=i%3;if(k===2){guard('tusk'+i,x+.5,y+.5,'boar');beasts.push({x,y});continue}
   site('hidden-'+i,k?'shrine':'camp',names[i%16]+(k?' Stones':' Refuge'),x,y,k?'A forgotten wayside altar':'Smoke among the trees')
  }
  // Route furniture and a public well. All anchors use world coordinates.
  art('j_torii_stone_se',561.5,577.8,1.14,true);art('j_stone_lantern',563,576.9);art('j_stone_lantern',560.3,579.1);
  art('j_maple_red_large',559,575,1.36,true,true);art('j_shrub_azalea',559.6,575.7);art('j_ginkgo_gold',565,574.8,1.15,true,true);
  node('timber',566.5,581.5);node('stone',564.5,581.5);node('herb',562.5,575.5);
  for(let i of [-1,1]){let x=589+i*8;art('j_lantern_post',x,lane(x)-1.85);art('j_stone_lantern',x,lane(x)+1.65)}
  for(const [x,y] of [[556,572],[568,585],[594,585],[582,574],[600,571]])art('wild_bloom',x,y,1.04);
  extendRoads()
 }
 function sample(ix,iy){
  let x=ix+.5,y=iy+.5;
  if(iy<67){
   let a=(x-54.5+32)%64-32,b=y-34.5;
   let v=Math.min(Math.hypot(a,b)-3,Math.abs(a-Math.sin(b*.62)*1.3)+Math.max(0,-b-10,b)-1.8,Math.abs(b+10-Math.sin(a*.45))+Math.max(0,Math.abs(a)-11)-1.8,Math.hypot(a-10,b+9)-4.5,Math.hypot(a+10,b+11)-4.9);
   const index=Math.round((x-54.5)/64);
   if(index>=5)v=vaultPlan(index,a,b);
   const wall=v>rand(ix,iy,10)*.8||x<34||x>portals.length*32+16;
   return {kind:wall?'cliff':'stone',biome:'under',z:0,block:wall||solids.has(cell(x,y)),road:false,track:wall?0:.4,wet:0,wall}
  }
  const biome=biomeAt(x,y),m=regions[biome],q=closest(x,y,13),d=q?Math.hypot(x-q.x,y-q.y):50;
  const safe=d<(q?.type==='village'?10.5:q?.type==='works'?7:5.2)||Math.hypot(x-562,y-578)<6;
  const trail=Math.min(Math.abs(y-lane(x)),Math.abs(x-pass(y)),Math.abs(y-lower(x)),Math.abs(y-high(x)),Math.abs(x-west(y)),Math.abs(x-east(y)));
  const g=noise(x,y,22,32),l=noise(x,y,7,10),j=noise(x,y,66,7),brush=g*.62+l*.38;
  const bank=Math.abs(x-strand(y))-3.5-1.85*g;
  const lake=Math.hypot((x-306)*.76,y-800)-53-8*g;
  const sea=1036+26*Math.sin(x*.033+s)+9*Math.sin(x*.118)-y;
  const marsh=biome==='marsh'?(.305-brush)*-22:120;
  let shore=Math.min(bank,lake,sea,marsh);
  if(safe)shore=Math.max(shore,2.2);
  const edge=Math.min(x,1152-x,y-67)-21-13*g-10*j;
  let road=trail<1.63||d<2,bridge=road&&shore<.84&&sea>2&&lake>-13;
  if(x>=582&&x<596&&y>=579&&y<582)bridge=true;
  if(bridge)shore=-.24;
  const rise=clamp((411-y)/166,0,1),brow=Math.max(0,1-Math.abs(y-240)/130);
  const z=Math.max(0,(60*rise+46*brow)*(.48+j*.66)+g*11+l*3.2-5)*clamp((sea-1)/20,0,1);
  const cliff=edge<0||(!safe&&trail>3.4&&((biome==='ridge'&&brush>.61)||g>.874));
  const water=shore<0&&!bridge,kind=water?'water':bridge?'bridge':cliff?'cliff':road?'path':shore<1.2?'bank':'grass';
  const field=biome==='farm'&&!safe&&trail>2&&trail<16&&brush<.6;
  let track=clamp((2.3+.6*(l-.5)-trail)/1.55,0,1);
  if(safe)track=Math.max(track,clamp((q?.type==='village'?9:6)-d,0,1)*(.42+.23*g));
  const odds=biome==='farm'||biome==='coast'?.027:biome==='cedar'||biome==='bamboo'?.194:.106;
  const tree=!safe&&!field&&!cliff&&shore>1.15&&trail>2.65&&rand(ix,iy,6)<odds*(.2+1.5*brush);
  let block=cliff||water||tree||solids.has(cell(ix,iy));
  if(safe&&!cliff&&!water)block=solids.has(cell(ix,iy));
  return {kind,biome,z,road,track,shore,field,wet:clamp(.52-shore*.54,0,1),tree,block,brush,owned:field||d<4.8&&q.type==='village',slope:cliff||biome==='ridge'&&brush>.66}
 }
 function build(u,v){
  const tiles=[],out=[],fauna=[],shimmer=[],k=v*1024+u;
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){
   let a=u*16+i,b=v*16+j,x=a+.5,y=b+.5,t=sample(a,b);tiles.push(t);
   let roll=rand(a,b,12),f=rand(a,b,13),tree=t.tree;
   if(t.kind==='cliff'){
    if(roll<.19&&(!t.wall||[[-1,0],[1,0],[0,-1],[0,1]].some(([dx,dy])=>sample(a+dx,b+dy).kind!=='cliff')))out.push({type:'scenery',art:t.wall?'j_rock_mossy':'wild_bluff',x,y,size:t.wall?1.36:.8+f*.7,tall:true});
    continue
   }
   if(t.biome==='under')continue;
   if(t.kind==='water'){
    if(roll<.3)shimmer.push({x,y,roll});
    if(t.shore>-.9&&f<.105)out.push({x,y,type:'node',node:t.biome==='coast'?'salt':roll<.46?'fish':'water',id:'wet'+cell(x,y)});
    if(t.shore>-.6&&roll<.19)out.push({x,y,type:'scenery',art:'j_lily_pads',size:.85});
    continue
   }
   if(tree){
    let art=t.biome==='bamboo'?'j_bamboo_grove':t.biome==='cedar'?(roll<.82?'b_tree_pine':'b_tree_oak_large'):t.biome==='ridge'?'b_tree_pine':t.biome==='marsh'?'b_tree_dead':roll<.35?'b_tree_pine':roll<.66?'b_tree_oak_autumn':roll<.85?'b_tree_oak_large':roll<.935?'j_ginkgo_gold':'j_maple_red_large';
    const woodId='stem-'+cell(a,b);
    if(state.woods?.[woodId]?.empty)t.block=false;
    out.push({type:'pine',x,y,art,size:.85+Math.floor(f*6)*.1,tall:true,woodId});continue
   }
   if(t.road||t.track>.3||t.block||t.field)continue;
   if(roll<.024){
    let node=f<.56?(t.biome==='lake'?'herb':regions[t.biome].resource):f<.71?'stone':f<.85?'timber':'herb';
    out.push({type:'node',x,y,node,id:'r'+cell(x,y)})
   }else if(roll<.20){
    let art=f<.3?'j_shrub_round':f<.43?'j_rock_mossy':f<.57?'b_bush_berry':f<.66?'j_shrub_azalea':f<.82?'b_flowers_white':'wild_bloom';
    out.push({x,y,type:'scenery',art,size:.47+rand(a,b,4)*.38,trim:true})
   }else if(roll>.9978)fauna.push({x,y,id:'animal'+cell(x,y),role:f<.28?'fox':'deer'})
  }
  for(let prop of propsAt.get(k)||[])out.push({...prop});
  stats.built++;return {u,v,tiles,out,fauna,shimmer}
 }
 function tile(x,y){
  x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=W||y>=H)return;
  const group=chunks.get(bin(x,y));
  if(group)return group.tiles[(y&15)*16+(x&15)];
  const t=sample(x,y);if(t.tree&&state.woods?.['stem-'+cell(x,y)]?.empty)t.block=false;return t
 }
 function height(x,y){
  if((x===0&&y===0)||state.room||y<67)return 0;
  let a=Math.floor(x-.5),b=Math.floor(y-.5),u=x-a-.5,v=y-b-.5;
  const z=i=>chunks.get(bin(i[0],i[1]))?.tiles[(i[1]&15)*16+(i[0]&15)]?.z??0;
  return (z([a,b])*(1-u)+z([a+1,b])*u)*(1-v)+(z([a,b+1])*(1-u)+z([a+1,b+1])*u)*v
 }
 function pick(x,y){
  const p=flatAt(x,y);let f=0;
  for(let i=0;i<6;i++)f=height(p.x+f,p.y+f)/22;
  p.x+=f;p.y+=f;return p
 }
 function stream(p,force=false){
  let u=p.x>>4,v=p.y>>4;
  if(!force&&Math.abs(p.x-(cx*16+8))<12&&Math.abs(p.y-(cy*16+8))<12)return;
  cx=u;cy=v;stats.shifts++;
  let active=new Map();
  for(let y=v-2;y<=v+2;y++)for(let x=u-2;x<=u+2;x++){
   if(x<0||y<0||x>=72||y>=72)continue;
   const k=y*1024+x;active.set(k,chunks.get(k)||build(x,y))
  }
  chunks.clear();for(const [k,c] of active)chunks.set(k,c);
  stats.active=chunks.size;stats.peak=Math.max(stats.peak,stats.active);return active
 }
 return {init,sample,tile,closest,region,sites,huts,stream,stats,height,pick,portals,chunks,lane,pass,strand}
})();

