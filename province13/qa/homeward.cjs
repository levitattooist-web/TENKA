/* Full path QA with accelerated controller ticks and touch commands. */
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
 // The travel controller is accelerated between decisions. No player coordinates, items, time or hostile stats are injected.
 await page.evaluate(()=>{localStorage.setItem('tenka.living.11.sentinel','unchanged');$('seedBox').value='22042'});
 await tap('#beginBtn');await tap('#setOut');await page.waitForFunction(()=>!paused);
 const run=(func,arg)=>page.evaluate(func,arg);
 const snap=async name=>{await page.waitForTimeout(460);if(process.env.TENKA_QA_DIR)await page.screenshot({path:path.join(process.env.TENKA_QA_DIR,'ruin-'+name+'.png'),scale:'css'})};
 const status=()=>run(()=>({pos:[player.x,player.y],hp:player.hp,bag:state.bag,skills:state.skills,coins:state.gold,battle:state.skirmish?.turn,panel:panelType,room:state.room,frames:visualTime,chunks:RuinLand.stats,progress:state.ruin.hearth.shifts}));
 const fresh=await status();assert.equal(fresh.coins,0);assert.equal(fresh.bag.knife,1);assert.equal(fresh.bag.tent,1);
 await snap('foothills');
 function travel(path){
  return run(path=>{
   for(const [x,y] of path){
    if(panelOpen||RuinTactics.active())return false;
    moveTo(x,y);
    for(let i=0;i<1400&&waypoints.length&&!RuinTactics.active();i++)update(1/60);
    if(RuinTactics.active())return false;
    if(Math.hypot(player.x-x,player.y-y)>1.45)throw Error('Blocked at '+x+' '+y+' from '+player.x+' '+player.y);
   }return true
  },path)
 }
 async function contact(id){
  const result=await run(id=>{
   const q=[...clickCandidates(),...ruinTargets()].find(q=>q.id===id);
   if(!q)throw Error('No target '+id);
   if(state.room)seekInside(q);else approach(q);
   for(let i=0;i<1500&&(!panelOpen&&!RuinTactics.active())&&(waypoints.length||pending);i++)update(1/60);
   return [panelType,player.x,player.y,canTouch(q),RuinTactics.active()]
  },id);
  console.log('Contact',id,result);return result
 }
 const close=()=>run(()=>{if(panelOpen)closePanel()});
 const step=async(seconds=.65)=>run(n=>{for(let i=0;i<n*60;i++)update(1/60)},seconds);
 assert.ok(await travel([[568.5,580.5],[572.5,580.5]]));await contact('scout-pack');await tap('[onclick="takeAll()"]');
 await tap('#bagBtn');await tap('[onclick*="useGood"][onclick*="cedarbow"]');await tap('[onclick*="useGood"][onclick*="coat"]');await close();
 assert.equal(await run(()=>state.weapon),'cedarbow');
 await travel([[581.5,580.5],[590.5,580.5]]);await snap('bridge');
 await travel([[597.5,577.5],[606.5,575.5],[613.5,575.5],[616.5,575.5]]);
 await step(.2);console.log('Encounter',await status());
 await snap('skirmish');
 for(let i=0;i<24;i++){
   let mode=await run(()=>{
    if(!RuinTactics.active())return enemies.some(e=>e.id.startsWith('raker')&&e.hp>0)?'next':'clear';
    let s=state.skirmish;
    if(s.walk||s.enemy)return 'wait';
    if(!$('t-strike').disabled)return 'strike';
    if(!s.guard&&!$('t-guard').disabled)return 'guard';
    return 'end'
   });
   if(mode==='clear')break;
   if(mode==='next'){await run(()=>{let e=enemies.find(e=>e.id.startsWith('raker')&&e.hp>0);moveToEnemy(e)});await step(3);continue}
   if(mode!=='wait')await tap('#t-'+mode);
   await step(1.65)
 }
 console.log('After combat',await status());assert.ok(await run(()=>state.stats.deaths===0&&!RuinTactics.active()&&enemies.filter(e=>e.id.startsWith('raker')&&!e.hp).length===2));
 await contact('iron-ark');await tap('[onclick="takeAll()"]');await close();
 await contact('ren');await tap('[onclick^="RuinHearth.recruit"]');await snap('ren');await close();
 assert.ok(await run(()=>RuinHearth.joined()&&held('iron')===2&&held('cloth')===1));
 await travel([[610.5,575.5],[602.5,575.5],[591.5,580.5],[579.5,580.5],[571.5,580.5],[562.5,578.5]]);
 await step(1);await tap('#buildBtn');await tap('[onclick*="FrontierCamp.page"][onclick*=home]');await tap('[onclick*=braced]');await tap('#fieldConfirm');
 await snap('built');
 assert.ok(await run(()=>state.buildings[0].type==='cabin'));
 await tap('[onclick^="RuinHearth.settle"]');await tap('[onclick^="RuinHearth.feed"]');await close();
 const house=await run(()=>state.buildings[0].id);
 await run(()=>{Dwelling.enter(state.buildings[0].id);for(let i=0;i<360&&!state.room;i++)update(1/60)});
 await page.waitForFunction(()=>state.room);
 await snap('indoors');
 await run(()=>{FrontierCamp.show(state.buildings[0].id);FrontierCamp.pauseFor(8);save()});
 await page.reload();await tap('#beginBtn');
 assert.equal(await run(()=>state.room),house);
 await run(()=>{seekInside(homes[state.room].exit);for(let i=0;i<960&&state.room;i++)update(1/60)});
 const resume=await status();assert.equal(resume.room,null);assert.equal(resume.progress,1);
 await snap('home');console.log('Return',resume);
 assert.ok(await run(time=>visualTime>time&&state.buildings[0].store.iron===1&&state.ruin.hearth.home===state.buildings[0].id&&localStorage.getItem('tenka.living.11.sentinel')==='unchanged',resume.frames));
 await travel([[572.5,580.5],[581.5,580.5],[590.5,580.5],[601.5,577.5],[611.5,575.5],[618.5,575.5]]);
 assert.ok(await run(()=>chests.some(c=>c.id==='iron-ark'&&!c.items.length)&&enemies.every(e=>!e.id.startsWith('raker')||!e.hp)));
 await run(()=>openJournal());await tap('#homeBearing');assert.equal(await run(()=>RuinAtlas.destination().id),house);
 console.log('Homestead verified',await status());
 // Follow the winding track to the underground workings. Receive no free equipment.
 await travel(await run(()=>[626,633,640,648,655].map(x=>[x+.5,Math.floor(RuinLand.lane(x))+.5])));
 await contact('in-shaft');await step(.5);
 assert.equal(await run(()=>state.ruin.cave),'shaft');
 await snap('below');
 await run(()=>save());await page.reload();await tap('#beginBtn');
 assert.equal(await run(()=>state.ruin.cave),'shaft');
 await travel([[54.5,28.5],[52.5,24.5],[49.5,24.5]]);
 for(let i=0;i<26;i++){
   let mode=await run(()=>{
    if(!RuinTactics.active()){
     const e=enemies.find(e=>e.id==='keeper-shaft'&&e.hp>0);
     if(!e)return 'clear';moveToEnemy(e);return 'wait'
    }
    let s=state.skirmish;
    if(s.walk||s.enemy)return 'wait';
    if(!$('t-strike').disabled)return 'strike';
    if(!held('arrow')&&state.weapon==='cedarbow'&&s.ap>0)return 'swap';
    if(!s.guard&&!$('t-guard').disabled)return 'guard';
    return 'end'
   });
   if(mode==='clear')break;
   if(mode!=='wait')await tap('#t-'+mode);
   await step(1.65)
 }
 await contact('spool-shaft');await tap('[onclick="takeAll()"]');await close();
 assert.equal(await run(()=>held('matchlock')),1);
 await travel([[52.5,24.5],[54.5,28.5],[54.5,33.5]]);
 await contact('out-shaft');await step(.5);
 assert.ok(await run(()=>!state.ruin.cave&&player.x>650&&state.stats.deaths===0));
 assert.equal(await run(()=>RuinAtlas.destination().id),house);
 await run(()=>save());await page.reload();await tap('#beginBtn');
 assert.ok(await run(()=>held('matchlock')===1&&held('shot')===4&&!state.ruin.cave&&player.x>650));
 console.log('PASS',await status());assert.deepEqual(errors,[]);
 })().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(async()=>{await browser?.close();host.close()})
