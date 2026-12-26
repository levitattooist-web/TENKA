// Touch and keyboard belt QA on a controlled loadout and a real yard encounter. Run from the repo root.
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
 p=await browser.newPage({viewport:{width:1194,height:834},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 p.setDefaultTimeout(15000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.goto('http://127.0.0.1:'+httpd.address().port+'/province.html');
 const tap=s=>p.locator(s).first().tap();
 if(!await p.locator('#seedBox').isVisible())await tap('#addBook summary');
 await p.fill('#seedBox','4217');await tap('#beginBtn');await tap('#setOut');
 await p.waitForFunction(()=>booted&&!paused);
 const val=fn=>p.evaluate(fn);
 const snap=async name=>{if(process.env.TENKA_QA_DIR)await p.screenshot({path:path.join(process.env.TENKA_QA_DIR,'belt-'+name+'.png')})};
 const status=()=>val(()=>({ap:state.skirmish?.ap,weapon:state.weapon,belt:state.belt,herb:held('herb'),hp:player.hp,panel:panelType}));
 const expected=['knife','cedarbow','elixir','herb'];
 // Stage a legacy-format save with weapons and no assigned slots.
 const old=await val(()=>{
   const legacy=JSON.parse(localStorage[SAVE]);
   delete legacy.belt;delete legacy.beltEdited;
   Object.assign(legacy.bag,{herb:3,arrow:5,elixir:2,cedarbow:1,matchlock:1,shot:4});
   legacy.position.hp=34;
   const json=JSON.stringify(legacy);localStorage[LEGACY_BOOK+'test']=json;
   localStorage.removeItem(SAVE);
   booted=false;paused=true;
   return json
 });
 await p.reload();await tap('#beginBtn');await p.waitForFunction(()=>booted&&!paused);
 assert.equal(await val(()=>localStorage[LEGACY_BOOK+'test']),old);
 assert.equal(await val(()=>RuinBelt.slots()[0]),'knife');
 await tap('#weaponName');assert.equal((await status()).panel,'belt');
 await tap('#panelHead button');
 await tap('#kb-field [data-kb="0"]');assert.equal((await status()).panel,'belt');
 await tap('#panelHead button');
 await tap('#bagBtn');await snap('pack');
 await tap('[data-kit="cedarbow"]');await tap('[data-set="1"]');
 await tap('#kb-pack [data-kb="2"]');await snap('picker');
 await tap('[data-ref="elixir"]');
 await tap('[data-kit="herb"]');await tap('[data-set="3"]');
 assert.deepEqual((await status()).belt,expected);
 await tap('#panelHead button');await snap('outdoors');
 await tap('#kb-field [data-kb="1"]');assert.equal((await status()).weapon,'cedarbow');assert.ok(!(await status()).panel);
 await p.keyboard.press('1');assert.equal((await status()).weapon,'knife');
 await p.keyboard.press('4');assert.equal((await status()).herb,2);
 await p.reload();await tap('#beginBtn');await p.waitForFunction(()=>booted&&!paused);
 assert.deepEqual((await status()).belt,expected);
 const sizes=[[834,1194],[744,900],[390,844],[844,390],[1024,768],[1194,834]];
 for(const [width,height] of sizes){
   await p.setViewportSize({width,height});
   await p.waitForTimeout(220);
   const check=await val(()=>{
     const box=el=>el.getBoundingClientRect();
     const hit=(a,b)=>a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y;
     const slot=box($('kb-bar'));
     const blockers=['.tools','#paceBtn','#interactBtn'].filter(sel=>hit(slot,box(document.querySelector(sel))));
     return {blockers,w:slot.width,height:slot.height,overflow:slot.x<0||slot.right>innerWidth}
   });
   console.log('Field',width,check);
   await snap(width);
   assert.ok(!check.overflow);assert.deepEqual(check.blockers,[])
 }
 await val(()=>{
   player.hp=30;player.x=cam.x=614.5;player.y=cam.y=575.5;
   streamHere(player,true);reveal(true);
   if(!RuinTactics.start(enemies.find(e=>e.id==='raker1')))throw new Error('Cannot challenge the yard guards')
 });
 await tap('#kb-combat [data-kb="1"]');
 assert.equal((await status()).ap,5);
 await p.keyboard.press('2');assert.equal((await status()).ap,5);
 await val(()=>{openInventory();useGood('matchlock');heal('herb')});
 assert.equal((await status()).weapon,'cedarbow');assert.ok(!(await status()).panel);assert.equal((await status()).hp,30);
 await val(()=>{RuinTactics.belt(3);RuinTactics.belt(3)});
 assert.equal((await status()).herb,1);assert.equal((await status()).hp,58);assert.equal((await status()).ap,3);
 await p.keyboard.press('3');assert.equal((await status()).hp,100);assert.equal((await status()).ap,1);
 await p.keyboard.press('1');assert.equal((await status()).ap,0);
 await p.keyboard.press('2');assert.equal((await status()).weapon,'knife');
 await p.reload();await tap('#beginBtn');await p.waitForFunction(()=>booted&&RuinTactics.active());
 assert.equal((await status()).ap,0);assert.deepEqual((await status()).belt,expected);
 await tap('#t-speed');assert.ok(await val(()=>state.fastFoes));
 await tap('#t-end');await p.waitForFunction(()=>state.skirmish?.turn===2);
 await p.keyboard.press('2');
 assert.equal((await status()).ap,5);
 for(const [width,height] of sizes){
   await p.setViewportSize({width,height});await p.waitForTimeout(200);
   const viewport=await val(()=>{
      const r=$('orders').getBoundingClientRect();
      return {top:r.top,overflow:r.left<0||r.right>innerWidth+.1||$('orders').scrollWidth>$('orders').clientWidth}
   });
   console.log('Battle',width,viewport);await snap('orders-'+width);
   assert.ok(!viewport.overflow)
 }
 await tap('#t-retreat');await p.waitForFunction(()=>!RuinTactics.active());
 await val(()=>{delete state.bag.herb;RuinBelt.sync();save()});
 await p.reload();await tap('#beginBtn');await p.waitForFunction(()=>booted&&!paused);
 assert.deepEqual((await status()).belt,expected);assert.equal((await status()).herb,0);
 assert.equal(await p.locator('#kb-field [data-kb="3"] em').textContent(),'Empty');
 await val(()=>{addItem(state.bag,'herb',1);RuinBelt.sync()});
 assert.equal(await p.locator('#kb-field [data-kb="3"] sub').textContent(),'1');
 assert.equal(await val(()=>localStorage[LEGACY_BOOK+'test']),old);
 assert.deepEqual(errors,[]);
 console.log('PASS · copied save, slots, touch, shortcuts, AP costs, depleted remedies, no inventory bypass, turn reload and viewport checks')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();httpd.close()});
