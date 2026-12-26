/* Sen’s funeral uses the actual opening. Other locations, worker beds and carry limits are staged fixtures. */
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
 const stage=(x,y)=>run(([x,y])=>{
    finishMovement();player.x=cam.x=x;player.y=cam.y=y;streamHere(player,true);
    cameraLift=heightAt(x,y);reveal(true)
 },[x,y]);
 if(process.env.VAULTS){
   const anchors=await run(()=>{Visitors.track('cart');return state.ruin.anchors13});
   const loot=async id=>{
     await run(id=>{const q=chests.find(c=>c.id===id);if(!q||!canTouch(q))throw Error('Missing or out of reach '+id);interact(q)},id);
     await snap(id);await tap('button:has-text("Take all that fits")')
   };
   await travel(anchors.cart.x,anchors.cart.y);
   await loot('cart');
   assert.deepEqual(await run(()=>[held('timber'),held('stone'),held('cloth')]),[4,2,1]);
   await run(()=>{state.pack='largepack';addItem(state.bag,'lantern',1);addItem(state.bag,'cedarbow',1);addItem(state.bag,'arrow',8);state.weapon='cedarbow'});
   for(const [id,label] of [['millrace','sluice-altar'],['queue','counterweight']]){
     const loc=anchors[id];await stage(loc.x,loc.y);
     await run(id=>{frontierStep();interact(RuinLand.portals.find(q=>q.id==='in-'+id))},id);
     assert.equal(await run(()=>state.ruin.cave),id);
     const [exit,go]=await run(([id,label])=>{
       const a=RuinLand.portals.find(q=>q.id==='out-'+id),q=chests.find(o=>o.id===label);
       if(id==='queue'&&!enemies.some(q=>q.id==='ticket-holder'&&q.hp>0))throw Error('Missing archer');
       return [a,q]
     },[id,label]);
     if(id==='queue'){
       await run(()=>{const e=enemies.find(q=>q.id==='ticket-holder');moveTo(e.x,e.y);for(let i=0;i<1800&&!state.skirmish;i++)update(1/60);if(!state.skirmish)throw Error('Archer did not engage')});
       await snap('ticket-holder');
       const result=await run(()=>{
         for(let i=0;i<1800&&state.skirmish;i++){
           const s=state.skirmish;
           if(!s.enemy&&!s.walk&&i%18===0)RuinTactics.key(s.ap<3?'enter':'j');
           update(1/60)
         }
         return {arrows:held('arrow'),hp:player.hp,kills:state.stats.kills,engaged:!!state.skirmish}
       });
       console.log(result);assert.ok(!result.engaged&&result.kills===1&&result.arrows<8)
     }
     await travel(go.x,go.y);await snap(id);await loot(label);await load();
     assert.ok(await run(label=>chests.find(q=>q.id===label).items.length===0,label));
     assert.equal(await run(()=>state.ruin.cave),id);
     await travel(exit.x,exit.y);await run(id=>interact(RuinLand.portals.find(q=>q.id==='out-'+id)),id);
     assert.equal(await run(()=>state.ruin.cave),null);assert.ok(await run(()=>walkable(player.x,player.y)))
   }
   await stage(anchors.cart.x,anchors.cart.y);assert.equal(await run(()=>chests.find(q=>q.id==='cart').items.length),0);
   assert.equal((await report()).mechanism,1);assert.equal((await report()).plans,1);
   assert.deepEqual(errors,[]);console.log('PASS • builder cart, return trips through both vaults, bow combat, loot and cave saves. Entrances staged and pack, bow, light supplied.');return
 }
 assert.equal((await report()).gold,0);
 await speak('sen');await snap('sen');await choose('why');await choose('back');await choose('promise');await choose('track');
 assert.equal(await run(()=>RuinAtlas.destination().name),'Aki');
 await travel(550.5,576.5);await speak('aki');await snap('aki');await choose('truth');await choose('track');
 await load();assert.equal((await report()).quests.sen,'speech');
 await speak('sen');await choose('speech');await snap('wake');
 const end=await report();assert.equal(end.gold,25);assert.equal(end.plans,1);assert.equal(end.bread,2);
 await choose('hire');await choose('leave');
 await speak('sen');await choose('leave');assert.equal((await report()).gold,25);
 await speak('aki');await choose('field');await choose('track');await travel(556.5,582.5);await speak('straw');
 await snap('straw');await choose('track');await travel(550.5,576.5);await speak('aki');await choose('tenant');await choose('rumour');await choose('track');
 assert.equal(await run(()=>RuinAtlas.destination().name),'The Sleeping River');
 assert.equal(await run(()=>held('wheat')),8);
 await speak('nao');await choose('file');await choose('track');await travel(580.5,579.5);await speak('stone');await choose('track');
 await travel(553.5,576.5);await speak('nao');await choose('married');await choose('rumour');await choose('track');
 assert.equal(await run(()=>RuinAtlas.destination().name),'Office of Lost Hours');
 assert.equal(await run(()=>held('mechanism')),1);
 await run(()=>{state.buildings.push({id:'testhome',x:564.5,y:584.5,type:'hearth13',name:'Mourners’ Hollow',level:1,store:{}},{id:'testtent',x:565.5,y:586.5,type:'tent',level:1,store:{}});Industry.init();openJournal()});
 await tap('button:has-text("Invite Sen")');await choose('home0');
 assert.ok(await run(()=>Industry.hasResident('sen')&&!Visitors.targets().some(q=>q.id==='sen')));
 await choose('leave');await run(()=>openJournal());await tap('button:has-text("Invite Aki")');await choose('home0');
 assert.ok(!(await run(()=>Industry.hasResident('aki'))));await choose('leave');
 const temple=await run(()=>RuinLand.sites.find(q=>q.id==='lantern'));
 await stage(temple.x+2,temple.y+2);await speak('jinen');await choose('pray');await choose('track');
 const shaft=await run(()=>RuinLand.portals.find(q=>q.id==='in-shaft'));await stage(shaft.x,shaft.y);
 await run(()=>traverseAdit(RuinLand.portals.find(q=>q.id==='in-shaft')));
 await stage(62.5,24.5);await speak('wheel',false);await choose('track');
 await stage(54.5,34.5);await run(()=>traverseAdit(RuinLand.portals.find(q=>q.id==='out-shaft')));
 await stage(temple.x+2,temple.y+2);await speak('jinen');await choose('hymn');await choose('leave');
 const after=await report();console.log('ledger',after);assert.equal(Object.keys(after.end).length,4);assert.equal(after.mechanism,2);
 await load();assert.ok(await run(()=>Industry.hasResident('sen')));assert.deepEqual((await report()).end,after.end);
 // Check each seeded letter. Stage an overweight bag, collect the balance
 // from the Journal, then visit again to rule out duplication.
 const letters=await run(()=>Object.entries(state.people13.anchors).filter(([id])=>id.startsWith('letter')));
 assert.equal(letters.length,5);
 await run(()=>addItem(state.bag,'stone',25));
 for(const [id,[x,y]] of letters){
   await stage(x,y);await speak(id,false);await choose('leave');
   assert.ok(await run(id=>state.people13.found[id]&&!Visitors.targets().some(q=>q.id===id),id))
 }
 assert.equal(Object.keys((await report()).gifts).length,5);
 await run(()=>{addItem(state.bag,'stone',-25);state.pack='largepack';openJournal()});
 for(let n=0;n<5;n++)await tap('button:has-text("Collect ·")');
 assert.deepEqual((await report()).gifts,{});
 await load();assert.equal(await run(()=>Object.keys(state.people13.found).length),5);
 // Different order. Aki employed before the funeral triggers a standalone gong.
 await run(()=>{
   const h=Town.hubs()[0];
   h.ward.people[0].id='aki';h.ward.people[0].name='Aki';
   delete state.people13.end.sen;Visitors.init()
 });
 await stage(563.5,578.5);await speak('sen');await choose('promise');await choose('track');
 await stage(549.5,578.5);await speak('gong',false);await choose('fib');await choose('track');
 await speak('sen');await choose('mercy');await choose('leave');
 assert.equal((await report()).end.sen,'mercy');assert.equal(await run(()=>held('flour')),3);
 assert.deepEqual(errors,[]);console.log('PASS • four errands, dialogue, card art, tracking, saved choices, hiring and capacity');
})().catch(async e=>{console.error(e.stack);if(page)console.log(await page.evaluate(()=>$('panelBody')?.innerText.slice(0,530)).catch(()=>''));process.exitCode=1}).finally(async()=>{await browser?.close();host.close()})
