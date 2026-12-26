/* Land survey • integer tile centres, exact cost per stroke, no world edits until confirmation */
'use strict';
const Survey=(()=>{
 let plan=null,drag=null;
 const active=()=>!!plan, snap=v=>Math.floor(v)+.5;
 const size=t=>t==='wheat13'||t==='cabin'||Town.spec(t)?.[3]>.88?1:0;
 const cell=q=>keyAt(Math.floor(q.x),Math.floor(q.y));
 const wall=t=>t==='fence13'||t==='stonewall13',linear=t=>wall(t)||t==='path13';
 const foot=(q,f)=>{let r=size(q.type);for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){let error=f({x:q.x+i,y:q.y+j});if(error)return error}return ''};
 const category=t=>['wheat13','oven13','market13','mill13'].includes(t)?'bread':['lodge13','saw13','joinery13'].includes(t)?'timber':'village';
 function mapGround(){
   let a=plan;a.held=new Map();a.kept=new Set();
   for(let b of state.buildings)if(b!==a.moving&&b.type!=='deed')foot(b,q=>{a.held.set(cell(q),b)});
   for(const b of [...fieldNodes,...RuinLand.portals,...chests,...drops,...staticInteractions(),...getTrails(),...props.filter(o=>/torii|lantern/.test(o.art||'')||o.type==='ruinMachinery')])a.kept.add(cell(b));
   if(!RuinHearth.joined()&&state.ruin.rescue)a.kept.add(cell(state.ruin.rescue));
   for(const d of doors)for(let i=-1;i<=1;i++)for(let j=0;j<=1;j++)a.kept.add(cell({x:d.x+i,y:d.y+j}))
 }
 function site(q){
   const a=plan,t=a.type,h=a.h;
   if(!h&&Town.hubs().some(o=>dist(q,o)<=Town.radius(o)+9))return 'Too close to another shrine';
   if(!h&&dist(q,player)>5.75)return 'Stand closer to your shrine site';
   if(enemies.some(e=>e.hp>0&&(!e.night||state.night)&&dist(q,e)<2.35))return 'Too close to danger';
   const r=campFootprints[t]?.[0]||0;
   if(r&&Math.abs(q.x-player.x)<r+.16&&Math.abs(q.y-player.y)<r+.16)return 'Leave space for your feet';
   return foot(q,b=>{
    let k=cell(b),tile=tileAt(b.x,b.y);
    if(h&&dist(b,h)>a.range)return 'Beyond the shrine boundary';
    if(dist(b,player)>26||!state.seen[k])return 'Walk over to survey this ground';
    if(!tile||tile.block||tile.slope||['bridge','water'].includes(tile.kind))return 'Choose clear, level ground';
    if(tile.owned||Object.values(homes).some(o=>o.owned&&dist(o,b)<4.1))return 'This land belongs to another household';
    let old=a.held.get(k);
    if(old&&!(t==='gate13'&&wall(old.type)&&old.shrineId===h?.id&&!a.moving))return 'Another structure stands here';
    if(a.kept.has(k)||Visitors.fixed(b.x,b.y))return 'Keep this spot accessible';
    if(!old&&(!walkHouse(b.x,b.y)||!wildWalk(b.x,b.y)))return 'The ground is obstructed';
    return ''
   })
 }
 // Compare reachability on either side of a change. Already isolated wilderness
 // does not block a project. An exit or a resident's workplace may not be sealed.
 function access(){
   let a=plan;if(!Town.solid(a.type))return '';
   const ox=Math.floor(player.x),oy=Math.floor(player.y),r=Math.min(35,a.range+8);
   const changed=new Set();
   for(const b of a.cells)foot(b,q=>{if(dist(b,q)===0||Town.spec(a.type)[3]>1)changed.add(cell(q))});
   function fill(after){
    const seen=new Set(),open=new Set(),queue=[[ox,oy]];let exit=false;
    for(let i=0;i<queue.length;i++){
     let [x,y]=queue[i],k=keyAt(x,y);if(seen.has(k))continue;seen.add(k);
     let b=a.held.get(k);
     const oldCell=after&&a.moving&&campFootprints[a.type]&&Math.abs(x+.5-a.moving.x)<campFootprints[a.type][0]&&Math.abs(y+.5-a.moving.y)<campFootprints[a.type][1];
     if((after&&changed.has(k))||b&&campFootprints[b.type]||!oldCell&&!walkable(x+.5,y+.5))continue;
     open.add(k);
     if(Math.max(Math.abs(x-ox),Math.abs(y-oy))>=r){exit=true;continue}
     queue.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])
    }
    return {open,exit}
   }
   const next=fill(true);
   function reachable(set,b){
    const r=campFootprints[b.type]?.[0]||0,n=r>1?2:1;
    return [[n,0],[-n,0],[0,n],[0,-n]].some(([i,j])=>set.has(keyAt(Math.floor(b.x)+i,Math.floor(b.y)+j)))
   }
   if(!wall(a.type)&&!reachable(next.open,a.cells[0]))return 'Leave an approach to this building';
   const buildings=state.buildings.filter(b=>b!==a.moving&&(b===a.h||a.h&&b.shrineId===a.h.id)&&!linear(b.type)&&!reachable(next.open,b));
   if(!next.exit||buildings.length){
    const old=fill(false);
    if(!next.exit&&old.exit)return 'Leave a gate to get out';
    if(buildings.some(b=>reachable(old.open,b)))return 'Leave an approach to each building'
   }
   return ''
 }
 function select(q,end=q){
   const a=plan,t=a.type;
   if(t==='edit'){
    let b=a.held.get(cell(q));a.under=b&&(b===a.h||b.shrineId===a.h.id)?b:null;
    a.cells=a.under?[a.under]:[];a.error=a.under?'':'Tap a structure at its base';
    $('svMessage').textContent=a.under?Town.spec(b.type)[0]+' · Tier '+b.level:a.error;
    $('svDo').disabled=!a.under;return
   }
   let dx=end.x-q.x,dy=end.y-q.y;
   a.cells=[];a.replace=null;a.at=q;a.end=end;
   const step=linear(t)&&!a.moving;
   let n=step?Math.min(64,Math.max(Math.abs(dx),Math.abs(dy))):0;
   if(n)a.flip=Math.abs(dy)>Math.abs(dx);
   for(let i=0;i<=n;i++){
     let b={type:t,x:q.x+(a.flip?0:i*Math.sign(dx)),y:q.y+(a.flip?i*Math.sign(dy):0),flip:a.flip,level:a.moving?.level||1};
     let old=a.held.get(cell(b));
     if(old&&old.shrineId===a.h?.id){
      if(t==='gate13'&&wall(old.type)&&!a.moving){a.replace=old;b.flip=old.flip}
      if(n&&(old.type===t||old.type==='gate13'))continue
     }
     a.cells.push(b)
   }
   let error=a.cells.length?'':'Already laid';
   for(const b of a.cells)if(!error)error=site(b);
   let count=Math.ceil(a.cells.length/(t==='fence13'?4:t==='stonewall13'?3:1));
   a.cost=a.moving?{}:Object.fromEntries(Object.entries(Town.spec(t)[4]).map(([k,v])=>[k,count*v]));
   a.time=(a.moving?.25:Town.spec(t)[5])*a.cells.length;
   const costs=Object.entries(a.cost).map(([k,v])=>Town.total(k,a.h)+'/'+v+(k==='gold'?'g':' '+ITEMS[k].name)).join(' · ');
   a.error=error||Town.locked(t,a.h)||(!Town.can(a.cost,a.h)?'Short of supplies':'');
   $('svDo').disabled=!!a.error;
   $('svMessage').textContent=(a.error?a.error+' · ':'')+(costs?costs+' · ':'')+Math.round(a.time*60)+' min';
   $('svMessage').classList.toggle('red',!!a.error);
   $('svDo').textContent=a.moving?'Move':n?'Lay '+a.cells.length:t==='hearth13'?'Found':'Build'
 }
 function first(){
   const a=plan,p=a.moving||a.h||player,x=snap(p.x),y=snap(p.y);
   if(a.type==='edit'||a.moving)return {x,y};
   let best=null,score=-1e5;
   const structures=state.buildings.filter(b=>!linear(b.type)&&dist(p,b)<14);
   for(let d=1;d<=Math.min(8,a.range);d++){
    for(let i=-d;i<=d;i++)for(let j=-d;j<=d;j++){
     if(Math.max(Math.abs(i),Math.abs(j))!==d)continue;
     let q={x:x+i,y:y+j,type:a.type};
     if(site(q))continue;
     // Give adjacent roofs, crops and the traveller some breathing room in projection.
     let weight=-1.5*Math.abs(Math.hypot(i,j)-(a.h?4:2.8))+.45*Math.abs(i-j);
     for(const b of [...structures,player]){
       let u=Math.abs((b.x-b.y-q.x+q.y)*22),v=Math.abs((b.x+b.y-q.x-q.y)*11);
       weight-=Math.max(0,1-Math.hypot(u/(b===player?68:105),v/69))*24;
     }
     if(weight>score){best=q;score=weight}
    }
    if(!a.h&&d>=3&&best||linear(a.type)&&best)break
   }
   return best||{x:x+2,y}
 }
 function start(type,h,name='',moving=null){
   if(plan||buildMode||state.room||state.ruin.cave||state.skirmish||paused)return;
   if(type!=='hearth13'&&(!h||Town.here()!==h))return;
   if(enemies.some(q=>q.hp>0&&q.aggro&&dist(player,q)<5))return toast('Lose your pursuer first.',true);
   closePanel();keys.clear();finishMovement();waypoints=[];pending=null;
   plan={type,name,h,moving,range:h?Town.radius(h):6,flip:!!moving?.flip,zoom:window.outMagnify,pan:false,focus:moving||h||player};
   mapGround();let q=first();
   document.documentElement.classList.add('surveying');
   let div=document.createElement('section');div.id='survey13';
   div.innerHTML='<div class="svBar"><button id="svCancel">Back</button><div><b id="svTitle"></b><small id="svTip"></small></div><button id="svPan">Pan</button><button id="svZoom" aria-label="Change survey zoom">＋</button></div><div class="svBar"><button id="svTurn">Turn</button><div id="svMessage" aria-live="polite"></div><button class="primary" id="svDo">Edit</button></div>';
   document.body.append(div);
   $('svTitle').textContent=type==='edit'?h.name:Town.spec(type)[0];
   $('svTip').textContent=type==='edit'?'Select a footprint':linear(type)&&!moving?'Drag to draw a line':'Tap a tile to preview';
   $('svTurn').hidden=type==='edit'||type==='path13';
   $('svCancel').onclick=cancel;$('svTurn').onclick=turn;$('svDo').onclick=confirm;
   $('svZoom').onclick=()=>{plan.close=!plan.close;scale()};
   $('svPan').onclick=()=>{$('svPan').classList.toggle('primary',plan.pan=!plan.pan)};
   scale();cam.x=plan.focus.x;cam.y=plan.focus.y;select(q)
 }
 function scale(){window.outMagnify=plan.close?.92:.59;$('svZoom').textContent=plan.close?'−':'＋';resize()}
 function stop(){
  drag=null;window.outMagnify=plan.zoom;plan=null;
  document.documentElement.classList.remove('surveying');$('survey13')?.remove();
  cam.x=player.x;cam.y=player.y;keys.clear();resize()
 }
 function cancel(){if(!plan)return;let {type,h,moving}=plan;stop();if(moving)Town.manage(moving.id);else Town.page(h?.id,category(type))}
 function turn(){if(!plan||plan.type==='edit')return;plan.flip=!plan.flip;select(plan.at)}
 function confirm(){
   let a=plan;if(!a)return;
   if(a.type==='edit'){if(a.under){stop();Town.manage(a.under.id)}return}
   select(a.at,a.end);if(a.error)return;
   const warning=access();
   if(warning){$('svMessage').textContent=warning;$('svMessage').classList.add('red');$('svDo').disabled=true;return}
   if(!Town.pay(a.cost,a.h))return;
   advanceHours(a.time);
   if(a.replace)state.buildings.splice(state.buildings.indexOf(a.replace),1);
   let h=a.h;
   if(a.moving)Object.assign(a.moving,a.cells[0]);
   else for(const [i,b] of a.cells.entries()){
     b.id='p13-'+(state.nextPlot13=(state.nextPlot13||0)+1);b.builtDay=state.day;
     b.paid=linear(b.type)?{}:a.cost;b.store={};
     if(h)b.shrineId=h.id;else{b.name=a.name;h=b}
     state.buildings.push(b)
   }
   if(!a.h){
     for(let y=h.y-8;y<=h.y+8;y++)for(let x=h.x-8;x<=h.x+8;x++)if(dist(h,{x,y})<=8)state.seen[cell({x,y})]=1;
     explorationRevision++
   }
   Town.invalidate();Industry.init();stop();artBurst(a.cells[0].x,a.cells[0].y,'build');sfx('build');save();
   if(!a.h)Industry.open(h.id);else Town.page(h.id,category(a.type))
 }
 function camera(){/* The survey owns the camera until closed. */}
 function grid(){
   const a=plan,p=a.h||player,r=a.range,x=snap(p.x),y=snap(p.y);
   for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
    let q={x:x+i,y:y+j};if(dist(p,q)>r||!state.seen[cell(q)])continue;
    let screenPos=screen(q.x,q.y);if(screenPos.x< -HALF||screenPos.y< -HH||screenPos.x>viewport.w+HALF||screenPos.y>viewport.h+HH)continue;
    drawDiamondAt(q.x,q.y,a.held.has(cell(q))?'#e6b87758':'#f1eac843',true)
   }
 }
 function ghost(){
   const a=plan,t=a.type,p=a.h||a.at;
   ctx.save();ctx.beginPath();
   for(let i=0;i<=100;i++){let q=screen(p.x+Math.cos(i*Math.PI/50)*Town.radius(a.h),p.y+Math.sin(i*Math.PI/50)*Town.radius(a.h));ctx.lineTo(q.x,q.y)}
   ctx.strokeStyle='#ffda8a';ctx.lineWidth=1.6;ctx.setLineDash([6,3]);ctx.stroke();ctx.restore();
   for(const b of a.cells){
    foot(b,o=>{drawDiamondAt(o.x,o.y,a.error?'#ea644baa':'#96efba8a');drawDiamondAt(o.x,o.y,a.error?'#ffab83':'#d8f8b4',true)});
    if(t!=='edit'){ctx.save();ctx.globalAlpha=.75;Manor.draw(b,screen(b.x,b.y),true);ctx.restore()}
   }
 }
 const pick=e=>{let {sx,sy}=pointFromEvent(e),q=worldAt(sx,sy);return {x:snap(q.x),y:snap(q.y)}};
 function cursor(e){
   if(!plan)return;
   e.preventDefault();e.stopImmediatePropagation();
   if(e.type==='pointerdown'){
    if(drag)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,cam:{...cam},pan:plan.pan||e.button===2||e.shiftKey,at:pick(e)};
   }
   if(!drag||drag.id!==e.pointerId)return;
   if(e.type==='pointercancel'){drag=null;return}
   if(drag.pan){
     let u=(e.clientX-drag.x)*viewport.w/canvas.clientWidth/TW,v=(e.clientY-drag.y)*viewport.h/canvas.clientHeight/TH;
     let p=plan.focus;cam.x=clamp(drag.cam.x-u-v,p.x-22,p.x+22);cam.y=clamp(drag.cam.y+u-v,p.y-22,p.y+22)
   }else{
    let q=pick(e);if(linear(plan.type)&&!plan.moving)select(drag.at,q);else select(q)
   }
   if(e.type==='pointerup')drag=null
 }
 for(let evt of ['pointerdown','pointermove','pointerup','pointercancel'])canvas.addEventListener(evt,cursor,true);
 window.addEventListener('keydown',e=>{
  if(!plan||e.metaKey||e.ctrlKey||e.altKey)return;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  if(e.key==='Escape')cancel();if(e.key==='Enter')confirm();if(e.key.toLowerCase()==='r')turn()
 },true);
 return {active,start,camera,grid,ghost}
})();
