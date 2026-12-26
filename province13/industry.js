/* The Strange Province · the hearth ledger.
   One inventory per shrine. A worker only taxes wages & inputs on delivery.
   Half-hour simulation steps are absolute world times, never real-time timers. */
'use strict';
const Industry=(()=>{
 const clock=()=>state.day*24+state.hour;
 const by=id=>typeof id==='object'?id:Town.by(id);
 const ready=(b,time=clock())=>!!b&&!(b.progressUntil>time+.00001);
 const level=b=>b?.level||1;
 const tiers=['Wayside camp','Homestead','Hamlet','Village','Township','Clan estate'];
 const caps=[2,5,10,20,40,75];
 const titles={hearth13:'Hearth Shrine',house13:'Worker house',depot13:'Storehouse',wheat13:'Wheat field',mill13:'Mill',oven13:'Bakery',market13:'Market',lodge13:'Woodcutter’s lodge',saw13:'Sawpit',joinery13:'Carpenter'};
 const work={
  wheat13:['Harvest','wheat','foraging',6,'Fallow ground needs six hours between harvests.'],
  mill13:['Mill grain','flour','carpentry',1,'Four wheat yield a batch of flour for the oven.'],
  oven13:['Bake','bread','carpentry',1,'The retained heat of the clay oven bakes a batch from three flour.'],
  market13:['Sell surplus','bread','trading',1,'Keep loaves for the household. The first six loaves each day fetch a premium.'],
  lodge13:['Haul logs','cedarlog','woodcutting',5,'Cut in rotation. Allow five hours between loads.'],
  saw13:['Saw log','timber','carpentry',1,'Split a cedar log into straight timbers.'],
  joinery13:['Fit joints','boards','carpentry',1,'Cut boards for construction and new tools.']
 };
 const chains={bread:['market13','oven13','mill13','wheat13'],timber:['joinery13','saw13','lodge13']};
 const policies={bread:'Bread route',timber:'Timber route',fixed:'One station',rest:'Off duty'};
 const knowledge={
  masonry:['Dry stone','Lay stone walls around the estate.',1,{stone:2,gold:5}],
  furrows:['Raised beds','Each harvest brings in two more wheat.',1,{wheat:2,timber:1,gold:6}],
  yeast:['Mother dough','An extra loaf per batch, even in poor weather.',1,{bread:2,flour:1,gold:8}],
  charter:['Market charter','Four more customers every day and +1g per loaf.',2,{bread:3,cloth:1,gold:20}],
  joinery:['Split bamboo','Make eight arrows from boards. Extra timber per log.',2,{timber:3,iron:1,gold:12}],
  looms:['Frame loom','Learn the expedition pack pattern.',2,{cloth:3,iron:1,gold:14}],
  water:['Vanished aqueduct','A lost sluice drawing doubles flour from every milling.',2,{plans:1,stone:2,gold:24},{flour:8,iron:3,stone:6,gold:80}],
  courier:['Post riders','Double the number of loaves that can be sold each day.',4,{boards:5,bread:8,gold:65}],
  ferries:['River barges','Sale tolls are waived at every stall in this settlement.',5,{mechanism:1,iron:3,gold:120},{boards:10,iron:12,gold:240}],
  steward:['Rice stipends','Pay the same wage for six deliveries instead of four.',6,{plans:1,bread:6,cloth:4,gold:160},{boards:16,cloth:8,gold:290}],
  cams:['Toothed wheel','A salvaged drive doubles the carpenter’s output.',3,{mechanism:1,boards:2,gold:30},{boards:6,iron:6,gold:120}]
 };
 function ledger(h){
   h.store??={};
   return h.ward??={people:[],last:Math.floor(clock()*2+.00001),tech:{},days:[],events:[],reserve:1,limit:12}
 }
 const people=h=>h?.ward?.people||[];
 const meals=['bread','rice','ration','stew'];
 const foodCount=h=>meals.reduce((a,id)=>a+(h.store[id]||0),0);
 const canFeed=()=>meals.some(k=>freeCount(k)>0);
 function shortage(h){
   const members=people(h);
   if(members.length>limit(h))return 'Pitch a tent or add a house for the crew.';
   const due=members.filter(p=>p.mode!=='rest'&&!p.credit);
   if(!due.length)return '';
   const missing=[];
   const count=due.length-foodCount(h),cost=due.reduce((sum,p)=>sum+p.wage,0);
   if(count>0)missing.push(count+' more meal'+(count>1?'s':'')+' in stock');
   if(state.gold<cost)missing.push(money(cost-state.gold)+' more for wages');
   return missing.length?'Next pay · '+missing.join(' and '):''
 }
 const has=(h,key)=>!!h?.ward?.tech?.[key];
 const hasResident=id=>Town.hubs().some(h=>people(h).some(p=>p.id===id));
 const sites=(h,t=clock())=>state.buildings.filter(b=>b.shrineId===h.id&&ready(b,t));
 function beds(h,t=clock()){
   let n=0;
   for(const b of state.buildings){
     if(!ready(b,t))continue;
     if(b.type==='house13'&&b.shrineId===h.id)n+=2*level(b);
     if(['tent','deed','cabin'].includes(b.type)&&dist(h,b)<=Town.radius(h))n++
   }
   return n
 }
 const limit=(h,t=clock())=>Math.min(caps[level(h)-1],beds(h,t));
 const capacity=(h,t=clock())=>100+20*(level(h)-1)+sites(h,t).reduce((a,b)=>a+(b.type==='depot13'?140*level(b):0),0);
 function init(){for(const h of Town.hubs())ledger(h);sync()}
 function entry(h,t){
   const a=ledger(h).days,d=Math.floor(t/24);
   if(a[0]?.day!==d){
     a.unshift({day:d,made:{},used:{},income:0,sold:0,pay:0,fees:0});if(a.length>7)a.pop()
   }
   return a[0]
 }
 const sign=n=>n>0?'+'+n:String(n);
 const labels={wheat:'wheat',bread:'bread',flour:'flour',cedarlog:'cedar log',timber:'timber',boards:'boards',ration:'parcel',stew:'stew',rice:'rice'};
 const goods=o=>Object.entries(o).map(([id,n])=>n+(id==='gold'?'g':' '+(labels[id]||ITEMS[id]?.name?.toLowerCase()||id)+(n>1&&['cedarlog','ration'].includes(id)?'s':''))).join(' · ');
 function log(h,t,str){
   const a=ledger(h).events;
   a.unshift({day:Math.floor(t/24),hour:t%24,str});if(a.length>10)a.pop()
 }
 function demand(h,t){
   const shops=sites(h,t).filter(o=>o.type==='market13');
   return shops.length?8+Math.min(8,2*(shops.length-1))+Math.max(...shops.map(level))*4+(has(h,'charter')?4:0):0
 }
 function box(h,b,t,p){
   const l=level(b),k=b.type,s=h.store,w=ledger(h),need={},give={};
   let reason='',sale=0,income=0,fee=0,pay=0,food;
   if(!ready(b,t))reason='Building in progress';
   if((b.cooldown||0)>t+.00001)reason='Ready in '+(Math.ceil((b.cooldown-t)*10)/10)+' h';
   if(b.closed&&p)reason='Work paused';
   const bonus=+(p?.job===k);
   if(k==='wheat13')give.wheat=4+(l-1)*2+(has(h,'furrows')?2:0)+bonus;
   if(k==='mill13'){need.wheat=4;give.flour=(2+l+bonus)*(has(h,'water')?2:1)}
   if(k==='oven13'){need.flour=3;give.bread=4+l+bonus+(has(h,'yeast')?1:0)}
   if(k==='lodge13')give.cedarlog=l+bonus;
   if(k==='saw13'){need.cedarlog=1;give.timber=1+l+bonus+Number(has(h,'joinery'))}
   if(k==='joinery13'){need.timber=2;give.boards=(1+l+bonus)*(has(h,'cams')?2:1)}
   if(p&&!p.credit){
     pay=p.wage;
     food=meals.find(x=>s[x]);
     if(food)need[food]=(need[food]||0)+1
   }
   if(k==='market13'){
     const sold=entry(h,t).sold,d=demand(h,t);
     const hold=p&&w.reserve>0?Math.max(w.reserve,people(h).filter(o=>o.mode!=='rest').length):w.reserve;
     sale=Math.max(0,Math.min(d-sold,3+l,(s.bread||0)-hold-(need.bread||0)));
     const top=Math.min(sale,Math.max(0,6-sold));
     income=(3+Number(has(h,'charter'))+bonus)*sale+top;fee=sale&&!has(h,'ferries')?1:0;
     if(!sale)reason=reason||(sold>=d?'Sold out for today':'Need bread above the reserve');
     if(sale)need.bread=(need.bread||0)+sale
   }
   if(p&&k==='oven13'&&(s.bread||0)>=w.limit)reason='Loaf target reached';
   if(p&&k==='wheat13'&&(s.wheat||0)>=16)reason='16 wheat in reserve';
   if(p&&k==='lodge13'&&(s.cedarlog||0)>=6)reason='6 logs in reserve';
   if(p&&k==='saw13'&&(s.timber||0)>=24)reason='24 timber in reserve';
   if(p&&k==='joinery13'&&(s.boards||0)>=12)reason='12 boards in reserve';
   if(p&&k==='mill13'&&(s.flour||0)>=12)reason='12 flour in reserve';
   if(p&&!p.credit&&!food)reason=reason||'Leave a ration, rice or bread';
   if(state.gold<pay)reason=reason||'Need '+pay+'g for wages';
   for(const [id,n] of Object.entries(need))if((s[id]||0)<n)reason=reason||'Store '+goods({[id]:n});
   if(!reason&&weightOf(s)+weightOf(give)-weightOf(need)>capacity(h,t)+.001&&weightOf(give)>weightOf(need))reason='Free space in the store';
   return {need,give,pay,fee,income,sale,reason}
 }
 function deliver(h,b,t,p=null){
   const q=box(h,b,t,p);if(q.reason)return false;
   const e=entry(h,t),k=b.type;
   for(const [id,n] of Object.entries(q.need)){addItem(h.store,id,-n);addItem(e.used,id,n)}
   for(const [id,n] of Object.entries(q.give)){addItem(h.store,id,n);addItem(e.made,id,n)}
   state.gold+=q.income-q.fee-q.pay;state.stats.totalGold+=q.income;
   e.sold+=q.sale;e.income+=q.income;e.pay+=q.pay;e.fees+=q.fee;
   b.lastJob=t;b.cooldown=t+work[k][3];b.runs=(b.runs||0)+1;
   if(p){
     p.credit=(p.credit||(has(h,'steward')?6:4))-1;p.jobs++;p.morale=Math.min(100,p.morale+3);
     const trip=ledger(h).trip;
     if(trip){trip.sales+=q.sale;trip.net+=q.income-q.fee-q.pay;trip.jobs++}
   }
   if(q.sale){h.lastSale=t;h.lastStall=b.id}
   const what=q.sale?q.sale+' sold · '+money(q.income-q.fee)+' net of toll':goods(q.give);
   log(h,t,(p?.name||'You')+' · '+what+(q.pay?' · −'+q.pay+'g wages':''));
   return what
 }
 function choose(h,p,buildings,t){
   const mode=p.mode==='fixed'?[by(p.fixed)?.type]:chains[p.mode]||[];
   let reason='';
   for(const kind of mode){
     for(const b of buildings){
       if(!kind||kind!==b.type||(p.mode==='fixed'&&b.id!==p.fixed))continue;
       if(p.mode==='timber'&&kind==='joinery13'&&(h.store.timber||0)<6)continue;
       const why=box(h,b,t,p).reason;
       if(!why)return {b};
       reason=why
     }
   }
   return {reason:reason||'Build a workplace'}
 }
 function step(h,t){
   const list=sites(h,t),quota=limit(h,t);
   for(const [i,p] of people(h).entries()){
     if(p.mode==='rest'||i>=quota||t%24<6||t%24>=20){
       p.station=null;p.activity=i>=quota?'Needs housing':p.mode==='rest'?'Off duty':'Asleep';continue
     }
     // Keep each task until delivered, so stock arrivals do not steal work already done.
     const prior=p.progress>0&&list.find(b=>b.id===p.order);
     const {b,reason}=prior&&!box(h,prior,t,p).reason?{b:prior}:choose(h,p,list,t);
     if(!b){
       p.station=null;p.activity=reason;
       if(reason.includes('ration')||reason.includes('wages'))p.morale=Math.max(0,p.morale-1);
       continue
     }
     if(p.order!==b.id){p.order=b.id;p.progress=0}
     p.station=b.id;
     p.activity=work[b.type][0];
     const road=list.some(o=>o.type==='path13'&&dist(o,b)<=3.1);
     const speed=(road?1.18:1)*(p.jobs>=12?1.24:p.jobs>=4?1.14:1)*(p.morale<30?.8:1);
     p.progress+=.5*speed+(p.savedTime||0);p.savedTime=0;
     if(p.progress>=2-.00001){
       if(deliver(h,b,t,p)){p.savedTime=Math.max(0,p.progress-2);p.progress=0;p.activity='Returning goods'}
     }
   }
 }
 function sync(){
   const now=Math.floor(clock()*2+.00001);
   if(now===lastStep&&lastState===state)return;
   lastStep=now;lastState=state;
   const active=[];let first=now;
   for(const h of Town.hubs()){
     const w=ledger(h);
     if(!w.people.length){w.last=now;continue}
     const away=typeof player!=='undefined'&&(state.ruin?.cave||!state.room&&dist(player,h)>Town.radius(h)+4);
     if(away)w.trip??={sales:0,net:0,jobs:0};
     active.push([h,w]);first=Math.min(first,w.last)
   }
   // Each half-hour belongs to every holding before the next starts. This
   // preserves the order of claims on a shared purse across long rests.
   for(let tick=first+1;tick<=now;tick++)for(const [h,w] of active){
     if(w.last<tick&&ready(h,tick/2))step(h,tick/2)
   }
   for(const [h,w] of active){
     w.last=now;
     if(w.trip&&typeof player!=='undefined'&&!state.ruin?.cave&&!state.room&&dist(player,h)<=Town.radius(h)){
       if(w.trip.jobs&&w.trip.sales>0&&booted&&!paused){
         const report=h.name+' · '+w.trip.sales+' sold · '+sign(w.trip.net)+'g while away';
         log(h,clock(),report);if(!state.skirmish)toast(report)
       }
       delete w.trip
     }
   }
 }
 let lastStep=-1,lastState;
 function recruit(person,shrineId){
   sync();
   const h=by(shrineId);
   if(!person?.id)return 'Ask their name first.';
   if(hasResident(person.id))return 'Already recruited.';
   if(!h||!ready(h)||h.type!=='hearth13')return 'Establish a Hearth Shrine first.';
   if(people(h).length>=limit(h))return beds(h)>=caps[level(h)-1]?'Expand your shrine to welcome another resident.':'Pitch a tent or build a house near your shrine.';
   const p={...person,wage:Math.max(1,Math.round(person.wage||2)),mode:chains.timber.includes(person.job)?'timber':'bread',
      credit:0,morale:65,jobs:0,progress:0,station:null,activity:'Settling in'};
   ledger(h).people.push(p);
   log(h,clock(),person.name+' joined the '+policies[p.mode].toLowerCase());
   save();return ''
 }

 const growth=[null,{gold:12,timber:2,stone:1},{gold:42,timber:4,stone:3,iron:1},
  {gold:95,boards:5,stone:6,iron:3},{gold:210,boards:9,stone:12,iron:6},{gold:440,boards:18,stone:25,iron:10}];
 const esc=s=>escapeHtml(s);
 const canAct=h=>!!h&&ready(h)&&!state.skirmish&&Town.here()?.id===h.id;
 const costLine=(h,c)=>Object.entries(c).map(([id,n])=>{
   const have=id==='gold'?state.gold:Town.total(id,h);
   return '<span class="'+(have>=n?'ok':'lack')+'">'+have+'/'+n+(id==='gold'?'g':' '+ITEMS[id].name.toLowerCase())+'</span>'
 }).join(' · ');
 function grade(h,b){
   const k=b.type,l=level(b);
   if(k==='hearth13'){
     if(!growth[l])return;
     let locked=Town.expandable(h)?'':'Holdings too close to another shrine.';
     const next={...h,level:l+1};
     return {title:tiers[l],cost:growth[l],locked,effect:Town.radius(next)+'-tile radius · '+caps[l]+' residents'+(l===1?' · carpenter and new studies':'')}
   }
   if(!titles[k]||l>=3)return;
   const base={wheat13:'Two extra wheat',mill13:'One extra flour',oven13:'One more loaf',lodge13:'An extra log',
       saw13:'An extra timber',joinery13:'An extra board',market13:'Four more customers per day at the best stall, +1 loaf per sale',
       house13:'Room for two more residents',depot13:'Another 140 kg of dry storage'};
   return {title:'Level '+(l+1),cost:l===1?{gold:10,timber:1,stone:1}:{gold:28,boards:2,iron:1},
     locked:l===2&&level(h)<2?'Raise your shrine to Homestead.':'',effect:base[k]}
 }
 function hubsFor(b){
   if(!b)return null;
   return b.type==='hearth13'?b:by(b.shrineId)
 }
 function button(){
   const h=Town.here()||Town.hubs()[0];
   if(!h)return '';
   return '<button class="wide" onclick="Industry.open(\''+String(h.id).replace(/[^a-zA-Z0-9_.:-]/g,'')+'\')">Hearth · '+esc(h.name||'My settlement')+'</button>'
 }
 const icon=id=>'<img class="i13item" src="'+itemIcon(id)+'" alt="">';
 const row=(...cells)=>'<div class="i13row">'+cells.join('')+'</div>';
 const sub=text=>'<p class="i13note">'+text+'</p>';
 const capText=text=>'<h3 class="i13title">'+text+'</h3>';
 const btn=(caption,action,value='',ok=true,on=false)=>'<button data-ledger="'+action+'" data-choice="'+esc(value)+'"'+(ok?'':' disabled')+(on?' class="primary"':'')+'>'+caption+'</button>';
 const art=k=>'<span class="i13art">'+Town.art(k)+'</span>';
 const cell=(name,info,icon='',action='')=>'<div class="i13cell">'+icon+'<div class="i13fill"><b>'+name+'</b><small>'+info+'</small></div>'+action+'</div>';
 const card=(title,body)=>'<section class="i13paper"><b>'+title+'</b>'+body+'</section>';
 const pages={home:'Hearth',store:'Stock',hands:'People',tech:'Study',finances:'Ledger'};
 function line(h){
   const s=h.store;
   return '<div class="i13goods">'+['wheat','flour','bread','timber','boards'].map(id=>'<span title="'+esc(ITEMS[id].name)+'">'+icon(id)+' '+(s[id]||0)+'</span>').join('')+'</div>'
 }
 function ladder(h,b){
   const g=grade(h,b),main=b===h;
   if(!g)return sub(main?'The shrine has reached the highest rank.':'Fully upgraded.');
   return card((main?'Expand to ':'Upgrade to ')+g.title,
    sub(g.effect)+sub(costLine(h,g.cost))+(g.locked?sub(g.locked):'')+
    row(btn((main?'Expand shrine':'Upgrade')+' · 1h','upgrade',b.id,canAct(h)&&!g.locked&&Town.can(g.cost,h)),btn('Supplies','supply','',canAct(h))))
 }
 function clockRow(h){
   const open=canAct(h),hungry=state.food<25||state.energy<25;
   let tip='';
   if(people(h).length){
     if(state.hour<6||state.hour>=20)tip='The crew is asleep. Rest in your tent until work resumes at 06:00.';
     else if(state.hour>18)tip='Work stops at 20:00. Rest until dawn for a full shift.';
     else tip='Work continues until 20:00, even while you travel.'
   }
   return (tip?sub(tip):'')+cell('Day '+state.day+' · '+clockLabel(),'Food '+Math.round(state.food)+'% · Energy '+Math.round(state.energy)+'%','',
    row(btn('Wait 2h','wait',2,open),btn('8h','wait',8,open&&!hungry)))+
    (open&&hungry?sub('Eat and rest before a longer wait.'):'')
 }
 function homepage(h){
   const a=sites(h),e=entry(h,clock()),n=people(h).length;
   let body=cell(tiers[level(h)-1],'Radius '+Town.radius(h)+' · '+n+'/'+limit(h)+' residents · '+money(state.gold),art(h.type),btn('Build','build','',canAct(h),true));
   body+=line(h)+clockRow(h);
   const orders=a.filter(b=>work[b.type]),loaf=chains.bread.slice().reverse();
   const missing=loaf.find(k=>!orders.some(o=>o.type===k));
   const guide=missing?'Add a '+titles[missing].toLowerCase()+' to complete the bread route.':'Select a workshop to run it. The market sells above your reserve.';
   body+=sub(guide+(n?'':' One person can tend a whole route.'));
   if(n){
     const warn=shortage(h);
     if(warn)body+=sub('<span class="lack">'+warn+'</span>');
     body+=row(btn(warn?'Check crew':'Work orders · '+n,'hands','',true,!!warn),
       btn(sign(e.income-e.fees-e.pay)+'g today','finances'))
   }
   body+=row(btn('Order supplies','supply','',canAct(h)),btn('Manage shrine','manage',h.id,canAct(h)));
   if(orders.length){
     for(const [k,route] of Object.entries(chains)){
       const list=route.slice().reverse();
       const matches=orders.filter(b=>list.includes(b.type)).sort((a,b)=>list.indexOf(b.type)-list.indexOf(a.type));
       if(!matches.length)continue;
       body+=capText(policies[k]);
       for(const b of matches){
         const q=box(h,b,clock()),tag=q.reason|| (q.sale?'Sell '+q.sale+' · '+money(q.income-q.fee):goods(q.give));
         body+=cell(titles[b.type]+' · '+level(b),esc(tag),art(b.type),btn('Open','station',b.id))
       }
     }
   }
   const other=a.filter(b=>b.type==='house13'||b.type==='depot13');
   if(other.length)body+=capText('Household')+other.map(b=>cell(titles[b.type],'Level '+level(b),art(b.type),btn('Open','station',b.id))).join('');
   if(a.some(o=>o.type==='path13'))body+=sub('A path within three tiles speeds nearby workers.');
   return body+capText('Shrine grounds')+ladder(h,h)
 }
 function station(h,b){
   let body=cell(titles[b.type],'Level '+level(b)+' · '+money(state.gold),art(b.type),btn('Manage','manage',b.id,canAct(h)));
   const k=b.type,d=work[k];
   if(d){
     const q=box(h,b,clock()),extra=people(h).filter(p=>p.station===b.id||p.mode==='fixed'&&p.fixed===b.id);
     const readyFor=canAct(h)&&!q.reason;
     body+=line(h);
     const costs=goods(q.need),effect=q.sale?'Receive '+money(q.income)+(q.fee?' less 1g toll':' toll-free'):goods(q.give);
     const label=k==='market13'?'Market · '+entry(h,clock()).sold+'/'+demand(h,clock())+' today':(costs?costs+' → ':'')+effect;
     body+=card(label,sub(d[4])+sub(q.reason|| (q.sale?effect:'Goods go to the shared store.'))+
       row(btn(d[0]+' · 1h','run',b.id,readyFor,true),btn('Wait 2h','wait','',canAct(h))));
     body+=sub((extra.length?'Assigned · '+extra.map(p=>esc(p.name)).join(', '):'Any resident can work here.')+' Completed '+(b.runs||0)+' times.');
     body+=row(btn('Assign','hands'),btn(b.closed?'Resume workers':'Pause workers','pause',b.id,canAct(h)));
     if(k==='market13'||k==='oven13')body+=stockPolicy(h);
     const next={wheat13:'mill13',mill13:'oven13',oven13:'market13',lodge13:'saw13',saw13:'joinery13'}[k];
     const link=sites(h).find(o=>o.type===next);
     if(next)body+=row(link?btn('Next · '+titles[next],'station',link.id):btn('Build '+titles[next].toLowerCase(),'build','',canAct(h)&&!(next==='joinery13'&&level(h)===1)));
   }else if(k==='depot13'){
     body+=sub('Holds '+(140*level(b))+' kg. Everyone draws from the same store.')+row(btn('Inventory · '+kg(weightOf(h.store))+' / '+kg(capacity(h)),'store','',true,true));
   }else if(k==='house13'){
     body+=sub(2*level(b)+' beds · '+people(h).length+' residents in '+beds(h)+(beds(h)===1?' bed':' beds')+' across the settlement.')+row(btn('Household','hands','',true,true));
   }
   return body+ladder(h,b)
 }
 function stockPolicy(h){
   const w=ledger(h);
   return cell('Keep '+w.reserve+' bread','Workers also keep one meal per hand unless set to zero.','',row(btn('−','reserve',-1,canAct(h)&&w.reserve>0),btn('+','reserve',1,canAct(h)&&w.reserve<w.limit-1)))+
      cell('Target '+w.limit+' bread','Bakers stop at this stock.','',row(btn('−','target',-2,canAct(h)&&w.limit>w.reserve+2),btn('+','target',2,canAct(h)&&w.limit<50)))
 }
 function storage(h){
   const active=canAct(h);
   let body=card(kg(weightOf(h.store))+' / '+kg(capacity(h)),sub('A shrine store serves every workshop. Deposited supplies are available for crafting and building nearby.')+
      row(btn('Order supplies','supply','',active),btn('Store materials','bulk','',active)));
   body+=capText('Store goods')+sub('Backpack · '+kg(loadKg())+' / '+kg(cap()));
   const both=(bag,to)=>{
     const ids=ordered(bag).filter(id=>bag[id]>0&&ITEMS[id]&&(!to||freeCount(id)>0&&id!=='relic'));
     return ids.map(id=>{
       const n=to?freeCount(id):bag[id],label=to?'Store':'Take';
       const toFit=Math.floor(((to?capacity(h)-weightOf(h.store):cap()-loadKg())+.00001)/itemWeight(id));
       const fit=Math.min(n,toFit);
       return cell(esc(ITEMS[id].name)+' ×'+n,kg(n*itemWeight(id)),icon(id),row(btn(label,to?'drop':'take',id,active&&fit>0),fit>1?btn('×'+fit,to?'drops':'takes',id,active):''))
     }).join('')||sub('Nothing transferable here.')
   };
   body+=both(state.bag,true)+capText('Take from the store')+both(h.store,false);
   return body+stockPolicy(h)
 }
 function roster(h){
   const a=sites(h).filter(o=>work[o.type]),n=people(h).length;
   let body=card(n+(n===1?' worker':' workers')+' · '+beds(h)+(beds(h)===1?' bed':' beds')+' · tier limit '+caps[level(h)-1],
     sub('A tent adds one bed, a house adds two. Day shift 06:00–20:00. '+(has(h,'steward')?'Six':'Four')+' jobs cost one meal from this store and wages from your purse, paid on the first delivery.')+
     sub('Stored meals · '+foodCount(h)+' · Purse '+money(state.gold))+
     (shortage(h)?sub('<span class="lack">'+shortage(h)+'</span>'):'')+
     clockRow(h)+row(btn('Store food','store'),btn('Add a meal','feed','',canAct(h)&&canFeed())));
   if(!n)body+=sub('Look for a baker by the old road. Help with his funeral, then offer him a bed.');
   for(const p of people(h)){
     const face=p.portrait?'<img class="i13face" src="'+esc(p.portrait)+'" alt="">':'';
     body+=capText(esc(p.name)+' · '+money(p.wage)+' / '+(has(h,'steward')?'6':'4')+' jobs')+cell(esc(p.activity||'Waiting'),(titles[p.job]||'Helper')+' · '+p.jobs+' jobs · '+p.morale+' morale',face);
     body+=sub((p.bio?esc(p.bio)+' ':'')+'Speciality adds one extra unit. '+(p.credit?p.credit+' jobs already paid.':'Next delivery needs wages and a meal.'));
     const mode=p.mode;
     body+=row(...['bread','timber','rest'].map(key=>btn(policies[key],key,p.id,canAct(h),key===mode)));
     if(mode!=='fixed')body+=sub(mode==='rest'?'No work, food or wages.':mode==='bread'?'Sell surplus, bake, mill or harvest as needed.':'Make boards above four timber, saw logs or send a cutting crew.');
     body+='<label class="i13post">Assign a single station<select aria-label="Assign '+esc(p.name)+'" data-person="'+esc(p.id)+'" '+(canAct(h)?'':'disabled')+'><option value="">Choose workplace…</option>'+
       a.map((b,i)=>'<option value="'+esc(b.id)+'" '+(mode==='fixed'&&p.fixed===b.id?'selected':'')+'>'+titles[b.type]+' · '+Math.floor(b.x)+', '+Math.floor(b.y)+'</option>').join('')+'</select></label>';
   }
   return body
 }
 function study(h){
   let body=sub('Use your pack and settlement store. Discoveries belong to this shrine. Rare plans and devices can be replaced with costly experiments.');
   const ids=Object.keys(knowledge).sort((a,b)=>Number(has(h,a))-Number(has(h,b)));
   for(const k of ids){
     const [name,effect,tier,cost,alt]=knowledge[k];
     const item=Object.keys(cost)[0];
     if(has(h,k)){body+=cell(name,'Learned · '+effect,icon(item));continue}
     const lock=level(h)<tier;
     body+=capText(name)+cell(lock?'Requires '+tiers[tier-1]:'Available',effect,icon(item));
     if(!lock){
       body+=sub(costLine(h,cost))+row(btn('Research · 1h','research',k,canAct(h)&&Town.can(cost,h),true));
       if(alt)body+=sub(costLine(h,alt))+row(btn('Experiment · 1h','experiment',k,canAct(h)&&Town.can(alt,h)));
     }
   }
   return body
 }
 function finances(h){
   const w=ledger(h),e=entry(h,clock());
   let body=card('Day '+e.day+' · '+money(state.gold)+' in purse',
      sub((has(h,'ferries')?'No tolls apply.':'Each sale pays 1g in tolls.')+' The first six loaves bring in 4g each, then 3g each. Specialists and a charter earn a premium.')+
      sub('Cash flow covers market sales, wages and tolls. Construction and research are separate investments.'));
   for(const d of w.days){
     const net=d.income-d.pay-d.fees;
     body+=capText('Day '+d.day+' · '+sign(net)+'g')+sub('Sold '+d.sold+' loaves · '+money(d.income)+' in · '+money(d.pay)+' wages · '+money(d.fees)+' tolls');
     if(Object.keys(d.made).length)body+=sub('Produced · '+goods(d.made));
     if(Object.keys(d.used).length)body+=sub('Used or sold · '+goods(d.used))
   }
   body+=capText('Recent work')+w.events.map(q=>sub('Day '+q.day+' · '+clockLabel(q.hour)+'  '+esc(q.str))).join('');
   return body
 }

 const views={home:homepage,station,store:storage,hands:roster,tech:study,finances};
 let current=null;
 function tab(id,section='home',stationId=null,retain=false){
   if(state.skirmish||!booted||paused)return;
   sync();
   const h=by(id),b=stationId&&by(stationId);
   if(!h||h.type!=='hearth13'||!ready(h)||!views[section])return;
   if(section==='station'&&(!b||!titles[b.type]||!ready(b)||b.shrineId!==h.id))section='home';
   ledger(h);
   const pos=retain?$('panelBody').scrollTop:0;
   current={id:h.id,section,bId:b?.id};
   const nav='<nav>'+Object.entries(pages).map(([k,v])=>btn(v,k,'',true,k===section)).join('')+'</nav>';
   const title=h.name||'My settlement';
   let html='<div class="i13">'+nav;
   if(!canAct(h))html+=sub('Away from home · Return to the shrine grounds to make changes.');
   html+=views[section](h,b)+'</div>';
   panel(title,'Settlement · '+(pages[section]||titles[b?.type]||'Work'),html,'industry');
   $('panelBody').scrollTop=pos
 }
 function open(id){
   const b=by(id),h=hubsFor(b);
   if(!b||!h||!ready(h))return;
   if(!ready(b)||!titles[b.type])return Town.manage(b.id);
   sfx('click');tab(h.id,h===b?'home':'station',b.id)
 }
 function transfer(h,id,to,all){
   if(!ITEMS[id]||id==='coin')return 0;
   const n=to?(id==='relic'?0:freeCount(id)):(h.store[id]||0);
   if(!n)return 0;
   const room=to?capacity(h)-weightOf(h.store):cap()-loadKg();
   const moved=Math.max(0,Math.min(n,all?n:1,Math.floor((room+.00001)/itemWeight(id))));
   if(!moved)return 0;
   addItem(to?state.bag:h.store,id,-moved);addItem(to?h.store:state.bag,id,moved);return moved
 }
 function assign(p,mode,fixed=null){
   if(p.mode===mode&&p.fixed===fixed)return;
   p.mode=mode;p.fixed=fixed;p.progress=0;p.station=fixed;p.savedTime=0;p.activity=mode==='rest'?'Off duty':'New orders'
 }
 function decide(k,val,who){
   if(panelType!=='industry'||!current||state.skirmish)return;
   const {id,section,bId}=current,h=by(id);
   if(!h||!ready(h))return;
   sync();const w=ledger(h);
   if(pages[k]){sfx('click');return tab(id,k)}
   if(k==='station')return tab(id,k,val);
   if(!canAct(h))return toast('Visit your shrine to make changes.',true);
   const b=bId?by(bId):null;
   const okStation=b&&ready(b)&&b.shrineId===h.id&&work[b.type];
   if(k==='build')return Town.page(h.id,b&&chains.timber.includes(b.type)?'timber':'bread');
   if(k==='supply')return Town.supplies(h.id);
   if(k==='manage'&&(val===h.id||b?.id===val))return Town.manage(val);
   let cue='click',msg='';
   if(k==='upgrade'){
     const target=val===h.id?h:b;
     if(!target||!ready(target)||target.id!==val)return;
     const g=grade(h,target);if(!g||g.locked||!Town.pay(g.cost,h))return;
     target.level=level(target)+1;Town.invalidate();
     log(h,clock(),titles[target.type]+' · '+g.title);
     msg=titles[target.type]+' · '+g.title;cue='build';
     advanceHours(1);practise('carpentry')
   }else if(k==='research'||k==='experiment'){
     const r=knowledge[val],price=r?.[k==='research'?3:4];
     if(!price||has(h,val)||level(h)<r[2]||!Town.pay(price,h))return;
     w.tech[val]=true;
     msg='Learned · '+r[0];cue='unlock';
     note(h.name+' · '+msg+'. '+r[1]);log(h,clock(),msg);advanceHours(1)
   }else if(k==='run'&&okStation&&b.id===val){
     const out=deliver(h,b,clock());if(!out)return;
     msg=out;cue=b.type==='market13'?'coin':'build';
     practise(work[b.type][2]);advanceHours(1)
   }else if(k==='wait'){
     const last=state.gold,hours=val==='8'?8:2;
     if(hours===8&&(state.food<25||state.energy<25))return;
     advanceHours(hours);
     msg=clockLabel()+' · '+sign(state.gold-last)+'g'
   }else if(k==='pause'&&okStation&&b.id===val)b.closed=!b.closed;
   else if(k==='reserve'&&Math.abs(+val)===1)w.reserve=clamp(w.reserve+(+val),0,w.limit-1);
   else if(k==='target'&&Math.abs(+val)===2)w.limit=clamp(w.limit+(+val),w.reserve+1,50);
   else if(k==='fixed'||policies[k]){
     const p=people(h).find(o=>o.id===(who||val));if(!p)return;
     if(k==='fixed'&&!sites(h).some(a=>a.id===val&&work[a.type]))return;
     assign(p,k,k==='fixed'?val:null);msg=p.name+' · '+(k==='fixed'?titles[by(val).type]:policies[k])
   }else if(k==='feed'){
     const food=['ration','rice','stew','bread'].find(id=>freeCount(id)>0);
     if(!food||!transfer(h,food,true,false))return toast('Make room for a meal first.',true);
     msg='Stored one '+ITEMS[food].name.toLowerCase();cue='loot'
   }else if(k==='bulk'){
     let moved=0;
     for(const id of ordered(state.bag))if(ITEMS[id]?.kind==='material')moved+=transfer(h,id,true,true);
     msg=moved?'Stored '+moved+' materials':'No loose materials or space in store';cue='loot'
   }else if(['take','takes','drop','drops'].includes(k)){
     const moved=transfer(h,val,k.startsWith('drop'),k.endsWith('s'));
     if(!moved)return;
     msg=(k.startsWith('drop')?'Stored ':'Took ')+moved+' '+ITEMS[val].name.toLowerCase();
     cue='loot'
   }else return;
   if(msg)toast(msg);sfx(cue);save();tab(id,section,bId,true)
 }
 $('panelBody').addEventListener('click',e=>{
   const b=e.target.closest('button[data-ledger]');
   if(b&&!b.disabled)decide(b.dataset.ledger,b.dataset.choice)
 });
 $('panelBody').addEventListener('change',e=>{
   const b=e.target.closest('select[data-person]');
   if(b&&!b.disabled&&b.value)decide('fixed',b.value,b.dataset.person)
 });
 return Object.freeze({quote:(h,b)=>box(h,b,clock()),init,sync,open,tab,button,has,recruit,people,limit,capacity,hasResident})
})();
