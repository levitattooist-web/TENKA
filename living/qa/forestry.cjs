const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=process.cwd();
const httpd=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('.webp')?'image/webp':file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');
 fs.createReadStream(file).pipe(res)
});
let browser,p;
(async()=>{
 await new Promise(r=>httpd.listen(0,'127.0.0.1',r));
 const exe=process.env.CHROMIUM_PATH||path.join(root,'chromium-tmp','chromium');
 browser=await chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe,env:{...process.env,LD_LIBRARY_PATH:path.dirname(exe)}}:{})});
 p=await browser.newPage({viewport:{width:1194,height:834},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 p.setDefaultTimeout(4800);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.goto('http://127.0.0.1:'+httpd.address().port+'/living.html');
 const tap=s=>p.locator(s).first().tap();
 // Node + Playwright, run from project root. One mobile-sized page and disposable save.
 const resume=async()=>{await p.reload();await tap('#beginBtn');await p.waitForFunction(()=>booted&&!paused)};
 const snap=async label=>{if(process.env.TENKA_QA_DIR)await p.screenshot({path:path.join(process.env.TENKA_QA_DIR,'woods-'+label+'.png'),scale:'css'})};
 await tap('#beginBtn');await tap('#setOut');await p.waitForFunction(()=>booted&&!paused);
 const initial=await p.evaluate(()=>[state.gold,state.bag.hatchet||0,props.filter(o=>o.woodId).length]);
 assert.deepEqual(initial.slice(0,2),[0,0]);assert(initial[2]>80);
 const supplies=await p.evaluate(()=>{
  // Select the actual glints near the starting landmark and follow normal routes.
  const start={x:player.x,y:player.y};
  for(let g of ['timber','stone']){
   let a=fieldTargets().filter(q=>q.good===g).sort((a,b)=>dist(a,start)-dist(b,start))[0];
   approach(a);for(let k=0;k<900&&(pending||waypoints.length);k++)update(1/60)
  }
  openInventory();return [held('stone'),held('timber')]
 });
 assert.ok(supplies.every(n=>n>=1),'Could not collect field supplies');
 await tap('[onclick="openForestry()"]');
 await tap('[onclick*="Woodlot.make"]');
 assert.equal(await p.evaluate(()=>state.woodTool),'hatchet');
 await tap('[onclick*="Woodlot.visit"]');await p.waitForFunction(()=>!!$('woodStrike'));
 const target=await p.evaluate(()=>treeTargets().find(t=>t.name===$('panelTitle').textContent&&canTouch(t)));
 assert.ok(target,'Expected a reachable trunk');
 await snap('inspect');await tap('[onclick="Woodlot.lean(-1)"]');await tap('[onclick="Woodlot.start()"]');
 // Walk away after one stroke. Damage, unlike animation state, survives reloading.
 await p.waitForFunction(()=>Object.keys(state.woods).length);
 await p.evaluate(()=>{keys.add('a');update(1/60);keys.delete('a');save()});
 const id=await p.evaluate(()=>Object.keys(state.woods)[0]);
 const stateAt=()=>p.evaluate(id=>state.woods[id],id);
 const partial=await stateAt();assert.ok(partial.damage>0&&!partial.cut);
 assert.equal(await p.evaluate(()=>forestBusy()),false);
 await resume();assert.deepEqual(await stateAt(),partial);
 const visit=async()=>{await p.evaluate(id=>Woodlot.visit(id),id);await p.waitForFunction(()=>panelType==='woodland')};
 await visit();await tap('[onclick="Woodlot.lean(1)"]');await tap('[onclick="Woodlot.start()"]');
 await p.waitForFunction(id=>state.woods[id]?.cut,id,{timeout:10000});
 await snap('fall');await p.waitForTimeout(1150);
 await snap('deposit');
 const deposit=await stateAt();assert.equal(deposit.side,1);assert.ok(deposit.stock[target.log]>0);assert.ok(deposit.stock.branch>0);
 await resume();assert.deepEqual(await stateAt(),deposit);
 await visit();
 // Split both heavy logs in place to fit the starter pack.
 for(let i=0;i<deposit.stock[target.log];i++)await tap('[onclick*="Woodlot.cut"]');
 assert.equal((await stateAt()).stock.timber,deposit.stock[target.log]);
 await tap('[onclick="Woodlot.collect()"]');assert.deepEqual((await stateAt()).stock,{});
 await tap('[onclick="Woodlot.clear()"]');assert.ok((await stateAt()).empty);
 const passable=()=>p.evaluate(t=>!tileAt(t.x,t.y).block,target);
 assert.ok(await passable());await resume();assert.ok(await passable());
 // Fixtures from here down. Supply a nursery start if the seed roll failed.
 await p.evaluate(()=>{if(!held('seedling'))addCargo('seedling')});
 await visit();await tap('[onclick="Woodlot.plant()"]');
 assert.ok((await stateAt()).planted);assert.ok(!(await passable()));
 await resume();assert.ok((await stateAt()).planted);
 await p.evaluate(()=>{state.day+=8;forestTick(1/60)});
 assert.equal(await stateAt(),undefined);assert.ok(!(await passable()));
 const saw=await p.evaluate(()=>{
  state.buildings.push({x:player.x+1,y:player.y,type:'workbench',id:'test',kit:null,store:{}});
  state.bag={pack:1,iron:4,timber:5,oaklog:1,hatchet:1};
  Woodlot.make('fellingAxe');Woodlot.make('handsaw');Woodlot.fit();Woodlot.cut('oaklog');
  return [held('timber'),held('iron'),held('handsaw'),held('oaklog'),state.woodTool,!!state.buildings.at(-1).mill]
 });
 assert.deepEqual(saw,[4,0,0,0,'fellingAxe',true]);
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({stems:initial[2],target:target.name,supplies,partial,deposit,saw,errors}))
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();httpd.close()});
