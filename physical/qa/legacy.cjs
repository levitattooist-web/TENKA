// Run from TENKA root: node physical/qa/legacy.cjs. Requires Playwright
// and Chromium (bundled, CHROMIUM_PATH or Playwright's default).
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const http=require('node:http');
const {chromium}=require('playwright');
const root=process.cwd(),localBin=path.join(root,'chromium-tmp/chromium');
const exe=process.env.CHROMIUM_PATH||(fs.existsSync(localBin)?localBin:undefined);
const server=http.createServer((req,res)=>{
  let file=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
    res.writeHead(404);res.end();return
  }
  res.setHeader('Content-Type',file.endsWith('.webp')?'image/webp':file.endsWith('.js')?'text/javascript':'text/html');
  fs.createReadStream(file).pipe(res)
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({headless:true,executablePath:exe,args:['--no-sandbox','--disable-dev-shm-usage'],
      env:{...process.env,...(exe===localBin?{LD_LIBRARY_PATH:path.dirname(localBin)}:{})}});
    const page=await browser.newPage({viewport:{width:1366,height:1024},hasTouch:true});
    const errors=[];
    page.setDefaultTimeout(9000);
    page.on('pageerror',e=>{errors.push(String(e));if(errors.length===1)console.error(e)});
    const button=name=>page.getByRole('button',{name});
    const next=''+base+'/physical.html',old=base+'/adventure.html';
    await page.goto(old);await page.locator('#beginBtn').tap();
    let original=await page.evaluate(()=>{
      // Exercise the real legacy serialiser. Seed a returning adventurer.
      state.stash.ironblade=1;state.stash.coat=1;state.stash.herb=1;
      state.stash.jade=2;state.gold=212;state.stats.returns=3;state.day=4;
      state.buildings.push({id:'old-storage',type:'storage',x:5.5,y:35.5});
      equip('ironblade');equip('coat');state.discovered.cairn=true;
      chests.find(c=>c.id==='ruin').items=[];enemies.find(e=>e.id==='s2').hp=0;
      save();return JSON.parse(localStorage.getItem(SAVE))
    });
    assert.equal(original.version,1);
    await page.goto(next);await page.waitForFunction(()=>!paused&&state.version===2);
    let m=await page.evaluate(()=>{
      save();return JSON.parse(localStorage.getItem(SAVE))
    });
    for(let k of ['weapon','armor','stash','gold','bag','day','night','buildings','stats','discovered','chestData','enemyData'])assert.deepEqual(m[k],original[k],k);
    assert.ok(m.homeRecords);assert.equal(m.room,null);
    assert.equal(await page.evaluate(()=>cap()),20);
    let oldData=await page.evaluate(()=>localStorage.getItem(LEGACY_SAVE));
    console.log('PASS v6 import, equipment, storage, depleted loot, defeated enemy');
    assert.deepEqual(await page.evaluate(()=>[[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1],[1,0]].map(([x,y])=>charDir(x,y))),[0,1,2,3,4,5,6,7]);
    for(const [k,d] of [['d',6],['a',2],['w',4],['s',0]]){
      await page.keyboard.down(k);
      await page.waitForFunction(d=>player.moving&&player.dir===d,d);
      await page.keyboard.up(k);
    }
    await page.evaluate(()=>moveTo(16.35,30.55,chests.find(x=>x.id==='trail')));
    await page.waitForFunction(()=>panelType==='loot');
    await button('Take all that fits').tap();
    assert.ok(await page.evaluate(()=>state.bag.timber>=2&&state.carriedGold>0));
    await page.evaluate(()=>moveTo(8,32));
    await page.waitForFunction(()=>!state.outing&&state.stash.timber>=2);
    assert.ok(await page.evaluate(()=>state.gold>212&&state.stash.copper===1));
    console.log('PASS movement, day loot, auto-store');
    await page.evaluate(()=>openBuild());
    await button('Place Carpenter’s bench').tap();await button('Place here').tap();
    assert.ok(await page.evaluate(()=>hasBuild('workbench')));
    let drag=await page.evaluate(()=>{
      beginArrange();cam.x=player.x;cam.y=player.y;
      let q=state.buildings.find(b=>b.type==='workbench'),a=screen(q.x,q.y);
      let dest=firstFree('workbench'),b=screen(dest.x,dest.y),rect=canvas.getBoundingClientRect();
      const project=(p,offset)=>({x:rect.left+p.x*rect.width/canvas.width,y:rect.top+(p.y-offset)*rect.height/canvas.height});
      return {a:project(a,8),b:project(b,0),dest}
    });
    await page.mouse.move(drag.a.x,drag.a.y);await page.mouse.down();
    await page.mouse.move(drag.b.x,drag.b.y,{steps:8});await page.mouse.up();
    assert.deepEqual(await page.evaluate(()=>{let {x,y}=state.buildings.find(b=>b.type==='workbench');return {x,y}}),drag.dest);
    await button('Done').tap();
    await page.evaluate(()=>openMerchant());await button(/Sell all valuables/).tap();
    assert.ok(await page.evaluate(()=>!state.stash.copper&&!state.stash.jade));
    await page.evaluate(()=>{closePanel();openFire()});await button('Wait until nightfall').tap();
    assert.ok(await page.evaluate(()=>state.night&&state.day===5&&chests.some(c=>c.id==='moon')));
    console.log('PASS placement, relocation, trade, night expedition');
    // Seed the late expedition encounter, preserving production combat rules.
    await page.evaluate(()=>{
      player.x=17.2;player.y=28.1;state.outing=true;
      let e=enemies.find(e=>e.id==='b1');e.x=18;e.y=28.1;e.hp=35;
      player.cool=0;player.stamina=100;attack(e)
    });
    await page.waitForFunction(()=>player.cool===0);await page.keyboard.press('j');
    await page.waitForFunction(()=>enemies.find(e=>e.id==='b1').hp===0);
    assert.ok(await page.evaluate(()=>drops.some(d=>d.id.startsWith('drop-b1'))));
    await page.evaluate(()=>{
      player.x=35.7;player.y=11.2;state.outing=true;state.stash.widow=1;
      state.weapon='widow';player.hp=maxHP();player.stamina=100;
      let g=enemies.find(e=>e.id==='guardian');g.x=35.7;g.y=12.3;g.hp=45;
      player.cool=0;attack(g);openLoot(chests.find(c=>c.id==='shrine'))
    });
    assert.ok(await page.evaluate(()=>state.hasKey));
    await button('Take all that fits').tap();
    assert.equal(await page.evaluate(()=>state.bag.relic),1);
    await page.evaluate(()=>{player.x=8.4;player.y=32.2;securedReturn();state.gold=500;state.stash.stone=10;state.stash.timber=10;openBuild()});
    await button('Place Relic pedestal').tap();await button('Place here').tap();
    await page.reload();await page.waitForFunction(()=>!paused&&state.complete);
    assert.ok(await page.evaluate(()=>hasBuild('trophy')&&hasBuild('workbench')&&state.night&&state.weapon==='widow'&&state.armor==='coat'));
    assert.equal(await page.evaluate(()=>localStorage.getItem(LEGACY_SAVE)),oldData);
    console.log('PASS bandit, guardian, coffer, pedestal, chapter completion and v9 reload');
    await page.goto(old);
    assert.ok(await page.evaluate(()=>state.version===1&&state.gold===212&&!state.complete&&!hasBuild('trophy')&&state.weapon==='ironblade'));
    await page.evaluate(()=>localStorage.setItem('tenkaPhysical_v4','{malformed'));
    await page.goto(next);
    assert.ok(await page.evaluate(()=>{save();return saveReadError&&localStorage.getItem(SAVE)==='{malformed'}));
    assert.deepEqual(errors,[]);
    console.log('PASS v6 rollback, corrupt v9 save excluded from autosave');
  }finally{await browser?.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
