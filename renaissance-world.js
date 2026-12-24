/* TENKA — original isometric world, handcrafted adventure paths. */
const W=46,H=42,TW=44,TH=22,HALF=22,HH=11;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),keyAt=(x,y)=>x+','+y;
function rng(x,y=0,s=0){let q=Math.sin(x*127.1+y*311.7+s*37.31)*43758.5453;return q-Math.floor(q)}
const CAMP={x0:3,y0:27,x1:13,y1:37};
const campAt=(x,y)=>x>=CAMP.x0-1&&x<CAMP.x1+1&&y>=CAMP.y0-1&&y<CAMP.y1+1;
const placeAt=(x,y)=>x>=CAMP.x0&&x<CAMP.x1&&y>=CAMP.y0&&y<CAMP.y1;
let tiles=[],props=[],chestSpecs=[],enemySpecs=[],cam={x:8,y:32},viewport={w:720,h:450},groundImages={},spriteImages={},spriteCache={},envImages={},visualTime=0,terrainComposite={},groundAtlas=null,atlasOX=0,atlasOY=0,animatedWater=[],fogCount=-1,artParticles=[],lastStepAt=0,prevVisualPosition=null,explorationRevision=0,staticBuckets=null,staticLights=null,staticInteractionCache=null,scaledSprites=new Map(),actorAnimations=new Map(),lightStamps=new Map(),mapLayers=new Map();
const screen=(x,y)=>({x:viewport.w*.5+(x-y-cam.x+cam.y)*HALF,y:viewport.h*.52+(x+y-cam.x-cam.y)*HH});
const worldAt=(sx,sy)=>{let a=(sx-viewport.w*.5)/HALF,b=(sy-viewport.h*.52)/HH;return {x:cam.x+(a+b)/2,y:cam.y+(b-a)/2}};
function artBiome(x,y){if(x<15&&y>25)return 'camp';if(x>31&&y<17)return 'shrine';if(x>30&&y>27)return 'moon';if(x<23&&y<16)return 'ridge';if(Math.abs(x-(26+Math.sin(y*.23)*2))<5.4)return 'bamboo';return 'wood'}
function makeWorld(){
 tiles=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>({kind:'grass',block:false})));
 props=[];chestSpecs=[];enemySpecs=[];
 function set(x,y,kind,block=false){if(x>=0&&x<W&&y>=0&&y<H)tiles[y][x]={kind,block}}
 const circle=(x,y,r,kind)=>{for(let yy=Math.floor(y-r);yy<=y+r;yy++)for(let xx=Math.floor(x-r);xx<=x+r;xx++)if(Math.hypot(xx-x,yy-y)<r)set(xx,yy,kind)};
 function road(points,r=1.1,kind='path'){for(let i=1;i<points.length;i++){let [ax,ay]=points[i-1],[bx,by]=points[i],n=Math.ceil(Math.hypot(bx-ax,by-ay)*3);for(let j=0;j<=n;j++)circle(ax+(bx-ax)*j/n,ay+(by-ay)*j/n,r,kind)}}
 function add(type,x,y,extra={}){let p={type,x,y,...extra};props.push(p);return p}
 function collision(x,y,kind='grass'){set(Math.floor(x),Math.floor(y),kind,true)}
 // Woodland stream crossing the district, with two deliberately placed bridges.
 for(let y=0;y<H;y++){let cx=26+Math.round(Math.sin(y*.23)*2);for(let x=cx-1;x<=cx+1;x++)set(x,y,'water',true);if(y%5===0){set(cx-2,y,'bank');set(cx+2,y,'bank')}}
 circle(7,32,6.2,'camp');circle(35,11,4.6,'stone');circle(35,9,3.1,'stone');circle(19,19,2.5,'camp');circle(34,32,3,'grass');circle(15,10,2.4,'stone');
 road([[12,33],[15,31],[19,27],[23,26]],1.2);
 road([[28,26],[31,24],[33,19],[35,15],[35,11]],1.17);
 road([[19,27],[19,23],[19,19],[18,15],[16,11]],.95);
 road([[19,19],[22,17],[24,15]],.95);
 road([[28,15],[31,14],[35,11]],1.05);
 road([[31,24],[33,28],[34,32]],.85);
 road([[12,30],[12,27],[16,24],[19,23]],.65,'moss');
 for(let y of [15,26]){let cx=26+Math.round(Math.sin(y*.23)*2);for(let yy=y-1;yy<=y+1;yy++)for(let x=cx-3;x<=cx+3;x++)set(x,yy,'bridge');add('bridge',cx+.5,y+.5,{length:7})}
 // Broader dry approaches to avoid unreachable bank diagonals.
 road([[23,26],[24,26]],1.0);road([[28,26],[30,25]],1.1);
 road([[22,16],[24,15]],1.1);road([[28,15],[31,14]],1.1);
 // Restore all water outside the two bridge bands to prevent dirt paths through river.
 for(let y=0;y<H;y++){let cx=26+Math.round(Math.sin(y*.23)*2);for(let x=cx-1;x<=cx+1;x++)if(![15,26].some(b=>Math.abs(b-y)<=1))set(x,y,'water',true)}
 // Draw distant forest margins; reserve designed clearings, roads and all encounters.
 let reserves=[[8,32,6],[15,30,2],[17,28,1.8],[19,19,3],[18,23,2],[16,11,3],[35,11,6],[34,32,3],[30,24,2],[32,19,2],[37,7,2],[22,19,1.5],[30,16,1.8],[13,32,1.5]];
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  if(tiles[y][x].kind!=='grass'||reserves.some(([a,b,r])=>Math.hypot(x+.5-a,y+.5-b)<r))continue;
  let n=rng(x,y,14),dense=y<24?.25:.20;if(n<dense){add(n<dense*.60?'pine':'maple',x+.48,y+.50,{variant:Math.floor(rng(x,y,24)*4),size:.8+rng(x,y,41)*.42});collision(x,y)}
  else if(n<dense+.055){add('rock',x+.5,y+.5,{variant:Math.floor(rng(x,y,33)*3)});if(n<dense+.02)collision(x,y)}
  else if(n<dense+.15)add('bush',x+.45,y+.55,{variant:Math.floor(rng(x,y,23)*3)});
 }
 // Hand-authored props and route markers.
 add('sign',13.6,32.5,{text:'Hollow Forest'});add('lantern',13.4,31.8);add('lantern',21.6,25.7);add('lantern',30.4,24.6);add('lantern',33,16.1);
 add('merchant',10.5,29.2,{name:'Sora, travelling trader'});add('crates',10.6,28.3);
 add('ruin',18.5,18.0);collision(18,18,'camp');add('crates',20.6,18.2);add('sign',19.4,21.2,{text:'Woodcutter ruins'});
 add('torii',35.5,15.1);add('lantern',33.6,13.7);add('lantern',37.6,13.9);add('shrine',35.5,8.6);for(let y=7;y<=9;y++)for(let x=34;x<=37;x++)collision(x,y,'stone');
 add('stonewall',32.7,9.6);add('stonewall',38.4,9.6);add('bell',33.4,10.7,{name:'Old prayer bell'});add('lantern',32.8,11.6);add('lantern',38.0,11.6);
 add('cairn',15.0,10.1,{name:'Forgotten cairn'});add('maple',13.7,9.5,{variant:2,size:1.15});
 add('torii',34.3,31.0);add('lantern',35.5,32.6);add('rock',35.8,30.6,{variant:2});add('rock',33.3,33.2,{variant:1});
 // Art-direction layer: fixed scene compositions and clusters, with original collision cells retained.
 // Re-style inherited collision props in distinct groves. No movement or save geometry changes.
 for(let o of props){if(!['pine','maple','bush','rock'].includes(o.type))continue;let z=artBiome(o.x,o.y),v=rng(Math.floor(o.x/3),Math.floor(o.y/3),26),large=.91+rng(o.x,o.y,44)*.32;
  if(o.type==='pine'||o.type==='maple'){
   let art=z==='bamboo'?(v<.70?'j_bamboo_grove':'j_pine_garden'):z==='ridge'?(v<.65?'b_tree_oak_autumn':'j_ginkgo_gold'):z==='moon'?(v<.36?'b_tree_dead':'b_tree_pine'):z==='shrine'?(v<.55?'j_maple_red_large':'j_sakura_weeping'):z==='camp'?(v<.65?'b_tree_oak_large':'j_maple_red_large'):(v<.62?'b_tree_pine':'b_tree_oak_large');
   o.art=art;o.size=large*(art==='b_tree_oak_large'?1.03:art.includes('bamboo')?1.12:1.25);o.tall=true;
  }else if(o.type==='bush'){o.art=z==='moon'?'j_shrub_round':z==='ridge'?'b_bush_berry':z==='shrine'?'j_shrub_azalea':'j_shrub_round';o.size=.68+large*.31}
  else if(o.type==='rock'){o.art=z==='moon'?'j_rocks_zen':v<.6?'b_rock_mossy':'j_rock_mossy';o.size=large}
 }
 // Composed environmental vignettes. Small props stay away from paths and the build grid,
 // large scenery uses an existing impassable cell (or the virtual background beyond the map).
 const scenic=(art,x,y,size=1,opts={})=>add('scenery',x,y,{art,size,...opts});
 const group=(x,y,entries)=>{for(let [art,dx,dy,size] of entries)scenic(art,x+dx,y+dy,size||1)};
 const occupied=(x,y,r=.55)=>props.some(q=>Math.hypot(q.x-x,q.y-y)<r);
 const offPath=(x,y)=>!placeAt(x,y)&&(!tileAt(x,y)||['grass','bank'].includes(tileAt(x,y).kind))&&!occupied(x,y);
 const patch=(x,y,entries)=>{for(let [art,dx,dy,size] of entries){let xx=x+dx,yy=y+dy;if(offPath(xx,yy))scenic(art,xx,yy,size||1)}};
 // Distant woodland is a visual extension of the map, not traversable or included in saves.
 for(let y=-10;y<H+10;y++)for(let x=-10;x<W+10;x++){
  if(x>=0&&x<W&&y>=0&&y<H)continue;
  if(rng(x,y,42)<.28){let art=rng(Math.floor(x/3),Math.floor(y/3),3)<.6?'b_tree_pine':'b_tree_oak_large';scenic(art,x+.5,y+.5,1.1+rng(x,y,42)*.5,{tall:true,distant:true})}
 }
 // Camp: a low woodland enclosure, supply stop and a welcoming fire.
 group(10.5,28.4,[['j_parasol_bench_se',-.6,-.25,1],['b_barrel',.78,.30,.92],['b_crate',-.9,.45,.8],['b_sacks',.05,-.6,.8]]);
 group(13.4,29.9,[['j_lantern_post',.5,-.25,.95],['b_woodpile',-.2,.25,.95],['b_flowers_white',.35,.65,.8]]);
 group(4.4,26.35,[['j_maple_red_large',.15,-.3,1.5],['j_shrub_azalea',-.7,.2,.95],['b_stump',1.6,-.2,.8],['b_flowers_white',1.35,.3,1]]);
 group(2.55,33.5,[['b_tree_oak_large',-.45,-1.2,1.35],['b_tree_oak_large',-.3,1.1,1.25],['b_log_nwse',.15,.3,.9],['j_shrub_round',.45,-.4,.8]]);
 group(7.1,37.6,[['j_sakura_small',-.8,.3,1.26],['b_flowers_yellow',.15,-.15,.85],['j_shrub_azalea',1,.1,.85],['j_shrub_round',3,0,.9]]);
 // Woodcutter's clearing: abandoned supplies, timber, scrub and a broken fence.
 group(18.25,17.55,[['b_woodpile',-1.0,.32,1.05],['b_barrel',2.55,.2,.9],['b_stump',-1.3,1.6,.9],['b_sacks',2.3,-.65,.85],['b_fence_wood_05',-.25,-1.25,1],['b_fence_wood_05',.8,-1.25,1]]);
 patch(20.6,21.1,[['b_grass_tall',-.35,-.25,.9],['b_mushrooms_brown',.5,.4,.75],['b_rock_small',1,-.9,.9]]);
 // Pilgrim's Ridge: autumn canopy around an old, solitary marker.
 group(15.1,9.5,[['j_maple_red_large',-1.1,-.9,1.3],['j_ginkgo_gold',1.7,-.7,1.15],['j_rock_mossy',-.8,.9,1],['j_stone_lantern',.9,1.5,.9],['b_flowers_white',-1.5,.9,.85]]);
 // Shrine grounds: framed processional court, prayer rack and a distant pagoda silhouette.
 group(35.5,8.6,[['j_sakura_weeping',-2.6,.15,1.38],['j_maple_red_large',2.8,.15,1.3],['j_ema_rack_se',-3.0,1.6,1.1],['j_tsukubai',2.9,2.1,1],['j_ema_rack_se',2.1,1.8,.83],['j_stone_lantern',-2.85,3.4,.9],['j_stone_lantern',2.8,3.4,.9]]);
 let pagodaCell=[];for(let y=3;y<=7;y++)for(let x=36;x<=42;x++)if(tiles[y][x].block)pagodaCell.push({x:x+.5,y:y+.5});
 pagodaCell.sort((a,b)=>Math.hypot(a.x-38.5,a.y-5.5)-Math.hypot(b.x-38.5,b.y-5.5));
 if(pagodaCell.length){let q=pagodaCell[0];props=props.filter(o=>!(Math.floor(o.x)===Math.floor(q.x)&&Math.floor(o.y)===Math.floor(q.y)&&['pine','maple','rock','bush'].includes(o.type)));scenic('j_pagoda',q.x,q.y,1.35,{tall:true,landmark:true})}
 // Moonlit Hollow: stone gate, cool pines, reeds, and remains of a pilgrim's resting place.
 group(34.25,31.0,[['j_stone_lantern',-1.15,1,.98],['j_yukimi_lantern',1.5,1.75,1],['j_bamboo_small',.35,-1.35,1.1],['j_rocks_zen',-1.3,-1.3,1],['b_flowers_white',-1.75,1.85,.72]]);
 // Riverbank groups (reeds and boulders) follow its bends, not the map grid.
 for(let y of [5,8,11,18,21,23,29,34,37]){let x=26+Math.round(Math.sin(y*.23)*2);
  for(let side of [-1,1])patch(x+side*2.15,y+.28,[['b_reeds',0,0,1],['b_reeds',side*.45,.55,.77],['j_rock_mossy',side*.55,-.3,.85]])}
 // Small, composition-led clusters at trail bends and forest edges.
 for(let [x,y,art] of [[14,29,'b_flowers_white'],[16,26,'b_mushrooms_red'],[21,24,'b_grass_tall'],[17,23,'b_mushrooms_brown'],[29,21,'b_reeds'],[30,18,'b_grass_tall'],[32,14,'b_flowers_white'],[32,28,'b_mushrooms_red'],[14,14,'b_flowers_yellow'],[18,13,'b_mushrooms_brown'],[25,11,'b_reeds'],[30,33,'b_flowers_white'],[37,29,'b_grass_tall'],[40,12,'b_flowers_yellow']]){
  patch(x,y,[[art,0,0,.9],[art,.41,.50,.7],['b_grass_short',-.39,.22,.8],['b_rock_small',.50,-.55,.65]]);
 }
 // Explicitly authored chest locations, with chest art and rewards determined by the current outing.
 chestSpecs.push({id:'trail',x:16.9,y:30.5,name:'Trailside cache',style:'wood',zone:'A little help for a traveller'},{id:'ruin',x:20.5,y:19.9,name:'Woodcutter’s strongbox',style:'iron',zone:'Abandoned homestead'},{id:'cairn',x:15.3,y:11.3,name:'Hidden pilgrim cache',style:'gold',secret:true,zone:'Behind the forgotten cairn'},{id:'shrine',x:35.8,y:10.4,name:'Sealed shrine coffer',style:'gold',locked:true,zone:'The guardian holds its key'},{id:'moon',x:34.3,y:32.1,name:'Moonlit offering chest',style:'gold',night:true,zone:'Only glows after sunset'},{id:'bridge',x:29.0,y:16.6,name:'River smuggler’s cache',style:'iron',zone:'Hidden off the old bridge',secret:true});
 enemySpecs.push({id:'b1',type:'bandit',x:18.0,y:28.2},{id:'b2',type:'bandit',x:20.8,y:22.2},{id:'b3',type:'bandit',x:30.8,y:24.0},{id:'b4',type:'bandit',x:23.1,y:17.9},{id:'s1',type:'spirit',x:31.7,y:18.6},{id:'s2',type:'spirit',x:16.7,y:12.8},{id:'s3',type:'spirit',x:33.0,y:29.9},{id:'guardian',type:'guardian',x:35.6,y:12.4},{id:'night1',type:'spirit',x:17.5,y:31.2,night:true},{id:'night2',type:'spirit',x:29.7,y:28.8,night:true});
 // Clear manually authored interaction tiles and adjacent walkable approaches.
 for(let q of [...chestSpecs,...enemySpecs,...props.filter(p=>['merchant','bell','cairn','sign','lantern'].includes(p.type)&&p.name)]){let x=Math.floor(q.x),y=Math.floor(q.y);if(tiles[y]?.[x]?.kind!=='water')tiles[y][x].block=false}
}
function tileAt(x,y){return tiles[Math.floor(y)]?.[Math.floor(x)]}
const isBlocked=(x,y)=>!tileAt(x,y)||tileAt(x,y).block||x<.6||y<.6||x>W-.6||y>H-.6;
function walkable(x,y,playerCheck=true){
 if(state.room)return indoorWalk(x,y);if(isBlocked(x,y))return false;
 if(typeof state!=='undefined'&&playerCheck){for(let b of state.buildings){if(['fire','lantern','garden'].includes(b.type))continue;let width=b.type==='cabin'?1.5:b.type==='stall'?1.0:.65;if(Math.abs(x-b.x)<width*.55&&Math.abs(y-b.y)<width*.55)return false}}
 return true
}
function pathfind(start,end){
 let sx=Math.floor(start.x),sy=Math.floor(start.y),tx=Math.floor(end.x),ty=Math.floor(end.y);
 if(!walkable(tx+.5,ty+.5)){let candidates=[];for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(walkable(tx+dx+.5,ty+dy+.5))candidates.push({x:tx+dx,y:ty+dy,d:Math.hypot(dx,dy)});candidates.sort((a,b)=>a.d-b.d);if(!candidates.length)return [];tx=candidates[0].x;ty=candidates[0].y}
 let startKey=keyAt(sx,sy),goal=keyAt(tx,ty),open=[{x:sx,y:sy,g:0,f:Math.hypot(tx-sx,ty-sy)}],scores=new Map([[startKey,0]]),prev=new Map(),closed=new Set();let loops=0;
 while(open.length&&loops++<2600){open.sort((a,b)=>b.f-a.f);let u=open.pop(),k=keyAt(u.x,u.y);if(closed.has(k))continue;closed.add(k);if(k===goal){let out=[];while(k!==startKey){let [x,y]=k.split(',').map(Number);out.push({x:x+.5,y:y+.5});k=prev.get(k);if(!k)break}out.reverse();if(walkable(end.x,end.y)&&dist({x:tx+.5,y:ty+.5},end)<1)out.push(end);return out}
 for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){let x=u.x+dx,y=u.y+dy,nk=keyAt(x,y);if(!walkable(x+.5,y+.5)||closed.has(nk))continue;if(dx&&dy&&(!walkable(u.x+dx+.5,u.y+.5)||!walkable(u.x+.5,u.y+dy+.5)))continue;let g=u.g+(dx&&dy?1.414:1);if(g>=(scores.get(nk)??Infinity))continue;scores.set(nk,g);prev.set(nk,k);open.push({x,y,g,f:g+Math.hypot(tx-x,ty-y)})}}
 return []
}
const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d',{alpha:false}),lightCanvas=document.createElement('canvas'),lightCtx=lightCanvas.getContext('2d'),miniCtx=document.querySelector('#mini').getContext('2d');
function poly(c,points,color){c.fillStyle=color;c.beginPath();c.moveTo(Math.round(points[0][0]),Math.round(points[0][1]));for(let i=1;i<points.length;i++)c.lineTo(Math.round(points[i][0]),Math.round(points[i][1]));c.closePath();c.fill()}
function box2(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function ell(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function line(c,x,y,x2,y2,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(Math.round(x)+.5,Math.round(y)+.5);c.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);c.stroke()}
function sprite(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;let a=c.getContext('2d');a.imageSmoothingEnabled=false;fn(a,w,h);return c}
const terrainColors={grass:['#496247','#557049','#435e45','#60774f','#496348'],moss:['#5c7050','#687657','#607154','#54684a'],camp:['#79795b','#777254','#818263','#717658'],path:['#867e65','#8e8168','#9a896a','#91856a'],bank:['#667661','#6e7b63','#5e725c'],water:['#304d51','#38595b','#345255','#3c5e60'],stone:['#747d77','#6b7874','#828984','#69736d'],bridge:['#8b7252','#9a7e59','#7e6b51','#947957']};
// Native 32x16 isometric sprites: a tile's back corner and the pack's anchors share the same projection.
function packDraw(key,x,y,scale=1,shadow=true){let a=window.TENKA_ENV_ART?.[key],im=envImages[key];if(!a?.a||!im?.complete||!im.naturalWidth)return false;
 let p=screen(x,y),f=a.f||[1,1],z=TW/32*(Math.round(scale*20)/20);
 if(shadow&&a.sh){let alpha=ctx.globalAlpha;ctx.globalAlpha=alpha*(typeof state!=='undefined'&&state.night?.28:typeof state!=='undefined'&&state.weather==='rain'?.25:.48);packDraw(a.sh,x,y,scale,false);ctx.globalAlpha=alpha}
 let dw=Math.max(1,Math.round(im.width*z)),dh=Math.max(1,Math.round(im.height*z)),cacheKey=key+':'+dw+'x'+dh,scaled=scaledSprites.get(cacheKey);
 if(!scaled){scaled=sprite(dw,dh,c=>c.drawImage(im,0,0,dw,dh));if(scaledSprites.size>=420)scaledSprites.delete(scaledSprites.keys().next().value);scaledSprites.set(cacheKey,scaled)}
 ctx.drawImage(scaled,Math.round(p.x-(f[0]-f[1])*8*z-a.a[0]*z),Math.round(p.y-(f[0]+f[1])*4*z-a.a[1]*z));return true}
function packFloor(kind,v,zone='wood'){let n='0'+(v%3+1);return kind==='water'?'j_water_floor_f'+(v%4+1):kind==='bridge'?'b_floor_planks_'+n:kind==='stone'?'j_floor_pavers_'+n:kind==='ruinstone'?'b_floor_cobble_'+n:kind==='camp'?'j_floor_dirt_'+n:kind==='petals'?'g_petals_'+(v%3+1):'g_'+zone+'_'+(v%3+1)}
function visualTerrain(x,y){let k=tiles[y]?.[x]?.kind;if(!k)return 'grass';
 // Complete the physical-looking deck at the two existing crossings; no collision changes.
 for(let by of [15,26]){let cx=26+Math.round(Math.sin(by*.23)*2);if(Math.abs(y-by)<=1&&Math.abs(x-cx)<=3)return 'bridge'}
 if(k==='camp'&&x<15&&y>25){let d=Math.hypot(x+.5-8.4,y+.5-32.2),merchantPath=Math.abs((y+.5)-(31.2-(x-8)*.42))<.7&&x>8&&x<13;return d<1.85||merchantPath?'camp':'grass'}
 if(k==='camp'&&Math.hypot(x+.5-18.8,y+.5-18.6)<1.9)return 'ruinstone';
 return k}
function trailMask(x,y){let is=(x,y)=>['path','moss','camp'].includes(visualTerrain(x,y));let m=0;for(let [dx,dy,bit] of [[-1,-1,1],[1,-1,2],[1,1,4],[-1,1,8]])if([is(x,y),is(x+dx,y),is(x,y+dy),is(x+dx,y+dy)].filter(Boolean).length>=2)m|=bit;return m}
function tileArt(x,y,t,v){let z=artBiome(x+.5,y+.5);
 // Gradual blending on forest borders and leaf litter under the shrine trees.
 if(t==='grass'&&z==='shrine'&&Math.hypot(x-35,y-9)<5.4&&rng(x,y,75)<.39)t='petals';
 let mask=['grass','path','moss','bank','petals'].includes(t)?trailMask(x,y):0;
 if(['path','moss'].includes(t)&&!mask)mask=15;
 let pathKind=z==='shrine'?'j_path_stepping_':'b_path_dirt_';
 let key=[t,v,z,mask,pathKind].join('/');if(terrainComposite[key])return terrainComposite[key];let floor=envImages[packFloor(t,v,z)],overlay=mask&&envImages[pathKind+String(mask).padStart(2,'0')];
 if(!floor?.complete||!floor.naturalWidth)return terrainSprite(t,v);
 return terrainComposite[key]=sprite(TW+2,TH+2,(c)=>{c.drawImage(floor,1,1,TW,TH);if(overlay?.complete&&overlay.naturalWidth)c.drawImage(overlay,1,1,TW,TH)});
}
function packTileOverlay(x,y,t,v,waterFrame){
 if(t.kind==='water'){let cx=26+Math.round(Math.sin(y*.23)*2);if(Math.abs(x-cx)===1&&rng(x,y,89)<.17)packDraw('j_lily_pads_koi_f'+waterFrame,x+.5,y+.5,.82,false)}
}
function terrainSprite(kind,v){
 let k=kind+v;if(groundImages[k])return groundImages[k];let im=envImages[packFloor(kind,v)];if(im?.complete&&im.naturalWidth)return groundImages[k]=sprite(TW+2,TH+2,c=>c.drawImage(im,1,1,TW,TH));let colors=terrainColors[kind]||terrainColors.grass,col=colors[v%colors.length];
 return groundImages[k]=sprite(TW+2,TH+2,(c,w,h)=>{poly(c,[[w/2,0],[w-1,h/2],[w/2,h-1],[0,h/2]],col);
  for(let i=0;i<15;i++){let x=2+rng(v*13,i,1)*(w-4),y=2+rng(v*13,i,2)*(h-4);if(Math.abs(x-w/2)/(w/2)+Math.abs(y-h/2)/(h/2)>.88)continue;
   if(kind==='water'){box2(c,x,y,3+rng(i,v,3)*5,1,i%2?'#608082':'#264750')}
   else if(kind==='bridge'){line(c,x-3,y-1,x+4,y+2,'#594b3b',1)}
   else if(kind==='stone'){box2(c,x,y,3,1,i%2?'#a1a19a':'#566663')}
   else if(kind==='path'||kind==='camp'){box2(c,x,y,1+(i%3),1,i%2?'#a29678':'#696b51')}
   else {box2(c,x,y,1+(i%3),1,i%2?'#82916a':'#344e3d');if(i===4||i===9){box2(c,x,y-1,1,2,'#809860');box2(c,x-1,y,3,1,'#667f54')}}
  }
  if(kind==='grass'||kind==='moss'){for(let j=0;j<4;j++){let xx=13+rng(j,v,77)*20,yy=7+rng(j,v,78)*10;if(Math.abs(xx-w/2)/(w/2)+Math.abs(yy-h/2)/(h/2)>.84)continue;box2(c,xx,yy-2,1,3,'#7b9565');box2(c,xx-2,yy-1,2,1,'#8ba86e');if(v===3&&j===1){box2(c,xx+1,yy-4,3,2,'#c1a37b');box2(c,xx+2,yy-2,1,2,'#d2c8a5')}}}
  if(kind==='bridge'){for(let j=-12;j<=12;j+=5)line(c,w/2+j-10,h/2-5,w/2+j+10,h/2+5,'#554334',1)}
  if(kind==='stone'){line(c,2,h/2,w/2,h-2,'#465b57',1);line(c,w/2,h-2,w-2,h/2,'#536560',1)}
 })
}
function fogTerrain(kind,v){let k='fog-'+kind+v;if(groundImages[k])return groundImages[k];return groundImages[k]=sprite(TW+2,TH+2,(c,w,h)=>{poly(c,[[w/2,0],[w-1,h/2],[w/2,h-1],[0,h/2]],kind==='water'?'#223e42':'#243b39');c.globalAlpha=.19;c.drawImage(terrainSprite(kind,v),0,0);c.globalAlpha=1})}
function treeSprite(type,v){
 let k=type+v;if(spriteCache[k])return spriteCache[k];let pine=type==='pine',pal=pine?['#243f38','#33564a','#47735a','#5b8460']:v===2?['#653e34','#96593f','#bf7851','#da9a60']:['#314d3c','#466e4b','#648451','#88a15d'];return spriteCache[k]=sprite(90,112,(c,w,h)=>{
  ell(c,45,102,24,10,'#152b2b42');poly(c,[[38,103],[42,51],[48,46],[53,101],[48,107]],'#5c4937');box2(c,44,65,3,34,'#8b7553');poly(c,[[39,80],[20,60],[23,56],[44,69]],'#66503c');poly(c,[[46,75],[68,49],[71,53],[49,88]],'#66503c');
  if(pine){for(let j=0;j<4;j++){let y=76-j*18,w=37-j*5;poly(c,[[45,y-39],[45-w,y],[25,y+8],[45,y+3],[65,y+8],[45+w,y]],pal[0]);poly(c,[[45,y-40],[45-w+4,y-1],[45,y-4],[45+w*.42,y+1]],pal[1]);poly(c,[[45,y-40],[45-w*.58,y-6],[45,y-12]],pal[2]);for(let i=0;i<12;i++){let xx=45+(rng(i,j,v)-.5)*w*1.5,yy=y-3-rng(i,j,3)*12;if(Math.abs(xx-45)<(yy-(y-40))/40*w){box2(c,xx,yy,3,1,i%3?pal[2]:pal[3])}}}}
  else{let blobs=[[45,26,23],[22,43,19],[63,42,23],[39,51,27],[52,62,25],[24,61,17]];for(let j=0;j<blobs.length;j++){let [x,y,r]=blobs[j];poly(c,[[x-r,y],[x-r+5,y-r*.6],[x-5,y-r],[x+r*.65,y-r*.7],[x+r,y-5],[x+r-3,y+r*.6],[x+2,y+r],[x-r+5,y+r*.65]],pal[j%3===0?1:0]);poly(c,[[x-r+5,y-4],[x-r+8,y-r*.5],[x-4,y-r+3],[x+r*.65,y-r*.6],[x+r*.8,y-4],[x+4,y+4]],pal[2]);for(let i=0;i<17;i++){let a=rng(i,j,v)*6.28,rr=r*Math.sqrt(rng(i,j,34))*.78;box2(c,x+Math.cos(a)*rr,y+Math.sin(a)*rr*.7-4,2+i%3,2,i%4?pal[1]:pal[3])}}}
 })
}
function objSprite(type,v=0){
 let k=type+v;if(spriteCache[k])return spriteCache[k];
 return spriteCache[k]=sprite(100,104,(c)=>{
 const x=50,y=91;
 const cube=(x,y,w,d,h,front,side,top)=>{poly(c,[[x-w,y-d],[x,y],[x,y-h],[x-w,y-d-h]],front);poly(c,[[x,y],[x+w,y-d],[x+w,y-d-h],[x,y-h]],side);poly(c,[[x-w,y-d-h],[x,y-h],[x+w,y-d-h],[x,y-2*d-h]],top)};
 const roof=(x,y,w,d,h,col)=>{poly(c,[[x-w,y-d],[x,y],[x,y-h],[x-w*.65,y-d-h]],col);poly(c,[[x,y],[x+w,y-d],[x+w*.65,y-d-h],[x,y-h]],'#263c3f');line(c,x-w,y-d,x,y,'#b49b70',2);line(c,x,y,x+w,y-d,'#69553d',2);for(let i=1;i<5;i++){let p=i/5;line(c,x-w*(1-p*.35),y-d-p*h,x,y-p*h,'#61736b',1);line(c,x,y-p*h,x+w*(1-p*.35),y-d-p*h,'#445954',1)}};
 const chest=(wood='#9a6c43',metal='#d6b36f')=>{ell(c,x,y,18,7,'#13262966');cube(x,y,15,8,12,wood,'#775132','#bd9461');cube(x,y-11,15,8,4,'#b48c53','#88683d','#ceb77e');line(c,x-12,y-20,x-12,y-8,metal,2);line(c,x-3,y-15,x-3,y-2,metal,2);line(c,x+12,y-20,x+12,y-8,metal,2);box2(c,x-2,y-10,5,5,metal);box2(c,x,y-9,1,2,'#353c33')};
 if(type==='chestwood'||type==='chestiron'||type==='chestgold'){chest(type==='chestgold'?'#725347':type==='chestiron'?'#657679':'#a67343',type==='chestiron'?'#d5dfd8':'#d6b36f');return}
 if(type==='opened'){ell(c,x,y,18,7,'#13262966');cube(x,y,15,8,7,'#705538','#4f4237','#242d2c');poly(c,[[x-15,y-15],[x,y-8],[x,y-28],[x-15,y-35]],'#9c845b');line(c,x-15,y-15,x,y-8,'#ba9b65',2);return}
 if(type==='rock'){ell(c,x,y,14,6,'#1f343866');poly(c,[[x-17,y-5],[x-10,y-19],[x+5,y-22],[x+15,y-13],[x+17,y-4],[x+4,y+2],[x-10,y]],'#6d807b');poly(c,[[x-17,y-5],[x-10,y-19],[x+5,y-22],[x+3,y-8]],'#8f9c91');poly(c,[[x+5,y-22],[x+15,y-13],[x+17,y-4],[x+4,y+2],[x+3,y-8]],'#536c67');box2(c,x-7,y-14,6,2,'#82976c');return}
 if(type==='bush'){ell(c,x,y,21,7,'#213b3455');for(let j=0;j<7;j++){let xx=x+(rng(j,v,2)-.5)*29,yy=y-5-rng(j,v,3)*13;poly(c,[[xx-9,yy],[xx-6,yy-7],[xx,yy-10],[xx+7,yy-6],[xx+10,yy+1],[xx,yy+5]],j%2?'#537748':'#42653e');box2(c,xx-2,yy-5,5,2,'#80a36a');if(j%3===0)box2(c,xx+2,yy-6,2,2,v===1?'#d4a474':'#b26c65')}return}
 if(type==='fire'){ell(c,x,y,19,9,'#2b3b35');for(let j=0;j<8;j++){let a=j*Math.PI/4;ell(c,x+Math.cos(a)*15,y+Math.sin(a)*7,4,3,j%2?'#87917d':'#65786c')}line(c,x-8,y-6,x+9,y+1,'#8a5d3c',4);line(c,x+7,y-6,x-9,y+1,'#ad8051',4);return}
 if(type==='lantern'){ell(c,x,y,8,4,'#152c2a66');box2(c,x-2,y-32,4,31,'#5a4636');box2(c,x-7,y-38,14,12,'#ae7850');box2(c,x-5,y-37,10,10,'#f4ce85');box2(c,x-8,y-40,16,3,'#654a39');box2(c,x-8,y-27,16,3,'#654a39');return}
 if(type==='sign'){box2(c,x-2,y-29,4,30,'#7e6549');poly(c,[[x-14,y-32],[x+10,y-41],[x+16,y-35],[x+10,y-28],[x-14,y-19]],'#9b825c');line(c,x-10,y-29,x+6,y-35,'#453e34',2);return}
 if(type==='torii'){let p1=x-29,p2=x+27;ell(c,x,y,33,9,'#142a2c44');box2(c,p1,y-61,7,58,'#734e3c');box2(c,p2,y-71,7,58,'#8e4d3e');box2(c,p1-2,y-7,11,7,'#4e5149');box2(c,p2-2,y-17,11,7,'#4e5149');poly(c,[[p1-9,y-65],[p2+15,y-76],[p2+15,y-69],[p1-9,y-58]],'#ac5a43');poly(c,[[p1-11,y-74],[p2+18,y-85],[p2+18,y-77],[p1-11,y-66]],'#354d4a');poly(c,[[p1-8,y-49],[p2+11,y-60],[p2+11,y-55],[p1-8,y-44]],'#9c513e');return}
 if(type==='tent'){ell(c,x,y,33,13,'#162b2766');poly(c,[[x-32,y-8],[x,y+6],[x+32,y-8],[x,y-24]],'#7b6d50');poly(c,[[x-32,y-8],[x,y+6],[x,y-42],[x-22,y-35]],'#a99468');poly(c,[[x,y+6],[x+32,y-8],[x+20,y-36],[x,y-42]],'#d1b986');poly(c,[[x-13,y],[x,y+6],[x,y-34]],'#3c463c');poly(c,[[x,y+6],[x+11,y-1],[x,y-34]],'#6d6248');line(c,x,y-42,x,y+5,'#d8c294',2);line(c,x-22,y-35,x-38,y-4,'#b8ad87',1);line(c,x+20,y-36,x+38,y-4,'#b8ad87',1);return}
 if(type==='stall'||type==='smith'||type==='workbench'||type==='cabin'||type==='ruin'||type==='shrine'){
 let shrine=type==='shrine',cabin=type==='cabin'||type==='ruin',stall=type==='stall'||type==='smith';
 ell(c,x,y,38,14,'#142a2c66');
 if(type==='workbench'){cube(x,y,21,10,10,'#8b6b48','#654f3a','#b09367');box2(c,x-6,y-22,10,5,'#687c7c');line(c,x-20,y-14,x-20,y,'#61452f',3);line(c,x+18,y-14,x+18,y,'#61452f',3);return}
 if(shrine||cabin){cube(x,y,33,16,5,'#6a7974','#586965','#96a09b');cube(x,y-6,28,14,33,shrine?'#936a53':'#b49c70',shrine?'#654b44':'#785f4b','#9c8666');for(let j=0;j<3;j++){line(c,x-27,y-20-j*7,x,y-6-j*7,'#5a4a38');line(c,x,y-6-j*7,x+27,y-20-j*7,'#5a4a38')}poly(c,[[x-12,y-10],[x-3,y-6],[x-3,y-31],[x-12,y-35]],'#343e38');box2(c,x+12,y-30,11,11,'#cbb778');roof(x,y-38,40,19,14,shrine?'#4c6461':'#48554e');if(type==='ruin'){poly(c,[[x-29,y-51],[x-5,y-61],[x-2,y-48],[x-8,y-38]],'#263e39');box2(c,x+14,y-14,8,4,'#7b915d')}if(shrine){line(c,x-38,y-56,x+37,y-56,'#a48e61');box2(c,x-5,y-34,10,7,'#c6a368');box2(c,x-1,y-31,2,4,'#554838')}return}
 if(stall){cube(x,y,24,11,9,'#7a684a','#604d3d','#aa8e62');for(let q of [-1,1])box2(c,x+q*24,y-42,3,33,'#8b6c4e');poly(c,[[x-30,y-37],[x,y-23],[x+30,y-37],[x,y-54]],type==='smith'?'#66585a':'#5c7881');poly(c,[[x-30,y-37],[x,y-23],[x,y-30],[x-30,y-44]],type==='smith'?'#8c715b':'#819b9b');line(c,x-30,y-37,x,y-23,'#ba9b65',2);for(let i=0;i<3;i++)box2(c,x-13+i*10,y-15+i*3,7,6,type==='smith'?'#728184':'#caa877');return}}
 if(type==='garden'){poly(c,[[x-26,y-12],[x,y],[x+26,y-12],[x,y-24]],'#8a7554');for(let j=0;j<3;j++)for(let i=0;i<3;i++){let xx=x+(i-j)*8,yy=y-5-(i+j)*4;box2(c,xx-1,yy-5,2,6,'#64915c');box2(c,xx-4,yy-4,8,2,'#97b872');box2(c,xx,yy-7,2,2,'#d8bf91')}return}
 if(type==='rack'){box2(c,x-19,y-31,4,28,'#8f754f');box2(c,x+16,y-40,4,29,'#8f754f');line(c,x-18,y-28,x+17,y-37,'#a88c63',3);for(let i=0;i<4;i++){let xx=x-12+i*8;line(c,xx,y-26-i*2,xx,y-7-i*2,'#bdc7c1',2)}return}
 if(type==='crates'||type==='storage'){cube(x-8,y,13,7,13,'#91764e','#67513b','#b89b69');cube(x+11,y-6,10,5,10,'#9a8356','#725c3f','#cbb289');line(c,x-20,y-17,x-8,y-7,'#5f4b38',2);line(c,x-8,y-7,x+3,y-17,'#5f4b38',2);return}
 if(type==='cairn'){for(let j=0;j<4;j++){let ww=16-j*3,yy=y-j*8;poly(c,[[x-ww,yy-3],[x-ww*.5,yy-9],[x+ww*.7,yy-10],[x+ww,yy-3],[x+3,yy+2],[x-8,yy]],j%2?'#84938b':'#647b75')}box2(c,x-2,y-34,5,8,'#a4654c');return}
 if(type==='bell'){box2(c,x-13,y-40,4,38,'#6e5944');box2(c,x+12,y-47,4,38,'#6e5944');poly(c,[[x-20,y-43],[x,y-34],[x+20,y-43],[x,y-56]],'#4d625c');poly(c,[[x-7,y-31],[x+5,y-31],[x+9,y-15],[x-11,y-15]],'#b79b60');box2(c,x-1,y-15,3,8,'#d3b577');return}
 if(type==='stonewall'){for(let i=0;i<3;i++)cube(x+(i-1)*14,y-(i-1)*7,10,5,12,'#697e78','#4f6662','#8c9d90');return}
 if(type==='well'){ell(c,x,y,22,8,'#263c38');cube(x,y,18,9,16,'#697e79','#506762','#9ba49b');ell(c,x,y-19,13,5,'#253e44');box2(c,x-15,y-39,4,24,'#8a704f');box2(c,x+13,y-39,4,24,'#8a704f');roof(x,y-39,20,10,8,'#627568');return}
 if(type==='trophy'){cube(x,y,13,7,9,'#977b52','#675643','#bc9e66');poly(c,[[x-10,y-19],[x,y-34],[x+10,y-19],[x,y-9]],'#e2bd76');box2(c,x-2,y-29,4,10,'#f2dda3');return}
 })
}
function loadSprites(){for(let [k,v] of Object.entries(window.TENKA_ENV_ART||{})){let im=new Image();im.onload=()=>{groundImages={};terrainComposite={};groundAtlas=null};im.src=v.u;envImages[k]=im}for(let [k,u] of Object.entries(window.TENKA_ADVENTURE_ASSETS||{}))if(u.startsWith('data:image')){let im=new Image();im.src=u;spriteImages[k]=im}}
const CHARACTER_DIRECTIONS=['s','sw','w','nw','n','ne','e','se'];
const CHARACTER_ANIMATIONS={idle:{frames:4,fps:6,loop:true},walk:{frames:8,fps:10,loop:true},run:{frames:6,fps:12,loop:true},pickup:{frames:6,fps:10,loop:false},eat:{frames:6,fps:8,loop:false},sit:{frames:4,fps:5,loop:true},cheer:{frames:6,fps:10,loop:false},talk:{frames:4,fps:6,loop:true},wave:{frames:6,fps:10,loop:false}};
function charDir(dx,dy){let vx=dx-dy,vy=dx+dy;if(Math.abs(vx)+Math.abs(vy)<.0001)return 0;return (Math.round(Math.atan2(-vx,vy)/(Math.PI/4))+8)%8}
function faceToward(actor,target){let dx=target.x-actor.x,dy=target.y-actor.y,n=Math.hypot(dx,dy);if(n>.02){actor.dir=charDir(dx,dy);if(actor===player)actor.facing={x:dx/n,y:dy/n}}}
function animateActor(anim,target=null){if(target)faceToward(player,target);let a=CHARACTER_ANIMATIONS[anim];if(a)player.artAction={anim,start:visualTime,end:visualTime+a.frames/a.fps}}
function animationPose(p,type){let action=type==='player'&&p.artAction&&visualTime<p.artAction.end?p.artAction:null,step='idle';
 if(type==='player'&&p.dodgeT>0)step='run';
 else if(type==='player'&&action&&(!p.moving||panelOpen))step=action.anim;
 else if(type==='merchant'&&panelType==='merchant'&&panelOpen)step='talk';
 else if(p.moving&&!(type==='player'&&(paused||panelOpen||buildMode)))step='walk';
 let im=spriteImages[type+'_'+step];if(!im?.complete||!im.naturalWidth){step='idle';im=spriteImages[type+'_idle']}
 let meta=CHARACTER_ANIMATIONS[step]||CHARACTER_ANIMATIONS.idle,n=im?.naturalWidth?Math.floor(im.naturalWidth/64):meta.frames;
 let id=type+':'+(p.id||type),track=actorAnimations.get(id);
 if(!track||track.step!==step){track={step,start:visualTime,last:visualTime};actorAnimations.set(id,track)}
 // Action timing is independent of the main gameplay clock; pauses/menus do not end pickup early.
 let elapsed=step===action?.anim?visualTime-action.start:visualTime-track.start;
 let frame=meta.loop?Math.floor(elapsed*meta.fps)%n:Math.min(n-1,Math.floor(elapsed*meta.fps));
 return {im,step,frame,dir:(p.dir??0)&7,frames:n}
}
function drawHuman(p,type,x,y,scale=1,flash=false){
 let pos=screen(x,y),pose=animationPose(p,type),{im,frame,dir}=pose;
 ell(ctx,pos.x,pos.y+1,8*scale,3*scale,'#111f2499');
 if(im?.complete&&im.naturalWidth){let dw=Math.round(64*scale),sx=Math.round(pos.x-dw/2),sy=Math.round(pos.y-46*scale);ctx.drawImage(im,frame*64,dir*64,64,64,sx,sy,dw,dw);
  if(flash){ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.32;ctx.drawImage(im,frame*64,dir*64,64,64,sx,sy,dw,dw);ctx.restore()}}
 else {box2(ctx,pos.x-5,pos.y-18,10,15,'#a5b396');box2(ctx,pos.x-4,pos.y-27,8,8,'#d8b78a')}
}
function drawPackObject(o,p){let t=o.type,v=o.variant||0,fr=1+Math.floor(visualTime*5)%4,n=typeof state!=='undefined'&&state.night,lit=k=>k+(n?'_lit_f'+fr:'');let k,scale=1;
 if(o.art){k=o.art;scale=o.size||1;if(n&&k==='j_stone_lantern')k=lit(k);if(n&&k==='j_lantern_post')k=lit(k)}
 else if(t==='pine'){k=(v===3?'j_bamboo_grove':'b_tree_pine');scale=(o.size||1)*(v===3?1.12:1.16)}
 else if(t==='maple'){k=['j_maple_green','j_maple_green','j_maple_red_large','j_ginkgo_gold'][v%4];scale=(o.size||1)*1.38}
 else if(t==='rock')k=['j_rock_mossy','b_rock_medium','j_rocks_zen'][v%3];
 else if(t==='bush')k=['j_shrub_round','j_shrub_azalea','j_shrub_red'][v%3];
 else if(t==='lootChest'||t==='chestwood') {k=o.opened?'b_chest_open':o.style==='gold'?'b_chest_gold':o.style==='iron'?'b_chest_iron':'b_chest_closed';scale=1.12}
 else if(t==='shrine'){k=lit('j_shrine_se');scale=1.45}
 else if(t==='cabin'){k=lit('j_machiya_se');scale=.95}
 else if(t==='lantern'){k=lit('j_lantern_post');scale=1.05}
 else if(t==='fire')k='b_campfire_f'+fr;
 else if(t==='garden'){packDraw('f_soil_dry_15',o.x,o.y);packDraw('f_crop_cabbage_stage4',o.x-.17,o.y-.18,.85);packDraw('f_crop_carrot_stage4',o.x+.17,o.y+.15,.85);return true}
 else if(t==='smith'){k=lit('j_yatai_se');scale=1.14}
 else if(t==='workbench')k='b_table';
 else if(t==='rack')k='j_ema_rack_se';
 else if(t==='ruin'){k='b_woodcutter_shed_left';scale=1.30}
 else if(t==='torii'){k=o.y>25?'j_torii_stone_se':'j_torii_red_se';scale=1.68}
 else if(t==='tent'){k='b_tent';scale=1.42}
 else if(t==='stall'){k='j_market_stall_se';scale=1.2}
 else if(t==='crates'||t==='storage'){
  let ok=packDraw('b_crate',o.x-.21,o.y-.22,.94);packDraw('b_crate',o.x+.24,o.y+.19,.82);if(t==='storage')packDraw('b_sacks',o.x+.48,o.y-.22,.86);return ok}
 else if(t==='drop'){if(!o.items?.length)return true;k='b_sacks';scale=.72}
 else if(t==='stonewall')k='b_wall_stone_05';
 else if(t==='cairn'){packDraw('j_rocks_zen',o.x-.25,o.y+.12,.95);k='b_tombstone_round';scale=1.08}
 else if(t==='trophy'){k='j_offering_box_se';scale=1.36}
 else if(t==='well')k='b_well';
 else if(t==='sign')k='b_signpost';
 else if(o.art){k=o.art;scale=o.size||1}
 else return false;
 if(!packDraw(k,o.x,o.y,scale))return false;
 if((t==='lootChest'&&!o.opened)||t==='drop'||t==='trophy'){let f=.4+.6*Math.sin(visualTime*3+o.x);if(f>.21){box2(ctx,p.x+8,p.y-18,2,2,o.style==='gold'?'#ffe7a5':'#b5dbc7');if(o.style==='gold')box2(ctx,p.x+7,p.y-19,4,1,'#ffcb70')}}
 if(t==='fire'){for(let i=0;i<5;i++){let z=(visualTime*.18+i*.19)%1,old=ctx.globalAlpha;ctx.globalAlpha=old*.17*(1-z);ell(ctx,p.x+z*13+Math.sin(i+visualTime)*3,p.y-13-z*37,3+z*6,2+z*4,'#c6d2be');ctx.globalAlpha=old}for(let i=0;i<5;i++){let z=(visualTime*(.8+i*.1)+i*.19)%1;box2(ctx,p.x+(rng(i,1)-.5)*12+z*4,p.y-8-z*25,1+(i%2),1,'#f8c775')}}
 return true}
function drawObj(o){
 let p=screen(o.x,o.y),type=o.type;if(type==='home'){drawHouse(o,p);return}if(type==='merchant'){if(dist(o,player)<4.5)faceToward(o,player);drawHuman(o,'merchant',o.x,o.y,1.15);return}if(type==='bridge')return;
 if(drawPackObject(o,p))return;
 if(type==='pine'||type==='maple'){let im=treeSprite(type,o.variant||0),sz=o.size||1;ctx.drawImage(im,Math.round(p.x-im.width*sz/2),Math.round(p.y-104*sz),Math.round(im.width*sz),Math.round(im.height*sz));return}
 let key=type;if(type==='lootChest')key=o.opened?'opened':'chest'+o.style;
 let im=objSprite(key,o.variant||0),scale=type==='shrine'?1.75:type==='torii'?1.28:type==='ruin'?1.15:type==='cabin'?1.25:1;
 if(type==='fire')scale=1.05;
 ctx.drawImage(im,Math.round(p.x-im.width*scale/2),Math.round(p.y-91*scale),Math.round(im.width*scale),Math.round(im.height*scale));
 if(type==='fire'){
  let f=visualTime*9,x=p.x,y=p.y-2;
  poly(ctx,[[x-9,y],[x-10,y-8],[x-5+Math.sin(f)*2,y-16],[x-2,y-10],[x+2,y-23-Math.sin(f)*4],[x+6,y-12],[x+9,y-6],[x+6,y+1]],'#b34d38');
  poly(ctx,[[x-5,y],[x-6,y-8],[x-1,y-15],[x+1,y-9],[x+5,y-11],[x+6,y]],'#f3a951');
  poly(ctx,[[x-2,y],[x-2,y-7],[x+1,y-12],[x+3,y-4]],'#fce5a9');
  for(let i=0;i<5;i++){let t=(visualTime*.18+i*.19)%1;ctx.globalAlpha=.17*(1-t);ell(ctx,x+t*13+Math.sin(i+visualTime)*3,y-13-t*37,3+t*6,2+t*4,'#c6d2be');ctx.globalAlpha=1}for(let i=0;i<6;i++){let t=(visualTime*(.8+i*.1)+i*.19)%1;box2(ctx,x+(rng(i,1)-.5)*12+t*4,y-8-t*25,1+(i%2),1,'#f8c775')}
 }
 if(type==='lootChest'&&!o.opened){let f=.4+.6*Math.sin(visualTime*3+o.x);if(f>.2)box2(ctx,p.x+8,p.y-21,2,2,o.style==='gold'?'#ffe7a5':'#b5dbc7')}
}
function resize(){let w=window.innerWidth,h=window.innerHeight,scale=state.room?clamp(Math.min(w/552,h/370),1.15,2.85):w<700?1.4:2;viewport.w=Math.max(350,Math.floor(w/scale));viewport.h=Math.max(260,Math.floor(h/scale));canvas.width=viewport.w;canvas.height=viewport.h;lightCanvas.width=viewport.w;lightCanvas.height=viewport.h;ctx.imageSmoothingEnabled=false;cachedInterior=null}
function drawDiamondAt(x,y,col,stroke=false){let p=screen(x,y);if(stroke){ctx.strokeStyle=col;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x,p.y-HH);ctx.lineTo(p.x+HALF,p.y);ctx.lineTo(p.x,p.y+HH);ctx.lineTo(p.x-HALF,p.y);ctx.closePath();ctx.stroke()}else poly(ctx,[[p.x,p.y-HH],[p.x+HALF,p.y],[p.x,p.y+HH],[p.x-HALF,p.y]],col)}
function glow(x,y,size,color){let p=screen(x,y);let r=size;let g=lightCtx.createRadialGradient(p.x,p.y-9,0,p.x,p.y-9,r);g.addColorStop(0,color);g.addColorStop(.5,'rgba(0,0,0,.45)');g.addColorStop(1,'transparent');lightCtx.fillStyle=g;lightCtx.fillRect(p.x-r,p.y-r-9,r*2,r*2)}
// Project exploration directly to a small screen-aligned mask. Each tile is stamped once.
const fogPad=14, fogWidth=(W+H+4*fogPad)*6,fogHeight=fogWidth/2;
const fogWorld=sprite(fogWidth,fogHeight,(c,w,h)=>{c.fillStyle='#0c1b29b5';c.fillRect(0,0,w,h)}),fogWorldCtx=fogWorld.getContext('2d');
const fogPen=sprite(36,18,c=>{
 c.scale(1,.5);let g=c.createRadialGradient(18,18,1,18,18,18);g.addColorStop(0,'#000c');g.addColorStop(.5,'#0006');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,36,36)
});
const fogOrigin=(H+2*fogPad)*6;
function stampExplored(x,y){
 fogWorldCtx.globalCompositeOperation='destination-out';
 fogWorldCtx.drawImage(fogPen,fogOrigin+(x-y)*6-18,(x+y+1+2*fogPad)*3-9)
}
let mistEdge;
function drawExplorationFog(){
 let a=screen(0,0),s=6/HALF;
 ctx.imageSmoothingEnabled=true;
 ctx.drawImage(fogWorld,fogOrigin-a.x*s,fogPad*6-a.y*s,viewport.w*s,viewport.h*s,0,0,viewport.w,viewport.h);
 ctx.imageSmoothingEnabled=false;
 if(!mistEdge||mistEdge.width!==viewport.w||mistEdge.height!==viewport.h)mistEdge=sprite(viewport.w,viewport.h,(c,w,h)=>{
  let g=c.createRadialGradient(w*.51,h*.49,Math.min(w,h)*.29,w*.51,h*.49,Math.max(w,h)*.73);
  g.addColorStop(0,'#13223700');g.addColorStop(.58,'#132b391f');g.addColorStop(1,'#1023378d');c.fillStyle=g;c.fillRect(0,0,w,h)
 });
 ctx.drawImage(mistEdge,0,0)
}
function visibleLight(o){return o.type==='fire'||o.type==='lantern'||o.art==='j_lantern_post'||o.art==='j_stone_lantern'||o.type==='cabin'||o.type==='smith'}
function artBurst(x,y,kind='gold'){let count=kind==='step'?3:kind==='hit'?9:kind==='build'?20:13,pal=kind==='hit'?['#f4dc9a','#ec9c66','#fff5c9']:kind==='heal'?['#9ed7b0','#dbe7a8']:kind==='step'?['#bcb68e','#a4a48a']:['#f8dfa2','#d7ac66','#fff3cc'];
 for(let i=0;i<count&&artParticles.length<100;i++){let a=rng(i,visualTime*100,6)*Math.PI*2,f=.4+rng(i,visualTime*100,12),life=kind==='step'?.34:kind==='hit'?.43:.80;
  artParticles.push({x,y,dx:Math.cos(a)*f*(kind==='step'?8:33),dy:Math.sin(a)*f*(kind==='step'?3:14),z:kind==='hit'?13:kind==='step'?0:6,vz:kind==='step'?6:12+rng(i,x,y)*20,age:0,life,col:pal[i%pal.length],kind});
 }}
