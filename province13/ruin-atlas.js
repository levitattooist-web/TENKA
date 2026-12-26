/* TENKA 12 • The field atlas.
 * Resources are reconstructed from the loaded world window. Only depletion,
 * notes, discoveries and the current bearing belong to the save. */
'use strict';
const fieldGoods = {
 timber:['Gather cedar',3,2,'craft'], stone:['Gather stone',2,3,'search'],
 herb:['Pick herbs',1,2,'pickup'], iron:['Salvage iron',1,4,'craft'],
 rice:['Gather rice',2,3,'pickup'], fish:['Catch fish',1,1,'search'],
 salt:['Lift salt crust',2,3,'pickup'], tea:['Pick tea',1,3,'pickup'],
 water:['Fill flask',0,0,'drink']
};

let fieldNodes=[], fieldLive=[], fieldStamp='', fieldStrokes=0;
const onSurvey=q=>!!state.seen[keyAt(Math.floor(q.x),Math.floor(q.y))];
const fieldReady=q=>!Object.hasOwn(state.harvest,q.id)||(state.harvest[q.id]>0&&state.harvest[q.id]<=state.day);
const fieldMerchants=()=>staticInteractions().filter(q=>q.kind==='merchant'&&onSurvey(q));
function initFieldSites(){
 fieldNodes=[];
 for(const o of props){
   if(!o.node||o.woodId||!fieldGoods[o.node])continue;
   const {x,y,node:good}=o;
   fieldNodes.push({x,y,kind:'site',id:o.id||good+'-'+Math.floor(x)+'-'+Math.floor(y),good,label:fieldGoods[good][0]})
 }
 fieldStamp='';lastMapSignature='';
}
function fieldTargets(){
 if(state.room)return [];
 const stamp=[state.day,explorationRevision,state.buildings.length,Math.min(3,state.water)].join('-');
 if(stamp!==fieldStamp){
   fieldLive=fieldNodes.filter(q=>fieldReady(q)&&onSurvey(q)&&(q.good!=='water'||state.water<3)&&!state.buildings.some(b=>Math.abs(q.x-b.x)<.79&&Math.abs(q.y-b.y)<.79));
   fieldStamp=stamp;
 }
 return fieldLive
}

function tickField(dt){
 if(state.room)return;
 fieldStrokes+=dt;
 if(fieldStrokes<.32)return;
 fieldStrokes=0;
 RuinAtlas.checkArrival()
}
function readChart(){
 if(state.ruin?.cave){toast('Read this road chart above ground.');return 0}
 const leads=RuinLand.sites.filter(q=>!state.discovered[q.id]&&!onSurvey(q)&&!state.ruin.rumours.includes(q.id))
  .sort((a,b)=>dist(a,player)-dist(b,player)).slice(0,3);
 if(!leads.length){toast('You already know every place on this sheet.');return 0}
 for(const q of leads)RuinAtlas.rumour(q.id);
 note('Ferry chart · '+leads.map(q=>q.name).join(' · '));
 toast('New leads on the atlas · '+leads.map(q=>q.name).join(', '));
 sfx('unlock');return leads.length
}
function fieldInteract(q){
 if(!fieldNodes.some(p=>q.id===p.id)||!fieldReady(q)||state.room||!canTouch(q))return;
 const good=q.good;
 if(good==='water'){
   if(state.water>=3){toast('Your flask is full.');return}
   state.water=3;animateActor('drink',q);toast('Cool spring water · Flask 3 / 3');sfx('heal')
 }else{
   const [,n,days,pose]=fieldGoods[good];
   const skill=['herb','rice','tea'].includes(good)?'foraging':['iron','stone'].includes(good)?'mining':null;
   const amount=state.harvest[q.id+'-left']||n+(skill&&rng(q.x,q.y,state.day)<.2*rankOf(skill)?1:0);
   const fitted=addCargo(good,amount);
   if(!fitted){toast('Make space in your pack first.');return}
   if(fitted<amount)state.harvest[q.id+'-left']=amount-fitted;
   else {if(skill)practise(skill);delete state.harvest[q.id+'-left'];state.harvest[q.id]=state.day+days}
   animateActor(pose,q);sfx('loot');artBurst(q.x,q.y,good==='herb'||good==='rice'?'heal':'gold');
   toast('+'+fitted+' '+ITEMS[good].name+(fitted<amount?' · '+(amount-fitted)+' left here':''))
 }
 fieldStamp='';lastMapSignature='';save()
}
const harvestSiteSprites={timber:'b_log_nwse',stone:'b_rock_medium',iron:'wild_ore',herb:'b_flowers_purple',tea:'j_shrub_round',rice:'b_sacks'};
function drawFieldSites(){
 if(state.room||buildMode)return;
 ctx.save();
 for(const q of fieldTargets()){
   const p=screen(q.x,q.y);if(p.x<0||p.x>viewport.w||p.y<0||p.y>viewport.h)continue;
   const wet=['water','fish','salt'].includes(q.good);
   const x=Math.round(p.x),y=Math.round(p.y),a=(visualTime*.55+q.x*.23+q.y*.15)%1;
   let gleam=y;
   if(harvestSiteSprites[q.good]){
     const fr=q.frame||sceneryFrame(Object.assign(q,{art:harvestSiteSprites[q.good]}));
     if(fr){
       const z=Math.min(1,(q.good==='timber'?38:q.good==='iron'?32:27)/fr.w),w=Math.round(fr.w*z),h=Math.round(fr.h*z);
       ctx.drawImage(fr.art,x-Math.round(fr.sx*z),y-Math.round(fr.sy*z),w,h);
       gleam-=Math.min(13,Math.round(fr.sy*z*.55))
     }
   }
   if(wet){
     ctx.strokeStyle='#def8edb3';ctx.lineWidth=1;
     ctx.beginPath();ctx.ellipse(x,y,3+a*5,1.5+2*a,.04,.1,Math.PI*1.68);ctx.stroke()
   }
   let rad=1+Math.round(Math.sin(a*Math.PI)**5*2);
   ctx.globalAlpha=.6+.4*Math.sin(a*Math.PI);
   ctx.fillStyle='#423b2866';ctx.fillRect(x-rad,gleam-4,rad*2+1,1);
   ctx.fillStyle=wet?'#dbffff':'#ffebaa';
   ctx.fillRect(x-rad,gleam-5,rad*2+1,1);ctx.fillRect(x,gleam-5-rad,1,rad*2+1);ctx.globalAlpha=1;
 }
 ctx.restore()
}

