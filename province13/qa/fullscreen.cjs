/* Real Chromium fullscreen and viewport events. Additional API denial,
   standalone and tablet UA test cases simulate runtime feature detection.
   iPad hardware and browser-specific security prompts require on-device QA. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=process.cwd();
const types={'.css':'text/css','.mp3':'audio/mpeg','.webp':'image/webp','.js':'text/javascript','.html':'text/html','.webmanifest':'application/manifest+json','.png':'image/png'};
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
 fs.createReadStream(file).pipe(res)
});
let browser;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port+'/';
 const exe=process.env.CHROMIUM_PATH||path.join(root,'chromium-tmp','chromium');
 browser=await chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe,env:{...process.env,LD_LIBRARY_PATH:path.dirname(exe)}}:{})});
 const tablet={viewport:{width:1194,height:834},hasTouch:true,isMobile:true,deviceScaleFactor:2};
 const errors=[];
 async function begin(options={},init){
   const p=await browser.newPage({viewport:{width:1280,height:760},...options});
   p.setDefaultTimeout(25000);
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
   await p.addInitScript(()=>{
     window.requests=0;
     const native=Element.prototype.requestFullscreen;
     Element.prototype.requestFullscreen=function(){window.requests++;return native.apply(this,arguments)}
   });
   if(init)await p.addInitScript(init);
   await p.goto(origin+'province.html?v=13',{timeout:50000});
   await p.evaluate(()=>{$('seedBox').value='22042'});
   await p.locator('#beginBtn').click();await p.locator('#setOut').click();
   await p.waitForFunction(()=>booted&&!paused);
   return p
 }
 async function check(p,on,n){
   await p.waitForFunction(on=>!!document.fullscreenElement===on&&document.querySelector('.r-full').getAttribute('aria-pressed')===String(on),on);
   await p.waitForFunction(()=>canvas.clientWidth===innerWidth&&canvas.clientHeight===innerHeight);
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const data=await p.evaluate(()=>({size:[canvas.width,canvas.height],zoom:window.outMagnify||1,
     focused:document.activeElement.classList.contains('r-full'),requests:window.requests,panelType}));
   assert.equal(data.requests,n);
   assert.equal(data.focused,false);
   assert.ok(data.size.every(d=>d>50));assert.deepEqual(errors,[]);
   return data
 }
 const p=await begin();
 const manifest=await p.evaluate(()=>document.querySelector('link[rel=manifest]').href);
 const m=await (await p.request.get(manifest)).json();
 assert.equal(m.display,'standalone');
 assert.equal(new URL(m.start_url,manifest).href,p.url());
 const png=await (await p.request.get(new URL(m.icons[0].src,manifest).href)).body();
 assert.equal(png.readUInt32BE(16),512);assert.equal(png.readUInt32BE(20),512);
 await p.locator('.r-full').click();await check(p,true,1);
 await p.keyboard.press('Space');await p.keyboard.press('Enter');
 await p.locator('#lens button:last-child').click();
 const zoom=await check(p,true,1);assert.equal(zoom.zoom,1.28);
 await p.setViewportSize({width:760,height:1280});assert.deepEqual((await check(p,true,1)).size,zoom.size.slice().reverse());
 await p.setViewportSize({width:1280,height:760});assert.deepEqual((await check(p,true,1)).size,zoom.size);
 await p.keyboard.press('c');await p.waitForSelector('#rp-book');
 await p.evaluate(()=>document.exitFullscreen());
 assert.equal((await check(p,false,1)).panelType,'patterns');
 await p.locator('#panelHead button').first().click();
 await p.locator('#lens button:first-child').click();
 assert.equal((await check(p,false,1)).zoom,1);
 await p.locator('.r-full').click();await check(p,true,2);
 await p.locator('.r-full').click();await check(p,false,2);
 await p.keyboard.press('Escape');
 await p.locator('[onclick="FieldView.help()"]').click();await p.waitForSelector('#displayGuide');
 await p.locator('[data-return]').click();await p.waitForFunction(()=>panelType==='journal');
 await p.locator('#panelHead button').first().click();
 await p.evaluate(()=>Object.defineProperty(document,'fullscreenEnabled',{value:false,configurable:true}));
 await p.locator('.r-full').click();await p.waitForSelector('#displayGuide aside');
 assert.equal(await p.locator('[data-native]').isVisible(),false);
 await check(p,false,2);
 await p.locator('[data-return]').click();await p.waitForFunction(()=>!panelOpen);
 await p.evaluate(()=>{delete document.fullscreenEnabled;Object.defineProperty(navigator,'standalone',{value:true});window.dispatchEvent(new Event('pageshow'))});
 assert.equal(await p.locator('.r-full').isVisible(),false);
 await p.keyboard.press('Escape');await p.locator('[onclick="FieldView.help()"]').click();
 assert.equal(await p.locator('.guide-status').textContent(),'Home Screen mode');
 assert.equal(await p.locator('[data-native]').isVisible(),false);
 await p.close();
 console.log('PASS · manifest, fullscreen, orientation, zoom, external exit during crafting, controls restored, unavailable and standalone');
 const t=await begin({...tablet,userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'},()=>{
   Object.defineProperty(navigator,'maxTouchPoints',{value:5})
 });
 const tap=sel=>t.locator(sel).first().tap();
 await tap('.r-full');await t.waitForSelector('#displayGuide');await check(t,false,0);
 assert.match(await t.locator('#displayGuide').textContent(),/Saves may be separate/);
 if(process.env.TENKA_QA_DIR)await t.screenshot({path:path.join(process.env.TENKA_QA_DIR,'display.png'),scale:'css'});
 await tap('[data-native]');await check(t,true,1);
 if(await t.locator('#displayGuide').isVisible())await tap('[data-return]');
 await t.evaluate(()=>document.exitFullscreen());await check(t,false,1);
 await tap('.r-full');await t.waitForSelector('#displayGuide');await check(t,false,1);
 await t.evaluate(()=>Object.defineProperty(document,'fullscreenEnabled',{value:false,configurable:true}));
 await tap('[data-return]');await t.waitForFunction(()=>!panelOpen);await t.close();
 const d=await begin(tablet,()=>{
   Element.prototype.requestFullscreen=()=>{window.requests++;document.dispatchEvent(new Event('fullscreenerror'));return Promise.reject(new DOMException('Rejected','NotAllowedError'))}
 });
 await d.locator('.r-full').tap();await d.waitForSelector('#displayGuide aside');
 assert.match(await d.locator('.guide-status').textContent(),/declined/);
 await d.locator('[data-return]').tap();await check(d,false,1);
 await d.locator('#bagBtn').tap();await d.waitForFunction(()=>panelType==='inventory');
 assert.deepEqual(errors,[]);
 console.log('PASS · tablet touch guide, explicit request, unexpected exit, permission denial, no auto-reentry')
})().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(async()=>{await browser?.close();server.close()})

