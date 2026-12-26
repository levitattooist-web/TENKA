/* The Age of Ruin · Ren’s account
   Store goods only in b.store. A shift commits its food, materials and output
   together, whether the building is on screen, in another chunk or asleep.
   Pose/route are disposable. Only the settler's feet and account are saved. */
'use strict';
const RuinHearth=(()=>{
 const foods=['ration','rice','stew'], guards=['raker1','raker2'];
 const jobs={
  salvage:['Salvage','Bring back iron and linen on alternate shifts. A permanent home also has room to dress a stone.'],
  gather:['Forage','Find a healing herb. A kitchen garden within six tiles also yields rice.'],
  mend:['Repair kits','Make a repair kit from one iron and one linen at a nearby workbench.'],
  fletch:['Fletch','Tip six reed arrows with a single iron ingot at a nearby workbench.']
 };
 const names={iron:'iron',stone:'stone',cloth:'linen',herb:'herb',rice:'rice',repair:'repair kit',arrow:'arrow',ration:'rice parcel',stew:'stew'};
 const phrase=obj=>Object.entries(obj).map(([k,n])=>n+' '+names[k]+(n>1&&['herb','repair','arrow','ration'].includes(k)?'s':'')).join(' + ');
 const now=()=>state.day*24+state.hour;
 const record=()=>state.ruin?.hearth;
 const joined=()=>!!record()?.joined;
 const isHome=b=>b&&['deed','cabin','tent'].includes(b.type);
 const building=id=>state.buildings.find(b=>b.id===id&&isHome(b));
 const at=b=>!!b&&!state.ruin.cave&&(state.room?residenceHere()===b:dist(player,b)<(b.type==='cabin'?2.66:2.1));
 const nearHomes=()=>state.buildings.filter(b=>isHome(b)&&at(b)).sort((a,b)=>dist(player,a)-dist(player,b));
 const rank=h=>h.shifts>=9?2:h.shifts>=3?1:0;
 const duration=h=>8-rank(h)+(h.morale<30?2:0);
 const portions=b=>foods.reduce((a,k)=>a+(b.store[k]||0),0);
 const station=(b,job)=>state.buildings.find(o=>dist(o,b)<=6&&(
   job==='gather'?o.type==='garden':['mend','fletch'].includes(job)&&(['workbench','smith'].includes(o.type)||
    (o.type==='tent'&&o.level>=3)||(['cabin','deed'].includes(o.type)&&o.level>=2))));
 let actor,route=[],wait=0,stop,following,round=0,planIn=0,visitIn=0;
 function init(){
   actor=null;resetRoute();visitIn=0;
   RoadKeepsakes.reset();
   const r=state.ruin;if(!r?.rescue)return;
   const h=r.hearth??={met:false,joined:false,home:null,x:r.rescue.x,y:r.rescue.y,
     job:'salvage',shifts:0,salvages:0,morale:55,progress:0,last:now(),fed:false,log:[]};
   actor={...physicalPose(),id:'ren',name:'Ren',kind:'settler',type:'carpenter',role:'carpenter',
      x:h.x,y:h.y,variant:1,label:h.joined?'Talk to Ren':'Help the injured joiner',action:h.joined?'':'sit'};
   sync()
 }
 function resetRoute(){
   stop=following=null;wait=planIn=round=0;route=[]
 }
 // Preview exactly the transaction that will run. Capacity is net of inputs.
 function plan(h,b){
   const s=b.store;
   let output,reason='',use={},food=foods.find(k=>s[k]>0);
   if(h.job==='gather')output=station(b,'gather')?{herb:1,rice:1}:{herb:1};
   else if(h.job==='mend'){
     output={repair:1};use={iron:1,cloth:1};
     if(!station(b,'mend'))reason='Needs a bench within six tiles';
     else if(!s.iron||!s.cloth)reason='Store one iron and one linen here'
   }else if(h.job==='fletch'){
     output={arrow:6};use={iron:1};
     if(!station(b,'fletch'))reason='Needs a bench within six tiles';
     else if(!s.iron)reason='Store one iron here'
   }else{
     output=h.salvages%2?{cloth:1}:{iron:1};
     if(b.type!=='tent'||b.level===4)output.stone=1
   }
   if(!h.fed){
     if(!food)reason='Leave food in the store';
     else use[food]=1
   }
   if(!reason&&weightOf(s)+weightOf(output)-weightOf(use)>FrontierCamp.roomFor(b)+.0001)reason='Free space in the store';
   return {output,use,reason}
 }
 function sync(batch=false){
   const h=record();
   if(!h?.joined)return;
   if(actor){h.x=actor.x;h.y=actor.y}
   const time=now(),b=h.home&&building(h.home);
   let elapsed=time-h.last;
   if(batch&&elapsed<.025&&b)return;
   h.last=time;
   if(!b){
     // Packing a tent recalls its resident. The packing code has already
     // transferred the store to the backpack or left it in the trail chest.
     if(h.home){h.home=null;h.progress=0;resetRoute();toast('Ren shoulders his tools and joins you.')}
     return
   }
   if(elapsed<=0)return;
   while(elapsed>.0000001){
     const {output,use,reason}=plan(h,b);
     if(reason){
       if(!h.fed&&!portions(b))h.morale=Math.max(0,h.morale-elapsed*.85);
       break
     }
     const n=duration(h)-h.progress;
     if(n>elapsed+.000001){h.progress+=elapsed;break}
     elapsed-=n;h.progress=0;
     for(const [k,v] of Object.entries(use))addItem(b.store,k,-v);
     for(const [k,v] of Object.entries(output))addItem(b.store,k,v);
     h.fed=!h.fed;h.shifts++;
     if(h.job==='salvage')h.salvages++;
     h.morale=Math.min(100,h.morale+(b.type==='tent'?2:4)+Math.min(3,comfortScore(b)));
     h.log.unshift({day:Math.floor((time-elapsed+.00001)/24),place:b.name,what:phrase(output),used:phrase(use)});
     // Post only completed shifts, including when the player is underground.
     // The short work log rolls over independently of an expedition.
     if(b.road){
       for(const [k,v] of Object.entries(use))addItem(b.road.used,k,v);
       for(const [k,v] of Object.entries(output))addItem(b.road.made,k,v);
       b.road.shifts++
     }
     h.log.length=Math.min(4,h.log.length);
     if(h.shifts===1)note('Ren’s first delivery at '+b.name+' · '+phrase(output)+'. He put a notch in the doorpost.');
   }
 }
 function welcome(b,h){
   const trip=b.road;
   const revisiting=h?.joined&&h.home===b.id,dead=state.stats.deaths>trip.loss;
   const hours=Math.max(1,Math.round(now()-trip.time));
   let title=b.name||'Camp',speech=state.night?'A familiar roof in the dark.':'Back on familiar ground.';
   const ledger=[];
   if(revisiting){
     const p=plan(h,b);
     const greeting=dead||state.wounds||player.hp<maxHP()*.65?'Sit down. I’ll see to the door.':
       p.reason==='Leave food in the store'?'We’ve run out of food.':
       trip.made.repair?'I left the new fittings in the store.':
       trip.made.arrow?'Try these. I cut them to your draw.':
       trip.made.herb?'There’s fresh medicine in the store.':
       trip.made.iron||trip.made.cloth?'I dragged a few things out of the silt.':
       state.weather==='rain'?'I kept a dry spot for your pack.':
       state.night?'I heard your steps before I saw you.':'I knew you’d find the way back.';
     speech='Ren   “'+greeting+'”';
     if(trip.shifts){
       ledger.push('Stored　'+phrase(trip.made));
       if(Object.keys(trip.used).length)ledger.push('Used　'+phrase(trip.used))
     }
     if(p.reason)ledger.push('Work paused · '+p.reason);
     else if(!trip.shifts)ledger.push(jobs[h.job][0]+' · '+Math.max(.1,Math.ceil((duration(h)-h.progress)*10)/10)+' h to delivery');
     if(rank(h)>trip.rank)ledger.push('Ren is now a '+(rank(h)===2?'foreman':'journeyman')+'.');
   }else{
     const cache=state.stats.chests-trip.caches;
     if(cache>0)ledger.push(cache+' '+(cache===1?'cache':'caches')+' emptied on the road');
     ledger.push(kg(weightOf(b.store||{}))+' in storage')
   }
   b.lastReturn={day:state.day,hours,shifts:trip.shifts,made:trip.made,used:trip.used,speech,ledger};
   note('Day '+state.day+' · '+title+' after '+hours+' h. '+ledger.join(' · '));
   RoadKeepsakes.banner({portrait:revisiting?'living/faces/2.webp':itemIcon('tent'),eyebrow:'Homecoming · '+hours+' h away',
     title,lines:[speech,...ledger],seconds:8});
   sfx('homecoming')
 }
 function visit(dt,h){
   if((visitIn-=dt)>0)return;
   visitIn=.23;
   let best=null;
   for(const b of state.buildings){
     if(!isHome(b))continue;
     const distance=dist(player,b);
     if(distance<3.4){
       if(b.road?.far&&(now()-b.road.time>=.75||state.stats.chests>b.road.caches)){
         if(!best||b.id===h?.home)best=b
       }else delete b.road;
       b.wasHere=true;
     }else if(distance>4.5&&b.wasHere){
       b.road??={time:now(),caches:state.stats.chests,loss:state.stats.deaths,
         rank:h?.home===b.id?rank(h):0,shifts:0,used:{},made:{}};
       if(distance>16)b.road.far=true
     }
   }
   if(!best)return;
   sync();welcome(best,h);
   for(const b of state.buildings)if(b.road&&dist(b,player)<5)delete b.road;
   save()
 }
 function guarded(){
   return guards.some(id=>{
     const e=enemies.find(o=>o.id===id)||state.enemyData?.find(o=>o.id===id);
     return !e||e.hp>0
   })
 }
 const row=(...a)=>'<div class="field-actions">'+a.join('')+'</div>';
 const info=t=>'<p class="note">'+t+'</p>';
 const btn=(label,fn,ok=true,primary=false)=>'<button type="button" class="'+(primary?'primary':'')+'" onclick="'+fn+'"'+(ok?'':' disabled')+'>'+label+'</button>';
 const ref=id=>"'"+String(id).replace(/[^a-zA-Z0-9_.:-]/g,'')+"'";
 const face=(line,sub)=>'<div class="ren-card"><img alt="Ren" src="living/faces/2.webp"><div><small>'+sub+'</small><p>'+line+'</p></div></div>';
 function show(body,sub='Freight yard · Injured joiner'){
   panel('Ren',sub,'<div class="ren">'+body+'</div>','hearth');$('panelBody').scrollTop=0
 }
 function button(b=null){
   const h=record();
   if(!h?.met&&!h?.joined)return '';
   if(b&&(!h.joined||h.home&&b.id!==h.home))return '';
   const title=!h.joined?'Ren · Wounded':h.home?'Household · Ren':b?'Settle Ren here':'Ren · Travelling together';
   if(b&&!h.home)return row(btn(title,'RuinHearth.settle('+ref(b.id)+')',true,true));
   return row(btn(title,'RuinHearth.manage()'))
 }
 function interact(q){
   const h=record();
   if(!actor||state.room||state.ruin.cave||q.id!==actor.id||!canTouch(actor))return;
   faceToward(actor,player);actor.heading=actor.bearing;
   if(!h.met){
     h.met=true;note('A joiner named Ren survived the wreck at the freight yard. He needs clean linen.');save()
   }
   manage()
 }
 function recruit(id){
   const h=record();
   if(!actor||!h?.met||h.joined||state.room||state.ruin.cave||!canTouch(actor)||guarded()||!['cloth','elixir'].includes(id)||!spendItem(id))return;
   h.joined=true;h.last=now();h.morale=id==='elixir'?70:55;
   resetRoute();actor.label='Talk to Ren';actor.action='';nearId=null;
   practise('medicine');animateActor('search',actor);sfx('unlock');
   note('Ren joined me. Iron braces and linen will make a home without cutting down a single tree.');
   save();manage()
 }
 function settle(id){
   const h=record(),b=building(id);
   if(!h?.joined||h.home||!at(b))return;
   h.home=b.id;h.last=now();h.progress=0;h.job='salvage';b.store??={};b.wasHere=true;delete b.road;
   resetRoute();note('Ren hung his saw at '+b.name+'.');sfx('quest');save();manage()
 }
 function recall(){
   const h=record(),b=building(h?.home);
   if(!at(b))return;
   sync();h.home=null;h.progress=0;resetRoute();sfx('click');save();manage()
 }
 function change(job){
   const h=record(),b=building(h?.home);
   if(!at(b)||!Object.hasOwn(jobs,job)||job===h.job)return;
   sync();h.job=job;h.progress=0;resetRoute();sfx('click');save();manage()
 }
 function feed(id){
   const h=record(),b=building(h?.home);
   if(!at(b)||!foods.includes(id)||!held(id))return;
   sync();
   if(weightOf(b.store)+itemWeight(id)>FrontierCamp.roomFor(b)+.0001)return toast('Make room in the store.',true);
   spendItem(id);addItem(b.store,id);sfx('loot');save();manage()
 }
 function stock(){
   const b=building(record()?.home);
   if(at(b))openStore(b,FrontierCamp.roomFor(b),1)
 }
 function manage(target){
   sync();
   const h=record();
   if(!h)return;
   if(!h.joined){
     if(!actor||state.room||state.ruin.cave||!canTouch(actor))return show(face('“There’s clean linen in the freight chest. If you come back, bring a strip.”','LAST SEEN AT THE FREIGHT YARD')+row(btn('Open map','openMap()')),'Road journal · Wounded');
     if(guarded())return show(face('“Keep down. The two in the yard are still looking for me.”','BENEATH THE WRECK')+info('Deal with both guards before treating Ren.')+row(btn('Take cover','closePanel()')));
     return show(face('“I kept the freight wagons running. Bind this cut and I’ll show you how to raise a house from the wreckage.”','THE LAST JOINER')+
       info('Ren can travel with you or work at a home you choose. Look for linen in the freight chest.')+
       row(btn('Bind & recruit · 1 linen', "RuinHearth.recruit('cloth')",held('cloth'),true))+
       (held('elixir')?row(btn('Treat & recruit · 1 tonic',"RuinHearth.recruit('elixir')")):'')+
       row(btn('Leave him for now','closePanel()')))
   }
   const b=building(h.home);
   if(!b){
     const homesNear=nearHomes();
     const preferred=typeof target==='string'?target:target?.id;
     homesNear.sort((a,b)=>Number(b.id===preferred)-Number(a.id===preferred));
     let html=face('“See these marks on the iron? They cut the same joint a thousand times. I only need two.”','TRAVELLING TOGETHER');
     for(const x of homesNear)html+=row(btn('Settle at '+escapeHtml(x.name),'RuinHearth.settle('+ref(x.id)+')',true,true));
     html+=info('Choose a tent, reclaimed house or hut. Leave food in its store and Ren will work while you travel.');
     if(!state.room&&!state.ruin.cave){
       html+='<div class="feature"><h3>Iron-braced hut</h3>'+info('Uses salvaged fittings. Walk inside, furnish it or add another floor.')+'<small>'+held('iron')+'/2 iron · '+held('cloth')+'/1 linen · 4 h</small>'+
          row(btn('Place hut',"chooseBuild('braced')",canBuild('braced'),true),btn('Other plans',"FrontierCamp.page('home')"))+'</div>';
       if(held('tent'))html+=row(btn('Pitch a tent instead',"chooseBuild('tent')"))
     }
     return show(html,'Freight-yard joiner · On the road')
   }
   const local=at(b),p=plan(h,b),hours=duration(h),feedId=foods.find(id=>held(id));
   const foodCount=portions(b),shifts=foodCount*2+(h.fed?1:0);
   let html=face(p.reason?'“I’ll be here when you get back.”':h.morale<30?'“A little rest and I’ll set to it.”':'“I leave what I find by the door.”',
      ['HAND','JOURNEYMAN','FOREMAN'][rank(h)]+' · MORALE '+Math.round(h.morale));
   html+='<div class="ren-order"><strong>'+jobs[h.job][0]+'　·　'+phrase(p.output)+'</strong><div><i style="width:'+Math.min(100,h.progress/hours*100)+'%"></i></div>'+
      (p.reason?'<span class="red">'+p.reason+'</span>':Math.ceil((hours-h.progress)*10)/10+' h left')+
      ' · Food for '+shifts+' shift'+(shifts===1?'':'s')+'</div>';
   if(local)html+=row(btn(feedId?'Leave 1 '+ITEMS[feedId].name.toLowerCase():'No food in pack',"RuinHearth.feed("+ref(feedId)+")",!!feedId,!shifts),btn('Take goods','RuinHearth.stock()'));
   else html+=info('Walk back to '+escapeHtml(b.name)+' to transfer supplies or change duties.')+row(btn('Open map','openMap()'));
   html+=info('A meal covers two shifts. All deliveries go into this store.');
   if(local){
     html+='<h3>Work order</h3><div class="ren-jobs">'+Object.entries(jobs).map(([k,[name]])=>btn(name,'RuinHearth.change('+ref(k)+')',k!==h.job,k===h.job)).join('')+'</div>'+
       info(jobs[h.job][1])+info('Changing orders or recalling Ren resets this shift.')
   }
   if(local)html+=row(btn('Travel together','RuinHearth.recall()'),btn('Manage home','FrontierCamp.show('+ref(b.id)+')'));
   if(b.lastReturn)html+='<h3>Last return · Day '+b.lastReturn.day+'</h3>'+info(b.lastReturn.ledger.map(escapeHtml).join('<br>'));
   if(h.log.length)html+='<h3>Deliveries · '+h.shifts+'</h3>'+h.log.map(e=>'<div class="ren-log"><span>Day '+e.day+' · '+escapeHtml(e.place)+(e.used?'<br>Used '+escapeHtml(e.used):'')+'</span><b>'+escapeHtml(e.what)+'</b></div>').join('');
   html+=info('Shifts shorten by an hour after 3 and 9 deliveries. Hunger erodes morale. Below 30, each shift takes 2 hours longer.');
   show(html,b.name+' · '+jobs[h.job][0])
 }
 // Keep the worksite collision-aware. When the player is away, the ledger
 // above carries on independently and neither pathfinding nor poses run.
 function beside(o,r,side=0){
   for(let i=0;i<8;i++){
     const a=(side+i)*Math.PI/4,x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r;
     if(walkable(x,y)&&Math.hypot(x-player.x,y-player.y)>.6)return {x,y}
   }
 }
 function restAt(dt,look,pose=''){
   actor.moving=false;actor.speed=0;actor.gait='idle';
   if(look)faceToward(actor,look);
   turnBody(actor,dt);
   if(actor.action!==pose){actor.action=pose;actor.actionT=0}
   if(pose)actor.actionT=(actor.actionT+dt/(pose==='hammer'?1.25:2.6))%1
 }
 function path(to){
   if(clearFootpath(actor,to))return [to];
   return pathfind(actor,to)
 }
 function walk(dt,pace,carry=false){
   while(route.length&&dist(actor,route[0])<.045)route.shift();
   if(!route.length)return false;
   const p=route[0],d=dist(p,actor);
   faceToward(actor,p);
   if(turnBody(actor,dt)>.68){restAt(0,p);return true}
   const speed=Math.min(pace,actor.speed+dt*11),n=Math.min(1,speed*dt/d);
   const dx=n*(p.x-actor.x),dy=n*(p.y-actor.y),x=actor.x+dx,y=actor.y+dy;
   if(!walkable(x,y)||Math.hypot(x-player.x,y-player.y)<Math.min(.57,dist(actor,player))){
     route=[];stop=null;return false
   }
   stepCycle(actor,dx,dy,speed>1.65?'jog':'walk');actor.action=carry?'carry':'';
   actor.x=x;actor.y=y;actor.speed=speed;
   return true
 }
 function routine(h,b,dt){
   if(dist(player,b)>28)return;
   const dark=state.night;
   if(dark&&stop?.pose!=='sit'||!dark&&stop?.night){stop=null;route=[];wait=0}
   if(!stop&&wait<=0){
     const work=!dark&&!plan(h,b).reason;
     const toSite=work&&++round%2===1;
     const site=toSite&&station(b,h.job);
     const p=site?beside(site,1.12,round):beside(b,toSite?3.35:b.type==='tent'?1.06:2.03,round);
     if(p){
       stop={...p,look:site||b,pose:!work?'sit':!toSite?'search':['mend','fletch'].includes(h.job)?'hammer':site?'farm':'search',night:dark};
       route=path(p);wait=dark?6:toSite?4.3:2.4
     }else wait=2
   }
   if(route.length&&walk(dt,1.16,stop&&round%2===0))return;
   wait-=dt;
   if(wait<=0||stop&&dist(stop,actor)>.25)stop=null;
   restAt(dt,stop?.look||b,stop?.pose)
 }
 function tick(dt){
   const h=record();
   if(!actor||!h||state.room||state.ruin.cave)return;
   if(state.buildings.length)visit(dt,h);
   if(h.home&&now()-h.last>=.04)sync(true);
   const d=dist(actor,player);
   if(!h.joined){if(d<7)restAt(dt,player,'sit');return}
   const b=building(h.home);
   if(b&&dist(player,b)>28)return;
   if(pending===actor){restAt(dt,player);return}
   // The player may have recovered at a distant anchor, moved a tent or
   // built over Ren's previous foot position. Rejoin from clear ground.
   const anchor=b||player;
   if(dist(actor,anchor)>30||!walkable(actor.x,actor.y)){
     const p=beside(anchor,2.15,3)||beside(anchor,3.1,5);
     if(p){Object.assign(actor,p);resetRoute()}
     return
   }
   if(b)return routine(h,b,dt);
   if(d<1.64||d<1.88&&!actor.moving){route=[];restAt(dt,player);return}
   planIn-=dt;
   if(planIn<=0&&(!route.length||!following||dist(player,following)>.38)){
     following={x:player.x,y:player.y};
     route=path(following);planIn=route.length?.34:.9
   }
   if(!walk(dt,d<2.2?1.48:d<4?3.25:4.35))restAt(dt,player)
 }
 function actors(){
   if(!actor||state.room||state.ruin.cave||Math.abs(actor.x-player.x)>32||Math.abs(actor.y-player.y)>32)return [];
   return joined()||state.seen[keyAt(Math.floor(actor.x),Math.floor(actor.y))]?[actor]:[]
 }
 function draw(o){
   drawHuman(o,'carpenter',o.x,o.y);
   if(joined()||dist(o,player)<1.5)return;
   // A tiny bobbing conversation mark above Ren's lowered head.
   const p=screen(o.x,o.y),x=Math.round(p.x),y=Math.round(p.y)-35+Math.round(Math.sin(visualTime*2));
   box2(ctx,x-8,y-4,17,8,'#151b2c');box2(ctx,x-6,y-5,13,10,'#151b2c');
   for(const u of [-4,0,4])box2(ctx,x+u-1,y-1,2,2,'#f8d397');
   box2(ctx,x-2,y+4,4,2,'#151b2c');box2(ctx,x-2,y+6,2,1,'#151b2c')
 }
 const style=document.createElement('style');
 style.textContent=`
 .ren-card{display:flex;align-items:center;gap:14px;border-bottom:1px solid #bba06b66;padding:0 0 11px;margin-bottom:12px}
 .ren-card img{width:76px;height:81px;object-fit:contain;filter:drop-shadow(0 3px 6px #05081788)}
 .ren-card small{font-size:10px;letter-spacing:1.6px;color:#dcb77c}
 .ren .ren-card p{font:italic 16px/1.35 Georgia;margin:4px 0;color:#f5e1bc}
 .ren .note{font-size:13px;line-height:1.45;margin:.6em 0;color:#bdcbd5}
 .ren-order{padding:12px;background:#101b2d;border-left:2px solid #caaa6d;font-size:13px}
 .ren-order strong{font:17px Georgia;color:#efcd8e}
 .ren-order div{height:4px;background:#334052;margin:9px 0}
 .ren-order i{display:block;height:100%;background:#d8b877}
 .ren-log{display:flex;gap:6px;justify-content:space-between;padding:8px 0;color:#b7c7d3;font:12px system-ui;border-bottom:1px solid #96825444}
 .ren-log b{color:#d5ca9a}
 .ren-jobs{display:grid;grid-template-columns:1fr 1fr;gap:6px}.ren-jobs button{min-height:42px}.ren-jobs .primary:disabled{opacity:1}
 .ren h3{font:18px Georgia;color:#e8c68c;margin:16px 0 6px}
 `;
 document.head.append(style);
 return {init,joined,tick,sync,actors,draw,targets:actors,interact,manage,button,recruit,settle,recall,change,feed,stock}
})();