// The dial faces the game camera. North lies toward the upper right.
// Draw only a small neighbourhood, even after years of surveying.
travellerDial=function(c,w,h){
 const hw=w/2,hh=h/2,k=w/24,f=h/38;
 c.save();c.fillStyle='#112336';c.fillRect(0,0,w,h);
 c.strokeStyle='#8bada72a';c.lineWidth=.7;
 for(let y=3;y<h;y+=6){
   c.beginPath();for(let x=y%4===3?0:-8;x<=w;x+=16){c.moveTo(x-8,y+6);c.ellipse(x,y+6,8,5,0,Math.PI,Math.PI*2)}
   c.stroke()
 }
 function proj(q){return [hw+((q.x-player.x)-(q.y-player.y))*k,hh+((q.x-player.x)+(q.y-player.y))*f]}
 const x0=Math.floor(player.x),y0=Math.floor(player.y);
 c.save();c.translate(hw,hh);c.transform(k,f,-k,f,0,0);c.translate(-player.x,-player.y);
 for(let y=Math.max(0,y0-16);y<=Math.min(H-1,y0+16);y++)for(let x=Math.max(0,x0-16);x<=Math.min(W-1,x0+16);x++){
   if(!state.seen[keyAt(x,y)])continue;
   const t=tileAt(x,y);if(!t)continue;
   c.fillStyle=t.kind==='water'?'#3c7887':t.kind==='bridge'?'#ebc68a':t.road||t.kind==='path'?'#c9ac77':t.block?'#30463e':t.z>44?'#847d5e':'#607556';
   c.fillRect(x-.12,y-.12,1.24,1.24)
 }
 c.restore();
 function gem(q,color,r=2.5){
   const [x,y]=proj(q);if(x<2||y<2||x>w-2||y>h-2)return;
   ell(c,x,y,r+1,r+1,'#0f2134');poly(c,[[x-r,y],[x,y-r],[x+r,y],[x,y+r]],color)
 }
 for(const q of chests)if(!q.hidden&&q.items.length&&onSurvey(q))gem(q,'#ffda73');
 for(const q of doors)if(onSurvey(q))gem(q,'#e1a678');
 for(const q of state.buildings)if(q.name||['tent','cabin','deed'].includes(q.type))gem(q,'#bbf7e5',3.5);
 for(const q of state.marks)gem(q,'#f67d5f',3);
 c.fillStyle='#132137dc';c.fillRect(w-14,0,14,14);c.fillStyle='#ffdc99';c.font='bold 10px Georgia';c.textAlign='center';c.fillText('N',w-7,11);
 const goal=RuinAtlas.destination();
 if(goal){
   const [x,y]=proj(goal),dx=x-hw,dy=y-hh,scale=Math.max(1,Math.abs(dx)/(hw-8),Math.abs(dy)/(hh-8));
   c.save();c.translate(hw+dx/scale,hh+dy/scale);
   ell(c,0,0,6,6,'#672b23');
   if(scale>1){
     c.rotate(Math.atan2(dy,dx));poly(c,[[6.4,0],[-4,-4.7],[-2,0],[-4,4.7]],'#ffe48c')
   }else{ell(c,0,0,4.6,4.6,'#ffdd84');ell(c,0,0,2.2,2.2,'#a44330')}
   c.restore()
 }
 const a=player.facing||{x:1,y:1};
 c.translate(hw,hh);c.rotate(Math.atan2((a.x+a.y)*f,(a.x-a.y)*k));
 ell(c,0,0,5.5,5.5,'#1a2230');poly(c,[[7,0],[-3.5,3.6],[-2,0],[-3.5,-3.6]],'#fff3d6');
 c.restore()
};

