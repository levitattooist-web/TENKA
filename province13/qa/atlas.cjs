// From the repository root with Playwright installed. Browser saves are disposable.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const root=process.cwd(),dir=process.env.TENKA_QA_DIR;
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('.css')?'text/css':file.endsWith('.mp3')?'audio/mpeg':file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':file.endsWith('.webp')?'image/webp':'application/octet-stream');
 fs.createReadStream(file).pipe(res)
});
let browser,p;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const exe=process.env.CHROMIUM_PATH||path.join(root,'chromium-tmp/chromium');
 browser=await chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe,env:{...process.env,LD_LIBRARY_PATH:path.dirname(exe)}}:{})});
 p=await browser.newPage({viewport:{width:1194,height:834},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 p.setDefaultTimeout(8000);
 await p.goto('http://127.0.0.1:'+server.address().port+'/province.html');
 const tap=s=>p.locator(s).first().tap(),val=f=>p.evaluate(f),snap=async name=>{if(dir)await p.screenshot({path:path.join(dir,name+'.png'),scale:'css'})};
 if(!await p.locator('#seedBox').isVisible())await tap('#addBook summary');
 await p.fill('#seedBox','4217');await tap('#beginBtn');await tap('#setOut');
 await p.waitForFunction(()=>booted&&!paused);
 const base=await val(()=>({seen:Object.keys(state.seen).length,n:RuinLand.sites.length,chunks:RuinLand.stats.built}));
 assert.ok(base.seen>40&&base.seen<450);
 await tap('.mini');
 assert.ok(await p.locator('#bigMap').isVisible());
 assert.ok(await p.locator('[data-site]').count()<base.n/3);
 assert.equal(await p.locator('[data-site="scout"]').count(),1);
 assert.equal(await p.locator('[data-site="works"]').count(),1);
 assert.equal(await p.locator('[data-site="shaft"]').count(),0);
 await snap('Atlas');
 const fingerprint=()=>val(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
   const m=$('bigMap'),bytes=m.getContext('2d').getImageData(0,0,m.width,m.height).data;
   let sum=0;for(let i=0;i<bytes.length;i+=500)sum+=bytes[i];r(sum)
 }))));
 const before=await fingerprint();await tap('#zoomIn');
 const after=await fingerprint();assert.notEqual(after,before,'Zoom should change the map');
 const box=await p.locator('#bigMap').boundingBox();
 await p.mouse.move(box.x+120,box.y+155);await p.mouse.down();await p.mouse.move(box.x+168,box.y+110,{steps:5});await p.mouse.up();
 assert.notEqual(await fingerprint(),after,'Dragging pans the atlas');
 await tap('#raKnown');await tap('#zoomReset');
 await tap('#raPin');await p.touchscreen.tap(box.x+box.width/2+42,box.y+box.height/2);
 await p.fill('#raText','The <fallen> gate');await tap('#raNote button');
 assert.equal(await p.locator('#raFocus h3').innerText(),'The <fallen> gate');
 await tap('[data-atlas-tab="places"]');await tap('[data-site="works"]');await tap('#raTrack');
 const track=await val(()=>[RuinAtlas.bearing(),Object.keys(state.seen).length,RuinLand.stats.built]);
 assert.match(track[0],/Broken Weir/);assert.equal(track[1],base.seen);assert.equal(track[2],base.chunks);
 await tap('.mini');await tap('[data-atlas-tab="nearby"]');
 await p.locator('.ra-place button').filter({hasText:'Gather stone'}).first().tap();await tap('#raWalk');
 await p.waitForFunction(()=>held('stone')>0);
 await p.reload();await tap('#beginBtn');await p.waitForFunction(()=>booted&&!paused);
 assert.equal(await val(()=>state.marks.length),1);
 assert.equal(await val(()=>state.atlas.destination.id),'works');
 assert.ok(await val(()=>held('stone')>0));
 assert.ok(!await val(()=>fieldTargets().some(q=>q.x===564.5&&q.y===581.5&&q.good==='stone')));
 await tap('.mini');await tap('[data-atlas-tab="camp"]');await tap('.ra-place button');await tap('[aria-label="Remove pin"]');
 assert.equal(await val(()=>state.marks.length),0);
 // Isolate chart reading and cave navigation. Stage the character at the entrance.
 const chart=await val(()=>{
   closePanel();const n=state.ruin.rumours.length,seen=Object.keys(state.seen).length;
   const leads=readChart();return [leads,state.ruin.rumours.length-n,Object.keys(state.seen).length-seen]
 });
 assert.deepEqual(chart,[3,3,0]);
 await val(()=>{
   const q=RuinLand.portals.find(q=>q.id==='in-shaft');
   player.x=cam.x=q.x;player.y=cam.y=q.y;streamHere(player,true);reveal(true);interact(q)
 });
 await p.waitForFunction(()=>!!state.ruin.cave);
 await tap('.mini');assert.equal(await p.locator('[data-site="works"]').count(),0);
 assert.equal(await p.locator('#raFocus h3').innerText(),'Way out');
 await snap('Underground-atlas');await tap('#raWalk');await p.waitForFunction(()=>!state.ruin.cave);
 assert.equal(await val(()=>RuinAtlas.destination().id),'works');
 assert.deepEqual(errors,[]);
 console.log('PASS · touch zoom, pan, world fog, map navigation, pin and bearing persistence, gathering, chart reading, underground map and exit',JSON.stringify({base,track,chart}));
})().catch(async err=>{
 if(p)try{console.error((await p.locator('body').innerText()).slice(0,1000))}catch{}
 console.error(err);process.exitCode=1
}).finally(async()=>{if(browser)await browser.close();server.close()});
