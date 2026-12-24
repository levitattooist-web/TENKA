// Run from project root with Playwright. CHROMIUM_PATH can override the bundled executable.
const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=process.cwd(),bin=path.join(root,'chromium-tmp'),dir=process.env.TENKA_QA_DIR;
const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',file.endsWith('.webp')?'image/webp':file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');
  fs.createReadStream(file).pipe(res)
});
let browser;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const executable=process.env.CHROMIUM_PATH||path.join(bin,'chromium');
 browser=await chromium.launch({headless:true,...(fs.existsSync(executable)?{executablePath:executable,env:{...process.env,LD_LIBRARY_PATH:bin}}:{})});
 const p=await browser.newPage({viewport:{width:1194,height:834},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 p.setDefaultTimeout(10000);await p.goto('http://127.0.0.1:'+server.address().port+'/frontier.html');
 const tap=s=>p.locator(s).first().tap(),val=f=>p.evaluate(f);
 const snap=async s=>{if(dir)await p.screenshot({path:path.join(dir,s+'.png'),scale:'css'})};
 await tap('#beginBtn');const old=await val(()=>{save();return [SAVE,localStorage[SAVE]]});
 assert.equal(JSON.parse(old[1]).version,10);
 await p.goto('http://127.0.0.1:'+server.address().port+'/living.html');
 old[1]=await p.evaluate(k=>localStorage[k],old[0]); // after v10's pagehide autosave
 await tap('#beginBtn');assert.equal(await val(()=>state.version),11);assert.notEqual(await val(()=>SAVE),old[0]);
 assert.equal(await p.evaluate(k=>localStorage[k],old[0]),old[1]);
 await val(()=>changeBook());await tap('[onclick="newJourney()"]');
 await tap('[data-role="2"]');await tap('#pick-strong');
 assert.equal(await val(()=>$('setOut').disabled&&$('pick-weak').disabled),true);
 await tap('#pick-hungry');await snap('Origins');await tap('#setOut');
 assert.deepEqual(await val(()=>[rankOf('carpentry'),cap(),state.gold,state.buildings.length,state.traits,readBooks().length]),[2,31,0,0,['strong','hungry'],3]);
 await val(()=>openMap());await tap('#zoomIn');assert.equal(await val(()=>$('zoomReset').textContent),'1.4×');
 const box=await p.locator('#bigMap').boundingBox();
 await p.mouse.move(box.x+120,box.y+155);await p.mouse.down();await p.mouse.move(box.x+162,box.y+110,{steps:4});await p.mouse.up();
 await tap('#zoomReset');await val(()=>FrontierAtlas.sheet('province'));await tap('#zoomIn');await snap('Atlas');
 await val(()=>{closePanel();openInventory();characterSheet()});await snap('Skills');
 const result=await val(()=>{
   closePanel();paused=true;
   for(const id of ['kilnseal','tusk','woodbook','hatchet'])if(!itemIcon(id).startsWith('data:image/'))throw Error('missing icon '+id);
   let a=state.wildlife[0];Object.assign(player,{x:a.x+1,y:a.y});
   const start={x:a.x,y:a.y};
   for(let j=0;j<80;j++)faunaTick(1/60);
   const fled=dist(a,start);
   recordDistrict();loadDistrict(18);let b=allFoes.find(e=>e.type==='boar');
   let clear=[1,-1].map(i=>({x:b.x+i*1.5,y:b.y})).find(q=>clearFootpath(b,q));
   if(!clear)throw Error('Need a clear encounter fixture');
   Object.assign(player,clear);b.aggro=true;b.cool=0;
   let charged=false;for(let i=0;i<90;i++){enemyUpdate(1/60);charged||=!!b.rush}
   let wounded=state.wounds;state.bag.cloth=1;dressCut();closePanel();hitEnemy(b,50);
   save();return [fled,charged,wounded,state.wounds,state.stains.length,!!drops.find(q=>q.items.some(i=>i.id==='tusk')),state.region]
 });
 console.log('Flee distance, rush, wound, treated, marks, tusk, district',result);
 assert.ok(result[0]>.4&&result[1]&&result[2]&&!result[3]&&result[4]>=2&&result[5]);
 await p.reload();await tap('#beginBtn');
 assert.deepEqual(await val(()=>[state.region,state.stains.length,allFoes.find(e=>e.type==='boar').hp,state.traits]),[18,result[4],0,['strong','hungry']]);
 assert.equal(await p.evaluate(k=>localStorage[k],old[0]),old[1]);
 assert.deepEqual(errors,[]);console.log('PASS migration, separate slots, allocation, survey zoom, fauna, charge, wounds, blood and loot');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.close()})
