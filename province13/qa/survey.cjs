/* Estate placement. Staged material balance, actual pointer strokes, payment and spatial checks. */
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
 const snap=async name=>{if(process.env.TENKA_QA_DIR)await page.screenshot({path:path.join(process.env.TENKA_QA_DIR,'survey-'+name+'.png'),scale:'css'})};
 const hit=s=>tap('#panelBody button:has-text("'+s+'")');
 const point=q=>run(q=>{let p=screen(q.x,q.y),r=canvas.getBoundingClientRect();return [p.x*r.width/canvas.width,p.y*r.height/canvas.height]},q);
 const click=async q=>page.touchscreen.tap(...await point(q));
 const stroke=async(u,v)=>{
    await page.mouse.move(...await point(u));await page.mouse.down();await page.mouse.move(...await point(v),{steps:5});await page.mouse.up();
    return page.locator('#svMessage').innerText()
 };
 const cost=()=>run(()=>Town.here().store.timber);
 const start=(t)=>run(t=>Town.place(t),t);
 const counts=()=>run(()=>state.buildings.map(b=>b.type).sort());
 await run(()=>{state.gold=70;addItem(state.bag,'timber',2);addItem(state.bag,'stone',2);Town.intro()});
 await hit('Choose site');
 const playerPos=await run(()=>({x:player.x,y:player.y}));
 await click(playerPos);assert.equal(await page.locator('#svDo').isDisabled(),true);
 await tap('#svCancel');assert.equal(await run(()=>held('timber')),2);
 await hit('Choose site');await tap('#svDo');
 const hub=await run(()=>{const h=Town.here();Object.assign(h.store,{timber:15,stone:10,cloth:3});return h});
 console.log('Hub',hub.x,hub.y);
 await start('fence13');
 const line=async(type,n)=>{for(let i=-5;i<5;i++)for(let j=-5;j<4;j++){
    const a={x:hub.x+i,y:hub.y+j},b={x:a.x+n-1,y:a.y};
    if(await run(([a,b])=>{for(let x=a.x;x<=b.x;x++){
     const tile=tileAt(x,a.y);if(tile?.block||tile?.owned||!walkable(x,a.y)||state.buildings.some(q=>Math.hypot(q.x-x,q.y-a.y)<1)||Math.hypot(x-player.x,a.y-player.y)<1.3||Visitors.fixed(x,a.y)||fieldNodes.some(q=>Math.hypot(q.x-x,q.y-a.y)<1))return false
    }return true},[a,b])){
     let txt=await stroke(a,b);
     if(!await page.locator('#svDo').isDisabled()&&await page.locator('#svDo').innerText()==='Lay '+n){
      console.log(type,txt,a,b);await snap(type);await tap('#svDo');if(!await run(()=>Survey.active()))return [a,b]
     }
    }
   }throw Error(type+' could not find a legal stroke')};
 const [left,right]=await line('wall',4);assert.equal(await cost(),14);
 assert.equal((await counts()).filter(t=>t==='fence13').length,4);
 const gate={x:left.x+1,y:left.y};
 assert.ok(!await run(q=>walkable(q.x,q.y),gate));
 await start('gate13');await click(gate);await tap('#svDo');assert.ok(await run(q=>walkable(q.x,q.y),gate));assert.equal(await cost(),13);
 await start('path13');const [pathStart]=await line('path',3);
 assert.equal(await cost(),13);assert.equal((await counts()).filter(t=>t==='path13').length,3);
 await start('edit');await click(pathStart);await tap('#svDo');await hit('Dismantle');await hit('Dismantle');assert.equal((await counts()).filter(t=>t==='path13').length,2);
 await start('edit');await click(right);await tap('#svDo');await hit('Relocate');await tap('#svTurn');await tap('#svDo');assert.equal(await cost(),13);
 await start('edit');await tap('#svZoom');await tap('#svPan');await stroke(hub,left);await tap('#svCancel');
 const before=await counts();await run(()=>save());await page.reload();await tap('#beginBtn');await page.waitForFunction(()=>booted&&!paused);assert.deepEqual(await counts(),before);
 assert.ok(await run(q=>walkable(q.x,q.y),gate));assert.equal(await cost(),13);
 assert.deepEqual(errors,[]);console.log('PASS placement, rejection, wall, gate, road, editing, rotation, payment, reloading')
})().catch(async e=>{console.error(e.stack);if(page)console.log(await page.evaluate(()=>[$('panelTitle').innerText,$('svMessage')?.innerText]).catch(()=>''));process.exitCode=1}).finally(async()=>{await browser?.close();host.close()})
