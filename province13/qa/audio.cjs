/* Real-time audio and touch test. Stage a camp on the bridge and a trip to the mine. */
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
 await page.addInitScript(()=>{
  window.peak=0;
  const orig=AudioContext.prototype.createDynamicsCompressor;
  AudioContext.prototype.createDynamicsCompressor=function(){
    const out=orig.call(this),meter=this.createAnalyser();out.connect(meter);
    const scratch=new Float32Array(meter.fftSize);
    setInterval(()=>{meter.getFloatTimeDomainData(scratch);for(const sample of scratch)window.peak=Math.max(window.peak,Math.abs(sample))},35);
    return out
  }
 });
 await page.goto('http://127.0.0.1:'+host.address().port+'/province.html',{timeout:30000});

 await page.evaluate(()=>{localStorage.setItem('tenka.living.11.sentinel','unchanged');$('seedBox').value='22042'});
 await tap('#beginBtn');await tap('#setOut');await page.waitForFunction(()=>!paused);
 const run=(func,arg)=>page.evaluate(func,arg);
 const stats=()=>run(()=>Soundscape.diagnostics());
 const cue=id=>page.waitForFunction(k=>Soundscape.diagnostics().playing===k,id);
 await page.waitForFunction(()=>Soundscape.diagnostics().ready.includes("foley"));
 console.log('engine',await stats());
 await run(()=>moveTo(568.5,580.5));
 await page.waitForFunction(()=>Object.keys(Soundscape.diagnostics().history).some(h=>/^(soil|grass)\d/.test(h)));
 await cue('foothills');
 console.log('walk',await stats(),await run(()=>window.peak));
 assert.ok(await run(()=>window.peak)>.0005);
 await tap('[onclick="openJournal()"]:visible');
 await tap('[onclick="Soundscape.settings()"]');
 const music=page.locator('input[aria-label="Music"]');
 await music.fill('35');
 assert.equal((await stats()).volume.music,35);
 for(const k of ['foothills','home','warning','duel','buried','hamlet','embers']){
  await tap('[data-score="'+k+'"]');await cue(k);
  assert.equal(await page.locator('button.playing').getAttribute('data-score'),k)
 }
 if(process.env.TENKA_QA_DIR)await page.screenshot({path:path.join(process.env.TENKA_QA_DIR,'audio.png'),scale:'css'});
 await tap('[onclick="Soundscape.stopMusic()"]');assert.equal(await page.locator('button.playing').count(),0);
 await run(()=>closePanel());
 await tap('#soundBtn');assert.equal(await run(()=>soundOn),false);assert.deepEqual((await stats()).beds,[]);
 await tap('#soundBtn');assert.equal(await run(()=>soundOn),true);
 await run(()=>{
    finishMovement();player.x=cam.x=589.5;player.y=cam.y=580.5;streamHere(player,true);
    state.buildings.push({type:'fire',x:588.5,y:580.5,id:'qa-fire'});state.weather='rain';Soundscape.sync();Soundscape.foot(player)
 });
 console.log('on bridge',await run(()=>Soundscape.surface(player)),await stats());
 await page.waitForFunction(()=>['river','rain','fire'].every(t=>Soundscape.diagnostics().beds.includes(t)));
 assert.equal(await run(()=>Soundscape.surface(player)),'wood');
 await run(()=>{sfx('parry',player);sfx('impact',player);sfx('armour',player);sfx('door');sfx('homecoming')});
 await cue('home');
 for(const k of ['parry','impact','armour','door'])assert.ok((await stats()).history[k]);
 const travel=id=>run(id=>{
   const q=RuinLand.portals.find(q=>q.id===id);
   player.x=cam.x=q.x;player.y=cam.y=q.y;streamHere(player,true);traverseAdit(q)
 },id);
 await travel('in-shaft');await page.waitForFunction(()=>Soundscape.diagnostics().beds.includes('adit'));await cue('buried');
 assert.match(await run(()=>Soundscape.surface(player)),/gravel|stone/);
 await travel('out-shaft');assert.ok(await run(()=>!state.ruin.cave));
 const result=await stats();
 console.log('end',result,'peak',await run(()=>window.peak));
 assert.deepEqual(result.issues,[]);assert.ok(await run(()=>window.peak)<1);
 await run(()=>save());await page.reload();await tap('#beginBtn');
 assert.equal((await stats()).volume.music,35);
 console.log('PASS · audio, ambient layers, footsteps, bridge, cave, mix persistence');assert.deepEqual(errors,[]);
 })().catch(async e=>{console.error(e.stack);if(page)console.error(await page.evaluate(()=>Soundscape.diagnostics()).catch(()=>null));process.exitCode=1}).finally(async()=>{await browser?.close();host.close()})