function paintArtFeedback(dt){if(!paused&&!panelOpen&&!buildMode&&player.moving&&visualTime-lastStepAt>.19){lastStepAt=visualTime;artBurst(player.x,player.y,'step')}
 for(let i=artParticles.length-1;i>=0;i--){let a=artParticles[i];a.age+=dt;if(a.age>a.life){artParticles.splice(i,1);continue}let p=screen(a.x,a.y);ctx.globalAlpha=(1-a.age/a.life)*(a.kind==='step'?.52:1);let z=Math.max(0,a.z+a.vz*a.age-20*a.age*a.age);box2(ctx,p.x+a.dx*a.age,p.y+a.dy*a.age-z,1+(i%3===0),1+(i%4===0),a.col);ctx.globalAlpha=1}
}
function drawAmbientAtmosphere(dt){let z=artBiome(player.x,player.y),night=state.night,mist=state.weather==='mist',rain=state.weather==='rain';
 // Tiny drifting petals and fireflies are world-toned, gently animated and capped.
 let n=night?28:z==='shrine'||z==='ridge'?35:14;if(liteGraphics())n=Math.ceil(n*.4);for(let i=0;i<n;i++){let x=(rng(i,19,8)*viewport.w+visualTime*(1.1+i%3)+cam.x*2)%viewport.w,y=(rng(i,2,11)*viewport.h+Math.sin(visualTime*.45+i)*5+(night?0:visualTime*.7))%viewport.h;
 let a=night?.23+.31*Math.pow(Math.max(0,Math.sin(visualTime*1.7+i)),2):.37;
 ctx.globalAlpha=a;box2(ctx,x,y,i%4===0?2:1,1,night?'#f5d390':z==='shrine'?'#ecd3cc':z==='ridge'?'#cfa66a':'#b4c5a1');ctx.globalAlpha=1}
 if(mist||night||z==='moon'){ctx.save();let im=envImages['w_fog_thin_'+(Math.floor(visualTime*.65)%4)];if(im?.complete&&im.naturalWidth){ctx.globalAlpha=mist?.13:night?.045:.035;ctx.imageSmoothingEnabled=true;let size=liteGraphics()?560:350,dx=(visualTime*3)%size,dy=(visualTime*.4)%size;for(let y=-size+dy,i=0;y<viewport.h;y+=size,i++)for(let x=-size+dx-(i%2)*size*.48;x<viewport.w;x+=size)ctx.drawImage(im,x,y,size,size)}ctx.restore()}
 if(!liteGraphics()&&!night&&!rain&&!mist){let im=envImages['w_god_rays_'+(Math.floor(visualTime*.3)%4)];if(im?.complete&&im.naturalWidth){ctx.save();ctx.globalAlpha=.045;ctx.imageSmoothingEnabled=true;ctx.globalCompositeOperation='screen';ctx.drawImage(im,viewport.w*.11,-viewport.h*.34,viewport.w*.66,viewport.h*.90);ctx.restore()}}
 if(rain){ctx.strokeStyle='#b4d0cb55';ctx.lineWidth=1;for(let i=0;i<(liteGraphics()?34:78);i++){let x=(rng(i,11)*viewport.w+visualTime*(8+i%5))%viewport.w,y=(rng(i,22)*viewport.h+visualTime*(100+i%9*8))%viewport.h;line(ctx,x,y,x-2,y+7,'#c0d9d64b')}}
}
function buildGroundAtlas(){
 const pad=10,ready=Object.values(envImages).every(im=>im.complete&&im.naturalWidth);
 if(!ready)return false;
 groundAtlas=document.createElement('canvas');groundAtlas.width=(W+H+pad*4)*HALF+4;groundAtlas.height=(W+H+pad*4)*HH+4;
 atlasOX=(H+pad*2)*HALF+2;atlasOY=pad*2*HH+2;let c=groundAtlas.getContext('2d');c.imageSmoothingEnabled=false;animatedWater=[];
 for(let sum=-2*pad;sum<=W+H+2*pad-2;sum++)for(let x=-pad;x<W+pad;x++){let y=sum-x;if(y< -pad||y>=H+pad)continue;let kind=visualTerrain(x,y),v=Math.floor(rng(x,y,1)*3);if(kind==='water'){v=0;animatedWater.push({x,y})}
  let px=(x-y)*HALF+atlasOX,py=(x+y+1)*HH+atlasOY;c.drawImage(tileArt(x,y,kind,v),px-HALF-1,py-HH-1)}
 paintVerge(c);
 for(let o of props){
  if(!o.art||o.trim)continue;
  let a=TENKA_ENV_ART[o.art],shadowKey=a?.sh,im=envImages[shadowKey],shadow=TENKA_ENV_ART[shadowKey];
  let px=(o.x-o.y)*HALF+atlasOX,py=(o.x+o.y)*HH+atlasOY;
  if(im?.naturalWidth&&shadow?.a){
   let z=TW/32*(Math.round((o.size||1)*20)/20),f=shadow.f||[1,1];
   c.globalAlpha=.40;c.drawImage(im,Math.round(px-((f[0]-f[1])*8+shadow.a[0])*z),Math.round(py-((f[0]+f[1])*4+shadow.a[1])*z),Math.round(im.width*z),Math.round(im.height*z));c.globalAlpha=1
  }
  if(o.tall){let r=(o.size||1)*21;
   ell(c,px+r*.32,py+r*.15,r,r*.45,'#101f2825');ell(c,px,py,r*.48,r*.24,'#0e1b2140')
  }
 }
 return true;
}
function drawCachedGround(){
 if(!groundAtlas&&!buildGroundAtlas())return false;
 let p=screen(0,0),sx=Math.round(atlasOX-p.x),sy=Math.round(atlasOY-p.y);ctx.drawImage(groundAtlas,sx,sy,viewport.w,viewport.h,0,0,viewport.w,viewport.h);
 for(let {x,y} of animatedWater){let q=screen(x+.5,y+.5);if(q.x<-TW||q.x>viewport.w+TW||q.y<-TH||q.y>viewport.h+TH)continue;let v=Math.floor(visualTime*2+x*.33+y*.21+200)%4;ctx.drawImage(tileArt(x,y,'water',v),Math.round(q.x-HALF-1),Math.round(q.y-HH-1));
  if(state.seen[keyAt(x,y)]){packTileOverlay(x,y,{kind:'water'},v,v%4+1);if(!liteGraphics()&&rng(x,y,15)<.35){let off=Math.sin(visualTime*1.8+x+y)*4;line(ctx,q.x-4+off,q.y,q.x+2+off,q.y+2,'#8daab04b')}}}
 // Shadows moving across the landscape, independent of the fixed fog mask.
 if(!liteGraphics()&&!state.night&&state.weather==='clear'){let im=envImages['w_cloud_shadows_scattered_'+(Math.floor(visualTime*.24)%4)];if(im?.complete&&im.naturalWidth){ctx.save();ctx.globalAlpha=.09;let size=512,dx=(visualTime*1.6)%size;for(let y=0;y<viewport.h;y+=size)for(let x=-size+dx;x<viewport.w;x+=size)ctx.drawImage(im,x,y,size,size);ctx.restore()}}
 return true
}
function drawCampFoundations(){for(let b of state.buildings){if(!['workbench','cabin','stall','smith','rack','storage','trophy','well'].includes(b.type))continue;let p=screen(b.x,b.y);if(p.x<-80||p.x>viewport.w+80||p.y<-80||p.y>viewport.h+80)continue;let key=['cabin','trophy','well'].includes(b.type)?'j_floor_pavers_0':'b_floor_planks_0';let k=key+(Math.floor(rng(b.x,b.y,4)*3)+1);if(b.type==='cabin'){for(let dx of [-.5,.5])for(let dy of [-.5,.5])packDraw(k,b.x+dx,b.y+dy,1,false)}else packDraw(k,b.x,b.y,1,false)}}
const CHUNK_PROPS=6;
function buildStaticIndex(){staticBuckets=new Map();staticLights=[];staticInteractionCache=[];
 let entries=[...props.filter(o=>o.type!=='bridge')];for(let b of props.filter(o=>o.type==='bridge'))for(let j=-2;j<=2;j++)for(let edge of [-1.42,1.42])entries.push({type:'scenery',art:'b_fence_wood_10',x:b.x+j,y:b.y+edge,size:.77,rail:true});
 for(let o of entries){let id=keyAt(Math.floor(o.x/CHUNK_PROPS),Math.floor(o.y/CHUNK_PROPS));if(!staticBuckets.has(id))staticBuckets.set(id,[]);staticBuckets.get(id).push(o);
  if(visibleLight(o))staticLights.push(o);
  if(['merchant','bell','cairn','sign'].includes(o.type))staticInteractionCache.push({...o,kind:o.type,label:o.name||o.text||o.type});
 }}
