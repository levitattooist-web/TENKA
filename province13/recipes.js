/* TENKA 13 · The traveller’s pattern book.
 * A job is only an intention. Never reserve, duplicate or carry supplies
 * between homesteads. Validate the actual stock before each manual batch. */
'use strict';
const Recipes=(()=>{
 const shelves={all:'All recipes',estate:'Settlement',tools:'Tools',camp:'Camp',gear:'Arms & armour',food:'Kitchen & herbs',stock:'Materials',home:'Furniture'};
 const where={
  timber:'Take timber from a glint, split a felled log in Woodcraft or buy it from the ferry trader.',
  iron:'Buy ingots at a road market, search old workshops or look for exposed iron in the Kurogane Range.',
  stone:'Hold on a stone glint or right-click it. The ferry trader also sells carved stone.',
  cloth:'Look for linen in abandoned homes or buy some at a market. Two strips of bark make one length.',
  bark:'Fell a tree with a hatchet, then collect the inner bark at its stump.',
  branch:'Look for fallen boughs among the remains of a felled tree.',
  resin:'Collect resin from felled cedars and pines in the woods.',
  rice:'Search cupboards in empty homes or harvest a kitchen garden.',
  ration:'Buy rice parcels at a market or open a traveller’s cache.',
  fish:'Search for a glint on the banks of a stream. Hold to gather or use E nearby.',
  herb:'Gather in marshes and bamboo groves, tend a kitchen garden or visit a trader.',
  tea:'Explore the Amber Foothills or search tea shelves in abandoned inns.',
  jade:'Read old family letters and ledgers in Kiri Crossing. A bead lies among the ferry keepsakes.',
  silk:'Look in merchant coffers or old stores below ground.',
  boards:'At a tier 2 shrine, build a carpenter’s shop to dress timber into fitted boards.',
  gold:'Sell excess goods at a market. A working bakery and market can bring in coin while you travel.',
  tent:'Pack a pitched tent before using it here. Upgrading replaces the packed shelter.',
  stormtent:'Pack a storm tent first. Its canvas becomes the walls of the expedition tent.',
  repair:'Trade for a kit or bind bark with pine resin. A kit is consumed on use.',
  toolroll:'Pack a folding bench or make one beside a permanent bench.',
  pot:'Buy a pot or make one from an iron ingot. Cooking keeps the pot.'
 };
 const links={tent:'stormtent',stormtent:'expedition',toolroll:'expedition',fieldkit:'tent',repair:'stormtent',patch:'stormtent',hatchet:'fellingAxe',timber:'hatchet',cloth:'coat',pot:'stew',coat:'lamellar',ironblade:'moonblade',reinforced:'largepack',arrow:'cedarbow',cedarbow:'arrow',handsaw:'fellingAxe',lantern:'join_lamp'};
 const names={workbench:'Carpenter’s bench',smith:'Smithy',fire:'Campfire',joinery:'Split bamboo',looms:'Frame loom'};
 const e=s=>escapeHtml(String(s));
 const icon=(id,size=30)=>'<img alt="" width="'+size+'" height="'+size+'" src="'+itemIcon(id==='gold'?'coin':id)+'">';
 const minutes=h=>{const m=Math.round(h*60);return (m>=60?Math.floor(m/60)+' h ':'')+(m%60?m%60+' min':'')};
 const count=(id,s)=>id==='gold'?state.gold:Town.total(id,s);
 const home=()=>{
   const h=Town.here();
   return h?.progressUntil>state.day*24+state.hour+.00001?null:h
 };
 let library;
 function entries(){
  if(library)return library;
  const book={};
  function put(key,id,group,need,hours,opts={}){
   const item=ITEMS[id];
   book[key]={key,id,group,need,hours,name:item.name,lore:item.lore,n:1,...opts}
  }
  put('hatchet','hatchet','tools',{stone:1,timber:1},.4,{auto:true});
  put('arrow','arrow','gear',{branch:2},.25,{n:3,name:'Reed arrows',lore:'Straighten and fletch three shafts for the cedar war bow.'});
  // Settlement recipes are signposts into Industry's real work orders.
  // Until a workshop is built show its base yield, never a second job runner.
  const routes={
   bread:[
    ['wheat13','wheat',{},4,'Harvest wheat','The field needs six hours between harvests. The mill grinds the sheaves into flour.'],
    ['mill13','flour',{wheat:4},3,'Stoneground flour','Grind a bundle of wheat for the baker. Every grain goes through the stones twice.'],
    ['oven13','bread',{flour:3},5,'Hearth bread','Bake loaves to feed your workers. The market sells any bread above your household reserve.'],
    ['market13','coin',{bread:1},0,'Sell bread','Keep a reserve for meals. The first six loaves each day fetch a premium. Allow 1g for the stall per sale.']
   ],
   timber:[
    ['lodge13','cedarlog',{},1,'Haul cedar logs','Leave five hours between loads. The sawpit can split these logs into usable timber.'],
    ['saw13','timber',{cedarlog:1},2,'Sawn timber','Use the sawpit for building supplies or pass the timber to a carpenter for finer cuts.'],
    ['joinery13','boards',{timber:2},2,'Fitted boards','Build a carpenter’s shop at a tier 2 shrine. Use the boards for fine woodwork and advanced tools.']
   ]
  };
  for(const [route,jobs] of Object.entries(routes))jobs.forEach(([key,id,need,base,name,lore],i)=>{
    put(key,id,'estate',need,1,{work:Town.spec(key)[0],route,base,name,lore,prev:jobs[i-1]?.[0],next:jobs[i+1]?.[0]})
  });
  for(const [key,[name,lore,gold,need,hours,station]] of Object.entries(FrontierCamp.recipes)){
   put(key,key,'camp',{...need,...gold?{gold}:{}},hours,{name,lore,facility:station?'workbench':null})
  }
  put('timber','timber','stock',{branch:3},.2,{lore:'Lash three boughs into straight, usable construction timber.'});
  put('cloth','cloth','stock',{bark:2},.5,{lore:'Braid soaked bark fibres into a clean length of linen for sewing or dressing wounds.'});
  put('patch','repair','tools',{bark:1,resin:1},.3,{name:'Resin repair kit',lore:'Seal seams with pine resin. Does the same job as a metal repair kit.'});
  put('handsaw','handsaw','tools',{iron:1,timber:1},.75,{facility:'workbench'});
  put('fellingAxe','fellingAxe','tools',{iron:2,timber:1},1.2,{facility:'workbench',auto:true});
  for(const c of CRAFT)put(c.id,c.id,'gear',{...c.need,gold:c.cost},c.facility==='smith'?2:1,{facility:c.facility});
  put('cedarbow','cedarbow','gear',{silk:1,timber:2,gold:32},1.5,{facility:'workbench'});
  put('volley','arrow','gear',{boards:1},.4,{n:8,tech:'joinery',name:'Fletcher’s bundle',facility:'workbench',lore:'A notched jig cuts a board into eight matching arrow shafts.'});
  for(const [key,id,name] of [['stew','rice','Rice stew'],['fishStew','fish','Fish stew'],['roadStew','ration','Roadside stew']]){
   put(key,'stew','food',{[id]:1,herb:1},.5,{name,facility:'fire',tool:'pot'})
  }
  put('elixir','elixir','food',{herb:2,tea:1},.5,{facility:'fire',tool:'pot',lore:'Steep mountain herbs in wild tea to seal wounds and recover health.'});
  put('reinforced','reinforced','camp',{cloth:3,iron:1,gold:18},1.5,{facility:'workbench'});
  put('largepack','largepack','camp',{cloth:3,silk:1,boards:2,gold:44},2,{facility:'workbench',tech:'looms'});
  put('sling','pack','camp',{cloth:2,iron:1,gold:42},1,{name:'Ferry sling',facility:'workbench',lore:'Sew the ferry family’s knot into your shoulder strap. Permanently carry 4 kg more.'});
  for(const [type,[name,,,need,lore]] of Object.entries(fittings)){
   const id='join_'+type;
   put(id,id,'home',need,.5,{name,lore:lore+' Place under Build → Furnish in your home.'})
  }
  return library=book
 }
 function notes(){
   return state.recipes13??={stars:[],pinned:null,tasks:[]}
 }
 function station(c,s){
  if(!c.facility)return true;
  if(c.facility==='workbench'){
   if(FrontierCamp.bench())return true;
   return !!s&&state.buildings.some(b=>b.type==='joinery13'&&b.shrineId===s.id&&!(b.progressUntil>state.day*24+state.hour+.00001))
  }
  return !state.room&&state.buildings.some(b=>b.type===c.facility&&dist(b,player)<=2.5)
 }
 function lock(c,s){
  if(c.key==='sling'&&state.straps)return 'Already fitted';
  if(c.key==='sling'&&!state.pattern)return 'Ferry pattern missing';
  if(c.tech&&(!s||!Industry.has(s,c.tech)))return names[c.tech]+' research needed';
  if(!station(c,s))return 'Work beside a '+names[c.facility].toLowerCase();
  if(c.tool&&!count(c.tool,s))return 'Find a '+ITEMS[c.tool].name.toLowerCase();
  return ''
 }
 function missing(c,s,n=1){
   return Object.entries(c.need).filter(([k,v])=>count(k,s)<v*n).map(([k,v])=>[k,v*n-count(k,s)])
 }
 function load(c,s,n){
   let w=loadKg()+(c.key==='sling'?0:c.n*n*itemWeight(c.id));
   for(const [k,v] of Object.entries(c.need))if(k!=='gold')w-=itemWeight(k)*Math.max(0,v*n-(s?.store?.[k]||0));
   return w
 }
 function check(c,s,n){
  if(c.work)return quote(c,s).reason;
  if(!Number.isSafeInteger(n)||n<1||n>limit(c))return 'Choose a smaller batch';
  return lock(c,s)||(missing(c,s,n).length?'Missing materials':load(c,s,n)>cap()+.00001?'Not enough pack space':'')
 }
 const limit=c=>c.key==='sling'?1:Math.max(1,Math.floor(8/c.hours));
 function maximum(c,s){
  if(lock(c,s))return 0;
  let n=limit(c);
  for(const [k,v] of Object.entries(c.need))n=Math.min(n,Math.floor(count(k,s)/v));
  while(n>0&&check(c,s,n))n--;
  return n
 }
 function tracked(){
  if(typeof state==='undefined'||!state?.recipes13?.pinned)return '';
  const p=state.recipes13.pinned,c=entries()[p.key];if(!c)return '';
  const s=home(),bits=missing(c,s,p.qty).map(([k,n])=>k==='gold'?n+'g':n+' '+ITEMS[k].name.toLowerCase());
  return c.name+' · '+(bits.length?bits.slice(0,2).join(', ')+(bits.length>2?'…':''):check(c,s,p.qty)||'Ready to make')
 }
 function produce(c,n){
   if(c.work)return 'Use the settlement workplace';
   const s=home(),why=check(c,s,n);
   if(why)return why;
   if(!Town.pay(c.need,s,n))return 'Supplies changed';
   if(c.key==='sling'){
    state.straps=state.discovered.straps=true;note('The three red knots of the ferry sling sit snugly across my shoulder.')
   }else addItem(state.bag,c.id,c.n*n);
   if(c.auto)state.woodTool=c.id;
   const p=notes().pinned;
   if(p?.key===c.key&&(p.qty-=n)<=0)notes().pinned=null;
   animateActor('craft');
   advanceHours(c.hours*n);
   if(c.id==='elixir')practise('medicine',n);
   else if(c.group!=='food')practise('carpentry',n);
   return ''
 }
 function caption(c,n){return c.key==='sling'?'Ferry sling':(n*c.n>1?(n*c.n)+' × ':'')+c.name}
 const cls=(ok,cl)=>ok?' class="'+cl+'"':'';
 const title=k=>k==='gold'?'Gold':ITEMS[k].name;
 const origin=(k,s,n)=>{
   if(k==='gold')return state.gold+'g held';
   const stock=s?.store?.[k]||0,pack=freeCount(k),short=stock+pack<n;
   if(!s)return pack+' in pack';
   if(short)return stock+' stored · '+pack+' packed';
   const a=Math.min(n,stock);
   return 'Use '+[a&&a+' stored',n-a&&(n-a)+' packed'].filter(Boolean).join(' + ')
 };
 const skillLink=(key,label)=>'<button class="rp-link" data-link="'+key+'">'+e(label)+' ›</button>';
 let current='hatchet',shelf='all',search='',ready=false,starred=false,more='',qty=1,history=[],plan=false,lastOutcome='';
 function ingredient(k,n,s,tool=false){
   const have=count(k,s),good=have>=n,match=Object.values(entries()).filter(r=>r.id===k&&r.key!==current);
   return '<button class="rp-part" data-part="'+k+'" aria-expanded="'+(more===k)+'">'+icon(k,29)+
     '<span>'+title(k)+'<small>'+(tool?'Tool · kept':origin(k,s,n))+'</small></span>'+
     '<strong class="'+(good?'rp-ok':'rp-lack')+'">'+have+' / '+n+'</strong><i>⌄</i></button>'+
     (more===k?'<div class="rp-source">'+e(where[k]||ITEMS[k]?.lore||'')+match.map(r=>skillLink(r.key,'Make '+r.name)).join('')+'</div>':'')
 }
 function queueHTML(s){
   const q=notes().tasks;
   const time=q.reduce((t,j)=>t+entries()[j.key].hours*j.qty,0);
   return '<div class="rp-detail"><h3>Work queue</h3><p>Jobs take materials from here when you start work, in order. You will stop at the first shortage or after an eight-hour shift.</p>'+
    (q.length?q.map((j,i)=>{
      const c=entries()[j.key];
      return '<div class="rp-job"><button data-jump="'+i+'">'+icon(c.id)+'<span>'+caption(c,j.qty)+'<small>'+minutes(j.qty*c.hours)+'</small></span></button><button data-remove="'+i+'" aria-label="Remove '+e(c.name)+'">×</button></div>'
    }).join(''):'<p>No jobs yet. Choose a recipe and add a batch.</p>')+'</div>'+
    '<div class="rp-actions">'+(lastOutcome?'<small role="status">'+e(lastOutcome)+'</small>':'')+
     '<div><button data-back>Recipes</button>'+(q.length?'<button class="primary" data-run>Work · '+minutes(Math.min(8,time))+' max</button>':'')+'</div></div>'
 }
 function run(){
   const q=notes().tasks;
   let done=0,t=0,reason='';
   while(q.length){
     const j=q[0],c=entries()[j.key],h=c.hours*j.qty;
     if(t+h>8.00001){reason='Next batch needs another shift';break}
     const why=produce(c,j.qty);if(why){reason=c.name+' · '+why;break}
     q.shift();done++;t+=h
   }
   lastOutcome=(done?done+' completed · '+minutes(t):'')+(reason?(done?' · ':'')+reason:'');
   if(done)sfx('build');
   save();draw()
 }
 function quote(c,s){
   const options=s?state.buildings.filter(b=>b.type===c.key&&b.shrineId===s.id)
    .map(b=>({b,...Industry.quote(s,b)})):[];
   return options.find(q=>!q.reason)||options[0]||{reason:s?'Build · '+c.work:'Hearth Shrine needed',need:c.need,give:{[c.id]:c.base}}
 }
 function workDetails(c,s){
   const q=quote(c,s),loved=notes().stars.includes(c.key),market=c.key==='market13';
   const output=market?(q.sale?q.sale+(q.sale===1?' loaf':' loaves')+' · '+(q.income-q.fee)+'g after toll':'Surplus bread → Gold'):
    (q.b?'':'Base yield · ')+q.give[c.id]+' × '+title(c.id);
   const prev=entries()[c.prev],next=entries()[c.next];
   const busy=q.b?.progressUntil>state.day*24+state.hour+.00001;
   const steps=Object.values(entries()).filter(k=>k.route===c.route);
   const labels={wheat13:'Field',mill13:'Mill',oven13:'Bakery',market13:'Market',lodge13:'Lodge',saw13:'Sawpit',joinery13:'Carpenter'};
   let html='<div class="rp-detail"><div class="rp-figure">'+icon(c.id,58)+'<div><small>Settlement · '+e(c.work)+'</small><h3>'+e(c.name)+'</h3></div>'+
    '<button data-star aria-label="'+(loved?'Unfavourite':'Favourite')+'" aria-pressed="'+loved+'">'+(loved?'★':'☆')+'</button></div>'+
    '<p>'+e(c.lore)+'</p><div class="rp-chain" aria-label="Production chain">'+
     steps.map(k=>'<button data-step="'+k.key+'" '+(k===c?'aria-current="step" disabled':'')+'>'+icon(k.id,32)+labels[k.key]+'</button>').join('<i>›</i>')+
    '</div><div class="rp-effect">'+e(output)+' · 1 h</div>'+
    '<div class="rp-rule"><strong>Shared store only</strong><small>'+(q.b?'Stored / need':'Base cost')+'</small></div>';
   if(prev){
    const k=prev.id,n=q.need[k]||c.need[k],have=s?.store[k]||0;
    html+='<button class="rp-part" data-link="'+prev.key+'">'+icon(k,29)+'<span>'+title(k)+'<small>From the '+e(prev.work.toLowerCase())+' ›</small></span>'+
     '<strong class="'+(have>=n?'rp-ok':'rp-lack')+'">'+(q.b?have+' / ':'')+n+(market&&!q.sale?' + reserve':'')+'</strong></button>'
   }else html+='<p>No inputs required. Leave space in the store.</p>';
   if(next)html+=skillLink(next.key,'Next · '+next.name);
   else if(!market)html+=skillLink('volley','Use boards · Fletcher’s bundle');
   if(s)html+='<p>'+e(s.name)+' · '+(market?state.gold+'g held':(s.store[c.id]||0)+' stored')+'</p>';
   return html+'</div><div class="rp-actions"><small class="'+(q.reason?'rp-lack':'rp-ok')+'">'+
    e(q.reason||'Ready to work')+'</small><div>'+(s?'<button data-deposit>Storage</button>':'')+
    (q.b?'<button class="primary" data-factory '+(busy?'disabled':'')+'>Open '+e(c.work.toLowerCase())+' ›</button>':
      state.room||state.ruin.cave?'<span>Step outside to build.</span>':'<button class="primary" data-construct>'+(s?'Building plans':'Found a settlement')+' ›</button>')+
    '</div></div>'
 }
 function details(s){
  if(plan)return queueHTML(s);
  const c=entries()[current];
  if(!c)return '<div class="rp-empty">Select a recipe to see its ingredients and where to find them.</div>';
  if(c.work)return workDetails(c,s);
  const a=ITEMS[c.id],m=maximum(c,s),why=check(c,s,qty),pinned=notes().pinned?.key===c.key,loved=notes().stars.includes(c.key);
  const tech=c.tech?' · '+names[c.tech]:c.key==='sling'?' · Ferry pattern':'';
  const lockText=lock(c,s);
  let needTech=c.tech&&(!s||!Industry.has(s,c.tech));
  const gets=c.key==='sling'?'+4 kg capacity':[
   a.heal?'+'+(a.heal+rankOf('medicine')*4)+' HP':a.damage?a.damage+' damage'+(a.nightDamage?' · +'+a.nightDamage+' at night':''):a.armor?a.armor+' armour':'',
   kg(c.n*qty*itemWeight(c.id)), c.auto?'Equips axe':held(c.id)+' in pack'
  ].filter(Boolean).join(' · ');
  const related=links[c.key];
  let text='<div class="rp-detail"><div class="rp-figure">'+icon(c.id,58)+'<div><small>'+e(shelves[c.group])+'</small><h3>'+e(c.name)+'</h3></div>'+
   '<button data-star aria-label="'+(loved?'Unfavourite':'Favourite')+'" aria-pressed="'+loved+'">'+(loved?'★':'☆')+'</button></div>'+
   '<p>'+e(c.lore)+'</p><div class="rp-effect">'+gets+'</div>'+
   '<div class="rp-rule"><strong>Materials</strong><small>Have / need</small></div>'+
   Object.entries(c.need).map(([k,n])=>ingredient(k,n*qty,s)).join('')+(c.tool?ingredient(c.tool,1,s,true):'')+
   '<div class="rp-station"><span class="'+(lockText?'rp-lack':'rp-ok')+'">'+(c.facility?names[c.facility]:'Handcraft')+tech+'</span> · '+minutes(c.hours)+' per '+(c.n>1?'batch':'item')+'</div>';
  if(needTech)text+=s?'<button data-tech class="rp-link">Research at the shrine ›</button>':'<p>Study this at a Hearth Shrine. Craft within its boundary.</p>';
  if(c.key==='sling'&&!state.pattern)text+='<p>The ferryman’s family hid the pattern. Search the old houses of Kiri Crossing.</p>';
  if(c.facility==='workbench'&&!station(c,s))text+='<p>Place a bench under Build → Home. A folding bench or an expedition tent works too.</p>';
  if(related)text+=skillLink(related,'Related · '+entries()[related].name);
  text+='</div><div class="rp-actions">'+
    (lastOutcome?'<small role="status" class="rp-ok">'+e(lastOutcome)+'</small>':'')+
    '<div class="rp-numbers"><button data-less aria-label="Make fewer" '+(qty===1?'disabled':'')+'>−</button><b aria-label="Batches">'+qty+'</b><button data-more aria-label="Make more" '+(qty>=limit(c)?'disabled':'')+'>+</button><button data-max '+(!m||m===qty?'disabled':'')+' title="Up to eight hours of work">Max '+m+'</button>'+
    '<span>'+minutes(c.hours*qty)+'</span></div>'+
    '<div class="rp-orders"><button data-pin aria-pressed="'+pinned+'">'+(pinned&&qty===notes().pinned.qty?'Unpin':'Track')+'</button>'+
    '<button data-add '+(notes().tasks.length>=12||c.key==='sling'&&state.straps?'disabled':'')+'>'+(notes().tasks.length>=12?'Queue full':'+ Queue')+'</button>'+
    '<button data-make class="primary" '+(why?'disabled':'')+'>'+(why||'Make '+(c.n*qty))+'</button></div></div>';
  return text
 }
 function list(s){
   const sorted=Object.values(entries()).filter(c=>{
    if(starred&&!notes().stars.includes(c.key))return false;
    if(shelf!=='all'&&shelf!==c.group)return false;
    if(ready&&check(c,s,1))return false;
    const tags=[c.name,c.lore,c.work,c.route,ITEMS[c.id].name,shelves[c.group],names[c.tech],names[c.facility],...Object.keys(c.need).map(title)];
    return !search||tags.join(' ').toLowerCase().includes(search.toLowerCase().trim())
   });
   const rows=sorted.map(c=>{
     const why=check(c,s,1),ok=!why,pin=notes().pinned?.key===c.key;
     const desc=ok?'Ready · '+minutes(c.hours):c.work?why:lock(c,s)||missing(c,s).map(([k,n])=>n+' '+title(k)).join(' · ')||'Pack full';
     return {c,ok,pin,desc}
   }).sort((a,b)=>Number(b.pin)-Number(a.pin)||Number(b.ok)-Number(a.ok));
   if(!rows.length)return '<div class="rp-empty">No matches.<br><button data-clear>Clear filters</button></div>';
   return rows.map(({c,ok,desc,pin})=>'<button data-pick="'+c.key+'" aria-current="'+(current===c.key&&!plan)+'">'+icon(c.id,35)+
    '<span>'+(notes().stars.includes(c.key)?'★ ':'')+e(c.name)+(c.n>1?' × '+c.n:'')+'<small'+cls(ok,'rp-ok')+'>'+e(desc)+'</small></span><i>'+(pin?'◆':'›')+'</i></button>').join('')
 }
 function filters(){
   const el=$('rp-list');if(!el)return;
   $('rp-ready').setAttribute('aria-pressed',String(ready));$('rp-stars').setAttribute('aria-pressed',String(starred));
   $('rp-shelf').value=shelf;$('rp-find').value=search;
   const s=home();
   const scroll=el.scrollTop;
   el.innerHTML=list(s);
   // Keep the preview consistent with what is visible after filtering.
   if(!plan&&!el.querySelector('[aria-current="true"]')){
    current=el.querySelector('[data-pick]')?.dataset.pick;
    if(current)el.querySelector('[data-pick]').setAttribute('aria-current','true');
    qty=1;more='';lastOutcome='';
    $('rp-right').innerHTML=details(s)
   }
   el.scrollTop=scroll
 }
 function draw(reset=false){
   if(panelType!=='patterns'||!panelOpen)return;
   const s=home();
   $('rp-location').textContent=(s?s.name+' · Store first':'Pack')+' · '+kg(loadKg())+' / '+kg(cap())+' · '+state.gold+'g';
   $('rp-queue').textContent='Queue · '+notes().tasks.length;
   $('rp-queue').setAttribute('aria-pressed',String(plan));
   $('rp-history').hidden=!history.length||plan;
   const el=$('rp-list'),scroll=el.scrollTop;
   el.innerHTML=list(s);el.scrollTop=scroll;
   const right=$('rp-right');
   const y=right.querySelector('.rp-detail')?.scrollTop||0;
   right.innerHTML=details(s);
   const detail=right.querySelector('.rp-detail');
   if(detail)detail.scrollTop=reset?0:y
 }
 function select(key,n=1){
   plan=false;current=key;qty=n;more='';lastOutcome='';
   $('rp-book').classList.add('rp-show');draw(true);
   const item=$('rp-list').querySelector('[aria-current="true"]');
   if(item)item.scrollIntoView({block:'nearest'})
 }
 function open(group='all',play=true){
   if(!booted||!inventorySafe())return;
   if(play)sfx('click');
   const book=entries(),d=notes();
   shelf=shelves[group]?group:'all';search='';more='';ready=starred=plan=false;history=[];lastOutcome='';
   const s=home(),choices=Object.values(book).filter(c=>shelf==='all'||shelf===c.group);
   const pin=choices.find(c=>c.key===d.pinned?.key);
   current=(pin||choices.find(c=>!check(c,s,1))||choices[0]).key;
   qty=pin?d.pinned.qty:1;
   const html='<div id="rp-book"><div class="rp-nav">'+
    '<button id="rp-back" data-list>‹ Recipes</button><button data-bag>‹ Pack</button>'+
    '<div id="rp-location"></div><button id="rp-history" data-history hidden>‹ Previous</button><button id="rp-queue" data-queue></button></div>'+
    '<div id="rp-left"><div class="rp-search"><input type="search" autocomplete="off" spellcheck="false" placeholder="Find recipe or material" aria-label="Search recipes" id="rp-find" maxlength="60">'+
    '<div><select id="rp-shelf" aria-label="Category">'+Object.entries(shelves).map(([k,t])=>'<option value="'+k+'" '+(shelf===k?'selected':'')+'>'+e(t)+'</option>').join('')+
    '</select><button id="rp-ready" aria-pressed="false">Ready</button><button id="rp-stars" aria-pressed="false" aria-label="Favourites">★</button></div></div>'+
    '<div id="rp-list"></div></div><div id="rp-right"></div></div>';
   panel('Crafting','Traveller’s pattern book',html,'patterns');
   const root=$('rp-book');
   root.addEventListener('click',handle);
   $('rp-find').oninput=ev=>{search=ev.target.value;filters()};
   $('rp-shelf').onchange=ev=>{shelf=ev.target.value;filters()};
   draw(true)
 }
 function handle(ev){
   const b=ev.target.closest('button');if(!b||b.disabled||!inventorySafe()||!panelOpen||panelType!=='patterns')return;
   const d=b.dataset,book=entries(),c=book[current],tasks=notes().tasks;
   if('bag' in d)return openInventory();
   if('list' in d||'back' in d){plan=false;$('rp-book').classList.remove('rp-show');history=[];lastOutcome='';filters();draw(true);return}
   if('queue' in d){plan=!plan;lastOutcome='';$('rp-book').classList.toggle('rp-show',plan);draw(true);return}
   if('remove' in d){tasks.splice(+d.remove,1);lastOutcome='';save();draw();return}
   if('jump' in d){const j=tasks[+d.jump];return select(j.key,j.qty)}
   if('run' in d)return run();
   if('clear' in d){shelf='all';search='';ready=starred=false;filters();return}
   if(b.id==='rp-ready'){ready=!ready;filters();return}
   if(b.id==='rp-stars'){starred=!starred;filters();return}
   if(d.pick){history=[];return select(d.pick,notes().pinned?.key===d.pick?notes().pinned.qty:1)}
   if(d.link||d.step){history.push([current,qty]);return select(d.link||d.step)}
   if('history' in d&&history.length)return select(...history.pop());
   if(!c)return;
   if(c.work&&'construct' in d)return Town.page(home()?.id,c.route);
   if(c.work&&'factory' in d){const s=home(),q=quote(c,s);if(q.b)Industry.tab(s.id,'station',q.b.id);return}
   if(c.work&&'deposit' in d){const s=home();if(s)Industry.tab(s.id,'store');return}
   if('tech' in d){const s=home();if(s)Industry.tab(s.id,'tech');return}
   lastOutcome='';
   if('star' in d){
     const a=notes().stars,i=a.indexOf(current);
     if(i<0)a.push(current);else a.splice(i,1);
     save()
   }
   else if('pin' in d){
    const p=notes().pinned;
    notes().pinned=p?.key===current&&p.qty===qty?null:{key:current,qty};
    lastOutcome=notes().pinned?'Tracking on the road':'Tracking cleared';
    save();sfx('click')
   }
   else if('add' in d){
    if(tasks.length>=12)return;
    tasks.push({key:current,qty});
    save();sfx('click');lastOutcome='Queued · '+caption(c,qty)
   }
   else if('more' in d)qty=Math.min(limit(c),qty+1);
   else if('less' in d)qty=Math.max(1,qty-1);
   else if('max' in d)qty=maximum(c,home())||1;
   else if('part' in d)more=more===d.part?'':d.part;
   else if('make' in d){
     const why=produce(c,qty);
     if(why){lastOutcome=why}
     else{
      lastOutcome=caption(c,qty)+(c.auto?' equipped':c.key==='sling'?' fitted':' packed');
      qty=1;more='';sfx('build');save()
     }
   }
   draw();
   if(d.part&&more)$('rp-right').querySelector('.rp-source')?.scrollIntoView({block:'nearest'})
 }
 return Object.freeze({open,tracked})
})();
