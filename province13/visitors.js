/* The Strange Province • Four trades, four local customs.
   All state lives in the active journey. Encounters are reconstructed from
   coordinates and the quest ledger. No per-frame world or dialogue search. */
'use strict';
const Visitors=(()=>{
 const people={
  sen:{name:'Sen',role:'elder',portrait:'living/faces/6.webp',job:'oven13',trade:'Baker',wage:2,bio:'Keeps a list of every loaf he owes.'},
  aki:{name:'Aki',role:'farmer',portrait:'living/faces/1.webp',job:'wheat13',trade:'Grain grower',wage:2,bio:'No crow has ever seen her blink.'},
  nao:{name:'Nao',role:'official',portrait:'living/faces/4.webp',job:'saw13',trade:'Timber assessor',wage:2,bio:'Counts saw teeth before work.'},
  jinen:{name:'Jinen',role:'monk',portrait:'living/faces/8.webp',job:'joinery13',trade:'Temple joiner',wage:2,bio:'Hears a hymn in every loose bearing.'}
 };
 const tales={
  sen:'The late Sen',aki:'A man of straw',nao:'Ministry of Stones',jinen:'The last prayer of No. 7'
 };
 const ledger=()=>state.people13;
 const has=id=>typeof Industry!=='undefined'&&Industry.hasResident(id);
 const end=id=>!!ledger().end[id];
 const site=id=>RuinLand.sites.find(q=>q.id===id);
 const name=id=>people[id]?.name||points.get(id)?.name;
 let points=new Map(),nearby=[],mem='',choice=null;
 const tile=q=>keyAt(Math.floor(q.x),Math.floor(q.y));
 function init(){
   state.people13??={met:{},tasks:{},end:{},found:{},letters:{},gifts:{}};
   const d=ledger();d.anchors??={};
   points.clear();choice=null;mem='';
   const temple=site('lantern'),adit=RuinLand.portals.find(q=>q.id==='out-shaft');
   function place(id,x,y,label,prop,layer){
     const data=people[id],key=id==='sen'&&x===546.5?'sen-wake':id;
     if(d.anchors[key])[x,y]=d.anchors[key];
     const q={...physicalPose(),id,kind:'visitor',x,y,label:data?'Talk to '+data.name+' · '+data.trade:label,
       name:data?.name||label,role:data?.role,prop,layer,variant:data?Object.keys(people).indexOf(id):1,heading:1,bearing:1};
     // Respect pre-existing camps from v12. The nearest clear neighbour
     // inherits a displaced meeting without mutating the original world.
     const usable=(x,y)=>!tileAt(x,y)?.block&&!state.buildings.some(b=>!['deed','path13'].includes(b.type)&&dist({x,y},b)<(b.type==='cabin'?2.8:d.anchors[key]?0.75:1.22))&&![...points.values()].some(a=>dist(a,{x,y})<1);
     if(!usable(x,y)){
       outer:for(let radius=1;radius<9;radius++)for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
         if(Math.max(Math.abs(i),Math.abs(j))===radius&&usable(x+i,y+j)){q.x=x+i;q.y=y+j;break outer}
       }
     }
     d.anchors[key]=[q.x,q.y];points.set(id,q)
   }
   place('sen',d.tasks.sen||end('sen')?546.5:564.5,578.5);
   place('aki',549.5,576.5);
   if(has('aki')&&d.tasks.sen==='aki')place('gong',549.5,577.5,'Ring the funeral gong','gong');
   place('nao',553.5,575.5);
   place('jinen',temple.x+1,temple.y+2);
   place('straw',557.5,582.5,'Read the scarecrow’s deed','straw');
   place('stone',581.5,579.5,'Inspect the runaway stone','stone');
   place('wheel',adit.x+8,adit.y-10,'Inspect the prayer wheel','wheel','shaft');
   // These small caches favour remote old roads. Use a fixed seed rather
   // than visit order, so taking a different route cannot reroll a find.
   const eligible=RuinLand.sites.filter(s=>s.id.startsWith('way')||s.id.startsWith('hidden-')).filter(s=>s.type==='camp'||s.type==='shrine');
   const weight=s=>rng(s.x,s.y,state.seed);
   eligible.sort((a,b)=>weight(a)-weight(b));
   for(let [i,s] of eligible.slice(0,5).entries()){
     place('letter'+i,s.x+2,s.y+2,'Examine a letter box','letter');
     points.get('letter'+i).site=s.id
   }
 }
 function fixed(x,y){
   for(const q of points.values())if(Math.floor(q.x)===Math.floor(x)&&Math.floor(q.y)===Math.floor(y)&&!has(q.id)&&!ledger().found[q.id])return true;
   return false
 }
 function targets(){
   if(state.room||!ledger())return [];
   const k=tile(player)+'/'+explorationRevision+'/'+state.ruin.cave;
   if(mem!==k){
     mem=k;nearby=[];
     for(const q of points.values()){
       if((q.layer||null)!==(state.ruin.cave||null)||Math.abs(q.x-player.x)>31||Math.abs(q.y-player.y)>31)continue;
       if(state.seen[tile(q)]&&!has(q.id)&&!ledger().found[q.id])nearby.push(q)
     }
   }
   return nearby
 }
 function draw(c,q,p){
   const x=Math.round(p.x),y=Math.round(p.y),id=q.id;
   if(q.role){
     const a=points.get(id)||q;
     if(dist(player,a)<3.5)faceToward(a,player);
     turnBody(a,.024);drawHuman(a,a.role,a.x,a.y);
   }else if(q.prop==='straw'){
     const lean=Math.round(Math.sin(visualTime*1.8));
     ell(c,x,y,10,3,'#12202c66');
     box2(c,x-1,y-27,3,27,'#5a3522');line(c,x-11,y-20,x+11,y-15,'#512e24',3);
     for(let i=-9;i<10;i++)line(c,x+i,y-19+i*.2,x+i+lean,y-14+Math.abs(i)*-.25+Math.cos(i*7),['#a27643','#cc9a56','#edd386'][Math.abs(i)%3]);
     for(let i=-4;i<=4;i++)line(c,x+i,y-20,x+i*1.4+lean,y-8+Math.cos(i*11),i%2?'#7b4437':'#983f32');
     box2(c,x-4,y-26,8,7,'#b8905c');box2(c,x-3,y-23,1,1,'#4c322a');box2(c,x+1,y-23,1,1,'#4c322a');
     poly(c,[[x-10,y-26],[x+1,y-32],[x+10,y-24],[x,y-23]],'#ad7b37');
     line(c,x-9,y-26,x+9,y-25,'#f5d592');box2(c,x+4,y-16,4,9,'#e5cc94');box2(c,x+5,y-11,2,2,'#a43225')
   }else if(q.prop==='gong'){
     packDraw('j_ema_rack_se',q.x,q.y,.81);ell(c,x,y-14,7,7,'#c5934c');ell(c,x,y-14,5,5,'#795036');ell(c,x,y-14,3,3,'#d3a662')
   }else if(q.prop==='stone'){
     packDraw('j_rock_mossy',q.x,q.y,.66);
     box2(c,x-3,y-11,6,8,'#d4be89');box2(c,x-2,y-10,4,4,'#a83a2c');box2(c,x-1,y-9,2,2,'#efd4ab')
   }else if(q.prop==='wheel'){
     packDraw('b_barrel',q.x,q.y,.97);
     for(let r of [9,6,2]){c.beginPath();c.arc(x,y-14,r,0,Math.PI*2);c.strokeStyle='#cc8850';c.lineWidth=2;c.stroke()}
     for(let i=0;i<6;i++){let a=Math.PI*i/3;line(c,x,y-14,x+Math.round(Math.cos(a)*8),y-14+Math.round(Math.sin(a)*8),'#e0b676')}
   }else{
     packDraw('j_offering_box_se',q.x,q.y,.75);
     box2(c,x-4,y-11,9,6,'#e5d495');box2(c,x,y-9,2,2,'#b64a34')
   }
   if(state.skirmish||buildMode||dist(player,q)<.6)return;
   const t=y-(q.role?42:q.prop==='straw'?38:q.prop==='wheel'?28:20)+Math.round(Math.sin(visualTime*2));
   if(q.role){
     box2(c,x-8,t-4,17,8,'#141d32');box2(c,x-6,t-5,13,10,'#141d32');box2(c,x-2,t+4,4,3,'#141d32');
     for(let u of [-4,0,4])box2(c,x+u-1,t-1,2,2,end(id)?'#9ce0bb':'#f6cd78')
   }else if(!ledger().clue?.[id]){
     box2(c,x,t-3,1,7,'#f7d086');box2(c,x-2,t,5,1,'#fff6ce')
   }
 }
 // A choice can be executed once and only while its own conversation is open.
 // Rendering fresh text invalidates the old handlers, including a second tap.
 const btn=(id,label,fn,primary=false)=>({id,label,fn,primary});
 const good=(id,label,fn)=>btn(id,label,fn,true);
 function show(id,title,text,options,aside=''){
   const q=people[id],img=q?.portrait;
   const html='<section class="province-dialogue"><div class="v13-scene">'+(img?'<img alt="" src="'+img+'">':'')+
     '<div>'+(q?'<small>'+q.name+' · '+q.trade+'</small>':'')+'<p>'+(q?'“'+text+'”':text)+'</p></div></div>'+
     (aside?'<p class="v13-aside">'+aside+'</p>':'')+'<div class="v13-list">'+options.filter(Boolean).map(a=>
       '<button data-v="'+a.id+'"'+(a.primary?' class="primary"':'')+'>'+a.label+'</button>').join('')+
       '<button data-v="leave" class="v13-bye">'+(q?'Say goodbye':'Leave')+'</button></div></section>';
   panel(title,'The Strange Province',html,'visitors');$('panelBody').scrollTop=0;
   const group=$('panelBody').querySelector('.v13-list');
   choice=group;group.onclick=e=>{
     const b=e.target.closest('button');
     if(!b||group!==choice||!panelOpen||panelType!=='visitors')return;
     const a=options.find(a=>a&&a.id===b.dataset.v);
     choice=null;sfx('click');
     if(!a)return closePanel();
     a.fn()
   }
 }
 function location(id){
   if(id==='aki'&&has('aki')&&ledger().tasks.sen==='aki')id='gong';
   if(id==='wheel'&&state.ruin.cave!=='shaft')return site('shaft');
   if(state.ruin.cave&&id!=='wheel')return RuinLand.portals.find(a=>a.out&&a.to.id===state.ruin.cave);
   return id==='cart'?state.ruin.anchors13?.cart:points.get(id)||site(id)
 }
 function track(id){
   const q=location(id);if(!q)return;
   state.atlas[state.ruin.cave?'adit-'+state.ruin.cave:'destination']={id:'v13-'+q.id,x:q.x,y:q.y,name:q.out?'Return to daylight':q.name||q.label};
   lastMapSignature='';save();closePanel();toast('Bearing · '+RuinAtlas.destination().name)
 }
 const route=(id,label)=>btn('track',label||'Track '+name(id),()=>track(id));
 const rewardLine=obj=>Object.entries(obj).map(([item,n])=>item==='coin'?n+'g':n+' '+ITEMS[item].name).join(' · ');
 function collect(id){
   const gifts=ledger().gifts[id];if(!gifts)return;
   for(let k in gifts)if((gifts[k]-=addCargo(k,gifts[k]))===0)delete gifts[k];
   if(!Object.keys(gifts).length)delete ledger().gifts[id];
   save()
 }
 function receive(id){
   collect(id);sfx('loot');
   if(ledger().gifts[id])toast('Make room for the remaining parcel.',true);
   openJournal(false)
 }
 function grant(id,loot){
   ledger().gifts[id]={...loot};collect(id);sfx('quest');artBurst(player.x,player.y,'gold');
   return rewardLine(loot)+(ledger().gifts[id]?'<br>Pack full · collect the balance in Journal.':'')
 }
 function finish(id,decision,epilogue,loot,skill){
   if(end(id))return closePanel();
   const d=ledger();d.end[id]=decision;delete d.tasks[id];practise(skill,4);
   note(tales[id]+' · '+epilogue);const info=grant(id,loot);
   show(id,tales[id],resident(id),[hireButton(id),rumour(id)],epilogue+'<br>'+info+'<br>'+people[id].name+' will work for you. Invite them now or from your journal.')
 }
 function resident(id){
   const d=ledger()?.end?.[id];
   return {
     speech:'I thought they would remember the wedding cakes. Every last one remembered a loaf I forgot to charge them for.',
     mercy:'I’m going to be very late for work tomorrow. I want to see what they say at breakfast.',
     tenant:'Master Straw has asked for a hat suitable to his office. The crows have asked for equal rights.',
     owner:'At last I own the field. It feels smaller. Is that normal?',
     fugitive:'I hid him in the wash. He and eleven other stones are starting a beach.',
     married:'I hope the couple is happy. I sent them a small rock in lieu of flowers.',
     hymn:'I found the second verse. It says to oil both bearings every sixth month.',
     silence:'For the first time in thirty years I heard the birds outside the hall.'
   }[d]||''
 }
 function hireButton(id){return btn('hire','Offer a job · '+people[id].wage+'g / 4 jobs',()=>hire(id),true)}
 function hire(id,why=''){
   if(!people[id]||!end(id)||has(id)||state.skirmish)return;
   const p=people[id],hubs=Town.hubs();
   const options=hubs.map((h,i)=>btn('home'+i,escapeHtml(h.name||'Hearth Shrine')+' · '+Industry.people(h).length+'/'+Industry.limit(h)+' residents',()=>{
     const reason=Industry.recruit({...p,id},h.id);
     if(reason)return hire(id,reason);
     mem='';note(p.name+' joined '+(h.name||'the homestead')+'.');init();save();sfx('unlock');
     show(id,'Hired at '+escapeHtml(h.name||'your shrine'),resident(id),[],p.name+' will begin once a workplace and supplies are ready. Open the shrine to manage shifts.')
   }));
   show(id,'A place at the hearth','I need a bed and a wage. Where am I going?',options,
    (why?escapeHtml(why)+'<br>':'')+p.bio+' '+p.wage+'g / 4 jobs.<br>'+(hubs.length?'Choose a settlement with a spare bed.':'Build a Hearth Shrine and pitch a tent nearby, then send word from the Journal.'))
 }
 function rumour(id){
   const [which,story]={sen:['lantern','The keeper of the Temple of Last Names hears a machine say its prayers. He has been trying to teach it manners.'],
    aki:end(id)&&site('millrace')?['millrace','All thirty-six farms downstream used to send rice into a hole in the ground. Some say there’s a river down there. I’d settle for the plans to the mill.']:['stone','Upstream of the western bridge lantern there’s a stone wearing a court summons. Nao will want to hear about it.'],
    nao:end(id)&&site('queue')?['queue','My predecessor left for the Office of Lost Hours to collect a clockwork drive. There’s an archer still waiting his turn. Take a light.']:['shaft','East of Broken Weir the hillside breathes through a hole in the rock. A few of my predecessors went in with fine tools.'],
    jinen:['tea','At Tsurugi Gate even the tea merchants take payment in iron. They are preparing for a very cold winter.']}[id];
   return btn('rumour','Heard anything on the road?',()=>{
     if(site(which))RuinAtlas.rumour(which);
     if(ledger().letters[id]!==which){ledger().letters[id]=which;note(story);save()}
     show(id,'Word on the road',story,[route(which,'Track the rumour'),btn('back','Another question',()=>talk(id))])
   })
 }
 function talk(id){
   const d=ledger(),t=d.tasks;
   if(end(id)&&!(id==='aki'&&t.sen==='aki'))return show(id,tales[id],resident(id),[hireButton(id),rumour(id)]);
   if(id==='sen'){
     if(t.sen==='aki'&&has('aki'))return show(id,tales[id],'The village has left the gong in your charge. I’ll be in the back row.',[route('gong','Track the funeral gong')]);
     if(t.sen==='aki')return show(id,tales[id],'Aki keeps the death gong at Kiri. I’ve asked her not to bang it too hard. My ears.',[route('aki','Track Aki in Kiri'),rumour(id)]);
     if(t.sen==='speech')return show(id,tales[id],d.honest?
       'They know it’s me. They still brought flowers. Aki gave me the best seat in the house. Now she wants a few words from the departed.':
       'I sat behind the parasol in a borrowed hat. They came for the pork buns. Then somebody put my old apron on a chair and cried into it.',[
        good('speech','Stand up, Sen. Tell them who fed the village.',()=>finish(id,'speech','Sen rose from the dead to a standing ovation.',{coin:25,plans:1,bread:2},'trading')),
        btn('mercy','Leave the apron on the chair. Walk home with me.',()=>finish(id,'mercy','Sen left quietly. His apron was buried with full honours.',{coin:25,plans:1,flour:3},'carpentry'))
       ],'The funeral purse holds 25g and an old mill plan. Your words decide which part of his trade he passes on.');
     return show(id,tales[id],'Would you be so good as to tell Kiri I’m dead? I’ve baked for them for forty years. I’d quite like to sit in the back and hear what they thought of me.',[
       good('promise','All right. Who rings the funeral gong?',()=>{
         t.sen='aki';init();
         if(has('aki')){
           RuinAtlas.rumour('kiri');note('Ring the funeral gong in Kiri Crossing.');save();
           return show(id,tales[id],'Aki moved out. The gong is still there, beside the parasol. Try not to wake the dead.',[route('gong','Track the funeral gong')])
         }
         note('Tell Aki at Kiri Crossing about Sen’s funeral.');RuinAtlas.rumour('kiri');save();
         show(id,tales[id],'Aki. West down the road in Kiri Crossing. I’ll be the mourner in the very convincing hat.',[route('aki','Track Aki · Kiri Crossing')],'You can pick up this trail again in your Journal.')
       }),
       btn('why','Why a funeral?',()=>show(id,tales[id],'Have you ever asked a hungry person if your bread is any good? I have. You’ll never hear a bad word.',[good('back','Fair enough. Go on.',()=>talk(id))])),
       rumour(id)
     ],'Baker for hire · funeral purse and mill plans')
   }
   if(id==='aki'){
     if(t.sen==='aki')return show(id,tales.sen,'Dead? Sen has been standing behind that parasol for twenty minutes. He’s eating the offerings. How shall I announce him?',[
       good('truth','Tell them he wants to hear his own eulogy.',()=>arrange(true)),
       btn('fib','Announce his death. Give the man a good funeral.',()=>arrange(false)),
       hasTrait('dealer')||rankOf('trading')>0?btn('deal','Suggest a public wake with paid seating.',()=>arrange(true,true)):null
     ]);
     if(t.aki==='report')return show(id,tales[id],'Did the owner give you any trouble?',[
       good('tenant','Leave the deed alone. Make him pay you in grain.',()=>finish(id,'tenant','Aki signed on as caretaker to a scarecrow.',{wheat:8,ration:2},'foraging')),
       btn('owner','Submit his resignation. The land is yours.',()=>finish(id,'owner','Aki inherited a parcel of farmland and a very old hat.',{wheat:4,coin:12},'trading'))
     ]);
     if(t.aki)return show(id,tales[id],'Follow the low fence east of Kiri. Check inside his sleeve.',[route('straw','Track the scarecrow')]);
     return show(id,tales[id],'The tax man says the field belongs to the man who’s been standing in it the longest. That man has a turnip for a head.',[
       good('field','I’ll see what’s in his pockets.',()=>accept(id,'straw','There’s a deed in the left sleeve. Ask nicely. He’s very proud.')),
       rumour(id)
     ],'Aki will work the fields for a fair wage.')
   }
   if(id==='nao'){
     if(t.nao==='report')return show(id,tales[id],'So it crossed the district line. I can charge it with flight or record a marriage to a local stone. One of those only takes a single stamp.',[
       good('married','Send my regards to the happy couple.',()=>finish(id,'married','The district gained two married stones.',{mechanism:1,cloth:2},'carpentry')),
       btn('fugitive','Lose the paperwork. Give the stone its freedom.',()=>finish(id,'fugitive','Nao abolished the stone census, one form at a time.',{mechanism:1,coin:13},'trading'))
     ],'Nao can run a sawpit. Her office’s obsolete gearing can power a carpenter’s shop.');
     if(t.nao)return show(id,tales[id],'The river stole my prisoner. Check the west end of the bridge, just upstream.',[route('stone','Track the stone')]);
     return show(id,tales[id],'A stone is missing from the register. Grey. A little shorter than last year. I have its likeness here, taken before the erosion.',[
       good('file','Show me its last known address.',()=>accept(id,'stone','West end of the bridge. You’ll know it by the red summons.')),
       btn('charge','What was the charge?',()=>show(id,tales[id],'Loitering. Forty-three years in the same spot.',[btn('back','About this stone…',()=>talk(id))])),
       rumour(id)
     ],'Nao · sawpit specialist · obsolete gearing')
   }
   if(id==='jinen'){
     if(t.jinen==='report')return show(id,tales[id],'Our order has turned that wheel uninterrupted for twelve generations. Did it tell you what it wanted?',[
       good('hymn','The brass says “lubricate”. Sing it as written.',()=>finish(id,'hymn','The monks have taken up preventative maintenance.',{mechanism:1,iron:2},'carpentry')),
       btn('silence','The wheel has finished praying. Let it rest.',()=>finish(id,'silence','A long silence began under the mountain.',{elixir:2,silk:1},'medicine'))
     ]);
     if(t.jinen)return show(id,tales[id],'The east gallery of the Cinder Shaft. Stay out of the west wing unless you like arrows.',[route('wheel','Track the old shaft')]);
     return show(id,tales[id],'Every evening I turn the prayer wheel. Every morning a little red eye says “SERVICE DUE”. I would like to know what offence I’ve given.',[
       good('pray','Where is this wheel?',()=>accept(id,'wheel','In the Cinder Shaft, past Broken Weir. At the fork go east. All the words have rubbed off the front.')),
       rumour(id)
     ],'Jinen · temple joiner')
   }
 }
 function arrange(honest,tickets=false){
   const d=ledger();d.honest=honest;d.tasks.sen='speech';if(tickets)addCargo('coin',6);
   note('Meet Sen beside the parasol in Kiri.');init();save();
   if(has('aki'))return show('',tales.sen,'Mourners gather around the empty apron. Sen has taken a seat by the parasol.',[route('sen','Track Sen')]);
   show('aki',tales.sen,honest?'We’ll make a day of it. Nobody has eaten since yesterday out of respect for his buns.':'You’d better go sit with him. I know that hat. It belonged to my father.',[
     route('sen','Track Sen at the parasol'),btn('next','And how are the crops?',()=>talk('aki'))
   ],'Meet Sen beside the parasol.'+(tickets?' Earned 6g in ticket sales.':''))
 }
 function accept(id,task,text){
   ledger().tasks[id]=task;
   if(ledger().clue?.[task])ledger().tasks[id]='report';
   if(task==='wheel')RuinAtlas.rumour('shaft');
   note(tales[id]+' · '+text);save();
   show(id,tales[id],text,ledger().tasks[id]==='report'?[good('back','I’ve already been there.',()=>talk(id))]:[route(task,'Track the lead')])
 }
 function inspect(id){
   const details={
     straw:['A man of straw','A deed with an official seal. Under “witnesses” are thirty-two perfectly legible crow tracks. A second document is a resignation, its signature hidden in the stitching.','aki'],
     stone:['A runaway','Somebody has tied a red summons around an ordinary river stone. A hand has scratched out its address. Half a district seal remains.','nao'],
     wheel:['No. 7','Beneath a century of oily fingerprints, the last line on the plate is still legible. “Lubricate both bearings. Press once to cancel service light.”','jinen']
   };
   const [title,desc,id2]=details[id],d=ledger();
   d.clue??={};if(!d.clue[id]){d.clue[id]=true;note(title+' · '+desc);sfx('quest');practise('navigation',1)}
   if(d.tasks[id2]===id)d.tasks[id2]='report';
   save();show('',title,desc,[!end(id2)&&route(id2,'Track '+name(id2))],end(id2)?'Recorded in your Journal.':'Someone may want to know about this.')
 }
 const boxes=[
   ['A very short lease','Only one word is dry. “Run.” Someone left the rent behind.',{coin:21,herb:1}],
   ['Invoice for a ghost','“Still no address. Kindly forward the enclosed blade oil.”',{repair:2,incense:1}],
   ['New teeth','A set of worn wooden teeth, each labelled with a month. A brass cog clicks out of the gum.',{mechanism:1}],
   ['An apology to the mill','“I have seen fit to divorce the river. Please accept my half of the water.”',{plans:1,tea:2}],
   ['The last postman','The sender and recipient have the same name. A trail of salt leads to a tiny lacquered vial.',{elixir:1,salt:2}]
 ];
 function interact(q){
   if(!ledger()||state.skirmish||!points.has(q.id)||!canTouch(q)||has(q.id))return;
   const d=ledger(),id=q.id;
   if(q.prop==='letter'){
     if(d.found[id])return;
     const [title,text,reward]=boxes[+id.slice(-1)];
     d.found[id]=true;mem='';note(title+' · '+text);show('',title,text,[],grant(id,reward));return
   }
   if(q.prop==='gong')return show('',tales.sen,'A borrowed hat protrudes from behind the parasol. An old man is eating the offerings.',[
     good('truth','Ring the gong once for a living guest.',()=>arrange(true)),
     btn('fib','Ring thrice for the dead.',()=>arrange(false))
   ]);
   if(q.prop)return inspect(id);
   if(!d.met[id]){d.met[id]=true;note('Met '+q.name+' · '+people[id].trade+'.');save()}
   talk(id)
 }
 function journal(){
   const d=ledger();if(!d)return '';
   let lines=[];
   for(let [id,v] of Object.entries(d.gifts))lines.push('<button onclick="Visitors.receive(\''+id+'\')">Collect · '+rewardLine(v)+'</button>');
   for(const [id,p] of Object.entries(people)){
     const to=d.tasks[id],here=to==='report'||to==='speech'?id:to;
     if(to)lines.push('<div><small>'+tales[id]+'</small><button onclick="Visitors.track(\''+here+'\')">Track · '+(location(here)?.name||name(here))+'</button></div>');
     else if(end(id)&&!has(id))lines.push('<button onclick="Visitors.hire(\''+id+'\')">Invite '+p.name+' · '+p.trade+'</button>');
     else if(!end(id)&&d.met[id])lines.push('<button onclick="Visitors.track(\''+id+'\')">Find '+p.name+'</button>')
   }
   if(!d.met.sen)lines.push('<button onclick="Visitors.track(\'sen\')">Find Sen · baker at the first gate</button>');
   return lines.length?'<h3>People &amp; promises</h3><div class="v13-list">'+lines.join('')+'</div>':''
 }
 const style=document.createElement('style');
 style.textContent=`
 .province-dialogue{font-size:14px;line-height:1.5}
 .v13-scene{display:flex;flex-wrap:wrap;gap:15px;align-items:center;border-block:1px solid #d4bb7759;padding:13px 0;background:linear-gradient(100deg,#221e20a8,transparent 70%)}
 .v13-scene img{width:clamp(74px,20vw,112px);height:auto;max-height:135px;object-fit:contain;filter:drop-shadow(0 5px 7px #080e18b0)}
 .v13-scene div{flex:1;min-width:158px}.v13-scene p{font:italic 17px/1.45 Georgia,serif;color:#f4e6c9;margin:7px 0 0}
 .v13-scene small,.v13-list small{color:#e6c186;font:11px/1.45 system-ui;letter-spacing:1.5px;text-transform:uppercase}
 .v13-aside{color:#c3cfd2;font:13px/1.55 system-ui;margin:14px 0}
 #panel .v13-list button{text-align:left;white-space:normal;display:block;width:100%;line-height:1.38;min-height:44px;margin:7px 0;padding:12px 14px}
 #panel .v13-list button.v13-bye{text-align:center;color:#dbc591;background:#121d30}
 @media(max-width:450px){.v13-scene{gap:8px}.v13-scene p{font-size:16px}.v13-scene img{width:70px}}
 `;document.head.append(style);
 return {init,targets,draw,interact,journal,track,receive,hire,resident,fixed}
})();
