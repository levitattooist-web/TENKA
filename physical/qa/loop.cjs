// Run from the TENKA project root with Playwright. The route through Kiri is driven
// by touchscreen taps. Camp return and crafting exercise the game APIs and UI.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=process.cwd(),bin=path.join(root,'chromium-tmp');
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('.webp')?'image/webp':file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');
 fs.createReadStream(file).pipe(res)
});
let browser,p;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const executable=process.env.CHROMIUM_PATH||path.join(bin,'chromium');
 browser=await chromium.launch({headless:true,...(fs.existsSync(executable)?{executablePath:executable,env:{...process.env,LD_LIBRARY_PATH:bin}}:{})});
 const width=Number(process.env.KIRI_WIDTH||1366),height=Number(process.env.KIRI_HEIGHT||Math.floor(width*.75));
 p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 p.setDefaultTimeout(9000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await p.goto(process.env.TENKA_URL||'http://127.0.0.1:'+server.address().port+'/physical.html');
 const button=name=>p.getByRole('button',{name,exact:true}).tap();
 const snap=async name=>{if(process.env.TENKA_QA_DIR)await p.screenshot({path:path.join(process.env.TENKA_QA_DIR,'kiri-'+name+'.png'),scale:'css'})};
 async function tap(target){
   const pos=await p.evaluate(t=>{
    const a=Array.isArray(t)?{x:t[0],y:t[1]}:state.room?activeRoomTargets().find(q=>q.label===t||q.kind===t):doors.find(q=>q.id===t);
    if(!a)throw Error('No tap target '+t);
    const pt=screen(a.x,a.y),r=canvas.getBoundingClientRect();
    const h=!a.kind||a.kind==='exit'?0:a.type==='mat'?2:a.kind==='slide'||a.kind==='door'?15:12;
    const x=r.left+pt.x*r.width/canvas.width,y=r.top+(pt.y-h)*r.height/canvas.height;
    return {x,y,cover:document.elementFromPoint(x,y)?.id||'other'}
   },target);
   console.log('tap',target,Math.round(pos.x),Math.round(pos.y));
   assert.equal(pos.cover,'game','target under HUD or beyond edge '+target);
   await p.touchscreen.tap(pos.x,pos.y)
 }
 async function walk(x,y){
   await tap([x,y]);
   await p.waitForFunction(([x,y])=>Math.hypot(player.x-x,player.y-y)<.26&&!waypoints.length,[x,y]);
   await p.waitForTimeout(320)
 }
 async function enter(id){
   await tap(id);await p.waitForFunction(id=>state.room===id,id);
   assert.ok(await p.evaluate(()=>indoorWalk(player.x,player.y)),id+' spawn is colliding with furniture');
   await p.waitForTimeout(360);await snap(id)
 }
 async function exit(){
   await tap('exit');await p.waitForFunction(()=>!state.room);await p.waitForTimeout(300)
 }
 async function read(target,loot=false){
   await tap(target);
   await p.waitForFunction(()=>panelOpen);
   assert.equal(await p.locator('#panelTitle').textContent(),target);
   if(loot==='empty')assert.match(await p.locator('#panelBody').innerText(),/already searched|nothing remains|empty/i);
   if(target==='Frayed tatami'&&loot===true)await snap('pattern');
   await button(loot===true?'Take all that fits':'Close panel');
   await p.waitForFunction(()=>!panelOpen)
 }
 async function slide(){await tap('slide');await p.waitForFunction(()=>state.homeRecords[state.room].slide)}
 await button('Light the fire');await p.waitForTimeout(550);
 await walk(6.5,26.5);
 await enter('farmhouse');
 await read('Folded letter');
 await slide();await read('Tool shelf',true);
 await p.reload();await p.waitForFunction(()=>state.room==='farmhouse'&&state.homeRecords.farmhouse.slide&&state.discovered.letter);
 await p.waitForTimeout(300);await read('Tool shelf','empty');assert.equal(await p.evaluate(()=>state.bag.iron),1);
 await exit();await walk(10.5,19.5);
 await enter('merchant');await read('Accounts shelf',true);await slide();await read('Brass-bound coffer',true);
 await exit();await walk(8.5,16.5);
 await enter('inn');await read('Serving cabinet',true);await read('Guest book');await slide();await read('Blue water jar');await read('Frayed tatami',true);
 await p.reload();await p.waitForFunction(()=>state.room==='inn'&&state.homeRecords.inn.slide&&state.discovered.pattern);
 await p.waitForTimeout(300);await read('Frayed tatami','empty');
 const checks=await p.evaluate(()=>[state.discovered.letter,state.discovered.ledger,state.discovered.book,state.discovered.pattern,state.bag.jade,state.bag.cloth,state.bag.ink,state.bag.silk,state.carriedGold]);
 assert.deepEqual(checks,[true,true,true,true,1,2,1,1,14]);
 await exit();await button('Journal');await p.waitForFunction(()=>panelOpen);assert.match(await p.locator('#panelBody').innerText(),/Ferry sling pattern/i);

 await button('Close panel');
 // All supplies came from the three homes above. Exercise the return and the actual prices.
 await p.evaluate(()=>moveTo(8.4,32.2));await p.waitForFunction(()=>!state.outing&&state.stash.jade===1,null,{timeout:15000});
 await p.evaluate(()=>openMerchant());await p.getByRole('button',{name:/Sell all valuables/}).tap();
 await button('Close panel');await p.evaluate(()=>openBuild());
 await button('Place Carpenter’s bench');await button('Place here');await p.waitForFunction(()=>hasBuild('workbench'));
 await p.evaluate(()=>openCraft());
 let old=await p.evaluate(()=>({cap:cap(),stash:state.stash,gold:state.gold}));
 await button('Sew the sling');
 assert.deepEqual(await p.evaluate(()=>[cap(),held('iron'),held('cloth'),state.gold]),[old.cap+4,0,0,old.gold-42]);
 await p.evaluate(()=>{closePanel();openFire()});await button('Wait until nightfall');
 await p.reload();await p.waitForFunction(()=>state.night&&state.discovered.straps);
 let sanity=await p.evaluate(()=>{
  let reports={};
  for(let door of doors){
   let h=homes[door.id];state.room=h.id;
   let entrance={x:6.5,y:8.5};
   if(!indoorWalk(entrance.x,entrance.y))throw Error('blocked spawn '+h.id);
   const save=state.homeRecords[h.id];save.slide=false;
   if(pathfind(entrance,{x:9.5,y:6.5}).length)throw Error('wall bypass: '+h.id);
   save.slide=true;
   let results=[];
   for(let q of activeRoomTargets()){
    Object.assign(player,entrance);pending=null;waypoints=[];
    if(!canReachRoom(q)){seekInside(q);if(!waypoints.length)throw Error('Unreachable '+q.label)}
    results.push(q.label)
   }
   reports[h.id]=results.length;
   if(h.id==='inn'&&save.searched[h.props.find(o=>o.type==='mat').id].items.length!==0)throw Error('cache reset');
  }
  state.room=null;return [cap(),reports]
 });assert.equal(sanity[0],19);
 console.log('PASS: actual collected goods, sale, bench, sling, cost, sleep + reload, no wall bypass, every target reachable',sanity);
 assert.deepEqual(errors,[]);console.log('PASS',width,'touch-only Kiri Hollow route • three homes, screens, clues, loot, reload twice, exit, pattern in journal')
})().catch(async e=>{console.error(e);if(p){console.error(await p.evaluate(()=>({room:state.room,player:[player.x,player.y],waypoints,pending,panelType,toasts:document.getElementById('toasts').textContent})));if(process.env.TENKA_QA_DIR)await p.screenshot({path:path.join(process.env.TENKA_QA_DIR,'kiri-failure.png'),scale:'css'})}process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.close()})
