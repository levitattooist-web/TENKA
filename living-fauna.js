/* Active habitat only. Trails are temporary, wounds and hunt outcomes durable. */
'use strict';
ENEMY.boar={name:'Mountain boar',hp:36,damage:17,speed:1.28,range:1.07,wind:.82,cool:2.3};
ITEMS.tusk={name:'Curved ivory tusk',kind:'trade',rarity:'uncommon',weight:.38,price:28,lore:'Hollow at the root. A carver can fit a small netsuke into its curve.'};
let tracks=[],spray=[],scare=0;
function habitat(x,y){
 for(let r=0;r<9;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
  let p={x:x+a,y:y+b},t=tileAt(p.x,p.y);
  if(t&&!t.block&&!t.owned&&!t.slope&&!['water','bridge'].includes(t.kind)&&walkable(p.x,p.y,false)&&!doors.some(q=>dist(p,q)<3)&&!getTrails().some(q=>dist(p,q)<3))return p
 }
}
function wildFoes(){
 const id=state.region;
 if(![0,2,4,8,11,16,18,19].includes(id))return;
 const p=habitat(id===16?34.5:14.5,id===16?22.5:29.5);
 if(p)enemySpecs.push({id:'tusk-'+id,...p,type:'boar'})
}
function initFauna(){
 tracks=[];spray=[];scare=0;
 if(state.wildlife)return;
 const r=state.region;
 state.wildlife=[];
 if([3,10,14,15,17].includes(r))return;
 const herd=r===5?[[15.5,27.5],[19.5,29.5],[11.5,8.5],[32.5,33.5]]:[[19.5,34.5],[17.5,32.5],[11.5,13.5],[33.5,10.5],[36.5,29.5]];
 herd.forEach(([x,y],i)=>{
   const p=habitat(x,y);
   if(!p)return;
   const role=(i===0||i===3||r===11)?'fox':'deer';
   const a={...physicalPose(),...p,role,id:'fauna-'+i,rest:1+i*.47,home:p,step:0,rethink:0,track:0};
   state.wildlife.push(a)
 })
}
function visibleFauna(){
 return state.wildlife.filter(a=>dist(a,player)<15&&knownPoint(a)).map(a=>({...a,drawResident:true}))
}
function faunaTick(dt){
 for(let p of spray){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
 while(spray.length&&spray[0].t>.39)spray.shift();
 if(state.room)return;
 scare=Math.max(0,scare-dt);
 const noise=(hasTrait('quiet')?.68:hasTrait('noisy')?1.34:1)*(player.gait==='sneak'?1.55:player.gait==='sprint'?6:3.55);
 for(let a of state.wildlife){
   let d=dist(a,player);if(d>14)continue;
   const alarm=d<(scare?8:noise);
   if(alarm)a.rest=0;
   if(a.rest>0){a.rest-=dt;a.gait='idle';a.moving=false;a.action=a.rest>1?'graze':'';continue}
   a.action='';a.rethink-=dt;
   if(a.rethink<=0||alarm&&!a.flee){
    a.flee=alarm;a.rethink=alarm?.7:1.8;
    const ang=alarm?Math.atan2(a.y-player.y,a.x-player.x):dist(a,a.home)>5?Math.atan2(a.home.y-a.y,a.home.x-a.x):rng(a.step++,a.y,state.seed)*Math.PI*2;
    a.dest=null;
    for(const off of [0,.58,-.58,1.18,-1.18,1.95,-1.95]){
      const n=alarm?2.9:1.05,q={x:a.x+Math.cos(ang+off)*n,y:a.y+Math.sin(ang+off)*n};
      if(clearFootpath(a,q)){a.dest=q;break}
    }
   }
   if(!a.dest||dist(a,a.dest)<.11){a.rest=alarm?.2:1.7+rng(a.x,a.step)*(state.night&&a.role==='deer'?13:5);a.rethink=0;a.gait='idle';continue}
   const prev={x:a.x,y:a.y};
   lookAlong(a,a.dest.x-a.x,a.dest.y-a.y);turnBody(a,dt);
   enemyWalk(a,a.dest,a.flee?3.48:.69,dt);
   a.track+=dist(a,prev);
   if(a.track>.67){a.track=0;tracks.push({...prev,theta:a.heading*Math.PI/4,t:visualTime});if(tracks.length>54)tracks.shift()}
 }
}
function charge(e,d,dt){
 if(!e.aggro||d>8.5||campAt(player.x,player.y)){e.rush=null;return false}
 if(e.rush){
   const r=e.rush;e.gait='jog';let delta=Math.min(dt,r.t);
   const a={x:e.x,y:e.y};sweepActor(e,r.x*delta*6.6,r.y*delta*6.6);stepCycle(e,e.x-a.x,e.y-a.y,'jog');
   r.t-=dt;
   const hit=dist(e,player)<.93;
   if(hit||dist(a,e)<.003||r.t<=0){if(hit)playerHit(17,e);e.rush=null;e.cool=2.3;e.speed=0}
 }else if(e.windup>0){
   e.windup=Math.max(0,e.windup-dt);
   if(!e.windup)e.rush={...e.aim,t:.69}
 }else if(e.cool<=0&&d<4.1){
    const n=Math.max(.001,d);e.aim={x:(player.x-e.x)/n,y:(player.y-e.y)/n};
    e.windup=ENEMY.boar.wind;e.speed=0;faceToward(e,player)
 }else if(e.cool<1.4)enemyWalk(e,player,1.23,dt);
 else faceToward(e,player);
 turnBody(e,dt);return true
}
function impactAt(a){
 scare=1.8;
 if(!state.blood||a.type==='spirit')return;
 const n=state.blood===2?13:4;
 for(let i=0;i<n;i++)spray.push({x:a.x,y:a.y,t:0,vx:rng(i,a.x)*2-1,vy:rng(a.y,i)*2-1});
 state.stains.push({x:a.x,y:a.y,n});
 if(state.stains.length>66)state.stains.shift()
}
function drawTraces(){
 ctx.save();
 for(let q of tracks){
   if(visualTime-q.t>24)continue;
   let p=screen(q.x,q.y);ctx.globalAlpha=.46*(1-(visualTime-q.t)/24);
   for(let s of [-1,1])ell(ctx,p.x+s*Math.cos(q.theta)*2,p.y+s*Math.sin(q.theta),1.4,.88,'#1b2225')
 }
 if(state.blood){
  ctx.globalAlpha=.79;
  for(let q of state.stains){
   let p=screen(q.x,q.y);
   if(p.x<0||p.y<0||p.x>viewport.w||p.y>viewport.h)continue;
   for(let j=0;j<Math.min(q.n,state.blood===2?13:4);j++)ell(ctx,p.x+14*rng(j,q.y)-7,p.y+6*rng(q.x,j)-3,j?1.3:3,j?.8:1.5,j%2?'#581924':'#8e3024')
  }
  for(let a of spray){let p=screen(a.x,a.y);box2(ctx,p.x,p.y-14+95*a.t*a.t,2,2,'#a52820')}
 }
 ctx.restore()
}
