/* TENKA • Where the river turns
   One decoded foley bank, a bounded set of crossfaded environmental loops and
   short, contextual instrumental cues. Game logic never waits on a sound. */
'use strict';
const Soundscape=(()=>{
 const storeKey='tenka.mix.1',defaults={music:54,world:65,combat:76,ui:53};
 const tracks={foothills:'First light',hamlet:'Empty shutters',buried:'Under the weir',warning:'A broken branch',duel:'The ferry duel',home:'A light kept for me',embers:'After dark'};
 const volume={...defaults};
 try{
   const old=JSON.parse(localStorage.getItem(storeKey));
   for(const k in defaults)if(Number.isFinite(old?.[k]))volume[k]=clamp(old[k],0,100)
 }catch{}
 let context,mix,unavailable=false,turn=null,scene=null,fire=null,water=null,startedAt=0;
 let lastPoll=-10,lastStep=-1,variant=0,bellAt=0,score,token=0,due=0,previous='',lastHome=-120,aditId=null;
 const noiseTimes={};
 const banks={},decoding={},buses={},history={},beds=new Map(),voices=new Set(),noise=new WeakMap();
 const issues=new Set();
 const allowed=()=>booted&&!paused&&soundOn&&!document.hidden;
 const now=()=>context?.currentTime||0;
 const pick=(lo,hi)=>lo+(hi-lo)*Math.random();
 const ease=(node,target,t=.08)=>node.gain.setTargetAtTime(target,now(),t);
 function load(key){
   if(banks[key])return Promise.resolve(banks[key]);
   if(decoding[key])return decoding[key];
   if(issues.has(key))return Promise.resolve(null);
   return decoding[key]=fetch('polish/'+(tracks[key]?'music/':'fx/')+key+'.mp3?v=12.1')
     .then(r=>{if(!r.ok)throw Error('missing');return r.arrayBuffer()})
     .then(a=>context.decodeAudioData(a))
     .then(buf=>banks[key]=buf)
     .catch(()=>{issues.add(key);return null})
     .finally(()=>{delete decoding[key]})
 }
 function unlock(){
   if(!soundOn||document.hidden||unavailable)return;
   if(!context){
     try{
       const AudioEngine=window.AudioContext||window.webkitAudioContext;
       context=new AudioEngine({latencyHint:'interactive'});
       const limiter=context.createDynamicsCompressor();limiter.threshold.value=-12;limiter.knee.value=6;limiter.ratio.value=6;
       limiter.attack.value=.002;limiter.release.value=.19;limiter.connect(context.destination);
       mix=context.createGain();mix.gain.value=allowed()?1:0;mix.connect(limiter);
       for(const k in defaults){
         buses[k]=context.createGain();buses[k].gain.value=volume[k]/100;buses[k].connect(mix)
       }
       load('foley')
     }catch{unavailable=true;return}
   }
   if(context.state!=='running')context.resume()?.catch(()=>{});
   if(!allowed())return;
   ease(mix,1,.025);
   if(scene!==state){reset();scene=state;startedAt=now();due=now()+4;bellAt=now()+pick(27,73)}
 }
 function reset(){
   for(let s of voices)try{s.stop()}catch{}
   voices.clear();
   for(let a of beds.values())a.source.stop();
   beds.clear();stopMusic(.18);lastStep=-1;lastPoll=-10;turn=null;aditId=null;previous='';lastHome=-120;
   if(!allowed()&&mix)ease(mix,0,.015)
 }
 function sync(){
   if(!allowed()){
    if(mix){ease(mix,0,.015);if(!booted||!soundOn){reset();scene=null}}
    return
   }
   unlock();lastPoll=-10;poll()
 }
 function position(p){
   if(!p||p===player)return [1,0];
   const d=dist(player,p);
   return [Math.max(0,1-d/12),clamp((p.x-player.x-p.y+player.y)/9,-.88,.88)]
 }
 function stereo(source,gain,pan){
   if(context.createStereoPanner){
     const node=context.createStereoPanner();node.pan.value=pan;source.connect(node);node.connect(gain);return node
   }
   source.connect(gain)
 }
 function play(name,bus,amount,rate=1,pan=0,after=0){
   const clip=TENKA_CLIPS[name];if(!allowed()||!clip||!buses[bus]||!volume[bus]||!amount||voices.size>=16||!banks.foley)return;
   const s=context.createBufferSource(),g=context.createGain(),time=now()+after;
   s.buffer=banks.foley;s.playbackRate.value=rate;g.gain.value=amount;g.connect(buses[bus]);
   stereo(s,g,pan);voices.add(s);s.onended=()=>{voices.delete(s);g.disconnect()};
   s.start(time,clip[0],clip[1]);history[name]=(history[name]||0)+1
 }
 const sounds={
   click:['ui',.15,1.14,'door'],loot:['ui',.25,1.25,'equip'],coin:['ui',.23,.84],heal:['ui',.24,.82],
   equip:['ui',.29,1.03],rare:['ui',.34,.79,'unlock'],quest:['ui',.2,.7],unlock:['ui',.24,.91],
   box:['world',.28,.83],door:['world',.32,1],slide:['world',.22,.89,'reload'],build:['world',.39,.74,'impact'],
   chop:['world',.57,1],fall:['world',.56,1],dodge:['world',.18,.88,'slash2'],
   danger:['combat',.23,.68,'draw'],hit:['combat',.4,.83,'impact'],impact:['combat',.61,1],
   armour:['combat',.62,.94],arrow:['combat',.46,1.09],parry:['combat',.53,1.14],reload:['combat',.34,.88],
   shot:['combat',.88,1],slash:['combat',.38,.9],flee:['combat',.25,.67,'slash'],draw:['combat',.36,.85]
 };
 const delayFor={cedarbow:.205,matchlock:.095};
 function fx(k,p){
   if(!allowed()||!context||unavailable)return;
   if(k==='homecoming'){
     if(now()-lastHome>55){lastHome=now();music('home',true)}return
   }
   if(k==='rare')play('coin','ui',.13,1.28,.08,.18);
   if(k==='build')play('impact','world',.29,.89,.15,.23);
   if(k==='quest'&&RuinLand.closest(player.x,player.y,8)?.type==='shrine')bell();
   const a=sounds[k];if(!a)return;
   const [level,pan]=position(p);
   if(!Number.isFinite(pan+level))return;
   const t=now();if(t-(noiseTimes[k]??-1)<(k==='click'?.105:.045))return;noiseTimes[k]=t;
   if(k==='click'){
     // A very short lock click avoids the old pitched menu chirp.
     play('stone1','ui',.12,1.82);return
   }
   const delay=(k==='armour'||k==='impact')&&p&&p!==player?(delayFor[state.weapon]||.095):0;
   const sound=k==='slash'&&Math.random()<.45?'slash2':a[3]||k;
   play(sound,a[0],a[1]*level,a[2]*pick(.95,1.04),pan,delay)
 }

 function surface(a){
   const {x,y}=a;
   if(state.room){
     const inside=(l,t,w,h)=>x>=l&&x<l+w&&y>=t&&y<t+h;
     const mat=state.room==='merchant'?(inside(2.4,2.9,4,4)||inside(9,3,2,6)||inside(2,7,5.6,1)):
       state.room==='inn'?(inside(2,2.55,4,6)||inside(8,2.55,4,6)):
       inside(2,3,4,4)||inside(8,3,4,4)||inside(9,7,2,2);
     return mat?'straw':'wood'
   }
   const t=tileAt(x,y);
   if(!t)return 'soil';
   if(t.kind==='bridge')return 'wood';
   if(t.kind==='water'||(t.kind==='bank'&&t.shore<.72))return 'water';
   if(state.ruin.cave)return t.brush>.49?'gravel':'stone';
   if(valleySeason()==='winter')return 'snow';
   if(t.kind==='bank'||t.biome==='ridge')return 'gravel';
   if(t.kind==='stone'||t.road&&RuinLand.closest(x,y,6)?.type==='village')return 'stone';
   if(t.kind==='path'||t.track>.55)return 'soil';
   return 'grass'
 }
 function foot(a){
   if(!allowed()||!banks.foley||!a||!volume.world)return;
   const mine=a===player,[level,pan]=position(a),t=now();
   if(!mine&&(level<.42||!a.id||a.id==='ren'&&!RuinHearth.joined()))return;
   if(t-(noise.get(a)??-1)<.13||!mine&&t-lastStep<.14)return;
   noise.set(a,t);if(!mine)lastStep=t;
   const material=surface(a);
   const amount=(mine?.325:.195)*(a.gait==='sneak'?.38:a.gait==='sprint'?1.17:1)*level;
   variant=(variant+1+(Math.random()<.28?1:0))%3;
   play(material+variant,'world',amount,pick(.9,1.1),pan);
   if(material==='wood'&&!state.room&&Math.random()<.17)play('door','world',.058,.59,pan);
   if(material==='soil'&&state.weather==='rain')play('water'+variant,'world',amount*.32,.88,pan)
 }
 function bed(key,level,pan=0){
   let b=beds.get(key);
   if(!b&&level>.005&&volume.world){
     if(!banks[key]){load(key);return}
     const source=context.createBufferSource(),gain=context.createGain();
     source.buffer=banks[key];source.loop=true;gain.gain.value=0;gain.connect(buses.world);
     const node=stereo(source,gain,pan);source.start(0,Math.random()*source.buffer.duration);
     b={source,gain,node,last:now()};beds.set(key,b)
   }
   if(!b)return;
   if(level>.005&&volume.world)b.last=now();
   else if(now()-b.last>3){b.source.stop();b.gain.disconnect();beds.delete(key);return}
   if(b.node)b.node.pan.setTargetAtTime(pan,now(),.35);
   ease(b.gain,level,.45)
 }
 function markScore(){
   const library=$('score-library');
   if(library)for(const b of library.children){
     const active=b.dataset.score===score?.key;
     b.classList.toggle('playing',active);b.setAttribute('aria-pressed',String(active))
   }
 }
 function stopMusic(time=1.4){
   token++;const old=score;if(!old)return;
   score=null;markScore();ease(old.gain,0,time/5);
   try{old.source.stop(now()+time)}catch{}
 }
 function music(key,force=false){
   if(!tracks[key]||!context||!volume.music||!allowed())return;
   if(!force&&((score&&score.key===key)||now()<due))return;
   stopMusic(.95);
   const request=++token;due=now()+65;
   load(key).then(buf=>{
     if(!buf||request!==token||!allowed()||!volume.music)return;
     const g=context.createGain(),s=context.createBufferSource();
     g.gain.value=0;g.connect(buses.music);s.buffer=buf;s.connect(g);
     const cue=score={key,gain:g,source:s};
     s.onended=()=>{g.disconnect();if(score===cue){score=null;markScore()}};
     markScore();previous=key;s.start();ease(g,key==='duel'?.49:.45,key==='home'?.084:.45);
     due=now()+buf.duration+pick(46,94);
     history['music/'+key]=(history['music/'+key]||0)+1
   })
 }
 function bell(){
   if(!context||!allowed()||!volume.world)return;
   bellAt=now()+pick(110,195);
   load('temple').then(buf=>{
     if(!buf||!allowed()||state.ruin.cave)return;
     const s=context.createBufferSource(),gain=context.createGain();s.buffer=buf;gain.gain.value=.21;gain.connect(buses.world);
     stereo(s,gain,pick(-.61,.61));voices.add(s);s.onended=()=>{voices.delete(s);gain.disconnect()};s.start()
   })
 }
 function environment(){
   const cave=state.ruin.cave,room=state.room,night=state.night,winter=valleySeason()==='winter';
   const outside=cave?0:room?.17:1;
   const region=RuinLand.region(player.x,player.y).biome;
   const woods=['cedar','wood','bamboo'].includes(region);
   const wet=state.weather==='rain'&&!winter;
   let bank=null,range=10;
   if(!room&&!cave){
     // Sample a sparse ring, never the full world. Bridge decks also have flowing water underneath.
     for(let i=-8;i<=8;i+=2)for(let j=-8;j<=8;j+=2){
       const d=Math.hypot(i,j);if(d>=range)continue;
       const k=tileAt(player.x+i,player.y+j)?.kind;
       if(k==='water'||k==='bridge'){range=d;bank={x:player.x+i,y:player.y+j}}
     }
   }
   let heat=8;fire=null;
   if(!room&&!cave)for(let b of state.buildings)if(b.type==='fire'&&dist(b,player)<heat){heat=dist(b,player);fire=b}
   water=bank;
   bed('adit',cave?.34:0);
   bed('wind',outside*(winter?.31:woods?.095:.19));
   bed('leaves',outside*(!night&&woods&&!winter?(wet?.13:.29):0));
   bed('insects',outside*(night&&!winter&&!wet?.23:0));
   bed('rain',wet&&!cave?(room?.21:.42):0);
   bed('river',bank?.79*(1-range/10):0,position(bank)[1]);
   bed('fire',fire?.85*(1-heat/8):0,position(fire)[1]);
   if(now()>=bellAt&&!cave&&!state.skirmish&&!room&&!wet)bell();
 }
 function choose(){
   if(state.skirmish)return 'duel';
   if(state.ruin.cave)return 'buried';
   if(state.night&&fire||state.night&&state.room)return 'embers';
   if(state.room)return residenceHere()?'home':'hamlet';
   const near=RuinLand.closest(player.x,player.y,11);
   if(enemies.some(q=>q.hp>0&&dist(q,player)<10))return 'warning';
   if(near&&['shrine','tower','works','village','fort'].includes(near.type))return 'hamlet';
   if(state.night)return 'embers';
   return 'foothills'
 }
 function poll(){
   if(!context||unavailable||!allowed()||context.state!=='running'||now()-lastPoll<.25)return;
   lastPoll=now();environment();
   const fight=!!state.skirmish;
   if(fight!==turn){
     if(fight){music('duel',true)}
     else if(turn){stopMusic(2);due=now()+pick(17,32)}
     turn=fight
   }
   if(aditId!==state.ruin.cave){
     aditId=state.ruin.cave;
     if(!fight){stopMusic(1.6);due=now()+(aditId?3:24)}
   }
   if(!panelOpen&&!buildMode&&now()>=due&&volume.music){
     const key=choose();
     if(key===previous&&(key==='duel'||key==='home'||Math.random()<.4)){due=now()+pick(30,64);if(key!=='duel')previous='';return}
     music(key)
   }
 }
 function set(k,v){
   if(!(k in defaults))return;
   volume[k]=clamp(+v,0,100);
   if(buses[k])ease(buses[k],volume[k]/100,.035);
   if(k==='music'&&volume.music===0)stopMusic(.3);
   try{localStorage.setItem(storeKey,JSON.stringify(volume))}catch{}
   const el=$('mix-'+k);if(el)el.textContent=volume[k]+'%'
 }
 function settings(){
   if(state.skirmish||!booted)return;
   const sliders=Object.entries({music:'Music',world:'World & footsteps',combat:'Combat',ui:'Interface'}).map(([id,name])=>
     '<label class="mix-row">'+name+'<output id="mix-'+id+'">'+volume[id]+'%</output><input aria-label="'+name+'" min="0" max="100" type="range" value="'+volume[id]+'" oninput="Soundscape.set(\''+id+'\',this.value)"></label>').join('');
   panel('Sound','Field settings','<div class="mix">'+sliders+'</div><div class="frow"><button onclick="toggleSound();Soundscape.settings()">'+(soundOn?'Mute all':'Enable sound')+'</button><button onclick="Soundscape.restore()">Reset levels</button></div><h3>Music from the road</h3><p class="note">Short pieces play between stretches of natural sound. Preview a piece here.</p><div id="score-library">'+Object.entries(tracks).map(([k,t])=>'<button aria-label="Play '+t+'" data-score="'+k+'" onclick="Soundscape.preview(this)">'+t+'</button>').join('')+'</div><button class="wide" onclick="Soundscape.stopMusic()">Fade music</button><button class="wide" onclick="openJournal()">Back to journal</button>','audio');markScore()
 }
 function preview(b){
    if(!soundOn||!volume.music){toast('Turn on sound and raise the music level first.');return}
    unlock();music(b.dataset.score,true);

 }
 function restore(){for(let k in defaults)set(k,defaults[k]);settings()}
 function diagnostics(){return {state:context?.state,ready:Object.keys(banks),issues:[...issues],playing:score?.key,beds:[...beds.keys()],history:{...history},volume:{...volume},active:voices.size}}
 for(let event of ['pointerdown','keydown','touchend'])document.addEventListener(event,()=>{if(!context||context.state!=='running')unlock()},{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)context?.suspend().catch(()=>{});else if(allowed())sync()});
 return Object.freeze({unlock,sync,fx,foot,surface,poll,set,settings,restore,preview,stopMusic,diagnostics,choose})
})();
