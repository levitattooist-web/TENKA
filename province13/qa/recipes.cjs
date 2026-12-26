/* Staged supplies, real pointer input, settlement stocks and save/reload. */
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
 const snap=async name=>{
    if(process.env.TENKA_QA_DIR)await page.screenshot({path:path.join(process.env.TENKA_QA_DIR,'recipes-'+name+'.png'),scale:'css'})
 };
 const open=async()=>{await tap('#bagBtn');await tap('[onclick="Recipes.open()"]');await page.waitForSelector('#rp-book')};
 const pick=async(k)=>tap('[data-pick="'+k+'"]');
 const bag=()=>run(()=>({...state.bag}));
 const sized=async(width,height)=>{
   await page.setViewportSize({width,height});await page.waitForTimeout(200);
   const sizes=await run(()=>{
     const r=(el)=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight,el.getBoundingClientRect().height];
     return {body:r($('panelBody')),left:r($('rp-left')),right:r($('rp-right')),list:r($('rp-list')),detail:r(document.querySelector('.rp-detail'))}
   }); console.log(width,height,sizes);
   for(const k of ['body','left','right','detail','list'])assert.ok(sizes[k][0]<=1,k+' overflowed');
   for(const k of ['body','left','right'])assert.ok(sizes[k][1]<=1,k+' overflowed');
   assert.ok(sizes.detail[2]>=70,'detail scroll region');
   await snap(width)
 };
 await open();
 const total=await page.locator('[data-pick]').count();
 assert.ok(total>=35,'catalogue size');
 await pick('hatchet');
 assert.equal(await page.locator('[data-make]').isDisabled(),true);
 await tap('[data-part="timber"]');await tap('[data-link="timber"]');
 assert.match(await page.locator('.rp-figure h3').textContent(),/timber/i);
 await tap('[data-history]');
 await tap('[data-star]');await tap('[data-pin]');
 assert.match(await run(()=>Recipes.tracked()),/hatchet/i);
 await tap('#rp-stars');assert.equal(await page.locator('[data-pick]').count(),1);
 await tap('#rp-stars');
 await page.locator('#rp-find').fill('elixir');
 await page.locator('#rp-find').fill('storm tent');
 assert.ok(await page.locator('[data-pick="stormtent"]').count()===1);
 await page.locator('#rp-find').fill('');
 await page.locator('#rp-shelf').selectOption('gear');
 assert.ok(await page.locator('[data-pick="lamellar"]').count()===1);
 assert.equal(await page.locator('[data-pick="hatchet"]').count(),0);
 await tap('#rp-ready'); assert.equal(await page.locator('[data-pick]').count(),0);
 await tap('[data-clear]');assert.equal(await page.locator('[data-pick]').count(),total);
 await pick('stormtent');await tap('[data-part="repair"]');
 for(const size of [[1194,834],[834,1194],[744,900],[844,390],[390,844],[320,570]])await sized(...size);
 await page.setViewportSize({width:1194,height:834});await page.waitForTimeout(350);
 await tap('#panelHead button');
 await run(()=>Object.assign(state.bag,{branch:8,stone:1}));
 await page.keyboard.press('c');await page.waitForSelector('#rp-book');
 await pick('timber');await tap('[data-max]');assert.equal(await page.locator('.rp-numbers b').textContent(),'2');
 await tap('[data-add]');await pick('hatchet');await tap('[data-add]');await tap('[data-add]');
 await tap('#rp-queue');assert.equal(await page.locator('.rp-job').count(),3);
 assert.equal((await bag()).branch,8);
 await run(()=>save());await page.reload();await tap('#beginBtn');await page.waitForFunction(()=>booted&&!paused);
 assert.match(await run(()=>Recipes.tracked()),/hatchet/i);
 await open(); await tap('#rp-queue');await tap('[data-run]');
 assert.equal(await page.locator('.rp-job').count(),1);
 assert.deepEqual(await run(()=>[held('hatchet'),held('timber'),held('branch'),held('stone'),state.woodTool,Recipes.tracked(),state.recipes13.stars[0]]),[1,1,2,0,'hatchet','','hatchet']);
 await tap('[data-remove]');await tap('[data-back]');
 await pick('arrow');await tap('[data-make]');assert.equal((await bag()).arrow,3);
 await pick('coat');assert.ok(await page.locator('[data-make]').isDisabled());
 await run(()=>{
    state.gold=150;
    const s={id:'qa-shrine',type:'hearth13',x:player.x+1.5,y:player.y+1.5,level:2,name:'Mist Orchard',store:{cloth:2,iron:2,boards:1}};
    state.buildings.push(s,{id:'qa-bench',type:'workbench',x:player.x-1,y:player.y,level:1,store:{}});
    addItem(state.bag,'cloth',1)
 });
 await pick('coat');await snap('shared');assert.match(await page.locator('[data-part="cloth"]').textContent(),/2 stored \+ 1 packed/);
 await tap('[data-make]');
 assert.deepEqual(await run(()=>[held('coat'),held('cloth'),state.gold,Town.here().store.cloth||0]),[1,0,125,0]);
 await pick('volley');assert.ok(await page.locator('[data-make]').isDisabled());
 await run(()=>{const s=Town.here();s.ward??={};s.ward.tech??={};s.ward.tech.joinery=true});
 await pick('volley');await tap('[data-make]');assert.equal((await bag()).arrow,11);
 await run(()=>{const s=Town.here();s.store.timber=4;s.store.iron=2;addItem(state.bag,'stone',4)});
 await pick('join_cabinet');assert.ok(await page.locator('[data-make]').isDisabled());
 await run(()=>addItem(state.bag,'stone',-4));await pick('join_cabinet');await tap('[data-make]');
 assert.equal((await bag()).join_cabinet,1);
 await run(()=>{addItem(state.bag,'join_cabinet',-1);const s=Town.here();s.store.cloth=3;state.pattern=true});
 await pick('sling');await tap('[data-make]');assert.ok(await run(()=>state.straps));
 assert.ok(await page.locator('[data-make]').isDisabled());
 await pick('oven13');await tap('[data-link="mill13"]');await tap('[data-link="wheat13"]');
 await tap('[data-construct]');await page.waitForSelector('[data-plan="wheat13"]');
 await run(()=>{
   const h=Town.here();h.store.flour=3;
   state.buildings.push({type:'oven13',id:'qa-oven',level:1,x:h.x+3,y:h.y+3,shrineId:h.id})
 });
 await tap('#panelHead button');await open();await pick('oven13');await snap('bread');
 await tap('[data-factory]');await tap('[data-ledger="run"]');
 assert.deepEqual(await run(()=>[Town.here().store.bread,Town.here().store.flour||0]),[5,0]);
 await tap('#panelHead button');await open();await pick('oven13');await tap('[data-deposit]');
 assert.ok(await page.locator('[data-ledger]').count()>0);
 assert.deepEqual(errors,[]);
 console.log('PASS · '+total+' recipes, touch, filters, source links, queue and pin reload, shared costs, research, weight checks, one-time upgrade, bread chain.');
})().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(async()=>{await browser?.close();host.close()})
