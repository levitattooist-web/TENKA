/* TENKA • The traveller's atlas
   A district keeps only its changing resources. The station ledger in atlas
   persists independently of region streaming. Local coordinates point north. */
'use strict';
const fieldGoods = {
 timber:['Gather cedar',3,2,'craft'], stone:['Gather stone',2,3,'search'],
 herb:['Pick herbs',1,2,'pickup'], iron:['Salvage iron',1,4,'craft'],
 rice:['Gather rice',2,3,'pickup'], fish:['Catch fish',1,1,'search'],
 salt:['Lift salt crust',2,3,'pickup'], tea:['Pick tea',1,3,'pickup'],
 water:['Fill flask',0,0,'drink']
};
const fieldPrizes = ['coat','iron','incense','ironblade','tea','chart','seed','copper','elixir','comb','silk','ink','pearl','seed','fan','seal'];
const fieldReturns = ['elixir','copper','chart','fan','rice','chart','tea','cloth','charm','pearl','chart','seed','incense','tea','salt','jade'];
let fieldNodes=[], fieldLive=[], fieldStamp='', fieldStrokes=0;
const onSurvey=q=>!!state.seen[keyAt(Math.floor(q.x),Math.floor(q.y))];
const fieldReady=q=>!(q.id in state.harvest)||(state.harvest[q.id]>0&&state.harvest[q.id]<=state.day);
const fieldLog=(i=state.region)=>state.atlas[i]||(state.atlas[i]={});
const fieldHouses=(i=state.region)=>(i===state.region?state:state.regions[i])?.buildings||[];
const fieldNames=(i=state.region)=>fieldHouses(i).filter(q=>q.name);
const fieldMarks=(i=state.region)=>state.marks.filter(q=>q.region===i);
const fieldEsc=s=>escapeHtml(s??'');
const fieldMerchants=()=>staticInteractions().filter(q=>q.kind==='merchant'&&onSurvey(q));
// A shoreline may run into a cliff or an inaccessible island. Flood once per
// district over permanent terrain only. Player construction must never change
// the identity or respawn time of the next fishing spot along the river.
function fieldAccess(r){
 const start=r===5?{x:14.5,y:31.5}:getTrails(r)[0];
 const reach=new Uint8Array(W*H),queue=new Uint16Array(W*H);
 queue[0]=Math.floor(start.x)+Math.floor(start.y)*W;reach[queue[0]]=1;
 let n=1;
 function visit(k){
   if(!reach[k]&&!tiles[Math.floor(k/W)][k%W].block){reach[k]=1;queue[n++]=k}
 }
 for(let i=0;i<n;i++){
   const k=queue[i],x=k%W,y=Math.floor(k/W);
   if(x>1)visit(k-1);if(x<W-2)visit(k+1);
   if(y>1)visit(k-W);if(y<H-2)visit(k+W)
 }
 return (x,y)=>{
   const k=Math.floor(x)+Math.floor(y)*W;
   for(const a of [k,k-1,k+1,k-W,k+W]){
     if(reach[a]&&Math.hypot(a%W+.5-x,Math.floor(a/W)+.5-y)<=1.32)return true
   }
   return false
 }
}
function initFieldSites(){
 fieldNodes=[]; fieldStamp=''; fieldStrokes=0;
 const r=state.region,log=fieldLog(),reachable=fieldAccess(r);
 log.visited=true;
 if(state.atlas.destination===r)delete state.atlas.destination;
 const lore=r===5?[{id:'reedletter',name:'A letter in the reeds',desc:'The ferryman left a chart folded inside a sleeve. “When you hear the white cranes, turn back. There is no crossing above the abbey.”',x:21.5,y:24.5}]:provinceSites;
 for(let q of lore){
   fieldNodes.push({...q,id:'story-'+q.id,kind:'site',good:'story',prize:q.prize||(q===lore[0]?fieldPrizes:fieldReturns)[r]||'tea',label:'Examine · '+q.name});
 }
 function add(good,x,y){
   if(!fieldGoods[good]||x<1||y<1||x>=W-1||y>=H-1)return;
   let q={x,y,kind:'site',id:good+'-'+Math.floor(x)+'-'+Math.floor(y),good,label:fieldGoods[good][0]};
   if(fieldNodes.some(p=>p.id===q.id||dist(p,q)<1.21)||getTrails().some(p=>dist(p,q)<1.18))return;
   if(!reachable(x,y))return;
   fieldNodes.push(q);return true
 }
 if(r===5){
   // The log on the river road and a stone by the fork should always be within reach.
   for(let [good,x,y] of [['timber',13.2,30.15],['timber',2.7,33.8],['timber',17.25,17.87],['herb',5.75,26.65],['herb',7.25,37.45],['stone',21.6,20.2],['iron',35.8,30.6]])add(good,x,y);
   for(const [good,type,n] of [['stone','rock',12],['herb','bush',8]]){
     const matches=props.filter(q=>q.type===type&&!q.distant).sort((a,b)=>dist(a,{x:9,y:32})-dist(b,{x:9,y:32}));
     let count=0;
     for(let q of matches){
       if(fieldNodes.some(a=>a.good===good&&dist(q,a)<5))continue;
       if(add(good,q.x,q.y)&&++count===n)break
     }
   }
 }
 for(const q of props)if(q.node&&!q.woodId)add(q.node,q.x,q.y);
 const sea=r===14||r===15;
 // Select pockets beside open banks, never in the middle of deep water.
 for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
   if(tileAt(x,y).kind!=='water'||![[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>!isBlocked(x+a+.5,y+b+.5)))continue;
   let p={x:x+.5,y:y+.5},wet=['water','fish','salt'];
   if(fieldNodes.some(a=>wet.includes(a.good)&&dist(p,a)<(sea?3.2:4.2)))continue;
   const i=fieldNodes.filter(a=>wet.includes(a.good)).length;
   add(i%2?'fish':sea?'salt':'water',p.x,p.y)
 }
 lastMapSignature='';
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
 if(fieldStrokes<.35)return;
 fieldStrokes=0;
 for(const p of getTrails())if(onSurvey(p))fieldLog(p.to).charted=true
}
function readChart(){
 let added=[];
 const next=i=>getTrails(i).map(p=>p.to);
 for(let i of [...next(state.region),...next(state.region).flatMap(next),...districtMeta.keys()]){
   const l=fieldLog(i);if(l.charted||l.visited)continue;
   added.push(districtMeta[i].name);l.charted=true;
   if(added.length>=3)break
 }
 const message=added.length?'Charted · '+added.join(' · '):'All province roads are charted.';
 if(added.length)note(message);
 toast(added.length?'Atlas · '+added.length+' new district'+(added.length===1?'':'s'):message);
 sfx('unlock');return added.length
}
function fieldInteract(q){
 if(!fieldNodes.some(p=>q.id===p.id)||!fieldReady(q)||state.room||!canTouch(q))return;
 let good=q.good,isStory=good==='story';
 if(good==='water'){
   if(state.water>=3){toast('Your flask is full.');return}
   state.water=3;animateActor('drink',q);toast('Cool spring water · Flask 3 / 3');sfx('heal')
 }else{
   const [label,n,days,pose]=fieldGoods[good]||['',1,0,'search'];
   const id=isStory?q.prize:good;
   const skill=['herb','rice'].includes(id)?'foraging':['iron','stone'].includes(id)?'mining':null;
   const amount=state.harvest[q.id+'-left']||n+(skill&&rng(q.x,q.y,state.day)<.2*rankOf(skill)?1:0);
   const fitted=addCargo(id,amount);
   if(!fitted){toast('Make space in your pack first.');return}
   if(fitted<amount)state.harvest[q.id+'-left']=amount-fitted;
   else {if(skill)practise(skill);delete state.harvest[q.id+'-left'];state.harvest[q.id]=isStory?0:state.day+days}
   animateActor(pose,q);sfx(isStory?'unlock':'loot');
   artBurst(q.x,q.y,good==='herb'||good==='rice'?'heal':'gold');
   if(isStory){
     const log=fieldLog();(log.lore||={})[q.id]={name:q.name,desc:q.desc};
     note(q.name+' · '+q.desc);
     panel(q.name,districtMeta[state.region].name,
        '<p class="panel-lead">'+fieldEsc(q.desc)+'</p><p class="note">Recorded in your atlas</p>'+renderItem(id,fitted)+'<button class="primary wide" onclick="closePanel()">Keep travelling</button>','field')
   }else toast('+'+fitted+' '+ITEMS[id].name+(fitted<amount?' · '+(amount-fitted)+' left here':''))
 }
 fieldStamp='';lastMapSignature='';save()
}
function drawFieldSites(){
 if(state.room||buildMode)return;
 ctx.save();
 for(const q of fieldTargets()){
   const p=screen(q.x,q.y);if(p.x<0||p.x>viewport.w||p.y<0||p.y>viewport.h)continue;
   const wet=['water','fish','salt'].includes(q.good), story=q.good==='story';
   const x=Math.round(p.x),y=Math.round(p.y)+(wet?0:story?4:11),a=(visualTime*.55+q.x*.23+q.y*.15)%1;
   if(wet){
     ctx.strokeStyle='#def8edb3';ctx.lineWidth=1;
     ctx.beginPath();ctx.ellipse(x,y,3+a*5,1.5+2*a,.04,.1,Math.PI*1.68);ctx.stroke()
   }
   if(story){
     ctx.fillStyle='#372b24';ctx.fillRect(x-4,y-3,10,5);ctx.fillStyle='#ecd7a0';ctx.fillRect(x-4,y-4,9,4);
     ctx.fillStyle='#a34730';ctx.fillRect(x,y-4,2,4);
   }
   let rad=1+Math.round(Math.sin(a*Math.PI)**5*(story?4:2));
   ctx.globalAlpha=.6+.4*Math.sin(a*Math.PI);
   ctx.fillStyle='#423b2866';ctx.fillRect(x-rad,y-4,rad*2+1,1);
   ctx.fillStyle=wet?'#dbffff':story?'#ffce73':'#ffebaa';
   ctx.fillRect(x-rad,y-5,rad*2+1,1);ctx.fillRect(x,y-5-rad,1,rad*2+1);ctx.globalAlpha=1;
 }
 ctx.restore()
}

