/* Round trip between the original release and the current game in one clean browser profile. */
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
 const origin='http://127.0.0.1:'+host.address().port;
 await page.goto(origin+'/embers.html?v=12.1');
 await page.evaluate(()=>$('seedBox').value='22042');
 await tap('#beginBtn');await tap('#setOut');await page.waitForFunction(()=>!paused);
 await page.evaluate(()=>moveTo(568.5,580.5));
 await page.waitForFunction(()=>player.x>567&&waypoints.length===0);
 await page.evaluate(()=>save());
 const key=await page.evaluate(()=>SAVE);
 assert.match(key,/^tenka\.embers\.12-1\./);
 await page.goto(origin+'/province.html?v=13');
 const original=await page.evaluate(key=>localStorage.getItem(key),key);
 const book=JSON.parse(original);
 assert.match(await page.locator('#chooseBook').textContent(),/Copy v12.1/);
 await tap('#beginBtn');await page.waitForFunction(()=>booted&&!paused);
 const fresh=await page.evaluate(()=>({pack:state.bag,seed:state.seed,x:player.x,y:player.y,copy:state.parentSlot,active:SAVE,belt:RuinBelt.slots()}));
 assert.deepEqual(fresh.pack,book.bag);
 assert.equal(fresh.seed,book.seed);assert.equal(fresh.x,book.position.x);assert.equal(fresh.y,book.position.y);
 assert.equal(fresh.copy,key);assert.notEqual(fresh.active,key);assert.equal(fresh.belt[0],book.weapon);
 await tap('.kb-gear');await tap('#panelHead button');
 await page.evaluate(()=>save());
 await page.reload();
 assert.equal(await page.locator('#chooseBook option').count(),1);
 await tap('#beginBtn');await page.waitForFunction(()=>booted&&!paused);
 assert.equal(await page.evaluate(()=>SAVE),fresh.active);
 assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),original);
 await page.goto(origin+'/embers.html?v=12.1');await tap('#beginBtn');await page.waitForFunction(()=>booted&&!paused);
 assert.equal(await page.evaluate(()=>SAVE),key);
 assert.deepEqual(errors,[]);console.log('PASS · v12.1 to v13, matching position, seed and pack, separate saved copy, duplicate suppressed, original v12.1 reopened')
})().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(async()=>{await browser?.close();host.close()})
