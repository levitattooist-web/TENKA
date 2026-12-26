/* Test the ledger, manual production, unattended output and touch menus in a staged settlement. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=process.cwd();
const host=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('.css')?'text/css':file.endsWith('.mp3')?'audio/mpeg':file.endsWith('.webp')?'image/webp':file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');
 fs.createReadStream(file).pipe(res)
});
let browser,page;
(async()=>{
 await new Promise(r=>host.listen(0,'127.0.0.1',r));
 const exe=process.env.CHROMIUM_PATH||path.join(root,'chromium-tmp','chromium');
 browser=await chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe,env:{...process.env,LD_LIBRARY_PATH:path.dirname(exe)}}:{})});
 page=await browser.newPage({viewport:{width:1194,height:834},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 page.setDefaultTimeout(15000);
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 const tap=s=>page.locator(s).first().tap();
 await page.goto('http://127.0.0.1:'+host.address().port+'/province.html',{timeout:30000});
 await page.evaluate(()=>{localStorage.setItem('tenka.living.11.sentinel','unchanged');$('seedBox').value='22042'});
 await tap('#beginBtn');await tap('#setOut');await page.waitForFunction(()=>!paused);
 const run=(func,arg)=>page.evaluate(func,arg);
 const snap=async name=>{if(process.env.TENKA_QA_DIR)await page.screenshot({path:path.join(process.env.TENKA_QA_DIR,'industry-'+name+'.png'),scale:'css'})};
 const choose=(k,id)=>tap('[data-ledger="'+k+'"]'+(id?'[data-choice="'+id+'"]':''));
 const check=()=>run(()=>{
   const h=Town.by('qaHome'),w=h.ward;
   return {level:h.level,inventory:state.bag,store:h.store,people:w.people,days:w.days,cap:Industry.capacity(h),gold:state.gold,time:state.day*24+state.hour,tech:w.tech}
 });
 // Controlled stock and estate only. The complete economic flow uses the UI and simulation.
 await run(()=>{
   state.gold=45;
   const h={id:'qaHome',name:'Ash & Alder',x:563.5,y:580.5,type:'hearth13',level:1,store:{timber:5,stone:6}};
   const q=(type,x,y)=>({type,id:type,x:h.x+x,y:h.y+y,level:1,shrineId:h.id});
   state.buildings.push(h,q('wheat13',4,2),q('mill13',-3,3),q('oven13',0,4),q('market13',3,-3),q('depot13',-3,-3),q('lodge13',-6,1),q('saw13',6,-2));
   Industry.init();Industry.open(h.id)
 });
 assert.equal((await check()).cap,240);
 await snap('hearth');
 await choose('station','wheat13');await choose('run');
 assert.equal((await check()).store.wheat,4);
 assert.equal(await run(()=>document.querySelector('[data-ledger="run"]').disabled),true);
 await choose('station','mill13');await choose('run');
 assert.equal((await check()).store.flour,3);assert.ok(!(await check()).store.wheat);
 await choose('station','oven13');await choose('run');
 assert.equal((await check()).store.bread,5);
 await choose('station','market13');await choose('run');
 const bread=await check();assert.equal(bread.gold,60);assert.equal(bread.store.bread,1);
 await choose('store');await choose('take','bread');assert.equal((await check()).inventory.bread,1);
 await choose('drop','ration');assert.equal((await check()).store.ration,1);
 await choose('home');await choose('upgrade','qaHome');
 assert.equal((await check()).level,2);
 await choose('tech');await choose('research','masonry');
 assert.equal((await check()).tech.masonry,true);
 await choose('home');await choose('station','oven13');await choose('upgrade','oven13');
 assert.equal(await run(()=>Town.by('oven13').level),2);
 const blocked=await run(()=>Industry.recruit({id:'sen',name:'Sen',job:'oven13'},'qaHome'));
 assert.ok(blocked);
 await run(()=>state.buildings.push({id:'qaHouse',type:'house13',shrineId:'qaHome',level:1,x:568.5,y:585.5}));
 const joined=await run(()=>Industry.recruit({id:'sen',name:'Sen',job:'oven13',portrait:'living/faces/6.webp'},'qaHome'));
 assert.equal(joined,'');
 await choose('hands');await snap('people');
 await choose('rest');await choose('wait','8');assert.equal((await check()).people[0].jobs,0);
 await choose('bread');const start=await check();
 await run(()=>{closePanel();player.x=cam.x=610;player.y=cam.y=575;streamHere(player,true);advanceHours(48,true);save();Industry.tab('qaHome','finances')});
 const result=await check();
 assert.ok(result.gold>start.gold);assert.ok(result.days.some(d=>d.sold>0&&d.pay>0));
 assert.equal(result.days.reduce((n,d)=>n+d.pay,0),2*Math.ceil(result.people[0].jobs/4));
 await choose('store');assert.ok(await run(()=>[...document.querySelectorAll('[data-ledger="take"],[data-ledger="drop"]')].every(b=>b.disabled)));
 await choose('hands');assert.ok(await run(()=>document.querySelector('select[data-person]').disabled));
 await choose('finances');
 await snap('ledger');console.log('Baker, 48h',result.gold-start.gold,'g net ·',result.people[0].jobs,'completed jobs');
 await run(()=>{save();Town.sync();save()});assert.deepEqual(await check(),result);
 await page.reload();await tap('#beginBtn');await page.waitForFunction(()=>!paused);
 const resumed=await check();
 for(const key of ['store','people','days','level','tech','gold','inventory'])assert.deepEqual(resumed[key],result[key]);
 await run(()=>{player.x=cam.x=562.5;player.y=cam.y=578.5;streamHere(player,true);Industry.tab('qaHome','hands')});
 await choose('timber');await run(()=>{const h=Town.hubs()[0];h.store.ration=6;state.buildings.push({type:'joinery13',id:'shop',x:561.5,y:584.5,level:1,shrineId:h.id});advanceHours(48,true)});
 let logs=await check();assert.ok(logs.store.boards>0&&logs.store.timber>0);
 await page.locator('select[data-person="sen"]').selectOption('mill13');
 assert.equal((await check()).people[0].fixed,'mill13');
 for(const [width,height] of [[834,1194],[390,844],[844,390]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(150);
  for(const section of ['home','store','tech','hands','finances']){
   await choose(section);const fit=await run(()=>{const p=$('panelBody');return p.scrollWidth<=p.clientWidth+1});
   assert.ok(fit,width+'px '+section)
  }
 }
 // Failure states at the next dawn. Steps tick in-world via the same clock as travel.
 await run(()=>{
   const h=Town.by('qaHome');
   Object.assign(h.ward.people[0],{progress:0,savedTime:0,credit:0,order:null,mode:'bread',station:null,fixed:null,jobs:0});
   h.store={};state.gold=2;state.food=100;state.energy=100;
   state.day++;state.hour=6;h.ward.last=(state.day*24+state.hour)*2;
   Industry.tab(h.id,'hands')
 });
 assert.ok(await run(()=>$('panelBody').textContent.includes('1 more meal')));
 assert.ok(await run(()=>Industry.recruit({id:'sen',name:'Sen',job:'oven13'},'qaHome')));
 await choose('wait','2');let f=await check();assert.equal(f.gold,2);assert.equal(f.people[0].jobs,0);
 await choose('feed');f=await check();assert.equal(f.store.ration,1);
 await run(()=>state.gold=1);await choose('wait','2');f=await check();
 assert.equal(f.gold,1);assert.equal(f.store.ration,1);assert.equal(f.people[0].jobs,0);
 assert.ok(await run(()=>$('panelBody').textContent.includes('1g more for wages')));
 await run(()=>{
   const h=Town.by('qaHome');
   state.gold=2;h.store.bread=0;h.store.timber=173; // 259.85 of 260 kg
   Town.remove('depot13');Town.remove('qaHouse');Industry.tab(h.id,'hands')
 });
 assert.ok(await run(()=>!!Town.by('depot13')&&!!Town.by('qaHouse')));
 await choose('wait','2');f=await check();assert.equal(f.gold,2);assert.equal(f.store.ration,1);
 assert.equal(f.people[0].jobs,0);
 await choose('store');await choose('take','timber');
 await choose('hands');await choose('wait','2');f=await check();
 assert.equal(f.people[0].jobs,1);assert.equal(f.store.wheat,4);assert.ok(!f.store.ration);assert.equal(f.gold,0);
 await run(()=>advanceHours(20,true));f=await check();
 assert.ok(f.gold>0);assert.ok(f.people[0].jobs>=4);assert.ok(f.store.bread>=1);
 console.log('PASS · missing wage/meal, duplicate hire, full store, housing and depot demolition, read-only remote controls and automatic recovery');
 assert.deepEqual(errors,[]);console.log('PASS · manual bread, stock, wages, upgrade, housing, away income, research, reload, lumber, task assignment and responsive panels');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();host.close()})
