const groundPlate=new Image();
groundPlate.src='lantern/watershed.webp?v=8';
/* TENKA | Kiri after the last ferry. Each accent has a root and enters the
   same depth queue as the player. No random placement at runtime. */
const valleySeason=()=>['autumn','winter','spring','summer'][Math.floor((state.day-1)/5)%4]||'autumn';
function seasonLabel(){
 const a=valleySeason(),s=a[0].toUpperCase()+a.slice(1);
 return s+' · '+(a==='winter'?(state.weather==='rain'?'Snowfall':'Flurries'):state.weather==='rain'?'Rain':state.weather==='mist'?'Mist':state.day%4===0?'Overcast':'Clear')
}
let lastSeason='',plateCache=new Map(),lightCache=new Map();
function refreshSeason(){
 const s=valleySeason();if(s===lastSeason)return;
 for(let o of props)o.frame=null;
 lastSeason=s;plateCache.clear();cachedInterior=null
}
function dressValley(){
 // The last ferry's rope still binds the yard lights. A loaded cart never left.
 const place=(art,x,y,size=1,tall=false,trim=false)=>props.push({type:'scenery',art,x,y,size,tall,trim,accent:true});
 for(let [art,x,y,z] of [
 ['susuki',5.2,33.18,1.25],['susuki',6.56,35.73,.96],['rock',10.17,36.36,1],['susuki',10.9,36.65,1.04],
 ['rock',4.36,29,.98],['susuki',4.61,29.4,.95],['susuki',9.52,28.1,1.15],['cart',11.66,27.84,1.09],
 ['susuki',11.7,33.62,.84],['susuki',12.57,30.23,.89],['susuki',8.12,27.19,.88],
 ['susuki',3.4,33.74,1.3],['susuki',2.9,30.91,1.04],['susuki',12.33,34.24,1.04],
 ['rock',5.1,25.23,1.1],['susuki',5.43,25.66,.87],['susuki',8.15,24.56,.88],['bamboo',2.28,21.36,.92],
 ['susuki',3.38,22.75,.88],['susuki',8.67,22.2,.89],['susuki',13.76,16.88,.96],
 ['cart',14.4,18.02,1.12],['rock',14.43,19.38,.83],['susuki',14.21,19.9,.86],['susuki',11.54,18.83,.77],
 ['rock',2.94,14.11,.76],['susuki',2.35,14.21,.95],['susuki',9.73,15.17,1.2],
 ['rock',10.26,21.28,.87],['susuki',10.84,21.73,1.04],['susuki',11.33,22.77,.75],['susuki',14.53,23.29,1.26],
 ['susuki',29.28,24.39,1],['rock',29,24.1,.76],['susuki',24.2,24.47,.87],['rock',23.31,27.99,1],
 ['susuki',21.53,25.65,.93],['rock',16.06,30,.7],['susuki',15.15,30.46,.79],['susuki',22.8,28.4,1.13],
 ['susuki',16.3,23.74,1.25],['susuki',19.07,21.5,.86],['cart',17.44,19.42,.8],
 ['rock',32.81,11.66,.85],['susuki',32.75,12.04,.9],['susuki',38.25,10.62,1.08],
 ['rock',36.88,15.4,1.24],['susuki',37.25,15.95,.96],['susuki',33.22,14.09,.9],['susuki',33.34,10.05,.81],
 ['rock',34.4,29.22,1.22],['susuki',34.75,29.61,1.09]
 ])place('ink_'+art,x,y,z,art==='bamboo'||art==='cart',placeAt(x,y));
 for(let o of props){
  if(o.art==='j_sakura_weeping'&&o.x<13||o.art==='j_sakura_small'||o.art==='j_sakura_weeping'&&Math.abs(o.x-32.9)<.1){o.art='ink_sakura';o.tall=true;o.size=o.x<10?.85:1}
  if(o.trim&&o.art==='j_lantern_post')campCordEnds.push(o);
  if(o.art==='b_tree_pine'&&o.x===11.7)o.size=1.2;
  if(o.art==='f_crop_wheat_stage4'){o.art='b_grass_tall';o.size=1.41}
 }
 staticBuckets=null;
}
const fieldArt={j_stone_lantern:'ishi',j_yukimi_lantern:'ishi',j_lantern_post:'post',j_parasol_bench_se:'kasa',b_woodpile:'timber',b_well:'well',j_rock_mossy:'rock',b_reeds:'susuki'};
function plateFrame(id,size=1){
 let m=valleyAtlas[id];if(!m||!m[2].naturalWidth)return;
 let key=id+'/'+Math.round(size*20);if(plateCache.has(key))return plateCache.get(key);
 let [a,b,im]=m,w=Math.round(im.naturalWidth*size),h=Math.round(im.naturalHeight*size);
 let art=sprite(w,h,g=>{g.imageSmoothingEnabled=false;g.drawImage(im,0,0,w,h)});
 let frame={art,w,h,sx:Math.round(w*a),sy:Math.round(h*b)};plateCache.set(key,frame);return frame
}
function valleyFrame(o){
 if(o.art==='ink_sakura'&&valleySeason()==='winter')return groveFrame({...o,art:'j_sakura_weeping',size:o.size*1.24},'winter');
 let id=fieldArt[o.art]||(o.art?.startsWith('ink_')?o.art.slice(4):null);
 return id&&plateFrame(id,o.size||1)
}
function touchEarth(x,y,w){
 let rx=Math.min(35,Math.ceil(w*.41)),key='ao'+rx,im=lightCache.get(key);
 if(!im){im=sprite(2*rx+14,rx+8,c=>{
  ell(c,rx+9,rx*.5+4,rx*1.13,rx*.45,'#1119264f');ell(c,rx+6,rx*.5+2,rx*.82,rx*.32,'#17192171')
 });lightCache.set(key,im)}
 ctx.drawImage(im,Math.round(x)-rx-6,Math.round(y-rx*.5)-2)
}
function drawKeepsake(o,p){
 let id=o.type;
 if(id==='bell'&&typeof groveBell==='function')return groveBell(ctx,p.x,p.y);
 if(id==='fire')return tenderFire(p);
 if(id==='lantern')id=o.building?'ishi':'post';
 else if(!['well','tent','torii','shrine','smith','stall','cabin','ruin','workbench','garden','rack','trophy'].includes(id))return false;
 let f=plateFrame(id,id==='torii'&&o.y>20?.83:1);if(!f)return false;
 let x=Math.round(p.x),y=Math.round(p.y);
 if(id==='torii'){
   touchEarth(x-27,y+11,26);touchEarth(x+26,y-8,23)
 }else touchEarth(x,y,f.w);
 ctx.drawImage(f.art,x-f.sx,y-f.sy);return true
}
function riverMovement(){
 if(Math.abs(cam.x-26)>viewport.w/88+viewport.h/44+4.6)return;
 let t=visualTime,lo=liteGraphics(),n=lo?60:170;
 for(let i=0;i<n;i++){
  let y=(i*.7531+t*(.24+i%6*.026))%42;
  if(Math.abs(15.5-y)<1.5||Math.abs(26.5-y)<1.5)continue;
  let x=26.5+Math.sin((y-.5)*.23)*2+(i*.775416%1-.5)*2.49;
  let p=screen(x,y); if(p.x< -9||p.y<0||p.x>viewport.w+8||p.y>viewport.h)continue;
  let a=.22+.2*Math.sin(t*2+i);ctx.globalAlpha=a;
  box2(ctx,p.x,p.y,i%6+2,1,'#bbedd9');
  if(i%5===0){box2(ctx,p.x+2,p.y-1,4,1,'#f4fce4');box2(ctx,p.x+5,p.y+2,2,1,'#85bcbd')}
 }
 ctx.globalAlpha=1
}
// Silk cords between eaves, kept over the traffic lane well above a traveller's hat.
// Coordinates start at named foundations and use the exact same camera projection.
const cords=[
 [[4.5,12,-59,-13],[6.5,20,52,-58],5,12,1],
 [[4.5,12,25,-22],[12.5,14,-55,-58],5,11,0],
 [[6.5,20,52,-58],[12.5,14,-55,-58],7,8,2],
 [[5.6,33.05,-5,-40],[9.45,28.22,-4,-40],6,12,3],
 [[33.6,13.7,-4,-41],[35.5,8.6,-46,-76],4,5,4],
 [[35.5,8.6,39,-54],[37.6,13.9,-5,-41],4,8,4]
];
const screenLamps=[],campCordEnds=[];
function paperLamp(color,night){
 let key='lamp'+color+night;if(lightCache.has(key))return lightCache.get(key);
 let [shade,outer,body,centre]=[
 ['#3a1f27','#a42b20','#ec5932','#ffc475'],
 ['#573126','#e5994c','#ffdd83','#fff4c6'],
 ['#5e1e2b','#ba2730','#eb3c37','#ff8f49'],
 ['#302130','#8c3047','#dc6a68','#ffbe89']][color];
 let a=sprite(12,19,g=>{
  box2(g,5,0,1,4,'#3e2921');
  box2(g,3,4,6,10,shade);box2(g,2,5,8,8,shade);
  box2(g,2,6,8,6,outer);box2(g,3,5,6,8,outer);
  box2(g,3,6,5,6,body);box2(g,4,5,2,8,body);
  box2(g,4,6,night?3:1,5,centre);box2(g,4,7,1,2,'#fff9da');
  for(let j=5;j<13;j+=2)box2(g,2,j,8,1,night?'#67251930':'#48111b44');
  box2(g,3,3,6,1,'#382720');box2(g,4,4,4,1,'#d5a854');
  box2(g,4,13,4,1,'#4c271c');box2(g,5,14,1,4,outer);box2(g,6,15,1,2,body)
 });lightCache.set(key,a);return a
}
function weaveLights(){
 const near=screen(player.x,player.y),night=state.night,t=visualTime;
 screenLamps.length=0;
 for(let [[x,y,ax,ay],[u,v,bx,by],count,dip,index] of cords){
  if(index===3&&(buildMode||campCordEnds.some(o=>o.clearForBuild)))continue;
  let from=screen(x,y),to=screen(u,v),a=from.x+ax,b=from.y+ay,c=to.x+bx,d=to.y+by;
  if(Math.min(a,c)>viewport.w+32||Math.max(a,c)<-32||Math.min(b,d)>viewport.h+32||Math.max(b,d)<-65)continue;
  let key='thread'+index,strip=lightCache.get(key);
  if(!strip){
   let dx=c-a,dy=d-b;
   let ox=Math.floor(Math.min(0,dx))-2,oy=Math.floor(Math.min(0,dy))-2;
   let stripImage=sprite(Math.ceil(Math.abs(dx))+6,Math.ceil(Math.abs(dy))+dip+8,g=>{
    let px=-ox,py=-oy;
    for(let k=1;k<=24;k++){
   let r=k/24,X=dx*r-ox,Y=dy*r-oy+4*r*(1-r)*dip;
   line(g,px,py,X,Y,'#2b1d1fcf',1.4);
   if(k%4===0)line(g,X,Y,X-1,Y+2,'#dda957aa');
    px=X;py=Y
    }
   });
   strip={ox,oy,art:stripImage};lightCache.set(key,strip)
  }
  ctx.drawImage(strip.art,Math.round(a)+strip.ox,Math.round(b)+strip.oy);
  for(let i=0;i<count;i++){
    let r=(i+.5)/count,X=Math.round(a+(c-a)*r+Math.sin(t*1.85+index+r*3)*.7),Y=Math.round(b+(d-b)*r+4*r*(1-r)*dip);
    let hue=index===3?i%2:((index+i)%4);
    if(index===4&&x===33.6&&i===3)continue;
    if(index===3&&i!==1&&i!==4||index===4&&i%2||index===1&&i===3){
      box2(ctx,X,Y+1,2,5,i%2?'#bc4b32':'#e5ceb1');box2(ctx,X+Math.sign(Math.sin(t*3+i)),Y+6,2,4,i%2?'#903f2d':'#aaa899');
      continue
    }
    let lamp=paperLamp(hue,night),blocked=Math.abs(X-near.x)<14&&Y+10<near.y+3&&Y+10>near.y-49;
    if(blocked)ctx.globalAlpha=.22;ctx.drawImage(lamp,X-6,Y);ctx.globalAlpha=1;if(blocked)continue;
    screenLamps.push([X,Y+8,hue===1?'flax':'red',.77])
  }
 }
}
function stamp(id,r){
 let key=id+r;if(lightCache.has(key))return lightCache.get(key);
 const shades={
   hole:['#000f','#000c','#0007','#0000'],
   red:['#ffaa42c7','#fd4a1a8c','#ee321328','#ff380000'],
   flax:['#ffe896d1','#ffb92f7e','#ff842022','#ff750000'],
   window:['#ffac53bd','#ff6f2f69','#ff642b1f','#ff511d00'],
   fire:['#ffebaaea','#ff9e3d9f','#e7631629','#ff751400'],
   moon:['#afc9e72a','#739dde20','#719bc715','#689bbb00']
 }[id];
 let a=sprite(2*r,2*r,c=>{
  let g=c.createRadialGradient(r,r,0,r,r,r);
  [0,.18,.5,1].forEach((at,i)=>g.addColorStop(at,shades[i]));
  c.fillStyle=g;c.fillRect(0,0,2*r,2*r)
 });lightCache.set(key,a);return a
}
function flare(c,x,y,id,r,alpha=1,squash=1){
 c.globalAlpha=alpha;c.drawImage(stamp(id,r),Math.round(x-r),Math.round(y-r*squash),r*2,Math.round(r*2*squash));c.globalAlpha=1
}
const frontages={
  inn:[[-78,-20],[-60,-13],[-41,-1],[52,-28,'window',.78]],
  farmhouse:[[-69,-21],[51,-28,'window',.68]],
  merchant:[[-70,-23],[-36,-6],[51,-30,'window',.82]],
  shrine:[[-49,-40],[-6,-31]]
};
function addSceneLights(){
 const add=(x,y,id,v)=>{if(x> -75&&x<viewport.w+75&&y> -72&&y<viewport.h+80)screenLamps.push([x,y,id,v])};
 for(let o of viewEmitters){
  let p;
  if(o.type==='home'||o.type==='shrine'){
   p=screen(o.x,o.y);let id=o.home||o.type;
   if(id==='shrine'&&!state.seen[o.seenKey])continue;
   for(let [x,y,hue='window',v=1] of frontages[id])add(p.x+x,p.y+y,hue,v)
  }else if(o.type==='lantern'||o.art==='j_lantern_post'||o.art==='j_stone_lantern'||o.art==='j_yukimi_lantern'){
   if(o.clearForBuild||o.trim&&buildMode)continue;
   if(!state.seen[o.seenKey])continue;
   p=screen(o.x,o.y);let stone=o.art==='j_stone_lantern'||o.art==='j_yukimi_lantern';
   add(p.x+(stone?0:10),p.y-(stone?21:23)*(o.size||1),stone?'flax':'red',stone?.77:1)
  }
 }
 for(let o of state.buildings){
  let p=screen(o.x,o.y);
  if(o.type==='fire')add(p.x,p.y-6,'fire',1);
  if(o.type==='trophy')add(p.x,p.y-20,'flax',.79);
  if(o.type==='tent')add(p.x+(o.flip?-1:1)*(o.level===2?22:8),p.y-(o.level===2?20:4),'flax',o.level===1?.48:.94);
  if(o.type==='lantern')add(p.x,p.y-20,'flax',.88);
  if(o.type==='smith'){add(p.x,p.y-15,'fire',.74);if(!liteGraphics())smoke(p.x+8,p.y-45,.62)}
  if(o.type==='cabin'){add(p.x-36,p.y-14,'red',.97);add(p.x+19,p.y-25,'window',.85);if(!liteGraphics())smoke(p.x+16,p.y-63,.77)}
  if(o.type==='stall')add(p.x+11,p.y-23,'red',.95)
 }
}
let veilKey='',farVeil,duskVeil,shaft;
function makeVeils(s){
 let w=viewport.w,h=viewport.h,night=state.night,mist=state.weather==='mist',rain=state.weather==='rain',grey=rain||state.day%4===0;
 let k=[w,h,night,s,state.weather,grey].join('-');if(k===veilKey)return;veilKey=k;
 farVeil=sprite(w,h,g=>{
  let shade=g.createLinearGradient(0,0,0,h);
  let sky=night?'#255d80':s==='winter'?'#b6d2df':grey||mist?'#99b6af':'#eace8d';
  shade.addColorStop(0,sky+(mist?'ad':night?'6a':'3c'));shade.addColorStop(.2,sky+(mist?'72':night?'31':'11'));shade.addColorStop(.53,sky+'00');shade.addColorStop(1,night?'#0a132557':'#101c262e');
  g.fillStyle=shade;g.fillRect(0,0,w,h)
 });
 duskVeil=sprite(w,h,g=>{
  let shade=g.createLinearGradient(0,0,w,h);
  let sky=night?'#0c1c3d':s==='winter'?'#93b3ce':grey?'#445768':mist?'#9db6b9':s==='spring'?'#f4af82':s==='autumn'?'#ffc069':'#ddffbd';
  shade.addColorStop(0,sky+(night?'a0':grey?'49':s==='winter'?'72':'1c'));
  shade.addColorStop(.7,sky+(night?'a0':s==='winter'?'5f':grey?'45':'00'));shade.addColorStop(1,night?'#141632ad':'#16283f1d');
  g.fillStyle=shade;g.fillRect(0,0,w,h)
 });
 shaft=sprite(420,340,c=>{
  c.transform(1,0,-.59,1,0,0);let g=c.createLinearGradient(0,0,0,320);
  g.addColorStop(0,'#fff0af52');g.addColorStop(.61,'#ffe69b26');g.addColorStop(1,'#ffcf6000');
  c.fillStyle=g;
  for(let [x,sz,a] of [[158,18,.4],[185,10,.5],[205,57,.76],[270,6,.7],[278,16,.52],[299,43,.31],[346,8,.5],[359,37,.16]]){c.globalAlpha=a;c.fillRect(x,0,sz,340)}
 })
}
function veilOfLight(){
 const night=state.night,t=visualTime,s=valleySeason(),low=liteGraphics(),w=viewport.w,h=viewport.h;
 makeVeils(s);addSceneLights();
 let pp=screen(player.x,player.y);
 ctx.save();
 if(night){
  lightCtx.clearRect(0,0,w,h);lightCtx.drawImage(duskVeil,0,0);
  lightCtx.globalCompositeOperation='destination-out';
  flare(lightCtx,pp.x,pp.y-12,'hole',72,.91);
  for(let [x,y,id,v] of screenLamps)flare(lightCtx,x,y,'hole',id==='fire'?105:id==='window'?78:48,v*.85);
  lightCtx.globalCompositeOperation='source-over';ctx.drawImage(lightCanvas,0,0)
 }else ctx.drawImage(duskVeil,0,0);
 // The copper hour fades into blue shade at the last pass of the sun.
 const twilight=Math.max(0,1-Math.abs(state.hour-17.9)/2.25,1-Math.abs(state.hour-6.1)/1.65);
 if(twilight){
  ctx.globalAlpha=twilight*(night?.11:.16);ctx.fillStyle='#db6e41';ctx.fillRect(0,0,w,h);ctx.globalAlpha=1
 }
 ctx.globalCompositeOperation='screen';
 if(!night&&!low&&state.weather==='clear'&&state.day%4!==0){
  ctx.globalAlpha=.34+Math.sin(t*.28)*.04;ctx.drawImage(shaft,Math.round(w*.13+Math.sin(t*.125)*19),0);ctx.globalAlpha=1
 }
 if(night)flare(ctx,pp.x,pp.y-18,'moon',82,.85);
 for(let [x,y,id,v] of screenLamps){
   let fire=id==='fire',hue=id==='red'?'red':id==='flax'?'flax':id==='fire'?'fire':'window';
   let sway=1+.04*Math.sin(t*(fire?11:2.4)+x*.14)+.025*Math.cos(t*9+y*.13);
   let force=(night?.87:fire?.61:.24+twilight*.24)*sway*v;
   flare(ctx,x,y,hue,fire?52:id==='window'?29:21,force);
   if(night&&!low)flare(ctx,x+2,y+(fire?9:id==='window'?20:24),id==='flax'?'window':hue,fire?82:id==='window'?60:44,force*.52,.53)
 }
 ctx.globalCompositeOperation='source-over';ctx.drawImage(farVeil,0,0);
 if(s==='winter'){
  for(let i=0;i<(low?48:state.weather==='rain'?205:100);i++){
    let x=(rng(i,44)*w+t*(10+i%5)+Math.sin(i+t*.7)*7+w+cam.y)%w,y=(rng(i,39)*h+t*(12+i%13)+cam.x)%h;
    box2(ctx,x,y,1+(i%5===0),1+(i%9===0),i%3?'#deedf0ba':'#fffce9')
  }
 }
 ctx.restore()
}

