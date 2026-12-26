/* Memories are starting ranks, never free belongings or coin. */
'use strict';
const origins=[
 ['Wanderer','No trade. A little more freedom.',null,4],
 ['Rice farmer','Two ranks in gathering.','foraging',2],
 ['Joiner','Two ranks in carpentry.','carpentry',2],
 ['Former samurai','Two ranks in swordcraft.','melee',2],
 ['Silk merchant','Two ranks in trade.','trading',2],
 ['Hill hunter','Two ranks in navigation.','navigation',2],
 ['Copper miner','Two ranks in mining.','mining',2],
 ['Herbalist','Two ranks in medicine.','medicine',2],
 ['Mountain ascetic','Two ranks in endurance.','athletics',2]
];
const traits={
 strong:['Strong',3,'Carry 7 kg more.','weak'],athlete:['Long stride',2,'Spend 25% less stamina sprinting.','unfit'],
 keen:['Far sight',2,'Survey two tiles further.','dim'],woodsman:['Woodcutter',2,'Swing an axe one rank above your skill.'],
 dealer:['Silver tongue',3,'Sell goods for 18% more.'],quiet:['Soft tread',2,'Animals and foes notice you 32% closer.','noisy'],
 rested:['Sound sleeper',2,'Recover 26% more while resting.','light'],quick:['Quick study',3,'Gain 40% more experience.','slow'],
 weak:['Frail',-3,'Carry 5 kg less.','strong'],unfit:['Short of breath',-2,'Sprinting costs 40% more stamina.','athlete'],
 dim:['Night blind',-2,'Lose two tiles of night vision.','keen'],noisy:['Heavy feet',-2,'Wildlife and foes hear you 34% further away.','quiet'],
 light:['Restless',-2,'Recover 28% less while resting.','rested'],hungry:['Hollow leg',-2,'Eat through supplies 38% faster.'],
 slow:['Slow study',-3,'Gain 35% less experience.','quick'],delicate:['Thin skin',-1,'Even lighter hits can cause wounds.']
};
const skillInfo={
 woodcutting:['Woodcutting','Deeper axe cuts'],carpentry:['Carpentry','−8% construction time'],navigation:['Navigation','+0.42 survey range'],
 foraging:['Gathering','+20% chance of a second herb or rice'],mining:['Mining','+20% chance of extra stone or iron'],
 athletics:['Endurance','−6% sprint cost'],trading:['Trade','+4% sale value'],medicine:['Medicine','+4 HP per remedy'],melee:['Swordcraft','+2 weapon damage']
};
const hasTrait=k=>state.traits?.includes(k),rankOf=k=>Math.min(5,Math.floor(Math.sqrt((state.skills?.[k]||0)/4)));
const workDuration=t=>t*(1-rankOf('carpentry')*.08);
function practise(k,n=1){
 if(!skillInfo[k])return;
 const before=rankOf(k);
 state.skills[k]=Math.min(100,(state.skills[k]||0)+n*(hasTrait('quick')?1.4:hasTrait('slow')?.65:1));
 if(before<rankOf(k)){const msg=skillInfo[k][0]+' · Rank '+rankOf(k);note(msg);if(!panelOpen)floatAt(player,msg,'#f5d78b')}
}
function newKey(){return BOOK+Date.now()+'-'+Math.random().toString(36).slice(2,10)}
function portrait(i){return 'living/faces/'+i+'.webp'}
function showOrigin(seed){
 const pane=document.createElement('section');
 pane.id='origins';pane.setAttribute('role','dialog');pane.setAttribute('aria-label','Choose a background');
 let draft=brandNew(seed),choice=draft.traits;
 pane.innerHTML='<header><button id="stepBack">‹ Back</button><span>天 下　 ·　 THE AGE OF RUIN</span><span id="points"></span></header><main><aside><img id="past" alt=""><small>YOUR PAST</small><h2 id="who"></h2><p id="memory"></p><div id="roles">'+origins.map(([label],i)=>'<button data-role="'+i+'" title="'+label+'" aria-label="'+label+'"><img src="'+portrait(i)+'" alt=""></button>').join('')+'</div><p class="startkit">No gold or property. A knife, a tent and four rice parcels.</p></aside><article><h2>What do you carry?</h2><p>Strengths cost points. Hardships give them back. All choices are optional.</p><div class="columns">'+[1,-1].map(sign=>'<div><small>'+(sign>0?'STRENGTHS':'HARDSHIPS')+'</small>'+Object.entries(traits).filter(([,t])=>t[1]*sign>0).map(([id,[name,n,desc]])=>'<button id="pick-'+id+'" data-trait="'+id+'"><b>'+(n>0?'−':'+')+Math.abs(n)+'</b>'+name+'<em>'+desc+'</em></button>').join('')+'</div>').join('')+'</div></article></main><footer><span id="traitCount"></span><button id="setOut">Begin journey</button></footer>';
 document.body.appendChild(pane);
 function refresh(){
   const [name,info,skill,points]=origins[draft.origin];
   const left=points-choice.reduce((n,k)=>n+traits[k][1],0);
   $('points').textContent=left<0?(-left)+' over budget':left+' points left';$('points').style.color=left<0?'#ffa493':'#edcf8e';
   $('traitCount').textContent=left<0?'Take a hardship or remove a strength.':choice.length?choice.length+' traits · '+name:'Unspent points are optional.';
   $('setOut').disabled=left<0;$('who').textContent=name;$('past').src=portrait(draft.origin);$('memory').textContent=info+' '+points+' points.';
   pane.querySelectorAll('[data-role]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.role===draft.origin));
   pane.querySelectorAll('[data-trait]').forEach(b=>{const k=b.dataset.trait;b.setAttribute('aria-pressed',choice.includes(k));b.disabled=choice.includes(traits[k][3])});
   return left>=0
 }
 pane.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   if(b.id==='stepBack'){pane.remove();return}
   if(b.id==='setOut'){
     if(!refresh())return;const k=origins[draft.origin][2];if(k)draft.skills[k]=16;
     pane.remove();activate(draft,newKey());return
   }
   if(b.dataset.role!=null)draft.origin=+b.dataset.role;
   else{const k=b.dataset.trait;if(!traits[k])return;const i=choice.indexOf(k);if(i<0)choice.push(k);else choice.splice(i,1)}
   refresh()
 };
 refresh()
}
function characterSheet(){
 const i=state.origin||0;
 panel(origins[i][0],'Character · Day '+state.day,'<div class="prose"><img src="'+portrait(i)+'" alt="" style="width:88px;float:right"><p>'+kg(cap())+' capacity · '+weaponDamage()+' attack</p><p>'+(state.traits.map(t=>traits[t][0]).join(' · ')||'No chosen traits')+'</p><p>'+(state.wounds?'Wounded · reduced speed. Dress with cloth, take medicine or rest six hours.':'No open wounds')+'</p></div><div class="frow">'+act('Dress · 1 cloth','dressCut()',!state.wounds||!held('cloth'))+act('Blood · '+['Off','Light','Full'][state.blood],'state.blood=(state.blood+1)%3;save();characterSheet()')+'</div><p class="note">Improve through use. Bonuses below apply per rank.</p>'+Object.entries(skillInfo).map(([k,[label,effect]])=>{
 const a=rankOf(k),xp=state.skills[k]||0;return '<div class="skill"><b>'+label+'　 '+a+'</b><span>'+effect+'</span><i style="width:'+(a===5?100:100*(xp-4*a*a)/(4+8*a))+'%"></i></div>'
 }).join('')+'<button class="wide" onclick="openInventory()">Backpack</button>','character')
}
function dressCut(){
 if(state.wounds&&spendItem('cloth')){state.wounds=0;practise('medicine');player.hp=Math.min(maxHP(),player.hp+8);save();characterSheet()}
}
const couture=document.createElement('style');
couture.textContent=`
body.r-intro #game,.r-intro #game{transform:none!important}#origins{position:fixed;width:100vw;height:100dvh;inset:0 auto auto 0;z-index:9999;background:radial-gradient(ellipse at 24% 34%,#203543,#101d30 60%,#0b1423);display:grid;grid-template-rows:auto minmax(0,1fr) auto;pointer-events:auto;padding:max(10px,env(safe-area-inset-top)) max(4vw,env(safe-area-inset-left)) max(10px,env(safe-area-inset-bottom));font:15px Georgia;color:#f2e1b6;touch-action:pan-y}
#origins header,#origins footer,#origins main{width:min(100%,980px);margin:0 auto}
#origins header,#origins footer{position:relative;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:10px;font:12px system-ui;letter-spacing:1.5px;color:#c8b58d;padding:7px 0}
#origins main{min-height:0;position:relative;grid-row:2;display:grid;grid-template-columns:26% 1fr;gap:6%;overflow:auto;padding:2vh 10px;align-items:start;border-block:1px solid #cea05a55}
#origins button{border-radius:3px;color:#eacfa1;border:1px solid #a7956a40;background:#101f30cc;padding:9px 12px;font:16px Georgia;cursor:pointer;min-height:42px;touch-action:manipulation}
#origins #past{max-width:91%;height:min(23vh,200px);object-fit:contain;margin:0 auto 10px;display:block;filter:drop-shadow(1px 2px 11px #071221)}
#origins h2{font:normal clamp(25px,3.3vw,37px) Georgia;margin:6px 0;color:#f7dda8}
#origins p{color:#bcc9cc;line-height:1.45;margin:5px 0 16px}
#origins aside{text-align:center}#origins small{font:11px system-ui;letter-spacing:2.4px;color:#cfb681}
#roles{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:10px auto;max-width:230px}
#roles button{padding:2px;aspect-ratio:1;overflow:hidden}
#roles img{width:100%;height:100%;object-fit:contain;pointer-events:none}
#origins button:hover{border-color:#e3b66f}#origins button[aria-pressed=true]{background:#61442884;border-color:#f6cf87;color:#ffdfa5;box-shadow:inset 0 0 12px #7f551650}
#origins .columns{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#origins .columns button{display:block;text-align:left;width:100%;margin-top:6px}
#origins b{font:13px system-ui;float:right;color:#edc582}
#origins em{display:block;font:12px/1.34 system-ui;color:#bacbd1;margin-top:3px}
#origins button:disabled{opacity:.4}
#origins #setOut{position:relative;z-index:10;pointer-events:auto;background:linear-gradient(#e6c688,#c69957);color:#191e29;border-color:#e4c589;font-weight:bold;padding:11px 30px}
#origins button:active{translate:0 1px}
.skill{position:relative;padding:12px 0;border-bottom:2px solid #a5977533;display:flex;justify-content:space-between;gap:8px}
.skill i{position:absolute;bottom:-2px;height:2px;background:#caa76a;left:0}
.skill span{color:#a8babe;font:12px system-ui;text-align:right}
@media(max-width:690px){#origins main{display:block}#origins aside{display:grid;grid-template-columns:30% 1fr;gap:4px;align-items:center}#origins #past{grid-row:1/4;max-height:100px}#origins .startkit,#origins header span:nth-child(2){display:none}#origins #roles{grid-column:1/3;grid-template-columns:repeat(5,1fr);max-width:300px}#origins .columns{gap:5px}#origins .columns button{padding:8px;font-size:14px}#origins header,#origins footer{letter-spacing:.4px}}
`;document.head.appendChild(couture);
