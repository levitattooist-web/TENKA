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
 const p=await browser.newPage({viewport:{width:1366,height:1024},hasTouch:true,deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 p.setDefaultTimeout(5000);await p.goto('http://127.0.0.1:'+server.address().port+'/living.html');
 await p.locator('#addBook summary').tap();await p.locator('#seedBox').fill('22');await p.locator('#beginBtn').tap();
 await p.locator('#setOut').tap();await p.waitForFunction(()=>window.document.querySelector('#introCover').classList.contains('hidden'));
 await p.evaluate(()=>Promise.all([provincePlate.decode(),wildPlate.decode()]));
 // Advance the real player movement routine without enemy/ambient ticks.
 // Use a fresh book and prime the two terrain plates in a worker.
 const travel=await p.evaluate(async()=>{
   paused=true;
   const records=[],wait=()=>new Promise(r=>setTimeout(r,20));
   if(state.region!==5)throw Error("Expected a fresh Kiri start");
   const walk=q=>{
     moveTo(q.x,q.y);
     let n=0,dh=0,last=heightAt(player.x,player.y);
     while(waypoints.length&&n++<5000){
       tickPlayer(1/60);
       let z=heightAt(player.x,player.y);
       dh=Math.max(dh,Math.abs(z-last));last=z
     }
     if(!canTouch(q))throw Error('Route stopped at '+player.x+','+player.y+' target '+q.id);
     records.push({id:q.id,ticks:n,maxRise:+dh.toFixed(2)})
   };
   const cross=async id=>{
     let p=getTrails().find(t=>t.to===id);
     warmDistrict(id);
     walk(p);
     for(let i=0;i<400&&pendingPlates.size&&!plateStats.fail;i++)await wait();
     crossTrail(id);paused=true;
     if(state.region!==id)throw Error('Crossing failed to '+id);
     const t=performance.now();if(!groundAtlas)buildGroundAtlas();
     records.push({to:id,ms:Math.round(performance.now()-t),plate:{...plateStats}})
   };
   await cross(16);walk(getTrails().find(p=>p.to===1));await cross(17);
   let c=chests.find(c=>c.items.some(i=>i.id==='kilnseal'));walk(c);
   openLoot(c);takeAll();closePanel();
   if(!held('kilnseal'))throw Error('Seal missing');
   await cross(16);await cross(17);
   if(chests.find(t=>t.id===c.id).items.length)throw Error('Seal respawn');
   save();
   if(!JSON.parse(localStorage[SAVE]).bag.kilnseal)throw Error('Seal missing from save');
   return records
 });
 console.log(JSON.stringify(travel));
 assert.deepEqual(travel.filter(q=>q.to).map(q=>q.to),[16,17,16,17]);
 assert.equal(travel.at(-1).plate.fail,"");
 assert.deepEqual(errors,[]);
})().catch(err=>{console.error(err);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.close()})