/* Face the dial like the outside camera. The larger sheets are north-up. */
const fieldLegacyDial=travellerDial;
const fieldTint=t=>t.kind==='water'?'#407781':t.kind==='path'||t.kind==='bridge'?'#b49b69':t.kind==='stone'||t.kind==='ruinstone'?'#86776b':t.block?'#233e39':t.kind==='camp'?'#797753':'#566b51';
function fieldRoute(goal){
 // Prefer routes already travelled. A known first leg can still lead to a
 // distant rumour, without drawing undiscovered waystations on the map.
 const queue=[{id:state.region,path:[],cost:0}],done=new Set();
 while(queue.length){
   queue.sort((a,b)=>a.cost-b.cost);const p=queue.shift();
   if(p.id===goal)return p.path;
   if(done.has(p.id))continue;
   done.add(p.id);
   for(let q of getTrails(p.id))if(!done.has(q.to))
     queue.push({id:q.to,path:[...p.path,q],cost:p.cost+(state.atlas[q.to]?.visited?1:state.atlas[q.to]?.charted?1.2:1.5)})
 }
 return []
}
const fieldRouteTarget=()=>state.atlas.destination===undefined||state.atlas.destination===state.region?null:fieldRoute(state.atlas.destination)[0];
travellerDial=function(c,w,h){
 if(!state.atlas||!Number.isInteger(state.region))return fieldLegacyDial(c,w,h);
 const hw=w/2,hh=h/2,k=w/25,f=h/39;
 c.save();
 c.fillStyle='#132337';c.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=10)for(let x=0;x<=w;x+=20){
   c.beginPath();c.ellipse(x+(y%20?10:0),y+6,10,5,0,Math.PI,Math.PI*2);c.strokeStyle='#92826925';c.stroke()
 }
 const u0=Math.floor(player.x),v0=Math.floor(player.y);
 function proj(x,y){return [hw+((x-player.x)-(y-player.y))*k,hh+((x-player.x)+(y-player.y))*f]}
 for(let y=Math.max(0,v0-17);y<=Math.min(H-1,v0+17);y++)for(let x=Math.max(0,u0-17);x<=Math.min(W-1,u0+17);x++){
   if(!state.seen[keyAt(x,y)])continue;
   const [a,b]=proj(x+.5,y+.5);
   if(a< -4||a>w+4||b< -4||b>h+4)continue;
   poly(c,[[a-k-1,b],[a,b-f-1],[a+k+1,b],[a,b+f+1]],fieldTint(tileAt(x,y)))
 }
 function gem(q,color,r=2.4,edge=false){
   let [x,y]=proj(q.x,q.y);
   if(edge){
     const s=Math.max(1,Math.abs(x-hw)/(hw-6),Math.abs(y-hh)/(hh-6));
     x=(x-hw)/s+hw;y=(y-hh)/s+hh
   }
   ell(c,x,y,r+1.1,r+1.1,'#101e27');poly(c,[[x-r,y],[x,y-r],[x+r,y],[x,y+r]],color);
 }
 for(const q of chests)if(!q.hidden&&q.items.length&&onSurvey(q))gem(q,'#ffda73');
 for(const q of doors)if(onSurvey(q))gem(q,'#d79362');
 for(const q of fieldHouses())if(q.name||q.type==='tent'||q.type==='cabin')gem(q,'#fff3ad',3.4,true);
 for(const q of fieldMarks())gem(q,'#ff885e',3.2,true);
 const leg=fieldRouteTarget();
 for(const t of getTrails()){
   const dest=leg&&t.to===leg.to;
   gem(t,dest?'#fff08c':'#9bd4e4',dest?4.8:2.9,true)
 }
 c.fillStyle='#142239dd';c.fillRect(w-13,0,13,13);
 c.fillStyle='#eed09a';c.font='bold 10px Georgia';c.textAlign='center';c.fillText('N',w-6.5,10);
 let a=player.facing||{x:1,y:1};
 c.translate(hw,hh);c.rotate(Math.atan2((a.x+a.y)*f,(a.x-a.y)*k));
 ell(c,0,0,5,5,'#182330');
 poly(c,[[7,0],[-3,3.3],[-2,0],[-3,-3.3]],'#ffedc0');
 c.restore()
};