// Local chart. Match the camera, keep the full atlas north-up for point travel.
// The location of each symbol is clipped by the same exploration ledger as the full map.
function travellerDial(c,w,h){
 const k=3.65, f=2.64, u0=player.x,v0=player.y;
 function proj(x,y){return [w*.5+((x-u0)-(y-v0))*k,h*.5+((x-u0)+(y-v0))*f]}
 c.save();
 c.fillStyle='#122132';c.fillRect(0,0,w,h);
 for(let i=-1;i<8;i++)for(let j=-1;j<7;j++){
   let x=i*15+(j%2?7.5:0),y=j*17+6;
   c.beginPath();c.ellipse(x,y,7.5,4,Math.PI*.1,3,6);c.strokeStyle='#89754c2e';c.stroke()
 }
 let x=Math.floor(u0),y=Math.floor(v0);
 for(let b=Math.max(0,y-16);b<=Math.min(H-1,y+16);b++)for(let a=Math.max(0,x-16);a<=Math.min(W-1,x+16);a++){
   if(!state.seen[keyAt(a,b)])continue;
   let [px,py]=proj(a+.5,b+.5),q=tileAt(a,b);if(px< -5||px>w+5||py< -5||py>h+5)continue;
   let color=q.kind==='water'?'#397484':q.kind==='path'||q.kind==='bridge'?'#b79b65':q.kind==='stone'?'#928976':q.kind==='ruinstone'?'#675340':q.block?'#273f3c':rng(a,b)<.58?'#54654a':'#51624b';
   let t=k+1,m=f+1;
   poly(c,[[px-t,py],[px,py-m],[px+t,py],[px,py+m]],color);
   if(q.block&&q.kind==='grass')poly(c,[[px-2,py+1],[px,py-3],[px+2,py+1]],'#6c805668')
 }
 const known=q=>state.seen[keyAt(Math.floor(q.x),Math.floor(q.y))];
 function point(q,fill,r){
   let [x,y]=proj(q.x,q.y);
   poly(c,[[x-r-1,y],[x,y-r-1],[x+r+1,y],[x,y+r+1]],'#191921');
   poly(c,[[x-r,y],[x,y-r],[x+r,y],[x,y+r]],fill)
 }
 for(let q of chests)if(!q.hidden&&q.items.length&&known(q))point(q,'#ffdc76',2.3);
 for(let q of doors)if(state.homeRecords[q.id]&&known(q))point(q,'#ff9565',2.8);
 for(let q of state.buildings)if(q.type==='fire'&&known(q))point(q,'#ffaf4d',3.5);
 c.strokeStyle='#a98d5355';c.lineWidth=1;c.beginPath();c.arc(w*.5,h*.5,42,0,Math.PI*2);c.stroke();
 ell(c,w*.5,h*.5,5,5,'#1a2031cc');ell(c,w*.5,h*.5,3,3,'#fff3bc');
 c.fillStyle='#c5a96c';c.font='10px Georgia';c.textAlign='center';c.fillText('N',w-8,12);c.restore()
}

