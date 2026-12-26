/* The named finds. The same little paintings are worn in the UI, dropped
   in the world and displayed on tables, so keep both a canvas and a URL. */
'use strict';
const RoadKeepsakes=(()=>{
 function icon(kind){
   const c=document.createElement('canvas');c.width=c.height=36;
   const g=c.getContext('2d');
   const r=(col,x,y,w=1,h=1)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)};
   const l=(col,x,y,a,b,w=1)=>{
     const n=Math.max(Math.abs(x-a),Math.abs(y-b),1);
     for(let i=0;i<=n;i++)r(col,x+(a-x)*i/n,y+(b-y)*i/n,w,w)
   };
   const dark='#101723',ink='#253341',brass='#c58a45',light='#ffe7a3',red='#bc5137',teal='#67b2a9',rice='#ffecc1';
   if(kind==='sashcoat'){
     // Indigo field coat, crossed collar, rope belt and twin iron-clasp purses.
     for(let i=0;i<7;i++){
       r(dark,10-i,4+i,16+i*2,12);r('#497987',11-i,5+i,14+i*2,10);
       r('#28465e',13-i,7+i,12+i*2,9)
     }
     r(dark,9,10,18,22);r('#47677f',10,9,16,21);r('#31475e',13,10,13,19);
     for(let x of [5,27]){r(brass,x,17,4,2);r(light,x,17,2);r(teal,x+1,13,2,2)}
     for(let i=0;i<4;i++){
       r(ink,13+i,4+i,10-i*2,3);
       r(i%2?red:brass,10,23+i*2,16);r('#efa458',10+i*4,22,1,7)
     }
     l(dark,11,5,22,14,3);l(rice,11,5,22,14,2);
     l(dark,23,5,12,15,3);l(rice,23,5,12,15,2);l(brass,26,4,15,15);
     r(dark,9,15,18,6);r(red,9,16,18,3);r('#f19c5b',10,16,15);
     l(rice,17,17,22,19);r(light,16,16,3,3);l(red,18,18,16,26,2);
     for(let x of [7,22]){
       r(dark,x,18,8,8);r('#84442f',x+1,19,6,6);r('#d18a48',x+1,19,6,2);r(light,x+3,20,2,2);r('#e5c288',x+2,24,4)
     }
   }else{
     const moon=kind==='nightsteel',grip=moon?'#ad4257':'#2d7f81',rim=moon?'#f7bfb1':'#b9f6e7';
     // Curved edge and blood groove. The ferryman's paired draw cords hang lower.
     const edge=t=>Math.round(22-t-t*t*.009);
     for(let t=0;t<20;t++){
       let y=edge(t),w=t>16?2:4;
       r(dark,11+t,y-1,w+1,6);r('#687990',11+t,y,w,4);
       r(rim,11+t,y,w,2);r('#fffbea',11+t,y,w);r('#3e5069',11+t,y+3,w)
     }
     l(dark,3,30,11,22,4);l(grip,4,30,11,23,3);
     for(let i=0;i<4;i++)l(i===0?brass:rice,3+i*2,30-i*2,6+i*2,33-i*2);
     l(dark,7,18,16,27,3);l(brass,8,18,17,27,2);l(light,8,18,16,26);
     if(moon){
       for(let i=0;i<7;i++){
         const h=[2,4,5,5,5,4,2][i];r('#ffeeaf',8+i,10-h,1,h*2);
         if(i>=2)r('#131f34',8+i,8-h,1,h*2-1)
       }
       l(red,13,27,17,32);l(brass,17,32,22,31);r(red,22,29,4,4);r(light,22,30,2)
     }else{
       l(teal,8,7,9,16);l(teal,6,13,11,10);l(light,5,9,8,10);
       l(brass,16,26,23,26);l(light,23,26,28,22);l(grip,16,27,23,28);l(teal,23,28,28,23);
       r(light,27,22,3,2);l(grip,28,23,31,30,2);l(teal,28,23,29,31);r(brass,28,26,3)
     }
     r(light,26,3,1,5);r(light,24,5,5);r('#fff',26,5)
   }
   c.src=c.toDataURL();return c
 }
 const names={
   reedblade:{name:'Ferryman’s Reach',kind:'weapon',damage:20,reach:2.45,weight:1.85,rarity:'epic',price:127,
     lore:'Forged to cut a towline from the next boat over. Its long edge can reach across a gap.'},
   nightsteel:{name:'Last Light',kind:'weapon',damage:23,nightDamage:11,reach:1.85,weight:1.2,rarity:'epic',price:139,
     lore:'The blade of the last night watch. A pale seam catches what little light remains.'},
   sashcoat:{name:'Surveyor’s haori',kind:'armor',armor:3,weight:1.6,rarity:'rare',price:75,
     lore:'A rope harness carries 5 kg more. The inside pocket still smells of lampblack.'}
 };
 for(const [id,a] of Object.entries(names))ITEMS[id]={...a,image:icon(id),heirloom:true};

 const wear=id=>state.condition?.[id]??100;
 const ap=id=>id==='knife'?2:id==='matchlock'?5:3;
 const reach=id=>ITEMS[id].reach||1.85;
 const ranged=id=>id==='matchlock'||id==='cedarbow';
 function value(id){
   const a=ITEMS[id];
   if(a.kind==='armor')return a.armor*(wear(id)<40?.5:1);
   const skill=rankOf(ranged(id)?'marksmanship':'melee')*2;
   const bonus=ranged(id)?0:(hasBuild('rack')?3:0)+(state.night?(a.nightDamage||0):0);
   return Math.round((a.damage+skill+bonus)*(wear(id)<40?.7:1))
 }
 function compare(id){
   const armor=ITEMS[id].kind==='armor',other=state[ITEMS[id].kind],now=value(id);
   const detail=armor?now+' defence':now+' damage · '+ap(id)+' AP · '+Number(reach(id).toFixed(2))+' reach';
   const lines=['<small class="r-grade">'+detail+'</small>'];
   if(other!==id&&ITEMS[other]){
     const deltas=[];
     function diff(n,what,less=false){
       n=+n.toFixed(2);if(!n)return;
       deltas.push('<em class="'+((n>0)!==less?'up':'down')+'">'+(n>0?'+':'−')+Math.abs(n)+' '+what+'</em>')
     }
     diff(now-value(other),armor?'defence':'damage');
     if(armor)diff(5*(Number(id==='sashcoat')-Number(other==='sashcoat')),'kg carry');
     else{diff(reach(id)-reach(other),'reach');diff(ap(id)-ap(other),'AP',true)}
     if(deltas.length)lines.push('<small class="r-vs">vs '+ITEMS[other].name+'　'+deltas.join('　')+'</small>')
   }
   return lines.join('')
 }
 // Preserve inventory and merchant action markup, including the belt controls.
 const itemRow=renderItem;
 renderItem=function(id,...args){
   const row=itemRow(id,...args),a=ITEMS[id];
   if(!['weapon','armor'].includes(a?.kind))return row;
   const n=args[0]||1;
   const text='<small class="r-grade">'+kg(n*itemWeight(id))+' · '+wear(id)+'% condition'+
     (a.nightDamage?' · +'+a.nightDamage+' after dusk':'')+
     (ranged(id)?' · '+(id==='cedarbow'?'Arrows':'Powder'):'')+'</small>';
   return row.replace(/(<b>[^<]*<\/b>)<small>[^<]*<\/small>/,'$1'+text+compare(id))
     .replace('<div class="item ','<div class="item '+(a.heirloom?'heirloom ':''))
 };
 let display=null,expiry;
 function banner({portrait,eyebrow,title,lines,seconds=6}){
   display?.remove();clearTimeout(expiry);
   display=document.createElement('aside');display.id='roadWelcome';display.setAttribute('role','status');
   display.innerHTML='<img src="'+portrait+'" alt=""><div><small>'+escapeHtml(eyebrow)+'</small><strong>'+escapeHtml(title)+'</strong>'+
    lines.map(line=>'<p>'+escapeHtml(line)+'</p>').join('')+'</div>';
   document.body.append(display);
   expiry=setTimeout(()=>{display?.remove();display=null},seconds*1000)
 }
 function reset(){clearTimeout(expiry);display?.remove();display=null}
 const collect=takePart;
 takePart=function(c,index){
   const id=c.items[index]?.id,n=collect(c,index);
   if(!n||!id||c.id.startsWith('drop'))return n;
   if(!names[id]&&!['matchlock','relic','cedarbow'].includes(id))return n;
   const seen=state.ruin.keepsakes??={};
   if(!seen[id]){
     seen[id]=true;sfx('rare');
     const a=ITEMS[id];
     const lead={
       matchlock:'A name is cut into the stock. The same name marks a coat locker at the end of the eastern tunnel.',
       sashcoat:'On a folded toll slip inside the hem, a ferryman left instructions to return his sword to the Water Office.',
       reedblade:'There is a second entry inside the lid. One night blade was left under the bell at the Temple of Last Names.'
     }[id];
     note('Day '+state.day+' · '+a.name+' from '+c.name+'.'+(lead?' '+lead:''));
     banner({portrait:itemIcon(id),eyebrow:a.heirloom?'Heirloom recovered':'Discovery',title:a.name,
       lines:[a.heirloom?a.lore:id==='cedarbow'?'Equip in Inventory to pick up the trail.':id==='matchlock'?'Pierces armour · 5 AP per shot':'Give the Testament a place in your home.'],seconds:5})
   }
   return n
 };
 const css=document.createElement('style');
 css.textContent=
  '#panel .item .r-grade,#panel .item .r-vs{display:block;letter-spacing:0;text-transform:none;font-size:11.5px;line-height:1.42}'+
  '#panel .item .r-vs{color:#bac6d7;margin:3px 0}#panel .r-vs em{font-style:normal;white-space:nowrap}'+
  '#panel .r-vs .up{color:#9fe4bc}#panel .r-vs .down{color:#f6aa8d}'+
  '#panel .item.heirloom .item-art{border-color:#c8a771;background:radial-gradient(#5d4535,#122036 80%)}'+
  '#roadWelcome{pointer-events:none;position:fixed;z-index:7;left:var(--r-l,16px);bottom:calc(var(--r-b,16px) + 132px);width:min(334px,35vw);display:flex;align-items:center;gap:11px;border-left:2px solid #d2a961;border-block:1px solid #e3bd7366;box-shadow:0 8px 22px #040d2333;background:linear-gradient(110deg,#121f34fc,#172640ed 78%,#172640ae);padding:13px 12px 14px;animation:reveal-note .35s ease-out}'+
  '#roadWelcome img{width:56px;height:60px;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 3px 6px #0004)}'+
  '#roadWelcome small{letter-spacing:.13em;text-transform:uppercase;color:#ddbe85;font:10px/1.25 system-ui,sans-serif}'+
  '#roadWelcome strong{display:block;font:19px/1.25 var(--r-serif,Georgia);color:#fff0ce;overflow-wrap:anywhere}'+
  '#roadWelcome p{font:13px/1.35 system-ui,sans-serif;color:#d7dbdb;margin:4px 0 0}'+
  '#roadWelcome p:first-of-type{font:italic 15px/1.32 var(--r-serif,Georgia);color:#f5dfbd}'+
  '@keyframes reveal-note{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'+
  'html:is(.in-battle,.field-building,.r-intro,.r-open) #roadWelcome{display:none}'+
  '@media(max-width:800px){#roadWelcome{width:min(295px,64vw);gap:7px;padding:9px 8px}#roadWelcome img{width:42px;height:48px}#roadWelcome strong{font-size:16px}#roadWelcome p:first-of-type{font-size:14px}}'+
  '@media(max-height:520px){#roadWelcome{width:35vw;bottom:96px;padding:5px;gap:4px}#roadWelcome img{display:none}#roadWelcome strong{font-size:15px}#roadWelcome p{font-size:11px}#roadWelcome p:first-of-type{font-size:12px}}'+
  '@media(prefers-reduced-motion:reduce){#roadWelcome{animation:none}}';
 document.head.append(css);
 return {banner,reset}
})();