/* Cartography. Washes and hatching are drawn at panel-open time only. */
const FrontierAtlas=(()=>{
 const style=document.createElement('style');
 style.textContent=`
 #panelBody .ft-tabs{display:grid;grid-template-columns:1fr 1fr .82fr;gap:5px;margin:-3px 0 10px}
 #panelBody .ft-tabs button,#panelBody .ft-button{font-size:13px;padding:8px 6px;min-height:40px}
 #panelBody .ft-tabs button[aria-pressed=true]{background:#e4c28b;color:#122238;border-color:#ffdfad;box-shadow:inset 0 0 0 2px #362f2250}
 #bigMap.ft-sheet{display:block;width:100%;height:auto;cursor:crosshair;touch-action:manipulation;border:1px solid #b0925c;box-shadow:0 3px 15px #08131975;margin:0}
 #panelBody .ft-legend{line-height:1.6;color:#c0cad5;font-size:12px;margin:8px 0}
 #panelBody .ft-link{display:flex;align-items:center;width:100%;margin:5px 0;padding:9px 10px;gap:9px;font-size:13px;min-height:41px;text-align:left}
 #panelBody .ft-link span{flex:1;overflow-wrap:anywhere}
 #panelBody .ft-link b{font:500 16px Georgia;color:#f8d793}
 #panelBody .ft-link small{font-size:12px;color:#acbfce}
 #panelBody .ft-row{display:flex;align-items:center;gap:5px}
 #panelBody .ft-row .ft-button{padding:6px 10px}
 #panelBody .ft-row input{font:16px Georgia;min-width:0;width:100%;background:#0e1728;border:1px solid #b39160;border-radius:2px;color:#ffedc6;padding:11px 8px}
 #panelBody .ft-legend strong{color:#e7c082;font-weight:500}
 #panelBody .ft-legend em{font-style:normal;color:#9ee2de}
 #panelBody .ft-lore{font:italic 16px/1.45 Georgia;color:#cfbea0}
 #panelBody .ft-lore b{display:block;font-size:14px;color:#f4d494;margin-bottom:4px;font-style:normal}
 #panelBody .ft-way h3{margin:0 0 2px}
 #panelBody .ft-way p{margin:4px 0 8px}
 @media(max-height:600px){#bigMap.ft-sheet{width:min(100%,57vh);margin:auto}}
 `;
 document.head.append(style);
 const dw=440,dh=396,gap=18,unit=(dw-2*gap)/W,top=(dh-unit*H)/2;
 const proj=q=>[gap+unit*q.x,top+unit*q.y];
 const provinceAt=i=>i>=16?[64+104*[18,16,19,17].indexOf(i),112]:[64+104*(i%4),36+76*[0,2,3,4][Math.floor(i/4)]];
 const ink='#293a3d',cream='#f7e2af',red='#ad4332',gold='#dbab58',teal='#316461';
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
 function roof(c,x,y,w){
   c.fillStyle='#55412d';c.fillRect(x-w*.34,y-w*.31,w*.68,w*.31);
   c.fillStyle='#e6c994';c.fillRect(x-w*.27,y-w*.25,w*.54,w*.25);
   c.fillStyle='#694836';c.fillRect(x-w*.07,y-w*.2,w*.14,w*.2);
   poly(c,[[x-w*.55,y-w*.25],[x-w*.19,y-w*.51],[x+w*.16,y-w*.51],[x+w*.55,y-w*.25]],ink)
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
 function base(c){
   const g=c.createLinearGradient(0,0,0,dh);g.addColorStop(0,'#e3cea0');g.addColorStop(.51,'#eedab0');g.addColorStop(1,'#beab83');
   c.fillStyle=g;c.fillRect(0,0,dw,dh);
   for(let i=0;i<62;i++)cloud(c,rng(i,57)*dw,rng(i,19)*dh,16+rng(i,17)*54,'#896d4335');
   for(let j=0;j<3;j++)for(let i=0;i<13;i++)cloud(c,35*i+rng(i,j)*24,20+j*13+rng(i,j)*10,25,'#fbf1d935')
 }
 function frame(c){
   for(let i=0;i<5500;i++){
     c.fillStyle=i%2?'#472a2012':'#fffded22';c.fillRect(rng(i,11)*dw,rng(i,12)*dh,1+rng(i,9)*2,1)
   }
   c.strokeStyle='#735632b0';c.lineWidth=.8;c.strokeRect(4,4,dw-8,dh-8);c.strokeRect(6,6,dw-12,dh-12);
   for(let x of [9,dw-9])for(let y of [9,dh-9])poly(c,[[x-5,y],[x,y-5],[x+5,y],[x,y+5]],'#795538')
   for(let i=0;i<2;i++){
     for(let x=20;x<=dw-20;x+=10)stroke(c,x,i?dh-6:6,x,i?dh-(x%50?9:12):(x%50?9:12),'#795538a0',.65);
     for(let y=18;y<=dh-18;y+=10)stroke(c,i?dw-6:6,y,i?dw-(y%50===48?12:9):(y%50===48?12:9),y,'#795538a0',.65)
   }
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
 function sheets(c,focus){
   base(c);
   // A sea of pale wavelets and a ridge at the limit of surveyed land.
   for(let x=-10;x<dw+40;x+=16)for(let y=369;y<412;y+=7){
     c.strokeStyle='#24515a5e';c.lineWidth=.8;c.beginPath();c.arc(x+(y%2)*8,y+7+.034*(dw-x),8,Math.PI,Math.PI*2);c.stroke()
   }
   c.globalAlpha=.23;
   for(let i=0;i<14;i++)hills(c,34*i,29+rng(i,17)*10,18+rng(i,9)*26);
   c.globalAlpha=1;
   const known=i=>state.atlas[i]?.visited||state.atlas[i]?.charted;
   for(let i=0;i<districtMeta.length;i++){
     if(!known(i))continue;
     const [x,y]=provinceAt(i),g=c.createRadialGradient(x,y,8,x,y,66);
     g.addColorStop(0,i===focus?'#fff3be':'#aeae7eaa');g.addColorStop(1,'#a7ae7800');
     c.fillStyle=g;c.fillRect(x-65,y-65,130,130);
     for(const q of getTrails(i)){
       if(known(q.to)&&i>q.to)continue;
       const [a,b]=provinceAt(q.to),len=known(q.to)?1:.49;
       c.setLineDash([3,3]);stroke(c,x,y,a*len+x*(1-len),b*len+y*(1-len),'#6b472a9c',1.45);c.setLineDash([])
     }
   }
   const goal=state.atlas.destination;
   if(goal!==undefined){
     c.setLineDash([2,3]);let z=state.region;
     for(const t of fieldRoute(goal)){stroke(c,...provinceAt(z),...provinceAt(t.to),red,2.4);z=t.to}
     c.setLineDash([])
   }
   for(let i=0;i<districtMeta.length;i++){
     let [x,y]=provinceAt(i);
     if(!known(i)){
       if(i===3){compass(c,x,y+5,26);continue}
       cloud(c,x,y,33,'#8b754e99');cloud(c,x-10,y+10,25,'#8b754e66');continue
     }
     if(i===focus){c.strokeStyle='#803727';c.lineWidth=1;c.strokeRect(x-49,y-37,98,76);c.fillStyle='#fff3c63d';c.fillRect(x-49,y-37,98,76)}
     if(!state.atlas[i].visited)c.globalAlpha=.77;
     ell(c,x,y+5,33,4,'#79642f44');
     if(i===17){hills(c,x,y+4,27);ell(c,x,y+2,8,9,ink);disc(c,x,y+4,2,red)}
     if(i<=3||i===16||i===19){hills(c,x-7,y+1,28);hills(c,x+9,y+3,20)}
     if(i===11||i===9||i===12||[14,15,19].includes(i)){
       for(let j=0;j<4;j++)for(let m=0;m<3;m++){
         let u=x-34+rng(j,m)*10+m*19;stroke(c,u,y-6+j*4,u+17,y-6+j*4,teal,.85)
       }
       if(i===12||i===14){poly(c,[[x-11,y-4],[x+12,y-4],[x+6,y],[x-6,y]],ink);poly(c,[[x,y-22],[x,y-5],[x+11,y-5]],cream);stroke(c,x,y-22,x,y-4)}
     }
     if(i===6||i===7||i===13)for(let k=0;k<5;k++)stroke(c,x+k*5,y-3,x-10+k*6,y+6,'#8d692c',2.3);
     if([4,8,5,7,2,9,10,6,13,11,18].includes(i))for(let j=0;j<8;j++){
       const u=x-28+j*7,v=y+3-rng(j,2)*10;
       pine(c,u,v,11+rng(i,j)*20,j%2?teal:'#41573d')
     }
     if([3,5,6,9,10,13,14].includes(i)){roof(c,x-9,y+3,24);roof(c,x+9,y+6,19)}
     if(i===3||i===10){roof(c,x+2,y-5,23);roof(c,x+2,y-11,16)}
     if(i===2||i===15)torii(c,x,y+5,1.25);
     const active=i===state.region;
     c.fillStyle=active?red:'#ead5a6ed';c.fillRect(x-47,y+10,94,19);
     text(c,districtMeta[i].name,x,y+20,14,active?'#fff3c9':ink,600,90);
     if(fieldNames(i).length){disc(c,x+34,y-17,9,ink);roof(c,x+34,y-14,14)}
     if(fieldMarks(i).length)disc(c,x-34,y-17,4,red);
     c.globalAlpha=1
   }
   frame(c)
 }
 function district(c){
   base(c);
   if(![[38,6],[42,2],[33,12],[42,12],[33,2]].some(([x,y])=>onSurvey({x,y})))compass(c,dw-64,68,36);
   for(let a=0;a<4;a++){
     stroke(c,gap+unit*W*a/4,top,gap+unit*W*a/4,dh-top,'#62553b22');
     stroke(c,gap,top+unit*H*a/4,dw-gap,top+unit*H*a/4,'#62553b22')
   }
   const fill={water:'#559393',path:'#dbbb7c',bridge:'#ba8655',bank:'#9d9d6c',stone:'#ad977b',ruinstone:'#998b72',camp:'#b4a670',moss:'#8e9262'};
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
     if(!state.seen[keyAt(x,y)])continue;
     const t=tileAt(x,y),a=gap+x*unit,b=top+y*unit;
     c.fillStyle=fill[t.kind]||(t.block?'#727f57':rng(x,y,1)>.5?'#98a069':'#969d68');
     c.fillRect(a-.25,b-.25,unit+.5,unit+.5);
     if(state.region>=16&&state.region!==17&&t.kind!=='water'){
       const h=heightAt(x+.5,y+.5);
       if(h>0){c.fillStyle='rgba(249,227,165,'+Math.min(.47,h/260)+')';c.fillRect(a,b,unit,unit)}
       if(t.cliff){c.fillStyle='#6b574791';c.fillRect(a,b,unit,unit)}
       if(Math.floor(h/18)!==Math.floor(heightAt(x+.5,y+1.5)/18))stroke(c,a,b+unit,a+unit,b+unit,'#594330aa',.9)
     }
     if(state.region===17&&t.kind!=='water'){c.fillStyle=t.block?'#343c43':'#ad9474';c.fillRect(a-.15,b-.15,unit+.25,unit+.25)}
     if(t.kind==='water')stroke(c,a+rng(x,y)*2,b+2+rng(x,y)*3,a+5,b+3+rng(x,y)*2,'#a7c6b18a',.9);
     if(t.kind==='bridge')stroke(c,a+4,b,a+4,b+unit,'#634b34',.8);
     if(t.kind==='path')ell(c,a+4,b+5,.92,1,'#70593955')
   }
   for(const q of props){
     if(q.distant||!onSurvey(q)||q.woodId&&state.woods[q.woodId]?.cut)continue;
     const [x,y]=proj(q);
     if(q.type==='pine'||q.type==='maple'||(q.tall&&!q.landmark)){
       pine(c,x,y+2,8+rng(q.x,q.y)*4,q.type==='maple'?'#624731c0':'#304e42c7')
     }else if(q.type==='torii')torii(c,x,y,.74);
     else if(q.type==='shrine'||q.landmark)roof(c,x,y,27);
     else if(q.type==='vendor')roof(c,x,y,17)
   }
   for(const q of fieldMerchants()){
     const [x,y]=proj(q);disc(c,x,y,6.5,ink);
     c.fillStyle='#f8c860';c.fillRect(x-3.5,y-3.5,7,7);
     c.fillStyle=ink;c.fillRect(x-1.3,y-1.3,2.6,2.6)
   }
   for(const q of doors)if(onSurvey(q))roof(c,...proj(q),26);
   for(const q of fieldTargets()){
     const [x,y]=proj(q);
     if(q.good==='story'){disc(c,x,y,4.5,'#664635');continue}
     disc(c,x,y,3,['water','fish','salt'].includes(q.good)?'#2f7282':q.good==='timber'?'#673e25':q.good==='stone'||q.good==='iron'?ink:teal);
   }
   for(const q of [...chests,...drops])if(!q.hidden&&q.items.length&&onSurvey(q)){
     const [x,y]=proj(q); c.fillStyle='#48392d';c.fillRect(x-4,y-4,8,8);c.fillStyle='#ffda6d';c.fillRect(x-3,y-3,6,6)
   }
   for(const q of fieldHouses()){
     const [x,y]=proj(q);
     if(q.type==='tent'){poly(c,[[x-9,y+2],[x,y-10],[x+9,y+2]],ink);poly(c,[[x-4,y+2],[x,y-5],[x+4,y+2]],cream)}
     else if(q.name||q.type==='cabin')roof(c,x,y,20);
     else disc(c,x,y,3,red)
   }
   for(const q of fieldMarks()){
     const [x,y]=proj(q);
     stroke(c,x,y,x,y-14,ink,1.6);
     poly(c,[[x+1,y-15],[x+11,y-12],[x+1,y-8]],red)
   }
   const leg=fieldRouteTarget();
   for(const t of getTrails()){
     const [x,y]=proj(t),dest=leg&&t.to===leg.to;
     disc(c,x,y,10,dest?red:ink);
     text(c,t.dir,x,y+.5,14,cream,700)
   }
   const [x,y]=proj(player);disc(c,x,y,7,red);ell(c,x,y,3,3,'#ffe9ba');
   frame(c)
 }
 function button(title,sub,onclick,badge='›'){
   return '<button class="ft-link" onclick="'+onclick+'"><b>'+badge+'</b><span>'+fieldEsc(title)+'</span><small>'+fieldEsc(sub)+'</small></button>'
 }
 function homeAndNotes(i){
   let m=fieldMarks(i),homes=fieldNames(i),out='';
   if(homes.length)out+='<div class="section">Your properties</div>'+homes.map((q,j)=>button(q.name,i===state.region?'Walk here':'Route','FrontierAtlas.guide('+i+','+j+',false)','⌂')).join('');
   if(m.length)out+='<div class="section">Pinned notes</div>'+m.map((q,j)=>'<div class="ft-row">'+button(q.note,i===state.region?'Walk':'Route','FrontierAtlas.guide('+i+','+j+',true)','⚑')+'<button class="ft-button" aria-label="Remove note" onclick="FrontierAtlas.remove('+i+','+j+')">×</button></div>').join('');
   let record=Object.values(state.atlas[i]?.lore||{});
   if(record.length)out+='<div class="section">Field notes</div>'+record.map(p=>'<p class="ft-lore"><b>'+fieldEsc(p.name)+'</b>'+fieldEsc(p.desc)+'</p>').join('');
   return out
 }
 let page='local',pinning=false,pin=null,selected=0;
 function roadCard(i){
   const place=districtMeta[i],trail=fieldRoute(i);
   const route=trail.map(t=>t.dir).join(' › ');
   const label=i===state.region?'You are here':state.atlas[i]?.visited?'Travelled':'Charted';
   const hrs=trail.reduce((sum,p)=>sum+journeyHours(p.to),0);
   const action=trail.length?'<button class="primary wide" onclick="FrontierAtlas.navigate('+i+')">Walk to '+trail[0].dir+' trail · '+trail.length+' crossing'+(trail.length>1?'s':'')+'</button>':'';
   const text=place.desc+' '+(trail.length?'<br>Route · '+route+' &nbsp;·&nbsp; About '+hrs+' h on the road':'');
   return '<div class="feature ft-way"><h3>'+fieldEsc(place.name)+'</h3><small>'+label+' · '+fieldEsc(ITEMS[place.resource]?.name||place.resource)+'</small><p>'+text+'</p>'+action+'</div>'
 }
 function localDetail(){
   const route=fieldRouteTarget(), list=getTrails();
   if(pinning)return pin?
     '<form id="ftPin" class="ft-row"><input id="ftName" autocomplete="off" placeholder="Name this spot" maxlength="64" required><button class="primary">Save pin</button></form><p class="ft-legend">Tap elsewhere to move your flag before saving.</p>':
     '<p class="ft-legend"><strong>Choose a spot</strong> on surveyed ground. Tap “Cancel” to return.</p>';
   const assist=route?'<div class="ft-row">'+button(districtMeta[state.atlas.destination].name,'Next · '+route.dir,'FrontierAtlas.navigate('+state.atlas.destination+')','↗')+'<button class="ft-button" onclick="FrontierAtlas.stop()">Clear</button></div>':'';
   const links=list.map(t=>button(state.atlas[t.to]?.visited||state.atlas[t.to]?.charted?districtMeta[t.to].name:'Uncharted road',journeyHours(t.to)+' h · Walk to trail','FrontierAtlas.navigate('+t.to+')',t.dir)).join('');
   const nearby=fieldTargets().slice().sort((a,b)=>dist(a,player)-dist(b,player));
   const records=[];
   for(const q of nearby)if(!records.some(m=>q.good!=='story'&&m.good===q.good))records.push(q);
   const nodes=records.map(q=>button(q.label,'Approach','FrontierAtlas.collect('+fieldNodes.indexOf(q)+')','•')).join('')+
      fieldMerchants().map((q,index)=>button(q.label||q.name,'Trade','FrontierAtlas.visit('+index+')','◈')).join('')+
      doors.filter(onSurvey).map(q=>button(homes[q.id].name,'Enter','FrontierAtlas.visit('+doors.indexOf(q)+',true)','⌂')).join('');
   return '<p class="ft-legend"><strong>Tap explored ground to walk.</strong> Red ring · you &nbsp; Gold · loot &nbsp; Dots · supplies &nbsp; Flags · notes</p>'+assist+homeAndNotes(state.region)+(nodes?'<div class="section">Nearby finds</div>'+nodes:'')+'<div class="section">Trails out</div>'+links
 }
 let paper=null,zoom=1,panX=0,panY=0;
 function closestPin(x,y){
   let id=state.region,d=Infinity;
   for(let j=0;j<districtMeta.length;j++){let [a,b]=provinceAt(j),r=(a-x)**2+(b-y)**2;if(r<d){id=j;d=r}}
   return id
 }
 function inkView(){
   if(!paper||!$('bigMap'))return;
   panX=clamp(panX,dw*(1-zoom),0);panY=clamp(panY,dh*(1-zoom),0);
   const c=$('bigMap').getContext('2d');
   c.drawImage(paper,2*panX,2*panY,2*dw*zoom,2*dh*zoom);
   $('zoomReset').textContent=zoom===1?'Fit':zoom.toFixed(1)+'×'
 }
 function zoomTo(z,x=dw*.5,y=dh*.5){
   z=clamp(z,1,4);
   panX=x-(x-panX)*z/zoom;panY=y-(y-panY)*z/zoom;zoom=z;inkView()
 }
 function bindAtlas(){
   let m=$('bigMap'),touches=new Map(),moved=false,span=0;
   zoom=1;panX=panY=0;m.style.touchAction='none';
   paper=document.createElement('canvas');paper.width=m.width;paper.height=m.height;
   const point=e=>{const b=m.getBoundingClientRect();return {x:(e.clientX-b.left)/b.width*dw,y:(e.clientY-b.top)/b.height*dh}};
   $('zoomIn').onclick=()=>zoomTo(zoom*1.4);$('zoomOut').onclick=()=>zoomTo(zoom/1.4);$('zoomReset').onclick=()=>zoomTo(1);
   m.onwheel=e=>{e.preventDefault();let p=point(e);zoomTo(zoom*Math.exp(-e.deltaY*.0016),p.x,p.y)};
   m.onpointerdown=e=>{
     e.preventDefault();m.setPointerCapture(e.pointerId);
     touches.set(e.pointerId,point(e));moved=touches.size>1;span=0
   };
   m.onpointermove=e=>{
     let old=touches.get(e.pointerId);if(!old)return;
     let p=point(e);if(!moved&&dist(p,old)<4)return;
     moved=true;touches.set(e.pointerId,p);
     if(touches.size>1){let [a,b]=touches.values(),s=dist(a,b);if(span&&s)zoomTo(zoom*s/span,(a.x+b.x)/2,(a.y+b.y)/2);span=s}
     else{panX+=p.x-old.x;panY+=p.y-old.y;inkView()}
   };
   m.onpointercancel=e=>{touches.delete(e.pointerId);moved=true};
   m.onpointerup=e=>{if(!touches.delete(e.pointerId))return;if(!moved&&!touches.size)tap(e)}
 }
 function sheet(tab='local',i=state.region,mode=false){
   page=tab;selected=i;pinning=mode;pin=null;
   const world=page==='province',visits=Object.values(state.atlas).filter(a=>a.visited).length;
   let title=world?'Province atlas':districtMeta[state.region].name;
   let kicker=world?visits+' of 20 districts travelled':'Field atlas · '+districtMeta[state.region].biome;
   const tabs='<div class="ft-tabs"><button aria-pressed="'+(!world&&!pinning)+'" onclick="FrontierAtlas.sheet()">District</button><button aria-pressed="'+world+'" onclick="FrontierAtlas.sheet(\'province\')">Province</button><button aria-pressed="'+pinning+'" onclick="FrontierAtlas.toggle()">'+(pinning?'Cancel':'+ Pin')+'</button></div>';
   panel(title,kicker,tabs+'<div class="frow"><button id="zoomOut" aria-label="Zoom out">−</button><button id="zoomReset">Fit</button><button id="zoomIn" aria-label="Zoom in">+</button></div><canvas id="bigMap" class="ft-sheet" width="880" height="792" aria-label="North-up '+tab+' map"></canvas><div id="ftRead"></div>','map');
   $('panelBody').scrollTop=0;
   bindAtlas();refresh()
 }
 function refresh(){
   const c=paper.getContext('2d');
   c.save();c.scale(2,2);
   if(page==='province'){
     sheets(c,selected);
     $('ftRead').innerHTML='<p class="ft-legend"><strong>Select a district.</strong> Red · current &nbsp; Roof · property &nbsp; Dot · notes</p>'+roadCard(selected)+homeAndNotes(selected)
   }else{
     district(c);
     $('ftRead').innerHTML=localDetail();
     if(pin){
       disc(c,...proj(pin),6,red);
       $('ftPin').onsubmit=e=>{e.preventDefault();const note=$('ftName').value.trim();
         if(note){state.marks.push({...pin,note,region:state.region});save();lastMapSignature='';sfx('click');sheet()}
       };
       $('ftName').focus()
     }
   }
   c.restore();inkView()
 }
 function tap(e){
   const el=$('bigMap'),r=el.getBoundingClientRect();
   const x=((e.clientX-r.left)/r.width*dw-panX)/zoom,y=((e.clientY-r.top)/r.height*dh-panY)/zoom;
   if(page==='province'){
     const i=closestPin(x,y);
     if(!state.atlas[i]?.visited&&!state.atlas[i]?.charted){
       $('ftRead').innerHTML='<p class="ft-legend">That pass lies beyond your chart. Scout a trail or read a traveller’s map.</p>';return
     }
     selected=i;sfx('click');refresh();
     const card=$('ftRead').querySelector('.ft-way');
     if(card.getBoundingClientRect().bottom>$('panelBody').getBoundingClientRect().bottom)
       card.scrollIntoView({block:'nearest'});
     return
   }
   let p={x:Math.floor((x-gap)/unit)+.5,y:Math.floor((y-top)/unit)+.5};
   let t=getTrails().find(q=>dist(q,p)<1.65);
   if(t&&!pinning)return navigate(t.to);
   if(!onSurvey(p)){toast('This ground is still uncharted.');return}
   if(pinning){
     const text=$('ftName')?.value;
     pin=p;refresh();if(text)$('ftName').value=text;return
   }
   const target=[...doors,...fieldHouses(),...chests.filter(q=>!q.hidden&&q.items.length),...drops,...fieldTargets(),...fieldMerchants()]
     .filter(q=>onSurvey(q)&&dist(q,p)<.76).sort((a,b)=>dist(a,p)-dist(b,p))[0];
   if(target){closePanel();approach(target.kind?target:{...target,kind:'building'});return}
   closePanel();moveTo(p.x,p.y);
   if(!waypoints.length&&dist(player,p)>.6)toast('The route is blocked.')
 }
 function navigate(i){
   const t=fieldRoute(i)[0];
   if(!t)return sheet();
   warmDistrict(t.to);state.atlas.destination=i;lastMapSignature='';save();closePanel();approach(t)
 }
 function guide(i,j,mark){
   if(i!==state.region)return navigate(i);
   const q=(mark?fieldMarks():fieldNames())[j];if(!q)return;
   closePanel();if(mark)moveTo(q.x,q.y);else approach({...q,kind:'building'})
 }
 function collect(j){const q=fieldNodes[j];if(!q||!fieldReady(q))return;closePanel();approach(q)}
 function visit(j,home=false){const q=home?doors[j]:fieldMerchants()[j];if(!q||!onSurvey(q))return;closePanel();approach(q)}
 function remove(i,j){
   const q=fieldMarks(i)[j];state.marks=state.marks.filter(m=>q!==m);
   save();lastMapSignature='';refresh()
 }
 function stop(){delete state.atlas.destination;save();lastMapSignature='';sheet()}
 return {sheet,navigate,guide,collect,visit,remove,stop,toggle:()=>sheet('local',state.region,!pinning)}
})();
openMap=function(play=true){
 if(paused)return;
 if(state.room)return roomPlan();
 if(play)sfx('click');
 FrontierAtlas.sheet()
};
