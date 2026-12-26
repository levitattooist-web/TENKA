/* Street-level rendering and local workers. The ledger alone owns production. */
'use strict';
const Manor=(()=>{
 const atlas=new Image(),frames=new Map(),walkers=new Map(),pathTiles=new Set();
 atlas.src='province13/works.webp';
 const bins=[[25,12,376,393],[430,12,385,393],[836,23,407,384],[10,415,394,399],[412,411,414,402],[843,425,406,387],[10,846,397,382],[417,857,407,364],[826,828,426,400]];
 function frame(t,w){
   const key=t+'-'+w;
   if(frames.has(key))return frames.get(key);
   const box=bins[Town.spec(t)[1]];if(!atlas.naturalWidth||!box)return;
   const copy=document.createElement('canvas');copy.width=w;copy.height=Math.round(w*box[3]/box[2]);
   const g=copy.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(atlas,...box.map(c=>Math.round(c*atlas.naturalWidth/1254)),0,0,w,copy.height);
   g.globalCompositeOperation='source-atop';g.fillStyle='#25243816';g.fillRect(0,0,w,copy.height);
   frames.set(key,copy);return copy
 }
 const bounds=p=>p.x>=-140&&p.x<=viewport.w+140&&p.y>=-50&&p.y<viewport.h+175;
 const clock=()=>state.day*24+state.hour;
 function crops(b,p){
   const growth=clamp(1-((b.cooldown||0)-clock())/6,0,1);
   const seed=+b.x*3;
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)drawDiamondAt(b.x+i,b.y+j,'#5f4028eb');
   for(let j=-8;j<=8;j++)for(let i=-6;i<=6;i++){
      const u=(b.flip?j:i)*(b.flip?.165:.213),v=(b.flip?i:j)*(b.flip?.213:.165),q=screen(b.x+u,b.y+v);
      const x=Math.round(q.x),y=Math.round(q.y),f=rng(i,j,seed),h=2+Math.round(growth*(5+f*5));
      box2(ctx,x-3,y-1,6,2,'#2b231956');box2(ctx,x,y-h,1,h,'#7f863f');
      line(ctx,x,y,x+(f>.4?2:-2),y-h*.64,'#a6a043',1);
      box2(ctx,x-(f>.5?1:0),y-h,2,1+Math.floor(growth*3),growth<.52?'#91a349':f>.54?'#f7d47b':'#dea64c')
   }
 }
 function board(b,p){
   const wall=b.type==='stonewall13',gate=b.type==='gate13',h=wall?27:gate?34:22;
   const point=(i,z)=>[p.x+(b.flip?-i:i),p.y+i*.5-z];
   const fill=(i,j,l,r,c)=>poly(ctx,[point(i,l),point(i,r),point(j,r),point(j,l)],c);
   for(let i=-11;i<11;i+=2)ell(ctx,p.x+(b.flip?-i:i),p.y+.5*i,3,1.5,'#15132455');
   if(wall){
     fill(-11,11,0,h,'#352f32');
     for(let j=0;j<5;j++)for(let i=-11;i<11;i+=6){
      const x=i+(j%2)*3;
      if(x<11)fill(x,Math.min(x+5,11),j*5+1,j*5+5,['#6a6763','#847966','#59595d'][(i+17+j)%3])
     }
   }else{
    for(let x=-10;x<11;x+=5)if(!gate||Math.abs(x)>6){
     fill(x-2,x+2,0,h,'#372121');fill(x-1,x+1,0,h-2,'#8a5437');fill(x-2,x+2,h-2,h,'#d6a567')
    }
    if(!gate)for(let y of [4,h-6]){fill(-11,11,y,y+3,'#553327');fill(-11,11,y+2,y+3,'#a57848')}
   }
   if(gate||wall){fill(-13,13,h-5,h-2,'#713528');fill(-15,15,h-1,h+3,'#1b2130');fill(-15,15,h+2,h+3,'#7b7b80')}
 }
 function draw(b,p,ghost=false){
   const a=Town.spec(b.type);if(!a)return;
   ctx.save();
   if(b.type==='wheat13')crops(b,p);
   else if(b.type==='path13')drawDiamondAt(b.x,b.y,'#b79260cb');
   else if(a[1]<0)board(b,p);
   else{
    const lv=b.level||1,w=Math.round(a[2]*(1+.04*(lv-1))),img=frame(b.type,w),playerPx=screen(player.x,player.y);
    if(img){
     const x=Math.round(p.x-w/2),y=Math.round(p.y-img.height+w*.21);
     if(!ghost&&playerPx.y<p.y+3&&playerPx.y>y-2&&Math.abs(playerPx.x-p.x)<w*.45)ctx.globalAlpha*=.26;
     ell(ctx,p.x+8,p.y-3,w*.51,w*.207,'#211e2864');
     if(b.flip){ctx.save();ctx.translate(2*x+w,0);ctx.scale(-1,1)}
     ctx.drawImage(img,x,y);
     if(b.flip)ctx.restore();
     if(lv>1){
       const u=x+w*.82,l=y+img.height*.5;
       line(ctx,u,l,u,l+29,'#452d26',2);box2(ctx,u-4,l,9,22,lv>=3?'#882d28':'#25375a');
       for(let j=0;j<lv-1;j++)box2(ctx,u-2,l+4+j*3,5,2,'#ecc373')
     }
     if(!ghost&&b.type==='oven13'&&!liteGraphics())smoke(p.x+w*(b.flip?-.25:.25),y+3,.85);
     if(b.type==='market13'){
       const h=Town.by(b.shrineId),n=Math.min(5,h?.store?.bread||0);
       for(let i=0;i<n;i++)ell(ctx,p.x+(b.flip?-1:1)*(i*4-6),p.y-11+i*1.1,3.1,2,'#e2a453')
     }
     if(b.type==='depot13'){
       const h=Town.by(b.shrineId);
       for(let i=0;i<Math.min(5,Math.ceil(weightOf(h?.store||{})/16));i++){
         const x=p.x-29+i*4,y=p.y+5+i*1.6;
         ell(ctx,x,y,5,4,'#755331');ell(ctx,x,y-2,4,3,'#b8945d');box2(ctx,x,y-6,1,8,'#49342b')
       }
     }
    }
   }
   ctx.restore()
 }
 function lights(){
  if(state.ruin.cave)return;
  for(const b of state.buildings){
   if(!['hearth13','market13','house13','oven13','joinery13'].includes(b.type)||Math.abs(b.x-cam.x)>40||Math.abs(b.y-cam.y)>40)continue;
   const p=screen(b.x,b.y);if(!bounds(p))continue;
   const mirror=b.flip?-1:1;
   if(b.type==='oven13')flare(ctx,p.x+mirror*27,p.y-8,'fire',22,.56+Math.sin(visualTime*4)*.06);
   if(state.night||state.hour>=17){
     const dx=b.type==='hearth13'?[-30,14]:b.type==='market13'?[-32,28]:[-15];
     for(const x of dx)flare(ctx,p.x+mirror*x,p.y-(b.type==='hearth13'?11:17),'flax',31,.57+Math.sin(visualTime*3+b.x)*.05)
   }
  }
 }
 let signature='';
 function reset(){walkers.clear();pathTiles.clear();signature=''}
 function ground(){
   if(state.ruin.cave)return;
   if(signature!==state.buildings.length){
     pathTiles.clear();for(const b of state.buildings)if(['path13','gate13'].includes(b.type))pathTiles.add(keyAt(b.x,b.y));signature=state.buildings.length
   }
   for(const b of state.buildings){
    if(!['path13','gate13'].includes(b.type)||Math.abs(b.x-cam.x)>40||Math.abs(b.y-cam.y)>40)continue;
    const p=screen(b.x,b.y);if(!bounds(p))continue;
    drawDiamondAt(b.x,b.y,'#a58857ce');
    for(let i=0;i<15;i++){
      let r=rng(b.x,i,b.y)-.5,s=rng(b.y,i,b.x)-.5;
      box2(ctx,p.x+(r-s)*21,p.y+(r+s)*10,i%4?1:2,1,i%3?'#6f4b3a64':'#e6ce8c88')
    }
   }
 }
 let budget=0;
 function perch(b,i){
   const d=b.type==='wheat13'?1:Town.solid(b.type)?Math.ceil(Town.spec(b.type)[3]+.19):1;
   for(let j=0;j<8;j++){
    let [u,v]=[[0,1],[1,0],[1,1],[-1,1],[1,-1],[0,-1],[-1,0],[-1,-1]][(i+j)%8];
    let x=b.x+d*u,y=b.y+d*v;
    if(walkable(x,y))return {x,y}
   }
 }
 function tick(dt){
   if(state.ruin.cave||state.room||!state.buildings.length)return;
   budget-=dt;
   if(budget<=0){
    budget=.72;let keep=new Set();
    for(const h of Town.hubs()){
     if(dist(h,player)>Town.radius(h)+14)continue;
     const home=state.buildings.find(b=>b.shrineId===h.id&&b.type==='house13')||state.buildings.find(b=>b.type==='tent'&&dist(b,h)<=Town.radius(h))||h;
     const list=Industry.people(h).slice();
     if(h.lastSale&&clock()-h.lastSale<.85){
       const m=Town.by(h.lastStall)||state.buildings.find(b=>b.type==='market13'&&b.shrineId===h.id);
       if(m)list.push({id:'customer',role:'traveller',station:m.id,name:'Buyer'})
     }
     for(const [i,p] of list.entries()){
      const target=Town.by(p.station)||home;if(dist(target,player)>24)continue;
      const key=h.id+p.id;keep.add(key);let a=walkers.get(key);
      if(!a){
       const start=perch(home,i)||perch(target,i);if(!start)continue;
       a={...physicalPose(),...start,id:key,manorActor:true,role:p.role||'farmer',dir:0,name:p.name,route:[],next:0};walkers.set(key,a)
      }
      if((a.target!==target.id||a.next<visualTime&&!a.route.length)){
       const dest=perch(target,i);a.next=visualTime+5;a.target=target.id;
       if(dest&&dist(a,dest)>.38)a.route=pathfind(a,dest)
      }
      a.at=target;a.active=p.station&&p.id!=='customer';
     }
    }
    for(let key of walkers.keys())if(!keep.has(key))walkers.delete(key)
   }
   for(let a of walkers.values()){
    const q=a.route[0];tickPose(a,dt);
    if(!q){
     a.moving=false;a.gait='idle';faceToward(a,a.at);
     if(!a.action&&a.active&&dist(a,a.at)<3&&rng(Math.floor(visualTime*3),a.x,a.y)>.75)playPose(a,'craft',.76);
    }else{
     const d=dist(a,q),step=dt*(pathTiles.has(keyAt(Math.floor(a.x)+.5,Math.floor(a.y)+.5))?1.83:1.23);
     const r=d?Math.min(1,step/d):0,x=r*(q.x-a.x),y=r*(q.y-a.y);
     if(walkable(a.x+x,a.y+y)){a.x+=x;a.y+=y;stepCycle(a,x,y,'walk');if(d<=step)a.route.shift()}
     else a.route=[]
    }
    turnBody(a,dt)
   }
 }
 function actor(a){drawHuman(a,a.role,a.x,a.y)}
 return {ground,draw,lights,tick,actor,actors:()=>[...walkers.values()],reset,perch}
})();
