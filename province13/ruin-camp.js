/* A property lives in the same region as its footprint. A packed item, a pitched
 * shelter and its stores never share a second, global inventory. */
'use strict';
let campRotation=false, campMoving=null, campPlan=null, campTarget=null;
const FrontierCamp=(()=>{
  const kits={braced:'cabin',tent:'tent',stormtent:'tent',expedition:'tent',fieldkit:'chest',lantern:'lantern',toolroll:'workbench'};
  const levels={tent:1,stormtent:2,expedition:3};
  const roomFor=b=>b.type==='tent'?[0,12,28,50,80][b.level||1]:({chest:35,storage:120,cabin:b.level>=3?220:b.level===2?150:70,deed:b.level===2?170:90,stall:45})[b.type]||0;
  const shelter=b=>['tent','deed','cabin'].includes(b.type);
  const specs={
    braced:['Iron-braced hut','Ren’s freight shelter. Two iron hoops and a sailcloth skin. Furnish, expand or build a loft.',0,{iron:2,cloth:1},4],
    tent:['Canvas tent','Sleep, stow 12 kg and pack up again.',0,{tent:1},.25],
    fire:['Campfire','Cook on the coals, rest and wait for the weather to turn.',0,{timber:1},.25],
    fieldkit:['Trail chest','A portable, dry cache for 35 kg of goods.',0,{fieldkit:1},.25],
    stormtent:['Storm tent','Improved rest and a lined 28 kg vault.',0,{stormtent:1},.25],
    lantern:['Travelling lantern','Light the path back to your door.',0,{lantern:1},.1],
    toolroll:['Folding workbench','Craft on the trail, then pack the bench.',0,{toolroll:1},.25],
    expedition:['Expedition tent','The full 50 kg camp, with a sheltered workbench.',0,{expedition:1},.5],
    cabin:['Cedar hut','Walk inside, furnish and sleep. Store 70 kg. Expand with a parlour and an upper floor.',0,{timber:4,stone:1},4],
    garden:['Kitchen garden','Harvest herbs and rice every two days. Fresh water speeds growth, fertile valleys yield extra rice.',8,{timber:2,seed:1},2],
    workbench:['Carpenter’s bench','Make weapons, coats and expedition gear.',35,{timber:2},2],
    well:['Timber well','Fill the flask and raise local maximum health by 10.',60,{stone:3,timber:2},3],
    storage:['Storehouse','A permanent depot for 120 kg of bulky supplies.',45,{timber:3,iron:1},3],
    stall:['Trading stall','Sell goods locally at a premium.',90,{timber:4,cloth:2},4],
    rack:['Weapon rack','Maintain your edge. Local weapon damage rises by three.',75,{timber:3,iron:1},2],
    smith:['Smithy','Forge lacquered armour and fine blades.',135,{iron:3,timber:4},5],
    trophy:['Relic pedestal','Enshrine the Lantern Testament and preserve its names.',60,{stone:2,timber:1,relic:1},3]
  };
  const recipes={
    tent:['Canvas tent','A spare shelter for a second camp.',0,{cloth:2,timber:1},1],
    fieldkit:['Trail chest','An extra cache that can stay behind.',0,{timber:2},.5],
    pot:['Iron cooking pot','Make a restorative pot of stew at the fire.',0,{iron:1},.5],
    repair:['Repair kit','Ferrules, pegs and a dry cloth patch for your next upgrade.',0,{iron:1,cloth:1},.5],
    lantern:['Travelling lantern','A portable lamp for unmarked paths.',0,{cloth:1,iron:1},.5],
    stormtent:['Storm tent','Replace packed canvas with storm cloth. Better shelter and a 28 kg cache.',10,{tent:1,cloth:2,repair:1},1],
    toolroll:['Folding workbench','Take a bench to distant sites.',16,{timber:2,iron:1,cloth:1},1,'bench'],
    expedition:['Expedition tent','Replace a packed storm tent with a larger one. Workshop and 50 kg vault.',35,{stormtent:1,silk:1,toolroll:1,repair:1},2,'bench']
  };
  const upgrades={
    tent:['Storm tent','Dry bedding and storage for 28 kg. Packs as a storm tent.',10,{cloth:2,repair:1},1],
    stormtent:['Expedition tent','Folding workbench and a 50 kg store. Packs as an expedition tent.',35,{silk:1,toolroll:1,repair:1},2],
    expedition:['Expedition outpost','Raise a permanent 80 kg supply platform with an integrated workshop. Keep a spare tent if you intend to move on.',95,{timber:4,stone:2,repair:1},4],
    cabin:['Cedar residence','Lay out two rooms, a sliding screen, 150 kg vault and private bench.',0,{timber:5,stone:2},5],
    loft:['Lantern house','Raise a full upper floor with a stairway, sleeping chamber and 220 kg vault.',32,{timber:6,iron:1,cloth:1},7],
    deed:['Private workshop','Refit the work room and reinforce the loft. Gain a bench and expand storage to 170 kg.',50,{timber:3,repair:1},3]
  };
  const tabs={camp:['Camp',['tent','fire','fieldkit','lantern','stormtent','toolroll','expedition']],home:['Home',['cabin','workbench','garden','storage','well','stall','smith','rack','trophy']],kit:['Make gear',Object.keys(recipes)]};
  const claim=['Restore this home','Patch the roof, mend the door and fit a 90 kg loft. Searched rooms stay as you left them.',0,{timber:2,cloth:1},3];
  for(let [k,info] of Object.entries(specs)){
    if(!kits[k]||kits[k]===k)BUILD[k]={name:info[0],lore:info[1],cost:info[2],need:info[3],max:Infinity}
  }
  BUILD.deed={name:'Restored home',lore:'A home reclaimed from the forest.',cost:0,need:{},max:Infinity};
  const get=id=>state.buildings.find(b=>b.id===id);
  const local=()=>get(campTarget);
  const near=b=>!!b&&(state.room?residenceHere()===b:dist(b,player)<(b.type==='cabin'?2.65:2.1));
  const bench=()=>state.buildings.some(b=>(!state.room?dist(b,player)<=2.5:residenceHere()===b)&&(b.type==='workbench'||b.type==='smith'||(b.type==='tent'&&b.level>=3)||(['deed','cabin'].includes(b.type)&&b.level>=2)));
  const isBadWeather=()=>state.weather==='rain'||state.weather==='snow';
  const fieldsAround=()=>state.room?[]:state.buildings.filter(b=>!Town.spec(b.type)&&b.type!=='deed'&&dist(b,player)<4.6).sort((a,b)=>dist(a,player)-dist(b,player));
  const label=b=>b.braced&&b.level===1?'Iron-braced hut':b.type==='deed'?'Restored home':b.type==='tent'&&b.level===4?'Expedition outpost':b.type==='cabin'&&b.level>=3?'Lantern house':b.type==='cabin'&&b.level===2?'Cedar residence':specs[b.kit||b.type]?.[0]||buildingName(b.type);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const reference=s=>"'"+esc(s).replace(/&#39;/g,'').replace(/[^a-zA-Z0-9_.:-]/g,'')+"'";
  const btn=(title,handler,ok=true,primary=false)=>'<button class="'+(primary?'primary':'')+'" onclick="'+handler+'" '+(ok?'':'disabled')+'>'+title+'</button>';
  const row=(...args)=>'<div class="field-actions">'+args.join('')+'</div>';
  const hint=t=>'<p class="note">'+t+'</p>';
  const head=t=>'<h3 class="section">'+t+'</h3>';
  const duration=h=>h>=1?h+' h':Math.round(h*60)+' min';
  function defaultName(b){
    const names=['Moonreed','Firefly','Heron','Silver Pine','Deep Cedar','Willow','Stillwater','Red Maple','Kingfisher','Sparrow','Nightjar','Pale Rain'];
    let base=names[Math.floor(rng(b.x,b.y,state.region)*names.length)]+' '+(b.type==='cabin'?'House':'Camp'),name=base,i=2;
    while(state.buildings.some(q=>q.name===name))name=base+' '+i++;
    return name
  }
  const req=r=>Object.entries(r[3]).map(([k,n])=>'<span class="'+(held(k)>=n?'positive':'red')+'">'+held(k)+'/'+n+' '+esc(ITEMS[k]?.name||k)+'</span>').concat(r[2]?['<span class="'+(state.gold>=r[2]?'positive':'red')+'">'+r[2]+'g</span>']:[],[duration(r[4])],r[5]&&!bench()?['<span class="red">Work near a bench</span>']:[]).join(' · ');
  function afford(r){
    return !!r&&state.gold>=r[2]&&Object.entries(r[3]).every(([k,n])=>held(k)>=n)&&(!r[5]||bench())
  }
  function spend(r){
    state.gold-=r[2];for(const [id,n] of Object.entries(r[3]))spendItem(id,n)
  }
  function finish(where,msg){
    animateActor('craft',state.room?null:where);
    if(!state.room)artBurst(where.x,where.y,'build');
    sfx('build');note(msg);toast(msg);lastMapSignature='';nearId=null;save()
  }
  function portrait(id){
    const keys={braced:'cabin',stormtent:'tent',expedition:'tent',toolroll:'workbench',lantern:'ishi',fire:'timber'};
    const plate=typeof valleyAtlas!=='undefined'&&(valleyAtlas['road_'+id]||valleyAtlas[keys[id]||id])?.[2];
    const url=plate?.src||(ITEMS[id]?itemIcon(id):itemIcon('timber'));
    return '<img class="field-icon" alt="" src="'+url+'">'
  }
  function recipeCard(id,isRecipe=false){
    let r=(isRecipe?recipes:specs)[id],enabled=isRecipe?afford(r):canBuild(id);
    const name=(isRecipe?'Make ':id==='tent'?'Pitch ':id==='fire'?'Light ':'Place ')+r[0].toLowerCase();
    return '<div class="feature"><div class="row">'+portrait(id)+'<h3>'+r[0]+'</h3>'+btn(isRecipe?'Make':id==='tent'?'Pitch':id==='fire'?'Light':'Place',(isRecipe?'FrontierCamp.make':'chooseBuild')+'('+reference(id)+')',enabled,enabled).replace('<button ','<button aria-label="'+name+'" ')+'</div><p>'+r[1]+'</p><small>'+req(r)+'</small></div>'
  }
  const style=document.createElement('style');
  style.textContent=`
    .field-actions,.field-name{display:flex;align-items:stretch;gap:6px;margin:8px 0}
    .field-actions button,.field-name button,#panel .field .feature button{min-height:44px;line-height:1.23;padding:8px 11px}
    .field-actions button,.field-name input{flex:1;min-width:0}
    #panel .field .feature button{min-width:74px}
    #panel .field-actions button,#panelTitle{overflow-wrap:anywhere}
    #panel .field-actions .primary:disabled{background:#26344a;color:#c3cbd1}
    .field .feature h3{flex:1}
    .field-icon{width:48px;height:46px;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 3px 3px #05091188)}
    #panel .field .feature p{line-height:1.42;font-size:13px;color:#c9d4df}
    #panel .field .feature small{line-height:1.6;font-size:12px}
    .field-name input{border:1px solid #a98b59;border-radius:2px;background:#112036;padding:10px;font:16px var(--r-serif,Georgia);color:#ffe7b7;user-select:text;-webkit-user-select:text}
    #buildBanner.field-banner{padding:10px 14px;max-width:88vw;min-width:min(364px,88vw);z-index:12}
    #buildBanner.field-banner button{margin:0;min-height:44px}
    #buildBanner.field-banner .field-actions{margin:7px 0 0}
    #fieldCheck{font-size:12px}
    .field-building .tools,.field-building .hotbar,.field-building .controls,.field-building .area{visibility:hidden}
    html.indoors .tools #buildBtn{display:inline-flex!important}
    @media(max-height:520px){#buildBanner.field-banner{top:8px;left:8px;transform:none;min-width:unset;max-width:50vw}}
  `;
  document.head.appendChild(style);
  function available(id){
    if(state.ruin.cave||id==='braced'&&!RuinHearth.joined())return false;
    return !state.room && afford(specs[id]) && (id!=='fire'||held('flint')>0)
  }
  function soil(where){
    const fertile=tileAt(where.x,where.y)?.biome==='farm';
    const watered=state.buildings.some(b=>b.type==='well'&&dist(b,where)<=5)||
      (state.region<14&&[-3,-2,-1,0,1,2,3].some(dx=>[-3,-2,-1,0,1,2,3].some(dy=>
        dx*dx+dy*dy<=10&&tileAt(where.x+dx,where.y+dy)?.kind==='water')));
    return {days:watered?1:2,rice:fertile?2:1,
      text:(fertile?'Fertile loam':'Upland soil')+' · '+(watered?'Irrigated':'Rain-fed')+
      ' · '+(fertile?'2 rice':'1 rice')+' + 1 herb '+(watered?'daily':'every 2 days')}
  }
  function nextHarvest(b,crop){
    const sown=b.sownAt??((b.reaped||b.builtDay)*24);
    return sown+24*crop.days
  }
  function page(tab='camp'){
    if(tab==='kit')return Recipes.open('camp');
    if(state.ruin.cave&&tab!=='kit'){toast('The workings are unstable. Build in the open air.');return}
    if(paused)return;
    if(buildMode)finishBuild();
    if(state.room&&tab!=='kit'){panel(homes[state.room].name,'Homesteading',claimUI(state.room),'camp');return}
    let nearby=fieldsAround(),hasTent=Object.keys(levels).some(k=>held(k));
    let html=state.room?claimUI(state.room):row(...Object.keys(tabs).map(k=>btn(tabs[k][0],"FrontierCamp.page('"+k+"')",true,k===tab)));
    html+=Town.button()+RuinHearth.button();
    if(tab==='camp'){
      html+=row(btn('Forestry · axes & timber','openForestry()'));
      let quick=nearby.filter(b=>near(b)).slice(0,3);
      if(quick.length)html+=row(...quick.map(b=>btn('Use '+esc(b.name||label(b)), 'FrontierCamp.show('+reference(b.id)+')')));
      html+=hint(hasTent?'Tap the ground to adjust the preview. Rotate or confirm when the site feels right.':'Keep a shelter here or pack it up. Make another tent under Make gear.');
      if(!held('flint'))html+=hint('The fire kit must be in your bag to light a fire.')
    }else if(tab==='home')html+=hint('Unclaimed dry land is yours to build on. A well within five tiles will irrigate your garden.')+'<div class="banner">'+soil(player).text+'</div>';
    else html+=hint('Gather what you need in your pack. Work beside a bench for the most demanding repairs.');
    const options=tabs[tab][1].slice();
    if(tab==='home'&&RuinHearth.joined())options.unshift('braced');
    if(tab==='camp')options.sort((a,b)=>Number(available(b))-Number(available(a)));
    html+=options.map(id=>recipeCard(id,tab==='kit')).join('');
    panel(tab==='home'?'Homestead':tab==='camp'?'Make camp':'Field equipment','Wanderer · '+money(state.gold),'<div class="field">'+html+'</div>','build');
    $('panelBody').scrollTop=0
  }
  function problem(type,x,y,ignore){
    if(state.room||x<1.5||y<1.5||x>W-1.5||y>H-1.5)return 'Keep the pass clear';
    const p={x,y},[hx,hy]=type==='cabin'?[1.36,1.28]:campFootprints[type]||[.46,.45];
    if(type==='cabin'&&(campRotation?(!walkable(x+1.6,y)||!walkable(x+2.12,y)):(!walkable(x,y+1.6)||!walkable(x,y+2.12))))return 'Leave a clear entrance';
    if(dist(p,player)>5.2)return 'Walk closer to this site';
    if(dist(p,player)<.76||Math.abs(x-player.x)<hx+.12&&Math.abs(y-player.y)<hy+.12)return 'Leave room for your feet';
    const site=tileAt(x,y);
    if(Visitors.fixed(x,y))return 'Leave space for the traveller';
    if(!site||site.block||['water','bridge'].includes(site.kind))return 'Choose dry, level ground';
    if(Object.values(homes).some(h=>h.owned&&dist(h,p)<4.1))return 'This courtyard is occupied';
    if(typeof provinceFields!=='undefined'&&state.region!==5&&provinceFields.some(([a,b,w,h])=>x>a-hx&&x<a+w+hx&&y>b-hy-.2&&y<b+h+hy))return 'Leave the harvest clear';
    if(props.some(q=>q.type==='vendor'&&dist(q,p)<2.9))return 'Leave space for the trader';
    const overlaps=q=>Math.abs(q.x-x)<hx+.42&&Math.abs(q.y-y)<hy+.42;
    if(props.some(q=>(q.type==='ruinMachinery'||/torii|lantern/.test(q.art||''))&&overlaps(q)))return 'Leave the landmark clear';
    if(RuinLand.portals.some(overlaps)||(!RuinHearth.joined()&&state.ruin.rescue&&overlaps(state.ruin.rescue)))return 'Keep this spot accessible';
    for(let u of [-hx,0,hx])for(let v of [-hy,0,hy]){
      let tile=tileAt(x+u,y+v);
      if(!tile||tile.block||['water','bridge'].includes(tile.kind))return 'The footprint needs clear ground';
      if(tile.owned)return 'This land is occupied';
      if(tile.slope)return 'The ground is too steep'
    }
    for(let b of state.buildings){
      if(b.id===ignore||b.type==='deed')continue;
      let [w,d]=b.type==='cabin'||b.type==='wheat13'?[1.36,1.28]:campFootprints[b.type]||[.45,.45];
      if(Math.abs(b.x-x)<w+hx+.23&&Math.abs(b.y-y)<d+hy+.23)return 'Leave space between structures'
    }
    if(doors.some(q=>dist(q,p)<1.85)||getTrails().some(q=>dist(q,p)<2))return 'Keep the entrance clear';
    const sites=typeof fieldNodes==='undefined'?fieldTargets():fieldNodes;
    if([...chests,...drops,...staticInteractions(),...sites].some(q=>dist(q,p)<Math.max(.94,hx+.46)))return 'Keep this spot accessible';
    if(enemies.some(q=>q.hp>0&&(!q.night||state.night)&&dist(q,p)<2.4))return 'Too close to danger';
    if(!walkable(x,y)&&!ignore)return 'The site is obstructed';
    if(![[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>walkable(x+u*(hx+.24),y+v*(hy+.24))))return 'Leave a clear approach';
    return ''
  }
  function valid(type,x,y,ignore){
    return !problem(type,x,y,ignore||campMoving)
  }
  function check(){
    if(!buildMode||!dragGhost)return;
    let q=dragGhost;
    if(check.last===q&&check.x===q.x&&check.y===q.y&&q.flip===campRotation)return;
    check.last=q;check.x=q.x;check.y=q.y;
    q.rot=q.flip=campRotation;
    q.kit=campMoving?get(campMoving)?.kit:kits[campPlan]?campPlan:null;
    q.level=campMoving?get(campMoving)?.level:levels[campPlan]||1;
    let warning=problem(newBuild,q.x,q.y,campMoving);
    q.valid=!warning;
    if($('fieldCheck')){
      let message=warning||(newBuild==='garden'?soil(q).text:'Tap or drag to adjust the site');
      if($('fieldCheck').textContent!==message)$('fieldCheck').textContent=message;
      $('fieldCheck').className=warning?'red':'positive';
      $('fieldConfirm').disabled=!!warning
    }
  }
  function first(type){
    let x=Math.floor(player.x)+.5,y=Math.floor(player.y)+.5;
    for(let r=1;r<=5;r++){
      let best=Infinity,p=null;
      for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++){
        if(Math.max(Math.abs(u),Math.abs(v))!==r)continue;
        let dx=x+u-player.x,dy=y+v-player.y;
        let score=Math.hypot(dx,dy)+Math.max(0,2-Math.abs(dx-dy))*.8;
        if(score<best&&valid(type,x+u,y+v,null)){best=score;p={x:x+u,y:y+v}}
      }
      if(p)return p
    }
    return {x:x-1,y:y-1}
  }
  function begin(id,moving=null){
    if(paused||state.room||(!moving&&!available(id)))return;
    if(enemies.some(q=>q.hp>0&&(!q.night||state.night)&&q.aggro&&dist(q,player)<4)){toast('Lose your pursuer first.',true);return}
    closePanel();campPlan=id;campMoving=moving?.id||null;campRotation=!!moving?.flip;
    newBuild=moving?.type||kits[id]||id;dragStart=null;pressed=false;buildMode=true;
    dragGhost={...(moving||first(newBuild)),type:newBuild,valid:true};
    let banner=$('buildBanner');banner.classList.add('field-banner');banner.style.display='block';
    document.documentElement.classList.add('field-building');
    banner.innerHTML='<b>'+esc(moving?label(moving):specs[id][0])+'</b><br><span id="fieldCheck"></span>'+row(btn('Cancel','finishBuild()'),btn('Rotate','FrontierCamp.rotate()'),btn(moving?'Move here':'Place here','confirmNewBuild()',true,true).replace('<button ','<button id="fieldConfirm" '));
    check()
  }
  function rotate(){if(furnishGhost)return Dwelling.turn();if(buildMode){campRotation=!campRotation;check();sfx('click')}}
  function end(){
    cancelFurnish();
    document.documentElement.classList.remove('field-building');
    $('buildBanner').classList.remove('field-banner');$('buildBanner').style.display='none';
    buildMode=false;newBuild=null;dragGhost=null;dragStart=null;pressed=false;campRotation=false;campMoving=null;campPlan=null;keys.clear()
  }
  function confirm(){
    if(furnishGhost)return Dwelling.commit();
    if(!buildMode||!dragGhost||paused)return;
    check.last=null;check();if(!dragGhost.valid)return;
    if(!clearFootpath(player,dragGhost)&&(!campMoving||dist(get(campMoving),dragGhost)>.1)){
      let path=pathfind(player,dragGhost);
      if(!path.length||path.length>10||dist(path.at(-1),dragGhost)>1.5){toast('Walk around to the other side first.',true);return}
    }
    let moving=!!campMoving,r=specs[campPlan],t=newBuild;
    if(moving?!get(campMoving):!available(campPlan))return;
    const b=moving?get(campMoving):{id:t+'-'+Date.now(),type:t,store:{},kit:kits[campPlan]?campPlan:null,level:levels[campPlan]||1,builtDay:state.day};
    b.x=dragGhost.x;b.y=dragGhost.y;b.flip=b.rot=campRotation;
    if(!moving){
      if(campPlan==='braced'){b.kit=null;b.braced=true}
      spend(r);state.buildings.push(b);
      if(shelter(b))b.name=defaultName(b)
    }
    campTarget=b.id;
    if(b.type==='cabin'){practise('carpentry');syncResidences()}
    end();advanceHours(moving ? .25 : craftTime(r[4]));
    if(t==='garden')b.sownAt=state.day*24+state.hour;
    checkChapter();finish(b,(moving?'Moved ':b.type==='tent'?'Pitched ':b.type==='fire'?'Lit ':'Built ')+label(b)+'.');
    if(!moving&&shelter(b))show(b.id,true)
  }
  function make(id){
    const r=recipes[id];
    if(!afford(r))return;
    let next=loadKg()+itemWeight(id)-Object.entries(r[3]).reduce((sum,[item,n])=>sum+itemWeight(item)*n,0);
    if(next>cap()+.0001){toast('Make room in your pack first.',true);return}
    const before={...state.bag},gold=state.gold;
    spend(r);
    if(!addCargo(id)){state.bag=before;state.gold=gold;toast('Your pack is full.',true);return}
    advanceHours(r[4]);finish(player,'Made '+r[0]+'.');page('kit')
  }
  function naming(b){
    return head('Map name')+'<form class="field-name" onsubmit="event.preventDefault();FrontierCamp.nameSite()"><input id="fieldName" aria-label="Property name" maxlength="26" autocomplete="off" value="'+esc(b.name||'')+'" placeholder="Name this place"><button type="submit">Save name</button></form>'
  }
  function nameSite(){
    const b=local(),v=$('fieldName')?.value.trim().replace(/\s+/g,' ').replace(/[<>&"'\x00-\x1F]/g,'').slice(0,26);
    if(!b||!v)return toast('Choose a name to mark on your map.');
    b.name=v;if(b.type==='cabin')syncResidences();lastMapSignature='';save();sfx('quest');toast(v+' marked on your map.');show(b.id,true)
  }
  function advancePlan(b){
    if(b.type==='cabin'&&b.level>=2)return b.level===2?upgrades.loft:null;
    if(b.type==='tent')return b.level===4?null:upgrades[b.kit||'tent'];
    return b.level!==2?upgrades[b.type]:null
  }
  function upgrade(){
    const b=local();
    if(!near(b))return;
    const r=advancePlan(b);
    if(!afford(r)||b.type==='cabin'&&!!expansionProblem(b))return;
    spend(r);b.level=(b.level||1)+1;
    if(b.type==='cabin'){practise('carpentry',2);syncResidences()}
    if(b.type==='tent')b.kit=[null,null,'stormtent','expedition','expedition'][b.level];
    advanceHours(craftTime(r[4]));finish(b,'Completed '+r[0]+'.');show(b.id)
  }
  const storedWeight=b=>Object.entries(b.store||{}).reduce((sum,[item,n])=>sum+itemWeight(item)*n,0);
  function pack(leaveCache=false){
    let b=local();
    if(!near(b)||!b.kit||b.level===4)return;
    if(leaveCache&&(b.type!=='tent'||!held('fieldkit')||storedWeight(b)>35.0001))return;
    const before={...state.bag},packed=label(b);
    if(leaveCache)spendItem('fieldkit',1);
    if(!addCargo(b.kit,1)||(!leaveCache&&Object.entries(b.store||{}).some(([item,n])=>n>0&&addCargo(item,n)!==n))){
      state.bag=before;toast('Make room in your pack for the kit and supplies.',true);return
    }
    if(leaveCache){b.type='chest';b.kit='fieldkit';b.level=1}
    else state.buildings.splice(state.buildings.indexOf(b),1);
    closePanel();advanceHours(.15);animateActor('pickup',b);
    lastMapSignature='';nearId=null;sfx('loot');toast('Packed '+packed+(leaveCache?' · Supplies left in a trail chest.':'.'));save()
  }
  function move(){
    let b=local();
    if(!near(b)||!movable(b))return;
    begin(b.kit||b.type,b)
  }
  function movable(b){return b.level!==4&&!['well','cabin','deed','garden','fire'].includes(b.type)}
  function extinguish(){
    let b=local();
    if(!near(b)||b.type!=='fire')return;
    state.buildings.splice(state.buildings.indexOf(b),1);closePanel();lastMapSignature='';nearId=null;sfx('click');toast('You rake the embers under the ash.');save()
  }
  function stock(){let b=local();if(near(b)&&roomFor(b)){b.store??={};openStore(b,roomFor(b))}}
  function pauseFor(hours){
    const b=local();
    if(!near(b)||(!shelter(b)&&b.type!=='fire'))return;
    let quality=b.type==='tent'?(.88+.12*(b.level||1)):b.type==='fire'?.64:1.24;
    if(b.type==='tent'&&b.level===1&&!held('bedroll'))quality*=.7;
    if((b.type==='fire'||b.type==='tent'&&b.level===1)&&isBadWeather())quality*=.7;
    quality*=1+comfortScore(b)*.05;
    closePanel();animateActor(hours>=5?'sleep':'sit',state.room?null:b);restFrontier(hours,quality);
    sfx('heal');save()
  }
  function pauseOptions(b){
    const until=h=>(h-state.hour+24)%24||24;
    const morning=until(6),evening=until(18);
    let html='<div class="banner">Energy '+Math.round(state.energy)+'% · Food '+Math.round(state.food)+'% · '+esc(seasonLabel())+'</div>';
    if(isBadWeather()&&(b.type==='fire'||b.type==='tent'&&b.level===1))html+=hint('Wet bedding makes rest less effective.');
    if(b.type==='tent'&&b.level===1&&!held('bedroll'))html+=hint('Keep a bedroll in your pack for warmer sleep.');
    const restButton=(caption,h,highlight=false)=>btn(caption+'<br><small>'+Math.round(h*10)/10+' h</small>',"FrontierCamp.pauseFor("+h+")",true,highlight);
    html+=row(restButton('Rest',2),restButton('Sleep',8,true),restButton('Wait',4));
    return html+row(restButton('Until dawn',morning),restButton('Until dusk',evening))
  }
  function cookable(){
    const ingredient=held('fish')?'fish':held('rice')?'rice':'ration';
    return ['Camp stew','',0,{[ingredient]:1,herb:1},.5]
  }
  function cook(){
    const b=local(),r=cookable();
    if(!near(b)||b.type!=='fire'||!afford(r)||!held('pot'))return;
    const before={...state.bag};spend(r);
    if(!addCargo('stew')){state.bag=before;toast('Make room for stew first.',true);return}
    advanceHours(r[4]);finish(b,'A warm portion of stew goes into your pack.');show(b.id)
  }
  function harvest(){
    const b=local();
    if(!near(b)||b.type!=='garden')return;
    const crop=soil(b);
    if(state.day*24+state.hour+.000001<nextHarvest(b,crop))return;
    const bag={...state.bag};
    if(!addCargo('herb')||addCargo('rice',crop.rice)!==crop.rice){state.bag=bag;toast('Free space for the harvest.',true);return}
    advanceHours(.5);b.sownAt=state.day*24+state.hour;
    finish(b,'Harvested 1 herb and '+crop.rice+' rice.');show(b.id)
  }
  function refill(){
    let b=local();
    if(!near(b)||b.type!=='well'||!held('flask'))return;
    state.water=3;animateActor('drink',b);save();toast('Your flask is full.');show(b.id)
  }
  function show(id,named=false){if(Town.spec(get(id)?.type))return Town.use(get(id));
    let b=get(id);
    if(!b)return;
    let accessible=near(b);
    if(!accessible&&!named){toast('Move closer to '+label(b)+'.');return}
    campTarget=id;
    let html='';
    if(!accessible)html=hint('Walk up to this site to use it.');
    if(accessible){
      if(['cabin','deed'].includes(b.type)){
        html+=row(state.room?btn('Furnish this room','openFurnish()',true,true):btn('Walk inside','Dwelling.enter('+reference(b.id)+')',true,true));
        html+=hint('Comfort '+comfortScore(b)+' / 6 · +'+5*comfortScore(b)+'% rest & recovery')
      }
      if(shelter(b))html+=RuinHearth.button(b);
      if(shelter(b)||b.type==='fire')html+=pauseOptions(b);
      if(roomFor(b)){
        html+=row(btn('Open storage · '+kg(storedWeight(b))+' / '+roomFor(b)+' kg','FrontierCamp.stock()',true,true))
      }
      if(b.type==='fire'){
        let r=cookable();
        html+=head('Cook over the fire')+hint('Stew needs a pot, a herb and fish, rice or a ration.')+
         '<small>'+req(r)+(held('pot')?'':' · <span class="red">Needs a pot</span>')+'</small>'+
         row(btn('Cook stew','FrontierCamp.cook()',held('pot')&&afford(r),true),btn('Make gear',"FrontierCamp.page('kit')"))+
         row(btn('Put out fire','FrontierCamp.extinguish()'))
      }
      if(b.type==='well')html+=row(btn('Refill flask · '+state.water+'/3','FrontierCamp.refill()',held('flask')&&state.water<3,true));
      if(b.type==='garden'){
        let crop=soil(b),remaining=nextHarvest(b,crop)-(state.day*24+state.hour);
        html+=hint(crop.text)+row(btn(remaining>.000001?'Harvest in '+Math.ceil(remaining)+' h':'Harvest rice and herbs','FrontierCamp.harvest()',remaining<=.000001,true))
      }
      if(b.type==='stall')html+=row(btn('Open market','openTrade()',true,true));
      if(b.type==='trophy')html+=row(btn('Read journal','openJournal()'));
      if(['rack','workbench','smith'].includes(b.type)||b.type==='tent'&&b.level>=3||['cabin','deed'].includes(b.type)&&b.level>=2)html+=row(btn('Workshop','openCraft()',true,true),btn('Field gear',"FrontierCamp.page('kit')"));
      if(movable(b)){
        const loaded=Object.values(b.store||{}).some(n=>n>0);
        html+=row(b.kit?btn(loaded?'Pack with contents':'Pack up','FrontierCamp.pack()'):'',btn('Move','FrontierCamp.move()'));
        if(loaded&&b.type==='tent')html+=row(btn('Pack tent · leave a trail chest','FrontierCamp.pack(true)',!!held('fieldkit')&&storedWeight(b)<=35.0001));
      }
    }
    if(shelter(b)||roomFor(b))html+=naming(b);
    if(accessible){
      const r=advancePlan(b);
      const problem=b.type==='cabin'&&r?expansionProblem(b):'';
      if(r)html+=head('Upgrade · '+r[0])+hint(r[1])+'<small>'+req(r)+'</small>'+(problem?hint(problem):'')+row(btn('Upgrade','FrontierCamp.upgrade()',afford(r)&&!problem,true))
    }
    panel(b.name||label(b),b.name?label(b):'Homestead','<div class="field">'+html+'</div>','camp');
    $('panelBody').scrollTop=0
  }
  function claimUI(id){
    if(!id||id!==state.room||!homes[id])return '';
    let b=residenceHere();
    if(b)return hint('Comfort '+comfortScore(b)+' / 6 · +'+5*comfortScore(b)+'% rest & recovery')+row(btn('Furnish','openFurnish()',true,true),btn('Manage '+esc(b.name||label(b)),'FrontierCamp.show('+reference(b.id)+')',true,true));
    if(homes[id].owned)return hint('This house belongs to a local family.');
    return '<div class="feature"><h3>'+claim[0]+'</h3><p>'+claim[1]+'</p><small>'+req(claim)+'</small>'+row(btn('Reclaim home','FrontierCamp.reclaim()',afford(claim),true))+'</div>'
  }
  function reclaim(){
    const id=state.room,h=homes[id],d=doors.find(q=>q.id===id);
    if(!h||h.cabin||h.owned||!d||state.buildings.some(q=>q.room===id)||!afford(claim))return;
    let b={id:'deed-'+id,type:'deed',room:id,name:h.name,x:d.x,y:d.y,level:1,store:{},builtDay:state.day};
    spend(claim);state.buildings.push(b);advanceHours(craftTime(claim[4]));finish(b,'Reclaimed '+h.name+'.');show(b.id)
  }
  return {recipes,roomFor,page,available,begin,first,valid,check,confirm,rotate,end,show,make,move,pack,upgrade,nameSite,stock,pauseFor,extinguish,cook,refill,harvest,claimUI,reclaim,bench}
})();
openBuild=function(play=true,tab='camp'){if(play)sfx('click');FrontierCamp.page(tab)};
canBuild=FrontierCamp.available;
chooseBuild=t=>FrontierCamp.begin(t);
firstFree=FrontierCamp.first;
validPlacement=FrontierCamp.valid;
confirmNewBuild=FrontierCamp.confirm;
finishBuild=FrontierCamp.end;
function openCampObject(b){if(b&&Town.spec(b.type))return Town.use(b);if(b?.kind==="furniture")return Dwelling.manage(b);if(b)FrontierCamp.show(b.id)}
function claimRoomUI(id){return FrontierCamp.claimUI(id)}
function rotateBuild(){FrontierCamp.rotate()}
function tickCamp(){if(buildMode)FrontierCamp.check()}
window.addEventListener('keydown',e=>{
  if(!buildMode||e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(['r','enter','m','i','b','q'].includes(k)){
    e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
    if(k==='r')rotateBuild();if(k==='enter')confirmNewBuild()
  }
},true);
