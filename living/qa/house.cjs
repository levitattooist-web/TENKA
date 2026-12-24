/* Run from the game root with Node + Playwright. This exercises the rendered
   Frontier build in a disposable browser context. The opening uses touch.
   Later economy tests inject fixtures and call the same commands as the UI. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=process.cwd();
const httpd=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('.webp')?'image/webp':file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');
 fs.createReadStream(file).pipe(res)
});
let browser,p;
(async()=>{
 await new Promise(r=>httpd.listen(0,'127.0.0.1',r));
 const exe=process.env.CHROMIUM_PATH||path.join(root,'chromium-tmp','chromium');
 browser=await chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe,env:{...process.env,LD_LIBRARY_PATH:path.dirname(exe)}}:{})});
 p=await browser.newPage({viewport:{width:1194,height:834},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 p.setDefaultTimeout(7200);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.goto('http://127.0.0.1:'+httpd.address().port+'/living.html');
 const tap=s=>p.locator(s).first().tap();
 const snap=async s=>{if(process.env.TENKA_QA_DIR)await p.screenshot({path:path.join(process.env.TENKA_QA_DIR,'house-'+s+'.png'),scale:'css'})};
 const point=async pos=>{
   let [x,y]=await p.evaluate(({x,y})=>{
     const a=screen(x,y),r=canvas.getBoundingClientRect();
     return [r.left+a.x*r.width/canvas.width,r.top+a.y*r.height/canvas.height]
   },pos);
   await p.touchscreen.tap(x,y)
 };
 await tap('#beginBtn');await tap('#setOut');await p.waitForFunction(()=>!paused);
 const evalGame=fn=>p.evaluate(fn),step=async(fn,n=500)=>{await evalGame(fn);await p.waitForTimeout(n)};
 const hut=await evalGame(()=>{
  Object.assign(state.bag,{timber:4,stone:1});
  chooseBuild('cabin');return {ghost:dragGhost,msg:$('fieldCheck')?.textContent}
 });
 console.log(hut);assert.ok(hut.ghost.valid);await tap('#fieldConfirm');
 await evalGame(()=>{closePanel();Dwelling.enter(state.buildings[0].id)});
 await p.waitForFunction(()=>homes[state.room]?.small);
 await snap('hut');await tap('#buildBtn');await tap('[onclick="openFurnish()"]');await snap('furnish');
 await evalGame(()=>{closePanel();Object.assign(state.bag,{timber:8,stone:2,iron:1,cloth:1,jade:1});Dwelling.begin('table')});
 await point({x:5.5,y:8.5});await tap('[onclick="Dwelling.turn()"]');await snap('preview');await tap('#furnishConfirm');
 assert.equal(await evalGame(()=>homes[state.room].props[0].flip),true);
 await evalGame(()=>interact(homes[state.room].props[0]));await tap('[onclick="Dwelling.chooseDisplay(true)"]');await tap('[onclick*=jade]');
 await snap('table');
 const house=await evalGame(()=>{
  let b=state.buildings[0];
  FrontierCamp.show(b.id);FrontierCamp.upgrade();closePanel();
  return {level:b.level,afford:held('timber'),error:expansionProblem(b),display:homes[state.room].props[0].display}
 });
 console.log(house);assert.equal(house.level,2);assert.equal(house.display,'jade');await snap('second-room');
 await step(()=>{Object.assign(state.bag,{timber:8,iron:2});state.gold=32;FrontierCamp.show(state.buildings[0].id);FrontierCamp.upgrade();closePanel()});
 assert.equal(await evalGame(()=>state.buildings[0].level),3);await snap('lantern');
 await evalGame(()=>Dwelling.climb());
 await p.waitForFunction(()=>homes[state.room]?.loft,undefined,{timeout:13000});
 await snap('loft');
 let valid=await evalGame(()=>{Dwelling.begin('chest');const q=furnishGhost;return q.valid});assert.ok(valid);
 await tap('#furnishConfirm');
 let ch=await evalGame(()=>{let q=homes[state.room].props.find(o=>o.type==='chest');interact(q);return {q,player:[player.x,player.y],panelType}});
 console.log(ch);await tap('[onclick="Dwelling.store()"]');await tap('[onclick*=ration]');await step(()=>{closePanel();save()});
 await p.reload();await tap('#beginBtn');await p.waitForFunction(()=>!paused);
 const result=await evalGame(()=>{
  let b=state.buildings[0],table=homes[b.id].props[0],chest=homes[state.room].props.find(o=>o.type==='chest');
  return [b.level,table.display,held('jade'),!indoorWalk(chest.x,chest.y),chest.store.ration,held('ration'),homes[state.room].loft]
 });
 console.log(result);assert.deepEqual(result,[3,'jade',0,true,1,3,true]);await snap('reloaded');
 await evalGame(()=>Dwelling.climb());await p.waitForFunction(()=>!homes[state.room]?.loft);
 await evalGame(()=>seekInside(homes[state.room].exit));await p.waitForFunction(()=>!state.room,undefined,{timeout:10000});
 await snap('exterior');
 const report=await evalGame(()=>{
  const check=(x,msg)=>{if(!x)throw Error(msg)};
  changeScene('farmhouse',10.5,6.5);
  const h=homes.farmhouse,t=h.props.find(o=>o.type==='bedding');
  insideInteract(t);check(!!document.querySelector('[onclick^="Dwelling.salvage"]'),'salvage options');Dwelling.salvage(t.id);
  check(held('join_bedding')===1,'salvaged bedding');
  check(!homes.farmhouse.props.includes(t),'removed bedding');
  changeScene(null,10.5,30.5);loadDistrict(4);loadDistrict(5);
  check(!homes.farmhouse.props.some(o=>o.id===t.id),'bedding reappeared');
  check(homes[state.buildings[0].id].props[0].display==='jade','missing display');
  return 'Salvage and district persistence verified'
 });
 console.log(report);assert.deepEqual(errors,[]);
})().catch(async e=>{console.error(e);if(p){console.log((await p.locator('body').innerText()).slice(-600));console.log(await p.evaluate(()=>({room:state.room,x:player.x,y:player.y,waypoints,pending,panelOpen,buildMode})));await p.screenshot({path:'/tmp/house-fail.png',scale:'css'})}process.exitCode=1}).finally(async()=>{await browser?.close();httpd.close()});