function smoke(x,y,amount){
 if(x< -30||x>viewport.w+30||y<0||y>viewport.h+65)return;
 let puff=lightCache.get('smoke');
 if(!puff){
  puff=sprite(22,22,c=>{
    let g=c.createRadialGradient(11,11,0,11,11,11);
    g.addColorStop(0,'#dddac9cd');g.addColorStop(.55,'#b0c1c693');g.addColorStop(1,'#a4bcc000');c.fillStyle=g;c.fillRect(0,0,22,22)
  });lightCache.set('smoke',puff)
 }
 let old=ctx.globalAlpha;
 for(let i=0;i<8;i++){
   let k=(visualTime*.23+i/8)%1,u=x+19*k*k+Math.sin(visualTime*.79+k*7)*5,v=y-k*55,w=Math.round(6+k*25);
   ctx.globalAlpha=old*amount*Math.sin(k*3.14)*.31;ctx.drawImage(puff,Math.round(u-w*.5),Math.round(v-w*.5),w,w)
 }
 ctx.globalAlpha=old
}
function tenderFire(p){
 const frame=(visualTime*10|0)%8,key='hearth'+frame;
 let im=lightCache.get(key);
 if(!im){
  im=sprite(58,48,c=>{
   ell(c,30,36,17,7,'#271e1cb3');ell(c,29,35,13,6,'#311d1a');ell(c,29,34,10,4,'#cf4221');
   for(let i=0;i<12;i++){
    let x=Math.round(29+Math.cos(i*Math.PI/6)*12),y=Math.round(35+Math.sin(i*Math.PI/6)*5);
    box2(c,x-3,y-1,6,4,'#413631');box2(c,x-3,y-2,5,3,i%3?'#857765':'#63554b');box2(c,x-2,y-2,3,1,i>0&&i<6?'#ebb36f':'#a5987d')
   }
   for(let k of [-1,1]){
    line(c,29-k*8,37,29+k*7,30,'#42251b',4);line(c,29-k*7,36,29+k*7,29,'#c16c3a',1)
   }
   for(let i=0;i<6;i++){
    let x=23+i*2,y=34,z=(i+frame)%8,t=8+Math.round(rng(i,z,22)*8+4*Math.sin(i*.72));
    poly(c,[[x-2,y-1],[x+2,y-t*.6],[x+z%4,y-t],[x+4,y-t*.5],[x+4,y-1]],i%2?'#ffb13e':'#ee6126');
    box2(c,x,y-t*.58,2,Math.ceil(t*.53),'#ffe076');box2(c,x,y-4,3,4,'#fff5aa')
   }
  });lightCache.set(key,im)
 }
 let x=Math.round(p.x),y=Math.round(p.y);
 ctx.drawImage(im,x-29,y-36);
 if(!liteGraphics())smoke(x,y-13,.61);
 for(let i=0;i<6;i++){
   let k=(visualTime*.73+i*.179)%1;
   box2(ctx,x+Math.sin(visualTime*2.7+i)*5+k*7,y-13-24*k,i%2+1,1,k<.7?'#ffdf8d':'#ffb26989')
 }
 return true
}

// Trim only sight-lines to structures. Never remove the footprint of a solid tree.
// Re-evaluate on camp edits, independent of player movement or frame rate.
let campSilhouette='';
function pruneCamp(){
 let sig=state.region+'/';
 for(let b of state.buildings)sig+=b.type+b.x+','+b.y+'/';
 if(sig===campSilhouette)return;
 campSilhouette=sig;
 let anchors=state.buildings.filter(b=>b.type!=="deed").map(b=>({...b,u:(b.x-b.y)*22,v:(b.x+b.y)*11}));
 for(let o of props){
   if(o.distant)continue;
   o.clearForBuild=false;o.pollard=false;
   for(let b of anchors){
     if(o.trim&&Math.abs(b.x-o.x)<.89&&Math.abs(b.y-o.y)<.9){o.clearForBuild=true;break}
     if(!o.tall||['fire','lantern'].includes(b.type))continue;
     let dx=Math.abs((o.x-o.y)*22-b.u),dy=(o.x+o.y)*11-b.v;
     if(dy>0&&dy<(o.distant?218:161)&&dx<(b.type==='cabin'?65:51)){
        if(o.trim)o.clearForBuild=true;
        else o.pollard=true;
        break
     }
   }
 }
}
