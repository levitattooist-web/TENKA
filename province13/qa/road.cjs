/* Touch checks for creation, separate slots, portable shelters and Kiri trade. */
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
 const run=(fn,arg)=>page.evaluate(fn,arg);
 await tap('#beginBtn');
 await tap('[data-trait="strong"]');await tap('[data-trait="quick"]');
 assert.ok(await page.isDisabled('#setOut'));
 assert.ok(await page.isDisabled('[data-trait="weak"]'));
 await tap('[data-trait="noisy"]');
 assert.ok(!await page.isDisabled('#setOut'));
 await tap('#setOut');
 const old=await run(()=>SAVE);
 assert.ok(await run(()=>state.gold===0&&held('tent')===1&&cap()===31));
 await tap('#bagBtn');await tap('[onclick*="useGood"][onclick*="tent"]');
 await page.keyboard.press('r');await tap('#fieldConfirm');
 assert.ok(await run(()=>held('tent')===0&&state.buildings[0].flip));
 await page.reload();await tap('#beginBtn');
 await run(()=>FrontierCamp.show(state.buildings[0].id));
 await tap('[onclick="FrontierCamp.pack()"]');
 assert.ok(await run(()=>state.buildings.length===0&&held('tent')===1));
 await run(()=>{
  const shop=staticInteractions().find(q=>q.id==='trader-kiri');
  approach(shop);
  for(let i=0;i<1600&&!panelOpen;i++)update(1/60)
 });
 assert.equal(await run(()=>panelType),'merchant');
 await tap('[onclick*=sellItem][onclick*=ration]');
 const sale=await run(()=>state.gold);assert.ok(sale>0);
 await run(()=>openMerchant(false,1));
 const item=await run(()=>Array.from(document.querySelectorAll('[onclick*=buyItem]')).find(b=>!b.disabled)?.getAttribute('onclick'));
 if(!item)throw Error('Unable to purchase supplies');
 await tap('[onclick="'+item+'"]');
 assert.ok(await run(g=>state.gold<g&&state.skills.trading>=1,sale));
 await run(()=>{closePanel();openJournal()});await tap('[onclick="changeBook()"]');await tap('[onclick="newJourney()"]');
 await tap('#setOut');
 assert.ok(await run(old=>SAVE!==old&&state.gold===0&&JSON.parse(localStorage[old]).skills.trading>0,old));
 assert.deepEqual(errors,[]);console.log('PASS traits, rotated tent, packing after reload, trade and independent save slots');
 })().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(async()=>{await browser?.close();host.close()})
