// Render smoke test, deliberately loading each district directly. This
// checks authored anchors, sprite decoding, item IDs and A* routes. Actual
// travel and the camping loop are exercised separately in journey.cjs.
const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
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
 const p=await browser.newPage({viewport:{width:1366,height:1024},hasTouch:true,deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 p.setDefaultTimeout(5000);await p.goto('http://127.0.0.1:'+server.address().port+'/frontier.html');
 await p.locator('#addBook summary').tap();await p.locator('#seedBox').fill('22');await p.locator('#beginBtn').tap();
 await p.evaluate(()=>provincePlate.decode());
 const results=[];
 for(let id=0;id<16;id++){
   if(id===5)continue;
   let row=await p.evaluate(id=>{
     loadDistrict(id);
     let failures=[],trail=getTrails()[0],goals=[...getTrails().slice(1),...doors,...chests,...provinceSites,...props.filter(o=>o.type==='vendor')];
     for(let q of goals)if(!walkable(q.x,q.y)||!pathfind(trail,q).length)failures.push(q.name||q.id);
     for(let c of chests)for(let i of c.items)if(!ITEMS[i.id])failures.push(i.id);
     for(let o of props)if(o.art?.startsWith('province_')&&!sceneryFrame(o)?.art)failures.push(o.art);
     let [x,y]=({2:[11.5,13],4:[34.5,14.5],6:[13,25],9:[26,20],10:[17,17],14:[27,29],15:[11,28]})[id]||[provinceSites[0].x,provinceSites[0].y];
     player.x=cam.x=x;player.y=cam.y=y;
     reveal(true);updateHud();
     let start=performance.now();buildGroundAtlas();let bake=Math.round(performance.now()-start);
     drawWorld(0);
     return {id,bake,goals:goals.length,homes:provinceHomes.length,name:districtMeta[id].name,sites:provinceSites.length,failures};
   },id);
   results.push(row);console.log(JSON.stringify(row));
   if(dir){fs.mkdirSync(dir,{recursive:true});await p.waitForTimeout(100);await p.screenshot({path:path.join(dir,'District'+id+'.png')})}
 }
 assert.deepEqual(errors,[]);assert.deepEqual(results.flatMap(r=>r.failures),[]);
 console.log('Doors, chests, vendors, landmarks and exits checked:',results.reduce((n,r)=>n+r.goals,0));
})().catch(err=>{console.error(err);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.close()})
