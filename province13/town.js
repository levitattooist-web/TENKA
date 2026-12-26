/* The Strange Province • Hearth foundations, materials and management */
'use strict';
const Town=(()=>{
 const defs={
  hearth13:['Hearth Shrine',0,87, .84,{stone:1,timber:1},1,'Found a named settlement. Stores, hiring and research begin here.'],
  depot13:['Storehouse',1,103,1.03,{timber:2,stone:1},1,'Add 140 kg of shared space for harvests, materials and deliveries.'],
  house13:['Worker house',2,115,1.14,{timber:3,stone:1},2,'Two beds. Tents and cabins within the boundary also provide housing.'],
  wheat13:['Wheat field',-1,122,0,{gold:1},.5,'A three-tile-wide plot. Harvest wheat every six hours.'],
  mill13:['Mill',3,111,1.05,{timber:2},1,'Grind four wheat into flour for the bakery.'],
  oven13:['Bakery',4,112,1.03,{stone:2},1.5,'Fire the oven with three flour for a batch of fresh bread.'],
  market13:['Market',5,87,.77,{timber:1,cloth:1},1,'Sell surplus bread to passers-by. Keep a reserve for meals.'],
  lodge13:['Woodcutter’s lodge',6,103,1.04,{timber:1,stone:1},1,'Gather cedar logs on a five-hour rotation.'],
  saw13:['Sawpit',7,97,.9,{timber:1,iron:1},1,'Saw logs into timber for building and research.'],
  joinery13:['Carpenter',8,122,1.18,{timber:3,iron:1},2,'Cut fitted boards for advanced construction and tools.'],
  path13:['Dirt road',-1,44,0,{},.05,'Drag to lay a road. Work near a road proceeds 18% faster.'],
  fence13:['Palisade',-1,44,.52,{timber:1},.2,'Drag a line. One timber covers up to four sections.'],
  gate13:['Timber gate',-1,44,0,{timber:1},.25,'Walk through the opening. Replace a wall section directly.'],
  stonewall13:['Stone wall',-1,44,.52,{stone:1},.25,'Drag a line. One stone covers up to three sections.']
 };
 const foods={
 wheat:['Wheat sheaf',.32,2,'material','Four sheaves to the mill. Golden awns catch on every sleeve.'],
 flour:['Stoneground flour',.4,3,'material','Three bags to a batch. Cool beneath the surface.'],
 bread:['Hearth bread',.25,4,'food','A little crust, a little smoke. Keep some for wages, eat it or sell the surplus.'],
 boards:['Fitted boards',.85,9,'material','Cut to an exact measure for upper-tier buildings and fine woodwork.'],
 mechanism:['Clockwork drive',.71,55,'trade','A rusted cam from a buried works. Research the toothed wheel at your shrine.'],
 plans:['Sluice drawings',.1,34,'book','Rain on paper reveals an aqueduct design. Study it at a Homestead shrine.']
 };
 const pictures={
  wheat:'<path d="M7 29L22 4M13 30L15 4M18 28L27 10" fill="none" stroke="#cc9047" stroke-width="2"/>'+[0,1,2].map((v)=>'<g transform="translate('+(v*6-5)+' '+(v===1?-1:3)+') rotate('+(v*14-1)+' 14 20)">'+[4,8,12].map(y=>'<path fill="#f5c562" d="M14 '+(y+6)+'l-4 -2 -1 -4 5 3 3 -4 2 3Z"/>').join('')+'</g>').join('')+'<path d="M6 20l16 3" stroke="#8f4732" stroke-width="3"/>',
  flour:'<path fill="#b7976a" d="M10 3h12l-3 6 7 8 1 10-8 3H9l-5-4 1-8 7-9Z"/><path fill="#fae9aa" d="M11 11h9l4 7-1 8-14 1-2-5Z"/><path stroke="#714335" d="M9 8h13M10 10h11M14 16l4 6m1-7-5 7" stroke-width="2"/>',
  bread:'<path fill="#924723" d="M2 19Q2 9 18 6Q30 5 30 17Q26 26 7 27Z"/><path fill="#e1913d" d="M3 19Q5 7 20 7Q30 8 28 16Q21 22 6 23Z"/><path stroke="#ffe4a0" fill="none" stroke-width="2.5" d="M6 13q5 0 6 8m0-12q5 1 6 8m1-10q4 2 5 7"/>',
  boards:[0,5,10].map(y=>'<g transform="translate(0 '+y+')"><path fill="#87462c" d="M2 12l20-10 8 3v5L10 20l-8-4Z"/><path fill="#e8b36b" d="M2 12L22 2l8 3-20 10Z"/><path stroke="#46291c" d="M10 15v5l20-10"/></g>').join(''),
  mechanism:'<circle cx="16" cy="16" r="10" fill="none" stroke="#87553c" stroke-width="6"/><circle cx="16" cy="16" r="12" stroke-width="5" stroke="#e4b36c" stroke-dasharray="4 3" fill="none"/><path stroke="#e2ad69" stroke-width="3" d="M16 7v18M7 16h18"/><circle cx="16" cy="16" r="4" fill="#687b70"/>',
  plans:'<path fill="#bca676" d="M5 4h23l-2 21-4 4H2L6 8Z"/><path fill="#ffdf9a" d="M5 4h23l-1 4H4zM2 25h21v4H2Z"/><path fill="none" stroke="#486975" stroke-width="2" d="M8 20l3-7 11 4M12 23l2-5h6l2-6H8"/>'
 };
 for(const [id,[name,weight,price,kind,lore]] of Object.entries(foods)){
  const image=new Image();image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">'+pictures[id]+'</svg>');
  ITEMS[id]={name,weight,price,kind,lore,image,rarity:price>=30?'rare':'common'}
 }
 for(const [t,[name,idx,width,r,need,time,lore]] of Object.entries(defs)){
  BUILD[t]={name,lore,need,cost:need.gold||0,max:Infinity};
  if(r)campFootprints[t]=[r,r]
 }
 const spec=t=>defs[t],solid=t=>!!defs[t]?.[3],height=t=>defs[t]?.[1]>=0?defs[t][2]*.78:t==='wheat13'?18:27;
 const hubs=()=>state.buildings.filter(b=>b.type==='hearth13'),by=id=>state.buildings.find(b=>b.id===id);
 const radius=h=>[0,8,11,15,20,26,32][h?.level||1];
 const here=()=>{
  if(state.ruin.cave)return null;
  const pos=state.room?(residenceHere()||homes[state.room]):player;
  return pos&&hubs().find(h=>dist(h,pos)<=radius(h)+.35)||null
 };
 const expandable=h=>hubs().every(q=>q.id===h.id||dist(q,h)>radius(q)+radius({...h,level:h.level+1})+1);
 const total=(id,h)=>id==='gold'?state.gold:freeCount(id)+(h?.store?.[id]||0);
 const can=(cost,h,n=1)=>Number.isSafeInteger(n)&&n>0&&Object.entries(cost).every(([k,v])=>Number.isSafeInteger(v)&&v>=0&&total(k,h)>=v*n);
 function pay(cost,h,n=1){
   if(!can(cost,h,n))return false;
   for(const [k,v] of Object.entries(cost)){
     if(k==='gold'){state.gold-=n*v;continue}
     const from=Math.min(v*n,h?.store?.[k]||0);
     if(from)addItem(h.store,k,-from);
     if(v*n>from)addItem(state.bag,k,from-v*n)
   }
   return true
 }
 const art=t=>{
   const idx=defs[t]?.[1]??-1;
   if(idx<0)return '<span class="town-symbol">'+({wheat13:'稲',gate13:'門',fence13:'柵',stonewall13:'石',path13:'道'}[t]||'木')+'</span>';
   return '<span class="town-icon" style="background-position:'+idx%3*50+'% '+Math.floor(idx/3)*50+'%"></span>'
 };
 function sync(){Industry.sync()}
 function init(){Industry.init();Manor.reset()}
 function use(b){if(!b)return;if(b.type==='hearth13'||b.type==='house13'||b.type==='depot13'||defs[b.type]?.[1]>=0||b.type==='wheat13')Industry.open(b.id);else manage(b.id)}
 const button=()=>'<div class="frow"><button class="primary" id="town-start" onclick="Town.intro()">'+(here()?'Plan settlement':'Hearth Shrine')+'</button>'+(here()?'<button onclick="Industry.open(Town.here().id)">'+escapeHtml(here().name)+'</button>':'<button onclick="Town.index()">Holdings · '+hubs().length+'</button>')+'</div>';
 const journal=()=>hubs().length?'<div class="frow"><button onclick="Town.index()">My settlements · '+hubs().length+'</button></div>':'';
 function intro(){if(here())return page(here().id);page()}
 const names=t=>defs[t][0];
 const cmd=(text,code,disable=false,primary=false)=>'<button '+(disable?'disabled ':'')+(primary?'class="primary" ':'')+'onclick="'+code+'">'+text+'</button>';
 const link=(fn,arg)=>"Town."+fn+"('"+arg+"')";
 const action=(label,fn,id,disabled=false,accent=false)=>cmd(label,link(fn,id),disabled,accent);
 const row=(...s)=>'<div class="frow">'+s.join('')+'</div>';
 function cartTip(){const c=chests.find(q=>q.id==='cart')||state.chestData.find(q=>q.id==='cart');if(c&&!c.items?.length)return '';return state.ruin.anchors13?.cart?'<p class="note">A builder lost a load of supplies southeast of the starting gate. His cart is still there.</p>'+row(cmd('Track timber cart',"Visitors.track('cart')")):''}
 function index(){
  const list=hubs().map(h=>'<section class="estate-note"><h3>'+escapeHtml(h.name)+'</h3><p>'+Math.floor(dist(player,h))+' tiles · '+Industry.people(h).length+' residents · Tier '+h.level+'</p>'+row(action('Mark route','track',h.id),cmd('Ledger',"Industry.open('"+h.id+"')"))+'</section>').join('');
  panel('My settlements','Travel register',list||'<p>On dry ground, open Build and choose Hearth Shrine. A timber and a stone establish your first claim.</p>','town')
 }
 function track(id){const h=by(id);if(!h)return;state.atlas.destination={x:h.x,y:h.y,property:h.id,name:h.name};closePanel();save();toast('Following the road to '+h.name)}
 function page(id,category){
   const h=by(id);if(state.room||state.ruin.cave||state.skirmish)return toast('Step outside first.');
   if(h&&here()!==h)return index();
   if(!h){
    panel('Hearth Shrine','Found a settlement','<section class="estate-title">'+art('hearth13')+'<div><h3>Choose your ground</h3>Enclose your camp in an eight-tile radius. Keep a tent inside for your first resident.</div></section><label class="estate-label">Settlement name<input id="estate-name" autocomplete="off" maxlength="28" value="'+['Reed Hollow','Goldfinch Vale','Six Bells','Old Willow'][hubs().length%4]+'"></label><p>'+materials('hearth13',null)+'</p>'+row(cmd('Choose site',"Town.place(\'hearth13\')",false,true))+cartTip()+'<p class="note">Hold on the glints just south of the starting gate to gather timber and stone. On desktop, right-click or use E nearby. The survey checks the terrain before you pay.</p>'+row(cmd('Camp gear','FrontierCamp.page()'),cmd('My holdings','Town.index()')),'town');
    return
   }
   const groups={village:['house13','depot13','path13','fence13','gate13','stonewall13'],bread:['wheat13','mill13','oven13','market13'],timber:['lodge13','saw13','joinery13']};
   const group=category||'bread';
   const choices=Object.entries({bread:'Bread',village:'Village',timber:'Timber'}).map(([k,name])=>cmd(name,"Town.page('"+id+"','"+k+"')",false,k===group));
   let html='<div class="estate-top">'+row(cmd('Hearth',"Industry.open('"+id+"')"),action('Order supplies','supplies',id))+'</div>'+row(...choices);
   for(const t of groups[group]){
    const [title,i,w,r,cost,time,lore]=defs[t],lock=locked(t,h);
    html+='<button class="estate-plan" data-plan="'+t+'" onclick="Town.place(\''+t+'\')" '+(lock?'disabled':'')+'>'+art(t)+'<span><b>'+title+'</b><small>'+lore+'</small><small>'+(lock||materials(t,h))+' · '+(time<1?Math.round(time*60)+' min':time+' h')+'</small></span></button>'
   }
   html+=row(cmd('Survey & edit',"Town.place('edit')"),cmd('Camp & homes','FrontierCamp.page()'));
   if(h.level===1)html+=cartTip();
   panel(h.name,'Plan settlement · '+money(state.gold),html,'town');$('panelBody').scrollTop=0
 }
 function materials(t,h){return Object.entries(defs[t][4]).map(([k,n])=>'<span class="'+(total(k,h)>=n?'positive':'red')+'">'+total(k,h)+'/'+n+(k==='gold'?'g':' '+ITEMS[k].name)+'</span>').join(' · ')||'No materials'}
 function locked(t,h){return t==='joinery13'&&h.level<2?'Raise the shrine to Homestead':t==='stonewall13'&&!Industry.has(h,'masonry')?'Study dry stone first':''}
 function place(t){const name=$('estate-name')?.value.trim().slice(0,28)||'New Hearth';Survey.start(t,t==='hearth13'?null:here(),name)}
 const goodsForSale=['timber','stone','cloth','iron','rice','flour','wheat','cedarlog'];
 function supplies(id){
   const h=by(id);if(!h||here()!==h)return;
   let html='<div class="banner">'+money(state.gold)+' · '+kg(weightOf(h.store))+' / '+Industry.capacity(h)+' kg stored</div><p class="note">The ferry trader delivers directly to the shrine. Prices include freight.</p>';
   for(const k of goodsForSale){
    const cost=priceAt(k),disabled=state.gold<cost||weightOf(h.store)+itemWeight(k)>Industry.capacity(h)+.0001;
    html+='<div class="estate-stock"><img src="'+itemIcon(k)+'"><span>'+ITEMS[k].name+'<small>'+total(k,h)+' available</small></span>'+cmd('Buy · '+money(cost),"Town.buy('"+id+"','"+k+"')",disabled)+'</div>'
   }
   panel('Order supplies',h.name,html+row(action('Build','page',id),cmd('Hearth',"Industry.open('"+id+"')")),'town')
 }
 function buy(id,k){
   const h=by(id);if(!h||here()!==h||!goodsForSale.includes(k))return;
   const gold=priceAt(k);if(weightOf(h.store)+itemWeight(k)>Industry.capacity(h)+.0001||!pay({gold},h))return;
   addItem(h.store,k);sfx('coin');save();supplies(id)
 }
 function manage(id,ask=false){
   const b=by(id),h=b?.type==='hearth13'?b:by(b?.shrineId);
   if(!b||!h||h!==here())return;
   const hub=b===h;
   let html='<section class="estate-title">'+art(b.type)+'<div><h3>'+names(b.type)+'</h3>'+escapeHtml(h.name)+' · Tier '+b.level+'</div></section>';
   if(hub)html+='<label class="estate-label">Settlement name<input id="estate-name" autocomplete="off" maxlength="28" value="'+escapeHtml(h.name)+'"></label>'+row(action('Rename','rename',id));
   if(!hub)html+=ask?'<p>Remove this structure? Half its original materials will be recovered, rounded down, if storage permits.</p>'+row(action('Keep','manage',id),action('Dismantle','remove',id,false,true)):row(action('Relocate','move',id),cmd('Dismantle',"Town.manage('"+id+"',true)"));
   html+=row(cmd('Open estate',"Industry.open('"+h.id+"')"),action('Plans','page',h.id));
   panel('Manage grounds',h.name,html,'manage13')
 }
 function rename(id){
   const h=by(id),name=$('estate-name')?.value.trim().slice(0,28);
   if(h!==here()||!name)return;
   h.name=name;lastMapSignature='';save();sfx('click');manage(id)
 }
 function move(id){const b=by(id),h=by(b?.shrineId);if(h&&here()===h)Survey.start(b.type,h,'',b)}
 function remove(id){
   const b=by(id),h=by(b?.shrineId);if(!b||h!==here()||!h)return;
   const idx=state.buildings.indexOf(b);state.buildings.splice(idx,1);
   const block=Industry.people(h).length>Industry.limit(h)?'Rehouse residents before removing their beds.':weightOf(h.store)>Industry.capacity(h)?'Unload surplus stock before removal.':'';
   if(block){state.buildings.splice(idx,0,b);return toast(block,true)}
   for(const p of Industry.people(h))if(p.station===b.id||p.fixed===b.id){p.station=null;p.fixed=null;p.progress=0;if(p.mode==='fixed')p.mode='rest';p.activity=p.mode==='rest'?'Off duty':'New orders'}
   const refund=Object.entries(b.paid||{}).filter(([k,n])=>k!=='gold'&&n>=2);
   for(const [k,n] of refund)if(weightOf(h.store)+itemWeight(k)*Math.floor(n/2)<=Industry.capacity(h))addItem(h.store,k,Math.floor(n/2));
   invalidate();save();page(h.id)
 }
 function invalidate(){campSilhouette='';nearId=null;lastMapSignature='';fieldStamp='';Manor.reset()}
 return {spec,solid,height,hubs,by,radius,here,expandable,total,can,pay,art,sync,init,use,button,journal,intro,index,track,page,place,supplies,buy,manage,rename,move,remove,invalidate,locked}
})();