function staticInteractions(){if(!staticBuckets)buildStaticIndex();return staticInteractionCache}
// Retain a padded, depth-ordered working set as the camera moves across a chunk.
let viewportList=[],viewIndexKey='',viewOldBucket=null;
function nearbyStaticProps(){
 if(!staticBuckets)buildStaticIndex();
 let origin=screen(0,0),gx=Math.floor(origin.x/98),gy=Math.floor(origin.y/78);
 let signature=[gx,gy,viewport.w,viewport.h].join('/');
 if(signature===viewIndexKey&&viewOldBucket===staticBuckets)return viewportList;
 viewOldBucket=staticBuckets;viewIndexKey=signature;
 const corners=[worldAt(-230,-148),worldAt(viewport.w+230,-148),worldAt(-230,viewport.h+260),worldAt(viewport.w+230,viewport.h+260)];
 let xs=corners.map(p=>Math.floor(p.x/CHUNK_PROPS)),ys=corners.map(p=>Math.floor(p.y/CHUNK_PROPS)),out=[];
 for(let y=Math.min(...ys);y<=Math.max(...ys);y++)for(let x=Math.min(...xs);x<=Math.max(...xs);x++){
  let cell=staticBuckets.get(keyAt(x,y));if(!cell)continue;
  for(let o of cell){
   o.depth=o.x+o.y;o.xs=(o.x-o.y)*HALF;o.ys=o.depth*HH;
   let px=o.xs+gx*98,py=o.ys+gy*78;
   if(px< -225||px>viewport.w+133||py< -150||py>viewport.h+180)continue;
   o.seenKey=keyAt(Math.floor(o.x),Math.floor(o.y));o.natural=['pine','maple','rock','bush','scenery'].includes(o.type);
   o.hideBehind=o.tall||['pine','maple','shrine','ruin','cabin','torii'].includes(o.type)||/sakura|maple|oak|bamboo/.test(o.art);
   out.push(o)
  }
 }
 return viewportList=out.sort((a,b)=>a.depth-b.depth)
}
function sceneryFrame(o){
 const art=o.art,im=envImages[art],a=TENKA_ENV_ART[art];if(!a||!im?.naturalWidth)return;
 const z=TW/32*(Math.round((o.size||1)*20)/20),f=a.f||[1,1],sx=Math.round(((f[0]-f[1])*8+a.a[0])*z),sy=Math.round(((f[0]+f[1])*4+a.a[1])*z);
 const w=Math.round(im.width*z),h=Math.round(im.height*z);
 let k=art+'/'+z;
 let frame=scaledSprites.get(k);
 if(!frame){
  let art=sprite(w,h,c=>c.drawImage(im,0,0,w,h));
  frame={art,sx,sy,w,h};scaledSprites.set(k,frame)
 }
 return o.frame=frame
}
function lightStamp(r,kind){let k=r+kind;if(lightStamps.has(k))return lightStamps.get(k);let c=sprite(r*2,r*2,(g)=>{g.imageSmoothingEnabled=true;let a=g.createRadialGradient(r,r,0,r,r,r);
 if(kind==='cut-player'||kind==='cut-lamp'){a.addColorStop(0,kind==='cut-player'?'rgba(0,0,0,.87)':'rgba(0,0,0,.96)');a.addColorStop(.5,'rgba(0,0,0,.45)');a.addColorStop(1,'transparent')}
 else{a.addColorStop(0,kind==='fire'?'#e9ad5349':'#f2ce7959');a.addColorStop(.55,'#e1b35f19');a.addColorStop(1,'#e1b35f00')}
 g.fillStyle=a;g.fillRect(0,0,r*2,r*2)});lightStamps.set(k,c);return c}
