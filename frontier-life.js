/* TENKA • Passing through Kiri
   Visitors are rebuilt from the camp and the expedition. They never own a
   copy of a building, write to the save, or award a second production bonus.
   Stops are foot positions in world tiles, with a separate point of interest.
   One walking cycle is 1.42 m and advances only with actual displacement. */
const kiriLife=(()=>{
 let residentRegion=-1,people=[],day=-1,night=null,layout='',nextCheck=0;
 const point=(x,y)=>({x,y});
 const stop=(x,y,seconds,action,lookX,lookY,carry=false)=>
  ({x,y,seconds,action,look:point(lookX,lookY),carry});
 // A different witness walks the reed cutter's forecourt each morning.
 // These are passing callers, never occupants of the abandoned houses.
 const callers=[
  ['Enkai','monk',.79],['Nao','labourer',1.03],['Katsu','samurai',1.07],
  ['Gin','miner',.89],['Chiyo','landowner',.84],['Osamu','official',.97],['Ume','elder',.68]
 ];
 const lines={
  monk:()=>['I light the stone lamp for those still waiting on the bank.',
    'The bell across the river has writing inside its lip.'],
  labourer:()=>['We hauled those sacks out at dawn. No one came to claim them.',
    'The cart by the toll house still has a broken pin.'],
  samurai:()=>['My orders were to watch the boats. I only saw their shadows.',
    'Past the bamboo, wait for the wraith to strike before you close.'],
  miner:()=>['River silt in the shafts, white salt in the kettle. Strange.',
    'I left good iron on the reed cutter’s tool shelf.'],
  landowner:()=>['The fields are mine. The seed still belongs to the families.',
    'The toll keeper always paid his rent in silk.'],
  official:()=>[state.discovered.ledger?'You saw the ledger too. That last entry is in my hand.':'I sealed the crossing on the sixth. Check the toll book.',
    'I have no memory of writing those last three fares.'],
  elder:()=>['Hana used to fold little boats from the reeds here.',
    'Look beneath the mat where the inn kept its water jar.'],
  farmer:()=>[state.discovered.letter?'Hana sewed a boat into every sling she made.':'I come back for the seed. No one sleeps in Kiri now.',
    'There’s a letter in the reed cutter’s house. I left it folded.'],
  guard:()=>[state.night?'Watch the road past the sign. Even the dead walk it tonight.':'Past the sign, check the trail cache before the bend.',
    state.discovered.kiri?'Listen for a bell on the far bank.':'Follow the lamps north. Kiri’s doors still slide.'],
  fisherman:()=>[state.discovered.bell?'Smugglers favoured the far end of the upper bridge.':'Those old ferrymen carved their secrets into a bell.',
    'Three fares in the ledger. But there was no water to cross.'],
  carpenter:()=>[state.discovered.straps?'Double stitches. That sling should outlast us both.':state.discovered.pattern?'Bring that pattern to the bench. We’ll sew a sling.':'The inn once kept its best patterns underfoot.',
    'Save two pieces of iron and a length of timber for the blade.'],
  blacksmith:()=>['Keep four pieces of iron and two of cloth for lamellar.',
    'The moon shines on a second offering, south of the shrine.'],
  traveller:()=>['Your stall saves me a river crossing. I’ll pay extra for that.',
    'The toll keeper stored his silk behind a screen.']
 };
 function speak(a){
  if(state.room||!people.includes(a)||!lines[a.role]||!canTouch(a))return;
  a.chatTime=2.5;
  const choices=lines[a.role]();
  toast(a.name+'  “'+choices[a.line++%choices.length]+'”');
 }

 // Prefer opposite sides of a shared store. Both the entry point and
 // workstation move with the player's actual camp.
 function beside(b,reach=.88,opposite=false,from=null){
  const side=opposite?-1:1;
  let fallback;
  for(const [u,v] of [[side,0],[0,side],[-side,0],[0,-side],[.76,.76],[-.76,.76],[.76,-.76],[-.76,-.76]]){
   const p=point(b.x+reach*u,b.y+reach*v);
   if(!walkable(p.x,p.y))continue;
   if(!from||route(from,p).length&&route(p,from).length)return p;
   fallback??=p;
  }
  return fallback;
 }
 function jobs(){
  const list=[],add=(name,role,pace,stops)=>list.push({name,role,pace,stops});
  if(state.region===5){
  // The reserved apron by the cart stays open even when the camp fills up.
  add('Sora','merchant',.84,[
   stop(10.5,29.34,5,'',9.4,31.1),
   stop(11.31,29.64,3.7,'search',11.28,28.7),
   stop(10.28,30.26,night?8:4,night?'drink':'',9.5,31.5),
   stop(10.08,29.43,4.2,'search',9.6,28.85)
  ]);
  add('Isao','guard',night?1.13:.98,[
   stop(10.89,31.53,2.8,'',15.2,31.4),
   stop(12.82,32.74,night?3:1.5,'',15.3,31.5),
   stop(12.64,29.21,2.6,'',13.4,26.9),
   stop(11.48,31.1,night?1:3.4,night?'':'drink',10.4,31.7)
  ]);
  if(night)return list;
  const [caller,role,pace]=callers[(day-1)%callers.length];
  const porter=role==='labourer';
  // Stop south of the door approach. Retrace the open lane round the
  // bucket and the low stone lantern, keeping the cart and well clear.
  const lane=stop(6.62,24.23,1.4,'',6.5,22.5);
  add(caller,role,pace,[
   stop(5.95,23.69,role==='elder'?5:3.6,role==='monk'?'':'drink',5.15,22.96),
   stop(4.39,23.21,4.5,porter||role==='miner'?'search':'',4.4,22.33),
   {...lane,carry:porter},
   stop(7.74,23.52,role==='monk'?6:3.8,role==='monk'?'search':'',8.1,22.66,porter),
   lane
  ]);
  add('Mugi','farmer',.77,[
   stop(12.88,21.46,6.5,'farm',13.48,20.83),
   stop(12.79,19.63,3.4,'drink',11.9,19.2),
   stop(11.54,20.56,5.5,'farm',11.47,21.4),
   stop(12.36,21.42,3.8,'farm',11.6,21.36)
  ]);
  add('Nagi','fisherman',.82,[
   stop(25.52,29.54,9,'fish',27.2,29.1),
   stop(24.25,30.49,3.7,'search',24.6,29.84),
   stop(25.54,30.36,6.7,'fish',26.9,30.77),
   stop(25.13,30.01,3.6,'drink',24.1,29.88)
  ]);
  }
  const building=t=>state.buildings.find(b=>b.type===t);
  // Deliberately stagger the work / collection cycles. A cabin offers
  // shelter between shifts. Supplies come from storage once it exists.
  for(let [type,name,role,speed,work,seconds,rx,ry] of [
    ['workbench','Kei','carpenter',.94,'hammer',7.5,6.03,30.62],
    ['smith','Tōma','blacksmith',.86,'hammer',9,9.24,33.27],
    ['stall','Rin','traveller',1.12,'search',6.5,13.94,31.24]
  ]){
   const b=building(type);
   if(!b)continue;
   const vendor=type==='stall',supply=beside(b,1.63,true);if(!supply)continue;rx=supply.x;ry=supply.y;
   const stores=!vendor&&building('storage'),bin=stores&&beside(stores,.88,type==='smith');
   const task=beside(b,type==='workbench'?.76:1.06,false,bin||supply);
   if(!task)continue;
   const cabin=!vendor&&building('cabin'),porch=cabin&&beside(cabin,1.2,type==='smith',task);
   const shift=[stop(task.x,task.y,seconds,work,b.x,b.y,!vendor),
    bin?stop(bin.x,bin.y,3.2,'search',stores.x,stores.y):stop(rx,ry,3.6,vendor?'':'search',rx-.78,ry+.2,vendor)];
   if(porch)shift.push(shift[0],stop(porch.x,porch.y,type==='smith'?6:4,'drink',cabin.x,cabin.y));
   add(name,role,speed,shift);
  }
  return list;
 }
 function setSchedule(){
  // During construction a route can change below a worker's feet. Keep
  // their physical position when clear and recalculate the remaining trip.
  const old=residentRegion===state.region?people:[];residentRegion=state.region;
  people=[];
  for(const job of jobs()){
   const prev=old.find(a=>a.role===job.role),start=job.stops.find(q=>walkable(q.x,q.y));
   if(!start)continue;
   const a=prev||{drawResident:true,id:'visitor-'+job.role,type:job.role,
    kind:job.role==='merchant'?'merchant':'resident',
    label:(job.role==='merchant'?'Trade with ':'Talk to ')+job.name,
    phase:0,line:0,chatTime:0};
   Object.assign(a,job,{path:[],gait:'idle',moving:false,speed:0,action:'',actionT:0,delay:0,farDt:0});
   if(prev&&walkable(a.x,a.y)){
    a.stop=-1;a.wait=0;
   }else{
    a.x=start.x;a.y=start.y;a.stop=job.stops.indexOf(start);
    a.wait=start.seconds;faceToward(a,start.look);a.heading=a.bearing;
   }
   people.push(a);
  }
 }
 function route(a,b){
  if(clearFootpath(a,b))return [b];
  // Reuse the world's pathfinder. Smooth only clear spans, so a diagonal
  // never crosses the corner of a moved workshop or a lit hearth.
  const source=pathfind(a,b),out=[];
  if(!source.length||dist(source.at(-1),b)>.01)return [];
  for(let i=0;i<source.length;){
   let end=source.length-1;
   while(end>=i&&!clearFootpath(out.at(-1)||a,source[end]))end--;
   if(end<i)return [];
   out.push(source[end]);i=end+1;
  }
  return out;
 }
 function planLeg(a){
  a.detours=0;
  a.delay=0;
  for(let j=0;j<a.stops.length;j++){
   a.stop=(a.stop+1)%a.stops.length;
   const goal=a.stops[a.stop];
   if(!walkable(goal.x,goal.y))continue;
   a.path=route(a,goal);
   if(a.path.length)return;
  }
  a.stop=-1;a.wait=3;
 }
 function clears(a,b,o){
  const dx=b.x-a.x,dy=b.y-a.y;
  const t=clamp(((o.x-a.x)*dx+(o.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
  return t===0||Math.hypot(a.x+dx*t-o.x,a.y+dy*t-o.y)>.51;
 }
 function moveAside(a,other,next){
  // Give a standing player the path. A pair of walkers only needs one
  // diversion. Fixed priorities keep both walkers from choosing the same side.
  const n=dist(a,next)||1,dx=(next.x-a.x)/n,dy=(next.y-a.y)/n;
  for(const s of [1,-1]){
   const u=point(a.x+dy*.71*s-dx*.06,a.y-dx*.71*s-dy*.06);
   const v=point(other.x+dy*.83*s+dx*.28,other.y-dx*.83*s+dy*.28);
   if(clears(a,u,other)&&clears(u,v,other)&&clears(v,next,other)&&
      clearFootpath(a,u)&&clearFootpath(u,v)&&clearFootpath(v,next)){
    a.path.unshift(u,v);a.detours++;return true;
   }
  }
  return false;
 }
 function face(a,target,dt){
  faceToward(a,target);
  turnBody(a,dt);
  return Math.abs((a.bearing-a.heading+12)%8-4)<.69;
 }
 function pose(a,action,dt){
  if(a.action!==action){a.action=action;a.actionT=0}
  // Carrying follows the walk cycle. Avoid multiplying cached surfaces
  // by an unrelated gesture clock while walking or standing at ease.
  if(!action||action==='carry'){a.actionT=0;return}
  const cycle=action==='hammer'?.89:action==='farm'?1.65:action==='fish'?4.4:action==='drink'?3.4:1.9;
  a.actionT=(a.actionT+dt/cycle)%1;
 }
 function wait(a,dt,look,action=''){
  a.moving=false;a.gait='idle';a.speed=0;
  pose(a,look&&face(a,look,dt)?action:'',dt);
 }
 function step(a,dt){
  if(pending===a||a.chatTime>0&&dist(a,player)<2.2){
   a.chatTime=Math.max(0,a.chatTime-dt);wait(a,dt,player,a.chatTime?'talk':'');return;
  }
  a.chatTime=0;
  if(!a.path.length&&a.wait<=0)planLeg(a);
  const goal=a.stops[a.stop];
  if(!a.path.length){
   a.wait-=dt;
   wait(a,dt,goal?.look,goal?.action);
   return;
  }
  const q=a.path[0],d=dist(a,q);
  if(d<.005){
   a.path.shift();
   if(!a.path.length){a.wait=goal.seconds;wait(a,dt,goal.look,goal.action)}
   return;
  }
  const turning=!face(a,q,dt);
  if(turning){wait(a,dt);return}
  const v=Math.min(a.pace,a.speed+dt*4,Math.sqrt(d*6));
  const travel=Math.min(d,v*dt),x=a.x+(q.x-a.x)*travel/d,y=a.y+(q.y-a.y)*travel/d;
  const near=b=>Math.abs(x-b.x)<.49&&Math.abs(y-b.y)<.49&&
    (x-b.x)**2+(y-b.y)**2<Math.min(.49**2,(a.x-b.x)**2+(a.y-b.y)**2);
  let b=near(player)?player:null;
  if(!b)for(const other of people)if(other!==a&&near(other)){b=other;break}
  if(b){
   a.delay+=dt;
   if(a.delay>1.45){a.path.length=0;a.wait=0}
   else if(a.delay>.35&&a.detours<2&&dist(q,b)>.58&&
      (b===player||!b.moving||a.id>b.id)&&moveAside(a,b,q))a.delay=0;
   wait(a,dt,b);return;
  }
  if(!walkable(x,y)){a.path.length=0;a.wait=0;wait(a,dt);return}
  stepCycle(a,x-a.x,y-a.y,'walk');
  a.delay=0;a.x=x;a.y=y;a.speed=v;
  pose(a,goal.carry?'carry':'',dt);
 }
 function update(dt){
  if(state.room)return;if(residentRegion!==state.region)nextCheck=0;
  nextCheck-=dt;
  if(nextCheck<=0||day!==state.day||night!==state.night){
   let sig=state.region+'/';
   for(const b of state.buildings)sig+=b.type+b.x+','+b.y+'/';
   if(day!==state.day||night!==state.night||sig!==layout){
    day=state.day;night=state.night;layout=sig;setSchedule();
   }
   nextCheck=.2;
  }
  for(const a of people){
   a.farDt+=dt;
   // Run distant journeys in coarse steps. Rendering and interaction share
   // one reveal check, keeping unknown positions out of the tap targets.
   if(Math.abs(a.x-player.x)+Math.abs(a.y-player.y)>17&&a.farDt<.18&&!inView(a))continue;
   step(a,Math.min(.2,a.farDt));a.farDt=0;
  }
 }
 function inView(a){
  if(!state.seen[keyAt(Math.floor(a.x),Math.floor(a.y))])return false;
  const p=screen(a.x,a.y);
  return p.x>=-40&&p.x<=viewport.w+40&&p.y>=-16&&p.y<=viewport.h+70;
 }
 function visible(){
  return state.room?[]:people.filter(inView);
 }
 return {update,visible,speak};
})();
function updateLife(dt){kiriLife.update(dt)}
function visibleVillagers(){return kiriLife.visible()}
function talkToResident(a){kiriLife.speak(a)}

// Both the proximity prompt and touch picker read this list. Eliminate
// the obsolete static trader so tapping an empty crate cannot open trade.
const fixedLanternTargets=staticInteractions;
staticInteractions=function(){
 return fixedLanternTargets().filter(q=>q.type!=='merchant').concat(visibleVillagers());
};

