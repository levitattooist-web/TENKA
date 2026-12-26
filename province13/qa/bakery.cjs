/* Fresh game. Travel accelerated through update(). No inventory, money, position or time injections. */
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
 const snap=async name=>{if(process.env.TENKA_QA_DIR)await page.screenshot({path:path.join(process.env.TENKA_QA_DIR,'dialogue-'+name+'.jpg'),scale:'css',quality:88})};
 const choose=async id=>{await tap('[data-v="'+id+'"]')};
 const report=()=>run(()=>({pos:[player.x,player.y],quests:state.people13.tasks,end:state.people13.end,gold:state.gold,plans:held('plans'),mechanism:held('mechanism'),bread:held('bread'),gifts:state.people13.gifts,battle:!!state.skirmish}));
 const travel=(x,y)=>run(([x,y])=>{
   const route=pathfind(player,{x,y});if(!route.length&&Math.hypot(player.x-x,player.y-y)>1)throw Error('No path '+[x,y]);
   moveTo(x,y);
   for(let i=0;i<1600&&waypoints.length;i++)update(1/60);
   if(dist(player,{x,y})>1.3)throw Error('Travel failed '+[player.x,player.y])
 },[x,y]);
 const speak=async(id,real=true)=>{
    if(real){
      const pos=await run(id=>{
        const q=Visitors.targets().find(a=>a.id===id);
        if(!q)throw Error('No '+id+' among '+Visitors.targets().map(a=>a.id));
        cam.x=player.x;cam.y=player.y;cameraLift=heightAt(player.x,player.y);
        const p=screen(q.x,q.y),r=canvas.getBoundingClientRect();
        return [p.x*r.width/canvas.width+r.x,(p.y-15)*r.height/canvas.height+r.y]
      },id);
      await page.touchscreen.tap(...pos)
    }else await run(id=>{const q=Visitors.targets().find(a=>a.id===id);if(!q)throw Error('No staged '+id);approach(q)},id);
    const t=await run(()=>{for(let i=0;i<1400&&!panelOpen&&(waypoints.length||pending);i++)update(1/60);return [panelType,$('panelTitle').innerText,$('panelBody').innerText.slice(0,55)]});
    console.log(id,t);assert.equal(t[0],'visitors');
 };
 const load=async()=>{await run(()=>save());await page.reload();await tap('#beginBtn');await page.waitForFunction(()=>booted&&!paused)};
 assert.equal((await report()).gold,0);
 await speak('sen');await snap('sen');await choose('why');await choose('back');await choose('promise');await choose('track');
 assert.equal(await run(()=>RuinAtlas.destination().name),'Aki');
 await travel(550.5,576.5);await speak('aki');await snap('aki');await choose('truth');await choose('track');
 await load();assert.equal((await report()).quests.sen,'speech');
 await speak('sen');await choose('speech');await snap('wake');
 const end=await report();assert.equal(end.gold,25);assert.equal(end.plans,1);assert.equal(end.bread,2);
 await choose('hire');await choose('leave');
 const ledger=(k,id)=>tap('[data-ledger="'+k+'"]'+(id?'[data-choice="'+id+'"]':''));
 const building=t=>run(t=>state.buildings.find(b=>b.type===t),t);
 const hit=name=>tap('#panelBody button:has-text("'+name+'")');
 await travel(562.5,579.5);
 await tap('#buildBtn');await tap('#town-start');await hit('Track timber cart');
 const cart=await run(()=>RuinAtlas.destination());
 await travel(cart.x,cart.y);
 await run(()=>interact(chests.find(c=>c.id==='cart')));
 await hit('Take all that fits');
 console.log('Stock',await run(()=>state.bag));
 await run(()=>closePanel());
 await travel(567.5,586.5);
 await tap('#buildBtn');await tap('[aria-label="Pitch canvas tent"]');await tap('#fieldConfirm');
 await run(()=>closePanel());assert.ok(await building('tent'));
 await tap('#buildBtn');await tap('#town-start');
 await page.locator('#estate-name').fill('Mulberry');
 const build=async t=>{
   await page.waitForTimeout(130);
   const txt=await page.locator('#svMessage').innerText();console.log(t,txt);
   if(t==='mill13'||t==='hearth13')await snap(t);
   assert.ok(!await page.locator('#svDo').isDisabled(),txt);
   await tap('#svDo');
   let b=await building(t);if(!b)throw Error('Could not build '+t+' '+await page.locator('#svMessage').innerText());
   console.log('Site',b.id,b.x,b.y)
 };
 await hit('Choose site');await build('hearth13');
 let hub=await building('hearth13');assert.equal(hub.name,'Mulberry');
 await snap('newhome');
 await hit('Order supplies');await tap('button[onclick*="stone"]');await hit('Build');
 for(const t of ['wheat13','mill13','oven13','market13']){
   await tap('[data-plan="'+t+'"]');if(t==='oven13')await tap('#svTurn');await build(t)
 }
 await snap('plans');await hit('Hearth');await snap('home');
 const oldGold=await run(()=>state.gold);
 for(const t of ['wheat13','mill13','oven13','market13']){
  const b=await building(t);await ledger('station',b.id);await ledger('run');if(t==='market13')await snap('sale')
 }
 assert.ok(await run(()=>state.gold)>oldGold);
 await run(()=>openJournal());await hit('Invite Sen');await choose('home0');await choose('leave');
 await run(()=>Industry.open(Town.here().id));
 await ledger('hands');await snap('hands');
 await ledger('bread');await ledger('feed');
 const cash=await run(()=>state.gold);
 await run(()=>{
   closePanel();const b=state.buildings.find(b=>b.type==='tent');
   approach({...b,kind:'building'});for(let i=0;i<400&&!panelOpen&&(pending||waypoints.length);i++)update(1/60)
 });
 await hit('Until dawn');
 await run(()=>Industry.open(Town.here().id));await ledger('hands');await ledger('wait','8');await snap('shift');
 if(await run(()=>state.gold)<=cash)await ledger('wait','2');
 console.log('Net',await run(()=>state.gold)-cash);
 assert.ok(await run(()=>state.gold)>cash);
 await ledger('finances');await snap('profit');
 console.log('Sen',await run(()=>Industry.people(Town.here())));
 await run(()=>closePanel());await page.waitForTimeout(2800);await snap('estate');
 await load();assert.equal(await run(()=>Town.here().name),'Mulberry');
 assert.ok(await run(()=>Industry.people(Town.here())[0].jobs)>0);
 assert.deepEqual(errors,[]);console.log('PASS bakery from zero')
})().catch(async e=>{console.error(e.stack);if(page){console.log(await page.evaluate(()=>[$('panelBody')?.innerText.slice(0,530),$('svMessage')?.innerText]).catch(()=>''));await page.screenshot({path:'/tmp/bakery-fail.jpg',scale:'css'})}process.exitCode=1}).finally(async()=>{await browser?.close();host.close()})