function drawNightLights(){
 let lamps=[];if(!staticLights)buildStaticIndex();
 for(let o of [...state.buildings.filter(visibleLight),...staticLights,...doors]){if(o.type!=='fire'&&!state.seen[keyAt(Math.floor(o.x),Math.floor(o.y))])continue;let p=screen(o.x,o.y),r=o.type==='fire'?110:o.kind==='door'?85:65;if(p.x<-r||p.x>viewport.w+r||p.y<-r||p.y>viewport.h+r)continue;lamps.push({o,p,r})}
 lightCtx.clearRect(0,0,viewport.w,viewport.h);lightCtx.globalCompositeOperation='source-over';lightCtx.fillStyle=artBiome(player.x,player.y)==='moon'?'rgba(8,19,43,.56)':'rgba(11,23,43,.43)';lightCtx.fillRect(0,0,viewport.w,viewport.h);
 lightCtx.globalCompositeOperation='destination-out';let q=screen(player.x,player.y);lightCtx.drawImage(lightStamp(58,'cut-player'),Math.round(q.x-58),Math.round(q.y-67));
 for(let {p,r} of lamps)lightCtx.drawImage(lightStamp(r,'cut-lamp'),Math.round(p.x-r),Math.round(p.y-r-9));
 lightCtx.globalCompositeOperation='source-over';ctx.drawImage(lightCanvas,0,0);ctx.save();ctx.globalCompositeOperation='screen';
 for(let {o,p} of lamps){let fire=o.type==='fire',r=fire?59:38,im=envImages[fire?'l_glow_fire_128':'l_glow_lamp_128'];if(!liteGraphics()&&im?.complete&&im.naturalWidth){ctx.globalAlpha=fire?.46+.06*Math.sin(visualTime*6):.36;ctx.drawImage(im,Math.round(p.x-r),Math.round(p.y-r-14),r*2,r*2);ctx.globalAlpha=1}
 ctx.drawImage(lightStamp(r,fire?'fire':'lamp'),Math.round(p.x-r),Math.round(p.y-r-14))}
 ctx.restore()
}
function drawWorld(dt){if(state.room){drawInside(dt);return}
 visualTime+=dt;let a=1-Math.exp(-dt*9);cam.x+=(player.x-cam.x)*a;cam.y+=(player.y-cam.y)*a;if(!groundAtlas){let backdrop=ctx.createLinearGradient(0,0,0,viewport.h);backdrop.addColorStop(0,'#202e32');backdrop.addColorStop(1,'#172d2a');ctx.fillStyle=backdrop;ctx.fillRect(0,0,viewport.w,viewport.h);}
 let range=Math.ceil(viewport.w/TW+viewport.h/TH)+3,minX=Math.max(-10,Math.floor(cam.x-range)),maxX=Math.min(W+9,Math.ceil(cam.x+range)),minY=Math.max(-10,Math.floor(cam.y-range)),maxY=Math.min(H+9,Math.ceil(cam.y+range));
 let radius=state.night?6.1:8.4;let playerScreen=screen(player.x,player.y);
 if(!drawCachedGround())for(let sum=minX+minY;sum<=maxX+maxY;sum++)for(let x=minX;x<=maxX;x++){let y=sum-x;if(y<minY||y>maxY)continue;let p=screen(x+.5,y+.5);if(p.x< -TW||p.x>viewport.w+TW||p.y< -TH||p.y>viewport.h+TH)continue;let t={kind:visualTerrain(x,y)},seen=state.seen[keyAt(x,y)],d=Math.hypot(x+.5-player.x,y+.5-player.y);
  let v=t.kind==='water'?Math.floor(visualTime*2+x*.33+y*.21+200)%4:Math.floor(rng(x,y,1)*3);ctx.drawImage(tileArt(x,y,t.kind,v),Math.round(p.x-HALF-1),Math.round(p.y-HH-1));if(seen)packTileOverlay(x,y,t,v,v%4+1);
  if(t.kind==='water'&&seen&&rng(x,y,15)<.45){let off=Math.sin(visualTime*1.8+x+y)*4;line(ctx,p.x-4+off,p.y,p.x+2+off,p.y+2,'#8daab06f')}

 }
 drawCampFoundations();if(buildMode)for(let y=CAMP.y0;y<CAMP.y1;y++)for(let x=CAMP.x0;x<CAMP.x1;x++)drawDiamondAt(x+.5,y+.5,'#d1c38a66',true);
 let objects=[...state.buildings.map(b=>({...b,type:b.type==='chest'?'chestwood':b.type,building:b})),...chests.filter(c=>!c.hidden).map(c=>({...c,type:'lootChest',opened:c.items.length===0})),...enemies.filter(e=>e.hp>0).map(e=>({...e,drawEnemy:true})),...drops.map(d=>({...d,type:'drop'})),{...player,drawPlayer:true}];
 const fixed=nearbyStaticProps(),origin=screen(0,0),pd=player.x+player.y;
 objects.sort((a,b)=>a.x+a.y-b.x-b.y);
 let ix=0,iy=0;
 while(ix<fixed.length||iy<objects.length){
  const q=objects[iy],isStatic=ix<fixed.length&&(!q||fixed[ix].depth<=q.x+q.y),o=isStatic?fixed[ix++]:objects[iy++];
  if(buildMode&&dragStart?.id&&o.building?.id===dragStart.id&&movedDrag)continue;
  let px=isStatic?o.xs+origin.x:origin.x+(o.x-o.y)*HALF,py=isStatic?o.ys+origin.y:origin.y+(o.x+o.y)*HH;
  if(px< -122||px>viewport.w+122||py< -54||py>viewport.h+173)continue;
  if(o.natural&&o.art&&!(state.night&&(o.art==='j_stone_lantern'||o.art==='j_lantern_post'))){
   let v=o.frame||sceneryFrame(o);
   if(v){
    let x=Math.round(px)-v.sx,y=Math.round(py)-v.sy;
    if(x>viewport.w||y>viewport.h||x+v.w<0||y+v.h<0)continue;
    if(o.trim&&(buildMode||state.buildings.some(g=>Math.abs(g.x-o.x)<.89&&Math.abs(g.y-o.y)<.9)))continue;
    let fade=o.hideBehind&&o.depth>pd&&Math.abs(px-playerScreen.x)<46&&py-playerScreen.y<98;
    if(fade)ctx.globalAlpha=.18+.82*clamp((Math.abs(px-playerScreen.x)-8)/39,0,1);
    ctx.drawImage(v.art,x,y);
    if(fade)ctx.globalAlpha=1;
    continue
   }
  }
  if(!o.drawPlayer&&!o.building&&!o.natural&&o.type!=='home'&&!state.seen[o.seenKey||keyAt(Math.floor(o.x),Math.floor(o.y))])continue;
  let p={x:px,y:py};
  if((o.hideBehind||o.type==='cabin')&&o.x+o.y>pd&&Math.abs(px-playerScreen.x)<54&&py-playerScreen.y<105)ctx.globalAlpha=.22+.78*clamp(Math.abs(px-playerScreen.x)/54,0,1);
  if(o.drawPlayer){if(player.dodgeT>0)ell(ctx,p.x-player.lastDX*8,p.y-player.lastDY*5,7,3,'#c4d2b650');drawHuman(player,'player',o.x,o.y,1.25,player.hitFlash>0);}
  else if(o.drawEnemy){let type=o.type,sz=type==='guardian'?1.8:1.25;if(o.windup>0){let col=o.windup<.25?'#e9a278b5':'#da725b80';ell(ctx,p.x,p.y,22*(type==='guardian'?1.4:1),9,col);ctx.strokeStyle='#fbba91';ctx.beginPath();ctx.ellipse(p.x,p.y,22*(type==='guardian'?1.4:1),9,0,0,Math.PI*2);ctx.stroke()}if(o.type==='spirit')ell(ctx,p.x,p.y-5,12,5,'#9ddad84f');drawHuman(o,type,o.x,o.y,sz,o.flash>0);if(o.aggro||o.hp<o.maxHp){let w=type==='guardian'?38:24;box2(ctx,p.x-w/2,p.y-(type==='guardian'?52:39),w,4,'#191e1c');box2(ctx,p.x-w/2+1,p.y-(type==='guardian'?51:38),(w-2)*o.hp/o.maxHp,2,type==='guardian'?'#dab271':'#c8715c');if(o.type==='guardian'){ctx.fillStyle='#e4c7a2';ctx.font='bold 7px sans-serif';ctx.textAlign='center';ctx.fillText('SHRINE GUARDIAN',p.x,p.y-55)}}}
  else if(o.type==='drop'){if(o.items?.length)drawObj(o);}
  else drawObj(o);ctx.globalAlpha=1;
 }
 hollowAir();drawExplorationFog();
 // Night illumination, with local lantern pinpoints rather than uniformly dark screen.
 if(state.night)drawNightLights();
 drawAmbientAtmosphere(dt);paintArtFeedback(dt);
 if(waypoints.length&&!buildMode){let goal=waypoints.at(-1);let p=screen(goal.x,goal.y);ctx.strokeStyle='#dfc78a99';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(p.x,p.y,6,3,0,0,Math.PI*2);ctx.stroke();box2(ctx,p.x-1,p.y-1,2,2,'#f5dba4')}
 if(buildMode&&dragGhost){let p=screen(dragGhost.x,dragGhost.y);drawDiamondAt(dragGhost.x,dragGhost.y,dragGhost.valid?'#bde096a0':'#e17a6ba0');ctx.globalAlpha=.62;drawObj({...dragGhost,type:dragGhost.type==='chest'?'chestwood':dragGhost.type});ctx.globalAlpha=1}
 let near=findNearest();if(near&&!paused&&!panelOpen&&!buildMode&&near.kind!=='building'){let p=screen(near.x,near.y);ctx.font='bold 8px sans-serif';ctx.textAlign='center';let name=near.label||near.name||near.type;if(near.kind==='building')name=buildingName(near.type);let w=Math.min(145,ctx.measureText(name).width+17),h=near.kind==='building'&&['cabin','tent','stall','smith'].includes(near.type)?58:48;
  ctx.strokeStyle='#e7c486a0';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(p.x,p.y+2,11+Math.sin(visualTime*3),5,0,0,Math.PI*2);ctx.stroke();
  box2(ctx,p.x-w/2,p.y-h,w,13,'#111d2def');box2(ctx,p.x-w/2,p.y-h,w,1,'#bd9e65');ctx.fillStyle='#f1dcb1';ctx.fillText(name,p.x,p.y-h+9,w-5);poly(ctx,[[p.x-3,p.y-h+13],[p.x+3,p.y-h+13],[p.x,p.y-h+17]],'#bd9e65');}
 for(let f of floaters){let p=screen(f.x,f.y);ctx.globalAlpha=clamp(f.life,0,1);ctx.font='bold 10px Georgia';ctx.textAlign='center';ctx.fillStyle=f.color||'#f7dd97';ctx.fillText(f.text,p.x,p.y-33-(1-f.life)*17);ctx.globalAlpha=1}
}
function drawMap(c,w,h,large=false){if(state.room){drawRoomPlan(c,w,h);return}let cacheKey=w+'x'+h,layer=mapLayers.get(cacheKey),sx=w/W,sy=h/H;
 if(!layer||layer.rev!==explorationRevision){let art=sprite(w,h,g=>{g.fillStyle='#111f25';g.fillRect(0,0,w,h);for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!state.seen[keyAt(x,y)])continue;let t=tiles[y][x];g.fillStyle=t.kind==='water'?'#416971':t.kind==='path'||t.kind==='bridge'?'#9d8d68':t.kind==='stone'?'#86958d':t.block?'#30493f':'#48634c';g.fillRect(Math.floor(x*sx),Math.floor(y*sy),Math.ceil(sx),Math.ceil(sy))}});layer={art,rev:explorationRevision};mapLayers.set(cacheKey,layer)}
 c.drawImage(layer.art,0,0);c.fillStyle='#d8aa66';c.fillRect(7.6*sx,31.5*sy,Math.max(3,sx*1.2),Math.max(3,sy*1.2));for(let q of chests){if(!q.hidden&&q.items.length&&state.seen[keyAt(Math.floor(q.x),Math.floor(q.y))]){c.fillStyle='#dfca82';c.fillRect(q.x*sx-1,q.y*sy-1,large?4:2,large?4:2)}}for(let door of doors){if(!state.homeRecords[door.id])continue;let u=door.x*sx,v=door.y*sy;c.fillStyle='#e69268';c.fillRect(u-1.5,v-1.5,large?5:3,large?5:3)}c.fillStyle='#f7efc9';c.beginPath();c.arc(player.x*sx,player.y*sy,large?4:2.1,0,Math.PI*2);c.fill()}