const RuinAtlas=(()=>{
 const style=document.createElement('style');
 style.textContent=`
 #panel.open:has(#ra){left:50%;right:auto;top:calc(var(--r-t,16px) + 54px);bottom:calc(var(--r-b,16px) + 54px);transform:translateX(-50%);width:min(1060px,94vw);max-width:none;max-height:804px;margin-block:auto;height:calc(100% - var(--r-t,16px) - var(--r-b,16px) - 108px)}
 #panel:has(#ra) #panelHead{padding:11px 15px 11px 20px}
 #panel:has(#ra) #panelHead h2{font-size:23px}
 #panelBody:has(#ra){height:100%;padding:10px 13px 14px;overflow:hidden}
 #ra{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,34%);gap:15px;height:100%;min-height:0}
 #ra aside,#ra .ra-left{display:flex;flex-direction:column;gap:9px;min-width:0;min-height:0}
 #ra .ra-place{display:flex;min-width:0;align-items:center;gap:7px}
 #ra .ra-buttons{display:flex;gap:5px}
 #ra button{font-size:13px;line-height:1.26;min-height:42px;min-width:40px;padding:8px 11px}
 #ra .ra-buttons button{flex:1}
 #ra button[aria-pressed=true]{color:#ffdfa3;border-color:#d2b174;background:#30445d;box-shadow:inset 0 -3px 0 #c6a164}
 #ra .ra-left .ra-buttons :is(#zoomIn,#zoomOut){flex:0 0 auto;font:23px/1 Georgia;padding:4px 9px}
 #ra .ra-frame{position:relative;flex:1;box-shadow:0 0 0 1px #d5b47a,inset 0 0 0 3px #162134}
 #ra canvas{display:block;position:absolute;inset:0;width:100%;height:100%;cursor:crosshair;touch-action:none}
 #ra .ra-finds{overflow:auto;padding-right:4px;scrollbar-width:thin;scrollbar-color:#967e57 #121d32;flex:1;overscroll-behavior:contain}
 #ra .ra-place button:first-child{display:flex;width:100%;text-align:left;gap:8px;align-items:center;justify-content:space-between;font:16px/1.21 var(--r-serif);border-width:0 0 1px;border-radius:0;background:transparent;box-shadow:none;padding-inline:6px;border-color:#8da0b331}
 #ra .ra-place button:first-child:is(:hover,[aria-pressed=true]){background:#93774d22;border-color:#b89860}
 #ra .ra-place span{overflow-wrap:anywhere}
 #ra .ra-place small{display:block;font:12px/1.4 system-ui;color:#aabec9;margin-top:3px}
 #ra .ra-place b{font:14px/1.4 Georgia;color:#efd198;white-space:nowrap}
 #ra .ra-card{border:1px solid #a8875590;background:linear-gradient(150deg,#2e4056ac,#26364c70);padding:12px}
 #ra h3{font:500 21px/1.2 Georgia;letter-spacing:.3px;margin:6px 0 7px;color:#ffda98;overflow-wrap:anywhere}
 #ra .ra-overline{font:600 10px/1.3 system-ui;letter-spacing:1.45px;text-transform:uppercase;color:#cbb182}
 #ra p{font-size:13px;line-height:1.5;color:#d3d9dc;margin:5px 0 9px}
 #ra .ra-key{font-size:12px;line-height:1.35;margin:0;color:#c8ced5}
 #ra .ra-key strong{color:#f6d494;font-weight:500}
 #ra form{display:flex;gap:4px}
 #ra input{min-width:0;flex:1;padding:7px 9px;color:#f7dfad;background:#101a2d;border:1px solid #987c4a;font:16px Georgia;border-radius:2px}
 @media(max-width:790px),(max-height:555px){
   #panel.open:has(#ra){width:calc(100vw - 20px);height:calc(100% - 20px);top:10px;bottom:10px;max-height:none}
   #panelBody:has(#ra){padding:9px 10px;overflow:auto}
   #ra{display:flex;flex-direction:column;height:auto;gap:10px}
   #ra .ra-frame{flex:none;height:clamp(240px,43vh,480px)}
   #ra .ra-finds{overflow:visible}
   #ra .ra-left .ra-buttons button{padding-inline:4px;font-size:12px}
 }
 @media(max-width:790px){#panel:has(#ra) #panelHead{padding-block:6px}}
 @media(max-height:555px) and (min-width:690px){#ra{display:grid;grid-template-columns:minmax(0,1fr) 290px}#ra .ra-frame{height:51vh}#ra .ra-left{position:sticky;top:0}}
 `;
 document.head.append(style);
 const esc=v=>escapeHtml(v??'');
 const distances=q=>Math.round(dist(player,q)*1.4);
 const metres=n=>n>=1000?(n/1000).toFixed(2)+' km':n+' m';
 const chartKey=()=>state.ruin?.cave?'adit-'+state.ruin.cave:'destination';
 const portal=()=>state.ruin?.cave?RuinLand.portals.find(p=>p.out&&p.to.id===state.ruin.cave):null;
 function sameLayer(x,y){
   const out=portal();
   return out?y<67&&Math.abs(out.x-x)<32:y>=67
 }
 const directions=['E','SE','S','SW','W','NW','N','NE'],runes=['→','↘','↓','↙','←','↖','↑','↗'];
 function cardinal(q){if(distances(q)<1)return '';return directions[(Math.round(Math.atan2(q.y-player.y,q.x-player.x)*4/Math.PI)+8)%8]}
 function screenArrow(q){
   const dx=q.x-player.x,dy=q.y-player.y;
   return runes[(Math.round(Math.atan2(dy+dx,dx-dy)*4/Math.PI)+8)%8]
 }
 function destination(){
   const d=state.atlas?.[chartKey()];
   if(!d)return null;
   if(typeof d==='string')return RuinLand.sites.find(q=>q.id===d);
   if(d.property)return state.buildings.find(b=>b.id===d.property);
   return d
 }
 function bearing(){
   if(state.room)return '';
   const q=destination();if(!q)return '';
   return screenArrow(q)+'\uFE0E  '+(q.name||buildingName(q.type)).slice(0,31)+' · '+metres(distances(q))+' '+cardinal(q)
 }
 function checkArrival(){
   if(!state.atlas?.[chartKey()])return;
   const q=destination();if(q&&dist(player,q)>1.75)return;
   if(q)toast('Reached '+(q.name||buildingName(q.type)));
   delete state.atlas[chartKey()];lastMapSignature=''
 }
 function rumour(id){
   if(!RuinLand.sites.some(q=>q.id===id)||state.discovered[id]||state.ruin.rumours.includes(id))return false;
   state.ruin.rumours.push(id);return true
 }
 const ink='#253333',cream='#fff0c5',red='#ac3828',teal='#365955';
 function text(c,s,x,y,size,fill=ink,weight=500,width=140){
   c.font=weight+' '+size+'px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=fill;c.fillText(s,x,y,width)
 }
 function stroke(c,x,y,X,Y,col=ink,n=1){
   c.lineWidth=n;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function pine(c,x,y,h,color=ink){
   stroke(c,x,y,x,y-h,color,.9);
   for(let i=0;i<3;i++){let v=y-h*(.24+i*.22),w=h*(.24-i*.055);
     poly(c,[[x-w,v],[x,v-h*.36],[x+w,v],[x-.1*w,v-h*.08]],color)}
 }
 function hills(c,x,y,h){
   let t=x-h*.12;
   poly(c,[[x-h,y],[t,y-h],[t+h*.16,y-h*.84],[x+h*.84,y]],'#787764');
   poly(c,[[x-h,y],[t,y-h],[x-.4*h,y-.18*h]],'#bba979');
   poly(c,[[t,y-h],[x+.2*h,y-.59*h],[x-.04*h,y-.68*h],[x-.14*h,y-.62*h],[x-.3*h,y-.66*h],[x-.5*h,y-.52*h]],cream);
   for(let i=0;i<5;i++)stroke(c,x+i*h*.11,y-h*(.65-i*.11),x+(i*.11+.13)*h,y-h*(.4-i*.1),'#434d48bd',.6)
 }
 function torii(c,x,y,s=1){
   for(let i of [-1,1])stroke(c,x+i*7*s,y,x+i*6*s,y-16*s,red,2*s);
   stroke(c,x-9*s,y-12*s,x+9*s,y-12*s,red,2*s);
   stroke(c,x-11*s,y-16*s,x+11*s,y-16*s,red,3*s);
   stroke(c,x-13*s,y-18*s,x+13*s,y-18*s,ink,2*s)
 }
 function cloud(c,x,y,r,col){
   c.beginPath();c.moveTo(x-r,y);c.lineTo(x-.6*r,y);
   c.bezierCurveTo(x-.45*r,y-r*.08,x-.42*r,y-r*.18,x-.19*r,y-r*.14);
   c.bezierCurveTo(x-.17*r,y-r*.47,x+.29*r,y-r*.35,x+.27*r,y-r*.12);
   c.bezierCurveTo(x+.62*r,y-r*.21,x+.38*r,y,x+r,y);
   c.strokeStyle=col;c.lineWidth=.9;c.stroke();
   stroke(c,x-.75*r,y+3,x+.56*r,y+3,col,.7)
 }
 function compass(c,x,y,r){
   c.save();c.translate(x,y);c.globalAlpha=.69;
   for(let a of [.12,.64,.7,1]){
     c.strokeStyle='#6c5334';c.lineWidth=a===1?.8:.5;c.beginPath();c.arc(0,0,r*a,0,Math.PI*2);c.stroke()
   }
   for(let i=0;i<32;i++){
     c.rotate(Math.PI/16);stroke(c,0,-r,0,-r*(i%4?.94:.87),'#6c5334',.7)
   }
   for(let i=0;i<8;i++){
     const z=i%2?r*.51:r*.81;
     poly(c,[[0,-z],[0,0],[r*.11,-r*.12]],i?ink:red);
     poly(c,[[0,-z],[0,0],[-r*.11,-r*.12]],i?'#aa8552':'#c96b45');
     c.rotate(Math.PI/4)
   }
   disc(c,0,0,r*.098,red);
   text(c,'N',0,-r*1.26,r*.48,ink,700);
   c.restore()
 }
 function disc(c,x,y,r,color){
   ell(c,x,y,r+1,r+1,cream);ell(c,x,y,r,r,color)
 }
 const tint={cedar:'#839460',wood:'#a8ae73',bamboo:'#919e6b',marsh:'#8caa8a',lake:'#9baf84',ridge:'#ad9a79',coast:'#cebc87',farm:'#c4b377'};
 const ground={cliff:'#5d5948',water:'#43848b',bank:'#abb280',bridge:'#9d693c',stone:'#ae9e80',ruinstone:'#968776',path:'#d7ad6e'};
 const siteNames={village:'Settlement',shrine:'Shrine',works:'Industrial ruin',tower:'Watchtower',camp:'Encampment',cave:'Cavern',fort:'Stronghold'};
 let entries=[],selection,tab,canvas,observer,paper,grain,ctx2,dw,dh,cx,cy,scale,pinning,queued;
 const project=q=>[dw/2+(q.x-cx)*scale,dh/2+(q.y-cy)*scale];
 const reveals=new Map(),cells=new Map();
 const charted=q=>state.discovered[q.id]||onSurvey(q);
 const sorted=(a,b)=>dist(a,player)-dist(b,player);
 const same=(a,b)=>a&&b&&Math.abs(a.x-b.x)<.01&&Math.abs(a.y-b.y)<.01;
 const current=()=>({x:player.x,y:player.y,name:RuinLand.region(player.x,player.y).name,group:'here'});
 const visible=(q,d=10)=>Math.abs(q.x-cx)*scale<dw/2+d&&Math.abs(q.y-cy)*scale<dh/2+d;
 function catalogue(){
   const list=[];
   const out=portal();
   if(out)list.push({...out,group:'places',vis:true,name:'Way out',badge:out.to.name,type:'cave',target:out,desc:'Daylight filters down the entrance shaft.'});
   for(const q of out?[]:RuinLand.sites){
     const visited=charted(q);
     if(visited||state.ruin.rumours.includes(q.id))
       list.push({...q,target:q.type==='cave'&&visited?RuinLand.portals.find(p=>p.id==='in-'+q.id):null,group:'places',vis:!!visited,badge:visited?siteNames[q.type]||'Surveyed':'Rumour',label:q.name})
   }
   for(const b of out?[]:state.buildings)if(b.name||['tent','deed','cabin','storage','chest'].includes(b.type)){
     list.push({...b,name:b.name||buildingName(b.type),badge:b.name?buildingName(b.type):'Property',group:'camp',
       target:b.type==='deed'?doors.find(q=>q.id===b.room):{...b,kind:'building'},property:b.id})
   }
   state.marks.forEach((q,i)=>sameLayer(q.x,q.y)&&list.push({...q,name:q.note,badge:'Note',group:'camp',mark:i}));
   const nearby=[...fieldTargets(),...doors,...fieldMerchants(),...chests.filter(q=>!q.hidden&&q.items.length),...drops.filter(q=>q.items.length)];
   if(typeof RuinHearth!=='undefined')nearby.push(...RuinHearth.targets());
   for(const q of nearby)if(onSurvey(q)&&dist(q,player)<22){
     let badge=({door:'Doorway',merchant:'Merchant',loot:'Cache',settler:'Survivor'})[q.kind]||'Supplies';
     list.push({x:q.x,y:q.y,badge,group:'nearby',target:q,name:q.label||q.name||badge})
   }
   entries=list.sort(sorted)
 }
 function surveys(){
   // Index explored cells once on opening, then only visit the visible 32-tile bins.
   reveals.clear();cells.clear();
   for(const k in state.seen)if(state.seen[k]){
     const i=k.indexOf(','),x=+k.slice(0,i),y=+k.slice(i+1),id=(x>>5)+1000*(y>>5);
     if(!sameLayer(x,y))continue;
     if(!reveals.has(id))reveals.set(id,[]);
     reveals.get(id).push(y*W+x)
   }
 }
 function swatch(k,x,y){
   let t=cells.get(k);if(t)return t;
   const v=RuinLand.sample(x,y);
   t={biome:v.biome,kind:v.kind,z:v.z||0,road:v.kind==='path'||v.kind==='bridge',cliff:v.kind==='cliff',field:v.field,tree:v.tree,under:v.biome==='under'};
   t.color=t.under?(t.cliff?'#3d4845':'#c2a071'):t.field?'#c2af6e':ground[v.kind]||tint[v.biome]||'#94a574';
   if(cells.size<48000)cells.set(k,t);
   return t
 }
 function makePaper(){
   const surface=()=>{
     let layer=document.createElement('canvas');layer.width=Math.ceil(dw);layer.height=Math.ceil(dh);return layer
   };
   paper=surface();grain=surface();
   const c=paper.getContext('2d'),g=grain.getContext('2d');
   let wash=c.createLinearGradient(0,0,dw*.2,dh);
   wash.addColorStop(0,'#c1a574');wash.addColorStop(.42,'#ebd9ad');wash.addColorStop(1,'#cab282');
   c.fillStyle=wash;c.fillRect(0,0,dw,dh);
   c.globalAlpha=.37;
   for(let i=0;i<300;i++){
     const x=rng(i,86)*dw,y=rng(i,13)*dh;
     ell(c,x,y,dw*(.03+.16*rng(i,1)),dh*(.01+.19*rng(i,5)),i%2?'#ffe2b51e':'#69442e0d')
   }
   c.globalAlpha=.48;
   for(let i=0;i<70;i++)cloud(c,rng(i,6)*dw,rng(i,9)*dh,24+62*rng(i,21),i%3?'#84602a50':'#fff3ccaa');
   c.globalAlpha=.22;
   for(let i=0;i<dw/29+2;i++)hills(c,29*i,41+rng(i,5)*26,34+rng(i,28)*38);
   c.globalAlpha=.32;c.strokeStyle='#2b595993';
   for(let y=dh-48;y<dh+12;y+=8)for(let i=0;i<dw/24+2;i++){
     let x=24*i+(Math.round(y/8)%2)*12;
     for(let r of [5,9,12]){c.beginPath();c.arc(x,y+14,r,Math.PI,2*Math.PI);c.stroke()}
   }
   const vignette=g.createRadialGradient(dw*.5,dh*.5,0,dw*.5,dh*.5,Math.hypot(dw,dh)/2);
   vignette.addColorStop(.52,'#65402600');vignette.addColorStop(1,'#65402661');
   g.fillStyle=vignette;g.fillRect(0,0,dw,dh);
   for(let i=0;i<dw*dh/17;i++){
     g.fillStyle=i%2?'#432b1612':'#ffefd224';g.fillRect(rng(i,17)*dw,rng(i,11)*dh,1+3*rng(i,4),.9)
   }
   g.strokeStyle='#6e593a99';g.lineWidth=.8;
   for(let i of [4,7])g.strokeRect(i+.5,i+.5,dw-i*2-1,dh-i*2-1);
   for(let x of [8,dw-8])for(let y of [8,dh-8])poly(g,[[x-5,y],[x,y-5],[x+5,y],[x,y+5]],'#76502e');
   for(let x=20;x<dw-15;x+=10)for(let [y,d] of [[7,1],[dh-7,-1]])stroke(g,x,y,x,y+(x%50?2:5)*d,'#513f2680',.8)
 }
 function terrain(c){
   const u=scale,detail=u>=4,land=[];
   const left=Math.max(0,Math.floor((cx-dw/(2*u))/32)),right=Math.min(W>>5,Math.floor((cx+dw/(2*u))/32)),
    top=Math.max(0,Math.floor((cy-dh/(2*u))/32)),bottom=Math.min(H>>5,Math.floor((cy+dh/(2*u))/32));
   const stride=u>=1?1:u>=.45?2:3;
   for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
     const keys=reveals.get(i+j*1000);if(!keys)continue;
     for(let idx=0;idx<keys.length;idx+=stride){
       const k=keys[idx],x=k%W,y=Math.floor(k/W),a=dw/2+(x+.5-cx)*u,b=dh/2+(y+.5-cy)*u;
       if(a<-u||b<-u||a>dw+u||b>dh+u)continue;
       if(!detail&&u<1){c.fillStyle='#56735c';c.fillRect(a-1,b-1,2,2);continue}
       const t=swatch(k,x,y);
       if(detail){
         // Adjacent patches share the same inked corners. A feathery outside
         // edge keeps the limit of exploration visible without a survey grid.
         const edge=!(state.seen[keyAt(x-1,y)]&&state.seen[keyAt(x+1,y)]&&state.seen[keyAt(x,y-1)]&&state.seen[keyAt(x,y+1)]);
         if(edge){
           ell(c,a,b,u*(.71+rng(x,y,7)*.32),u*(.75+rng(x,y,8)*.32),'#69533422');
           for(let n=0;n<5;n++){
             const dx=(rng(x,y,11+n)-.5)*u*1.76,dy=(rng(x,y,16+n)-.5)*u*1.58;
             ell(c,a+dx,b+dy,u*.17,u*.15,'#76573434')
           }
         }
         land.push({k,x,y,a,b,t,edge})
       }else{
         c.fillStyle=t.color;c.fillRect(a-u*.5,b-u*.5,u+.55,u+.55)
       }
     }
   }
   if(!detail)return;
   c.lineJoin='round';
   for(const {x,y,a,b,t} of land){
     c.beginPath();
     for(let j=0;j<4;j++){
       const i=(j===1||j===2)?1:0,v=j<2?0:1;
       const px=a+u*(i-.5+(rng(x+i,y+v,72)-.5)*.34),py=b+u*(v-.5+(rng(x+i,y+v,20)-.5)*.32);
       if(!j)c.moveTo(px,py);else c.lineTo(px,py)
     }
     c.closePath();c.fillStyle=c.strokeStyle=t.color;c.lineWidth=1.08;c.stroke();c.fill()
   }
   for(const {x,y,k,a,b,t,edge} of land){
     const rand=rng(x,y,17);
     if(t.road){
       const px=a+u*(rand-.5)*.6,py=b+u*(rng(x,y,31)-.5)*.6;
       ell(c,px,py,u*.62,u*.59,'#fce1ab29');
       if(rand>.48){
         ell(c,px,py,u*.12,u*.08,'#8960325e');
         ell(c,px,py-u*.04,u*.1,u*.056,'#fff2bf91');
         ell(c,px+u*.21,py+u*.1,u*.061,u*.04,'#74533060')
       }
       if(t.kind==='bridge'){for(let i=-1;i<=1;i++)stroke(c,a-u*.42,b+i*u*.27,a+u*.42,b+i*u*.27,'#755335',1.4)}
       continue
     }
     if(t.kind==='water'){
       stroke(c,a-u*.34,b-u*.27,a+u*.18,b-u*.31,'#c6e2ce85',.8);
       stroke(c,a-u*.06,b+u*.22,a+u*.33,b+u*.17,'#c6e2ceca',.9);continue
     }
     if(t.cliff)ell(c,a,b,u*.72,u*.62,'#5c453759');
     if(t.z>0)ell(c,a,b,u*.65,u*.65,'rgba(253,221,168,'+Math.min(.36,t.z*.003)+')');
     if(!edge&&cells.has(k+W)&&Math.floor(t.z/17)!==Math.floor(cells.get(k+W).z/17))stroke(c,a-u*.52,b+u*.4,a+u*.54,b+u*.56,'#63432593',.85);
     if(u<6)continue;
     if(t.biome==='ridge'&&rand>.81)hills(c,a,b+u*.41,u*.9);
     if(t.field&&rand>.25)for(let i=-1;i<2;i++)stroke(c,a-u*.28,b+i*u*.21,a+u*.29,b+(i-.51)*u*.21,'#734c2971',1);
     if(t.cliff){
       for(let i=-1;i<=1;i++)stroke(c,a+i*u*.29,b-u*.26,a+(i+.65)*u*.29,b+u*.24,'#1c302d66',.92)
     }
     if(t.tree&&!state.woods?.['stem-'+k]?.empty){
       pine(c,a,b+u*.37,Math.min(23,u*(.89+rand*.34)),rand>.8?'#264438fd':'#2a4b33de')
     }else if(!t.under&&!t.cliff&&['cedar','wood','bamboo'].includes(t.biome)&&rand>.43){
       const l=u*(.095+rng(x,y,9)*.17);
       const px=a+u*(rng(x,y,4)-.5)*.64,py=b+u*(rng(x,y,6)-.5)*.64;for(let i=-1;i<=1;i++)stroke(c,px,py+l*.5,px+i*l*.53,py-l*(i===0?.61:.31),'#38503191',.9)
     }
     if(t.biome==='marsh'&&rand>.64)for(let i=-1;i<=1;i++)stroke(c,a,b+u*.2,a+i*u*.19,b-u*.18,'#2d674fce',1);
     ell(c,a+(rand-.5)*u,b+(.5-rng(x,y))*u,u*.08,u*.054,'#64412439')
   }
 }
 function symbol(c,q,x,y,chosen){
   const home=q.group==='camp',near=q.group==='nearby',r=near?4:10;
   if(chosen){ell(c,x,y,r+5,r+5,'#fff3bd');ell(c,x,y,r+3,r+3,red)}
   if(near){
     disc(c,x,y,r,q.target.kind==='loot'?'#d58423':q.target.kind==='merchant'?'#84472a':'#224a4f');return
   }
   disc(c,x,y,r,home?teal:q.vis?ink:'#b54e32');
   if(!home&&!q.vis){text(c,'?',x,y+.5,16,cream,700);return}
   if(home&&q.mark!=null){
     stroke(c,x-3,y+5,x-3,y-6,cream,1.4);poly(c,[[x-3,y-6],[x+5,y-4],[x-3,y]],cream);return
   }
   if(home||q.type==='village'||q.type==='fort'){
     poly(c,[[x-8,y],[x,y-6],[x+8,y]],cream);c.fillStyle=cream;c.fillRect(x-5,y+1,10,4);c.fillStyle=home?teal:ink;c.fillRect(x-1,y+2,2,3);return
   }
   if(q.type==='shrine'){ell(c,x,y,9,9,cream);torii(c,x,y+5,.57);return}
   if(q.type==='works'){
     poly(c,[[x-6,y+4],[x-6,y-7],[x-3,y-7],[x-3,y-1],[x+1,y-4],[x+1,y-1],[x+6,y-4],[x+6,y+4]],cream);return
   }
   if(q.type==='cave'){
     poly(c,[[x-7,y+4],[x,y-6],[x+7,y+4]],cream);ell(c,x,y+4,2.5,4,ink);return
   }
   poly(c,[[x,y-6],[x+6,y+4],[x-6,y+4]],cream);poly(c,[[x,y-2],[x+2,y+4],[x-2,y+4]],ink)
 }
 function draw(){
   if(!canvas?.isConnected||!dw||!dh)return;
   const c=ctx2;
   c.save();c.scale(canvas.width/dw,canvas.height/dh);
   c.drawImage(paper,0,0,dw,dh);terrain(c);
   c.drawImage(grain,0,0,dw,dh);
   const unit=[2,5,10,20,50,100,200,500,1000].find(n=>n/1.4*scale>=46)||1000;
   const span=unit/1.4*scale;
   c.fillStyle='#f1d9a5d9';c.fillRect(12,dh-38,span+14,26);
   text(c,metres(unit),19+span/2,dh-28,12,ink,600);
   stroke(c,19,dh-19,19+span,dh-19,ink,1.2);
   for(let i=0;i<3;i++)stroke(c,19+i*span/2,dh-19,19+i*span/2,dh-23,ink,1);
   ell(c,dw-51,55,35,39,'#ecd7abcb');compass(c,dw-51,58,30);
   const target=selection||destination(),[px,py]=project(player),marks=[];
   if(target&&!same(player,target)){
     c.setLineDash([5,5]);stroke(c,px,py,...project(target),red,2);c.setLineDash([])
   }
   if(selection?.ground){const [x,y]=project(selection);disc(c,x,y,5,red)}
   for(const group of ['nearby','places','camp']){
     for(const q of entries){
       const chosen=same(target,q);
       if(q.group!==group||!visible(q)||group==='nearby'&&scale<9&&!chosen)continue;
       const [x,y]=project(q);
       if(!chosen&&scale<4&&marks.some(([a,b])=>Math.hypot(a-x,b-y)<15))continue;
       symbol(c,q,x,y,chosen);
       if(group!=='nearby'||chosen)marks.push([x,y,q,chosen])
     }
   }
   const labels=[];
   for(const [x,y,q,chosen] of marks.sort((a,b)=>Number(b[3])-Number(a[3]))){
     c.font='600 13px Georgia,serif';const w=Math.min(163,c.measureText(q.name).width+15),a=clamp(x,11+w/2,dw-11-w/2);
     let b=(y>dh-54||py-y>9&&py-y<41&&Math.abs(px-a)<w/2+8)?y-25:y+25;
     if(!chosen&&(scale<1.4||labels.some(([u,v,l])=>Math.abs(v-b)<21&&Math.abs(u-a)<(w+l)/2+4)))continue;
     c.fillStyle=chosen?'#9e3324':'#233638de';c.fillRect(a-w/2,b-10,w,20);text(c,q.name,a,b+.6,13,cream,600,w-10);
     labels.push([a,b,w])
   }
   if(visible(player)){
     disc(c,px,py,7,red);ell(c,px,py,3,3,cream)
   }
   c.restore()
 }
 function invalidate(){
   if(queued)return;
   queued=requestAnimationFrame(()=>{queued=0;draw()})
 }
 function fit(list){
   let x1=player.x-10,x2=player.x+10,y1=player.y-10,y2=player.y+10;
   function extend(x,y){x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y)}
   for(let q of list)extend(q.x,q.y);
   if(list===entries)for(let group of reveals.values())for(let k of group)extend(k%W,Math.floor(k/W));
   cx=(x1+x2)/2;cy=(y1+y2)/2;
   scale=Math.max(.08,Math.min((dw-86)/(x2-x1),(dh-94)/(y2-y1),26));invalidate()
 }
 function focus(q){
   pinning=false;selection=q;
   fit(q?[q]:[]);detail();invalidate()
 }
 function inspect(q){
   if(!q||q.ground)return q?RuinLand.region(q.x,q.y).desc:'';
   if(q.property)return BUILD[q.type]?.lore||'Your shelter on the road.';
   if(q.mark!=null)return 'A note left on your travels.';
   if(q.group==='places')return q.desc||'';
   if(q.target)return q.target.good==='water'?'Refill your flask.':ITEMS[q.target.good]?.lore||'Walk over to inspect it.';
   if(q.group==='here')return RuinLand.region(q.x,q.y).desc;
   return q.desc||''
 }
 function action(q){
   if(!q)return '';
   const target=q.target;
   if(target){
     if(target.kind==='door')return 'Enter';
     if(target.kind==='portal')return target.out?'Leave':'Descend';
     if(target.kind==='loot')return 'Search';
     if(target.kind==='merchant'||target.kind==='settler')return 'Talk';
     if(target.kind==='site')return target.good==='water'?'Refill':'Gather';
     return 'Approach'
   }
   return 'Walk here'
 }
 function updateList(){
   const pane=$('raFollows'),empty=tab==='camp'?'Pitch a tent, name a house or pin a note to mark your first stop.':tab==='nearby'?'Walk further to find supplies.':'Read a chart to find new leads.';
   let links='';
   for(const [i,q] of entries.entries())if(tab===q.group){
     links+='<div class="ra-place"><button '+(q.group==='places'?'data-site="'+esc(q.id)+'" ':'')+'aria-pressed="'+(selection===q)+'" onclick="RuinAtlas.choose('+i+')"><span>'+esc(q.name)+'<small>'+esc(q.badge)+'</small></span><b>'+metres(distances(q))+' '+cardinal(q)+'</b></button></div>'
   }
   pane.innerHTML=links||'<p>'+empty+'</p>';
   for(const b of document.querySelectorAll('[data-atlas-tab]'))b.setAttribute('aria-pressed',String(tab===b.dataset.atlasTab))
 }
 function detail(){
   const q=selection||current(),isTarget=same(destination(),q),near=dist(player,q)<=19&&onSurvey(q);
   $('raPin').textContent=pinning?'Cancel':'+ Pin';
   $('raPin').setAttribute('aria-pressed',String(pinning));
   const help=pinning?
     '<div class="ra-overline">Field note</div><p>Tap surveyed ground to position your pin.</p><form id="raNote"><input id="raText" placeholder="Name this spot" maxlength="42" aria-label="Pin name" autocomplete="off" required><button class="primary">Save pin</button></form>':
     '<div class="ra-overline">'+(q.group==='here'?'Your position':esc(q.badge||'Surveyed ground')+' · '+metres(distances(q))+' '+cardinal(q))+'</div>'+
     '<h3>'+esc(q.name)+'</h3><p>'+esc(inspect(q))+'</p>'+
     '<div class="ra-buttons">'+(q.group==='here'?(destination()?'<button onclick="RuinAtlas.stop()">Clear bearing</button>':''):
       '<button id="raTrack" '+(isTarget?'onclick="RuinAtlas.stop()">Clear bearing':'class="primary" onclick="RuinAtlas.track()">Track')+'</button>'+
       (near?'<button id="raWalk" '+(isTarget?'class="primary" ':'')+'onclick="RuinAtlas.walk()">'+action(q)+'</button>':''))+
       (q.mark!=null?'<button onclick="RuinAtlas.remove()" aria-label="Remove pin">Remove</button>':'')+'</div>';
   $('raFocus').innerHTML=help;
   if(pinning)$('raNote').onsubmit=e=>{
     e.preventDefault();
     const name=$('raText').value.trim();if(!name||!onSurvey(selection))return;
     state.marks.push({x:selection.x,y:selection.y,note:name});
     lastMapSignature='';save();catalogue();tab='camp';focus(entries.find(e=>e.mark===state.marks.length-1));sfx('quest')
   };
   updateList();
   if(!pinning&&selection)$('raFollows').querySelector('[aria-pressed="true"]')?.scrollIntoView({block:'nearest'})
 }
 function tap(point){
   const [x,y]=[Math.floor(cx+(point.x-dw/2)/scale)+.5,Math.floor(cy+(point.y-dh/2)/scale)+.5],p={x,y};
   if(!pinning){
     const clicked=entries.filter(q=>scale>=9||q.group!=='nearby').map(q=>{
       const [a,b]=project(q),d=Math.min(Math.hypot(a-point.x,b-point.y),q.group==='nearby'?Infinity:
         Math.max(0,Math.abs(a-point.x)-38)+Math.abs(b+25-point.y)+6);
       return {q,d}
     }).filter(({q,d})=>d<(q.group==='nearby'?12:16)).sort((a,b)=>a.d-b.d)[0]?.q;
     if(clicked){tab=clicked.group;selection=clicked;detail();invalidate();return}
   }
   if(!sameLayer(x,y)||!onSurvey(p)){$('raKey').textContent='This ground is uncharted. Follow a bearing or tap explored land.';return}
   const title=RuinLand.region(x,y).name;
   selection={...p,name:title,ground:true};
   const value=$('raText')?.value;
   detail();invalidate();
   if(pinning){
     if(value)$('raText').value=value;
     $('raText').focus()
   }
 }
 function zoom(z,x=dw/2,y=dh/2){
   z=clamp(z,Math.min(dw,dh)/Math.max(W,H)*.9,38);
   cx=clamp(cx+(x-dw/2)*(1/scale-1/z),0,W);cy=clamp(cy+(y-dh/2)*(1/scale-1/z),0,H);
   scale=z;invalidate()
 }
 function bind(){
   const m=canvas,touches=new Map();
   let moved=false;
   function point(e){const r=m.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
   m.onwheel=e=>{e.preventDefault();let p=point(e);zoom(scale*Math.exp(-e.deltaY*.0016),p.x,p.y)};
   m.onpointerdown=e=>{
     e.preventDefault();m.setPointerCapture(e.pointerId);
     touches.set(e.pointerId,point(e));moved=touches.size>1
   };
   m.onpointermove=e=>{
     let old=touches.get(e.pointerId);if(!old)return;
     let p=point(e);if(!moved&&dist(p,old)<4)return;
     moved=true;
     const other=[...touches.values()].find(v=>v!==old);
     if(other){
       zoom(scale*dist(p,other)/Math.max(1,dist(old,other)),(old.x+other.x)/2,(old.y+other.y)/2)
     }
     const step=other?2:1;
     cx=clamp(cx-(p.x-old.x)/(scale*step),0,W);cy=clamp(cy-(p.y-old.y)/(scale*step),0,H);invalidate();touches.set(e.pointerId,p)
   };
   m.onpointercancel=e=>{touches.delete(e.pointerId);moved=true};
   m.onpointerup=e=>{if(!touches.delete(e.pointerId))return;if(!moved&&!touches.size)tap(point(e))};
   $('zoomOut').onclick=()=>zoom(scale/1.55);$('zoomIn').onclick=()=>zoom(scale*1.55);
   $('zoomReset').onclick=()=>fit([]);$('raKnown').onclick=()=>fit(entries);
   $('raPin').onclick=()=>{
     if(pinning){focus(null);return}
     pinning=true;selection={...current(),ground:true};fit([]);detail()
   };
   function resizeMap(){
     if(!m.isConnected)return;
     const {width,height}=m.getBoundingClientRect();
     if(width<1||height<1||width===dw&&height===dh&&ctx2?.canvas===m)return;
     dw=width;dh=height;
     const dpr=Math.min(2,devicePixelRatio||1);
     m.width=Math.ceil(dw*dpr);m.height=Math.ceil(dh*dpr);
     ctx2=m.getContext('2d');makePaper();invalidate()
   }
   observer?.disconnect();observer=new ResizeObserver(resizeMap);resizeMap();observer.observe(m)
 }
 function sheet(){
   const region=RuinLand.region(player.x,player.y),out=portal();
   surveys();catalogue();
   const target=destination();selection=target&&entries.find(q=>same(q,target))||target||(out?entries.find(q=>q.out):null);
   tab=selection?.group||'places';pinning=false;
   panel(out?out.to.name:region.name,(out?'Underground':'Field atlas')+' · '+clockLabel(),
    '<div id="ra"><div class="ra-left"><div class="ra-buttons"><button id="zoomOut" aria-label="Zoom out">−</button><button id="zoomIn" aria-label="Zoom in">+</button><button id="zoomReset">Centre</button><button id="raKnown">Known land</button><button id="raPin">+ Pin</button></div>'+
    '<div class="ra-frame"><canvas id="bigMap" aria-label="North-up map of surveyed ground"></canvas></div>'+
    '<p class="ra-key" id="raKey"><strong>Red ring</strong> · you　 <strong>?</strong> · rumour　 <strong>Teal</strong> · home or note. Drag to pan. Pinch to zoom.</p></div>'+
    '<aside><div id="raFocus" class="ra-card"></div><div class="ra-buttons">'+[['places','Places'],['camp','Homes'],['nearby','Nearby']].map(([id,title])=>'<button data-atlas-tab="'+id+'" onclick="RuinAtlas.switchTab(this.dataset.atlasTab)">'+title+'</button>').join('')+'</div>'+
    '<div id="raFollows" class="ra-finds"></div></aside></div>','map');
   canvas=$('bigMap');bind();fit(selection?[selection]:[]);detail();$('panelBody').scrollTop=0
 }
 function remove(){
   const i=selection?.mark;if(i==null)return;
   if(same(destination(),selection))delete state.atlas[chartKey()];
   state.marks.splice(i,1);save();lastMapSignature='';catalogue();focus(null)
 }
 function track(){
   if(!selection)return;
   const {x,y,name,id,property}=selection;
   state.atlas[chartKey()]={x,y,name,id,property};
   lastMapSignature='';save();closePanel();toast('Follow the gold arrow on your compass.')
 }
 function stop(){delete state.atlas[chartKey()];save();lastMapSignature='';detail();invalidate()}
 function walk(){
   const q=selection;
   if(!q||!onSurvey(q)||dist(player,q)>19)return;
   closePanel();if(q.target)return approach(q.target);
   moveTo(q.x,q.y);
   if(!waypoints.length&&dist(player,q)>.75)toast('No clear path. Try another approach.')
 }
 function choose(i){if(entries[i])focus(entries[i])}
 function switchTab(next){tab=next;updateList();$('raFollows').scrollTop=0}
 return {sheet,choose,switchTab,walk,track,stop,destination,checkArrival,bearing,rumour,remove}
})();
openMap=function(play=true){
 if(paused||buildMode)return;
 if(state.room)return roomPlan();
 if(play)sfx('click');
 RuinAtlas.sheet()
};
