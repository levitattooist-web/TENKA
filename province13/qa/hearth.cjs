/* Run from TENKA root with Node and Playwright. The fixture starts the player at
   Broken Weir and resolves both guards to isolate the recruitment and return trip. */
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
 page.setDefaultTimeout(9000);
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 const tap=s=>page.locator(s).first().tap();
 const snap=async name=>{if(process.env.TENKA_QA_DIR)await page.screenshot({path:path.join(process.env.TENKA_QA_DIR,'hearth-'+name+'.png'),scale:'css'})};
 await page.goto('http://127.0.0.1:'+host.address().port+'/province.html');
 await page.evaluate(()=>{$('seedBox').value='461352'});
 await tap('#beginBtn');await tap('#setOut');await page.waitForFunction(()=>!paused);
 const guard=await page.evaluate(()=>{
   streamHere(state.ruin.rescue,true);changeScene(null,621,576);
   const ren=RuinHearth.targets()[0],chest=chests.find(q=>q.id==='iron-ark');
   const guards=enemies.filter(o=>o.id.startsWith('raker'));
   if(guards.length!==2||!canTouch(chest)||!canTouch(ren))throw Error('Missing encounter');
   state.bag.cloth=1;interact(ren);RuinHearth.recruit('cloth');
   const locked=!RuinHearth.joined()&&!canBuild('braced')&&held('cloth')===1;
   delete state.bag.cloth;closePanel();
   for(const e of guards)e.hp=0;
   interact(chest);
   return locked
 });
 assert.ok(guard,'Guarded yard gave away the contract');
 await tap('[onclick="takeAll()"]');
 await page.evaluate(()=>{if(panelOpen)closePanel();interact(RuinHearth.targets()[0])});
 await snap('rescue');
 await tap('[onclick^="RuinHearth.recruit"]');
 const joined=await page.evaluate(()=>{
   RuinHearth.recruit('cloth');
   return [RuinHearth.joined(),held('cloth'),canBuild('braced')]
 });
 assert.deepEqual(joined,[true,1,true]);
 const journey=await page.evaluate(()=>{
   closePanel();
   let maxGap=0,maxJump=0;
   const a=RuinHearth.actors()[0];
   for(const x of [612.5,602.5,591.5,579.5,570.5,562.5]){
     const y=x===562.5?578.5:Math.floor(RuinLand.lane(x))+.5;
     moveTo(x,y);
     for(let i=0;i<900&&(waypoints.length||pending);i++){
       const from={x:a.x,y:a.y};
       update(1/40);
       maxGap=Math.max(maxGap,dist(a,player));maxJump=Math.max(maxJump,dist(a,from));
       if(!walkable(a.x,a.y))throw Error('Follower clipped into terrain')
     }
     if(dist(player,{x,y})>.36)throw Error('Journey blocked at '+x+' '+y+' from '+player.x+' '+player.y)
   }
   for(let i=0;i<100;i++)update(1/40);
   cam.x=player.x;cam.y=player.y;RuinHearth.manage();
   return {maxJump,maxGap,final:dist(a,player)}
 });
 console.log('Ren walked home',journey);
 assert.ok(journey.maxJump<.2&&journey.maxGap<8&&journey.final<2);
 await tap('.ren [onclick^="chooseBuild"]');
 const site=await page.evaluate(()=>({valid:dragGhost.valid,type:dragGhost.type,why:$('fieldCheck').textContent}));
 assert.ok(site.valid,site.why);assert.equal(site.type,'cabin');
 await tap('#fieldConfirm');await snap('home');
 assert.deepEqual(await page.evaluate(()=>[held('timber'),held('iron'),held('cloth'),state.buildings[0].type,state.buildings[0].kit]),[0,0,0,'cabin',null]);
 await page.evaluate(()=>Dwelling.enter(state.buildings[0].id));
 await page.waitForFunction(()=>homes[state.room]?.small);
 await page.evaluate(()=>FrontierCamp.show(state.buildings[0].id));
 await tap('[onclick^="RuinHearth.settle"]');
 await tap('[onclick^="RuinHearth.feed"]');
 await snap('orders');
 const first=await page.evaluate(()=>{
    const b=state.buildings[0],h=state.ruin.hearth;
    FrontierCamp.show(b.id);FrontierCamp.pauseFor(8);RuinHearth.sync();save();save();
    return [h.home===b.id,h.shifts,b.store.iron,b.store.stone,held('ration'),h.fed]
 });
 assert.deepEqual(first,[true,1,1,1,5,true]);
 await page.reload();await tap('#beginBtn');await page.waitForFunction(()=>!paused);
 const second=await page.evaluate(()=>{
   const b=state.buildings[0],h=state.ruin.hearth,loaded=state.room===b.id&&h.shifts===1&&h.fed;
   advanceHours(8);RuinHearth.sync();save();RuinHearth.manage();
   return [loaded,b.store,h.shifts,h.fed]
 });
 assert.deepEqual(second,[true,{iron:1,stone:2,cloth:1},2,false]);
 await snap('deliveries');
 await tap('[onclick^="RuinHearth.stock"]');
 await tap('[onclick*=iron]');
 assert.equal(await page.evaluate(()=>held('iron')),1);
 const tests=await page.evaluate(()=>{
   const b=state.buildings[0],h=state.ruin.hearth;
   const check=(expr,text)=>{if(!expr)throw Error(text)};
   const pass=n=>{advanceHours(n);RuinHearth.sync()};
   pass(8);check(h.shifts===2,'worked without food');
   RuinHearth.feed('ration');RuinHearth.change('fletch');pass(8);
   check(h.shifts===2&&b.store.ration===1,'unpaid inputs');
   b.store.iron=1;pass(8);check(!b.store.arrow,'worked without a bench');
   state.buildings.push({id:'test-bench',type:'workbench',x:b.x+3,y:b.y});pass(8);
   check(b.store.arrow===6&&!b.store.iron&&h.shifts===3,'arrow output');
   b.store.iron=1;RuinHearth.change('mend');pass(7);
   check(h.shifts===4&&b.store.repair===1&&!b.store.cloth&&!b.store.iron,'repair output');
   RuinHearth.change('gather');RuinHearth.feed('ration');
   state.buildings.push({id:'test-garden',type:'garden',x:b.x+4,y:b.y});
   pass(7);check(b.store.herb===1&&b.store.rice===1,'garden did not yield');
   const n=h.shifts;
   RuinHearth.change('salvage');b.store={ration:1,stone:37};pass(20);
   check(h.shifts===n&&b.store.ration===1,'overfull store lost inputs');
   b.store={ration:1};RuinHearth.sync();check(h.shifts===n,'banked blocked shifts');
   closePanel();changeScene(null,b.x,b.y+1.52);
   const actual=player.x;player.x+=120;
   pass(7);RuinHearth.recall();RuinHearth.feed('ration');RuinHearth.change('gather');
   check(h.shifts===n+1&&h.job==='salvage'&&h.home===b.id&&b.store.ration===1,'remote transfer or missing shift');
   player.x=actual;RuinHearth.recall();
   const tent={id:'fixture',type:'tent',name:'Riverbank',x:player.x+1.5,y:player.y,store:{}};
   state.buildings.push(tent);RuinHearth.settle(tent.id);
   check(h.home===tent.id,'move to tent');
   state.buildings.pop();pass(.15);
   check(!h.home&&h.joined,'lost resident for packed tent');
   return {orders:h.shifts,log:h.log.length,disposition:h.morale}
 });
 assert.deepEqual(errors,[]);
 console.log('PASS · recruit, placement, work orders, indoor save, supplies, remote yields, capacity, food and relocation',tests)
})().catch(async e=>{
 console.error(e);
 if(page){
   console.error(await page.evaluate(()=>({body:document.body.innerText.slice(-700),state:typeof state==='undefined'?null:state.ruin?.hearth})).catch(()=>null));
 }
 process.exitCode=1
}).finally(async()=>{await browser?.close();host.close()});
