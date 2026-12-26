// Real mouse, keyboard and touch events in Chromium with an emulated tablet viewport.
// Reuse seed 22042 to obtain the same glints and roadside trees.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=process.cwd();
const httpd=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('.css')?'text/css':file.endsWith('.mp3')?'audio/mpeg':file.endsWith('.webp')?'image/webp':file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');
 fs.createReadStream(file).pipe(res)
});
let browser,p;
(async()=>{
 await new Promise(r=>httpd.listen(0,'127.0.0.1',r));
 const exe=process.env.CHROMIUM_PATH||path.join(root,'chromium-tmp','chromium');
 browser=await chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe,env:{...process.env,LD_LIBRARY_PATH:path.dirname(exe)}}:{})});
 p=await browser.newPage({viewport:{width:1194,height:834},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 p.setDefaultTimeout(12000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.goto('http://127.0.0.1:'+httpd.address().port+'/province.html');
 const tap=s=>p.locator(s).first().tap();
 await p.evaluate(()=>{$('seedBox').value=22042});await tap('#beginBtn');await tap('#setOut');
 await p.waitForFunction(()=>booted&&!paused);
 const run=(fn,arg)=>p.evaluate(fn,arg);
 const screenState=()=>run(()=>({
   full:!!document.fullscreenElement,pressed:document.querySelector('.r-full').getAttribute('aria-pressed'),
   focused:document.activeElement.classList.contains('r-full'),
   size:[canvas.clientWidth,canvas.clientHeight],win:[innerWidth,innerHeight],buffer:[canvas.width,canvas.height],
   zoom:window.outMagnify||1,room:state.room
 }));
 async function validate(where){
   const s=await screenState();
   console.log(where,s);
   assert.equal(s.full,true);assert.equal(s.pressed,'true');assert.equal(s.focused,false);
   assert.deepEqual(s.win,s.size);
   assert.ok(s.buffer.every(t=>t>50));assert.deepEqual(errors,[]);
   return s
 }
 const afterResize=async()=>{
   await p.waitForFunction(()=>canvas.clientWidth===innerWidth&&canvas.clientHeight===innerHeight);
   await run(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 };
 const clickFull=()=>p.locator('.r-full').click();
 await clickFull();await p.waitForFunction(()=>document.fullscreenElement!==null);
 await p.keyboard.press('Space');await p.keyboard.press('Enter');
 await p.keyboard.press('i');await p.waitForFunction(()=>panelType==='inventory');
 await p.keyboard.press('Escape');await p.waitForFunction(()=>!panelOpen);
 await validate('focus retention');
 await tap('#lens button:last-child');
 const zoomed=await validate('zoom 1.28');assert.equal(zoomed.zoom,1.28);
 await p.setViewportSize({width:834,height:1194});await afterResize();
 const portrait=await validate('portrait');
 assert.deepEqual(portrait.buffer,[zoomed.buffer[1],zoomed.buffer[0]]);
 await p.setViewportSize({width:1194,height:834});await afterResize();
 const reset=await validate('back to landscape');assert.deepEqual(reset.buffer,zoomed.buffer);
 // Stage a delayed browser-chrome layout change without a window resize.
 // A resize observer must pick it up and restore this camera's previous zoom.
 await run(()=>{document.body.style.height=(innerHeight-52)+'px'});
 await p.waitForFunction(()=>canvas.clientHeight===innerHeight-52&&canvas.height===Math.round((innerHeight-52)/(2*1.28)));
 await run(()=>{document.body.style.removeProperty('height');window.dispatchEvent(new Event('pageshow'))});
 await afterResize();
 const resumed=await validate('viewport restored');assert.deepEqual(resumed.buffer,zoomed.buffer);
 await tap('#lens button:first-child');
 const idling=await run(()=>visualTime);
 // Hold focus through a save interval and automatic display-quality checks.
 await p.waitForTimeout(Number(process.env.TENKA_IDLE_MS)||6200);
 assert.ok(await run(t=>visualTime>t+.5,idling));
 await validate('idle');
 function location(q){
   return run(q=>{
     const r=canvas.getBoundingClientRect(),p=screen(q.x,q.y);
     return [r.left+p.x*r.width/canvas.width,r.top+p.y*r.height/canvas.height]
   },q)
 }
 const node=await run(()=>fieldTargets().find(q=>q.good==='stone'&&q.x===564.5&&q.y===581.5));
 assert.ok(node,'missing test glint');
 const coords=await location(node);
 await p.touchscreen.tap(...coords);
 assert.ok(await run(()=>waypoints.length>0&&!pending&&!panelOpen));
 await p.keyboard.press('Escape');
 assert.ok(await run(()=>!waypoints.length&&!pending&&!panelOpen));
 await p.touchscreen.tap(...await location(node));
 await p.waitForFunction(()=>!waypoints.length&&!player.moving);
 assert.ok(await run(()=>!held('stone')&&!panelOpen&&!Object.keys(state.harvest).length));
 const cdp=await p.context().newCDPSession(p);
 const finger=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 const [x,y]=await location(node);
 await finger('touchStart',x,y);
 await p.locator('#fieldUse').waitFor({state:'visible'});
 await finger('touchEnd');
 assert.equal(await p.locator('#fieldUse').innerText(),'Gather stone');
 if(process.env.TENKA_QA_DIR)await p.screenshot({path:path.join(process.env.TENKA_QA_DIR,'field-hold.jpg'),quality:88,scale:'css'});
 assert.ok(await run(()=>!held('stone')));
 await tap('#fieldUse');
 await p.waitForFunction(()=>held('stone')>0);
 const stone=await run(()=>held('stone'));assert.equal(stone,2);
 // A deliberate keyboard interaction on a second resource still works.
 const good=await run(()=>{
  const next=fieldTargets().find(q=>q.good==='timber'&&walkable(q.x,q.y)&&dist(player,q)<13);
  if(!next)return '';
  player.x=cam.x=next.x;player.y=cam.y=next.y;cameraLift=heightAt(player.x,player.y);reveal(true);
  return findNearest()?.good
 });
 assert.equal(good,'timber');await p.keyboard.press('e');
 assert.ok(await run(()=>held('timber')>=1));
 const carried=await run(()=>held('timber'));
 await run(()=>{player.x=cam.x=564.5;player.y=cam.y=581.5;cameraLift=heightAt(player.x,player.y);reveal(true)});
 // Bring a surveyed tree into view, then click its base and deliberately
 // inspect it with the secondary mouse button.
 const tree=await run(()=>{
   const trees=treeTargets().sort((a,b)=>dist(a,player)-dist(b,player));
   for(let t of trees){
     const a=screen(t.x,t.y);
     if(a.x<120||a.x>viewport.w-110||a.y<98||a.y>viewport.h-70)continue;
     if(pick(a.x,a.y,clickCandidates())?.id!==t.id||!pathfind(player,t).length)continue;
     return t
   }
 });
 assert.ok(tree,'No nearby tree');
 await p.mouse.click(...await location(tree));
 await p.waitForFunction(()=>!waypoints.length&&!player.moving);
 assert.ok(await run(n=>!pending&&!panelOpen&&held('timber')===n,carried));
 const stem=await location(tree);
 await p.mouse.click(stem[0],stem[1],{button:'right'});
 await p.locator('#fieldUse').waitFor({state:'visible'});
 assert.match(await p.locator('#fieldUse').innerText(),/^Inspect /);
 await p.locator('#fieldUse').click();
 await p.waitForFunction(()=>panelType==='woodland');
 await p.keyboard.press('Escape');
 assert.ok(await run(n=>held('timber')===n&&!panelOpen,carried));
 const frame=await validate('deliberate interaction');
 const door=await run(()=>{
   const q=doors.find(q=>q.id==='inn');player.x=cam.x=q.x;player.y=cam.y=q.y+.13;
   cameraLift=heightAt(q.x,q.y);reveal(true);return q
 });
 await p.touchscreen.tap(...await location(door));
 await p.waitForFunction(()=>state.room==='inn');
 await validate('under roof');await tap('#lens button:last-child');
 const doorOut=await run(()=>homes[state.room].exit);
 await p.touchscreen.tap(...await location(doorOut));
 await p.waitForFunction(()=>!state.room);
 const outside=await validate('stepped outside');
 assert.deepEqual(outside.buffer,frame.buffer);
 // Test an actual Enter command during combat. Enemy turns, pointer capture
 // changes and focus returning to the game should not change screen mode.
 await run(()=>{
   player.x=cam.x=614.5;player.y=cam.y=575.5;
   streamHere(player,true);cameraLift=heightAt(player.x,player.y);reveal(true);
   if(!RuinTactics.start(enemies.find(e=>e.id==='raker1')))throw Error('Cannot stage combat')
 });
 await p.keyboard.press('Enter');await p.waitForFunction(()=>state.skirmish?.turn>1);
 await validate('enemy volley');
 await p.keyboard.press('r');await p.waitForFunction(()=>!RuinTactics.active());
 await clickFull();await p.waitForFunction(()=>!document.fullscreenElement);
 assert.deepEqual(errors,[]);
 console.log('PASS fullscreen, zoom, rotation, E/menu controls, left click, long press, cancellation, house thresholds')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();httpd.close()});
