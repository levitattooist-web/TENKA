// Run from the project root. The seed sweep works in Node without Chromium.
// TENKA_QA_DIR=<path> also captures real-device-size Chromium frames.
const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=process.cwd(),bin=path.join(root,'chromium-tmp'),dir=process.env.TENKA_QA_DIR;
const source=file=>fs.readFileSync(file,'utf8');
function sweep(){
 const start=performance.now(),failures=[],counts={};
 const check=(test,error)=>{if(!test&&failures.length<20)failures.push(error)};
 for(let id=16;id<20;id++){
   state.region=id;
   for(let seed=0;seed<64;seed++){
     makeWilds(id,seed);
     let legs=wildTrails(id),s=legs[0],queue=[s],seen=new Set([keyAt(s.x,s.y)]);
     for(let p of queue){
       for(let [x,y] of [[p.x+1,p.y],[p.x-1,p.y],[p.x,p.y+1],[p.x,p.y-1]]){
         let t=tiles[Math.floor(y)]?.[Math.floor(x)];
         if(!t||t.block||x<1||y<1||x>W-1||y>H-1||seen.has(keyAt(x,y)))continue;
         seen.add(keyAt(x,y));queue.push({x,y})
       }
     }
     const targets=[...legs,...provinceSites,...chestSpecs,...enemySpecs];
     for(let p of targets)check(seen.has(keyAt(p.x,p.y)),[id,seed,p.x,p.y,p.name||p.id]);
     if(!seed){
       let max=0;
       for(let p of queue){
         let x=p.x+.32,y=p.y-.12;
         let a=viewport.w*.5+(x-y-cam.x+cam.y)*22,b=viewport.h*.52+(x+y-cam.x-cam.y)*11+cameraLift-heightAt(x,y),q=wildPick(a,b);
         max=Math.max(max,heightAt(x,y));
         check(Math.abs(x-q.x)+Math.abs(y-q.y)<1e-6,[id,x,y,q])
       }
       counts[id]={reachable:seen.size,anchors:targets.length,height:max}
     }
   }
 }
 return {failures,counts,milliseconds:Math.round(performance.now()-start)}
}
const sweepCode=source('frontier-world.js').split('const canvas=document')[0]+'\n'+source('province.js').split('const provincePlate=')[0]+'\n'+source('living-wilds.js')+'\nlet state={region:16},cameraLift=32;('+sweep.toString()+')()';
const result=process.argv.includes('--render')?{failures:[]}:vm.runInNewContext(sweepCode,{performance,Image:class{}});
console.log(JSON.stringify(result));assert.equal(result.failures.length,0);
if(process.argv.includes('--geometry'))process.exit(0);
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
 const results=[],views=[
  [16,31.5,22.5,'Bellflower stair'],[16,35,16,'Kiln entrance'],[16,30.5,7.5,'Summit'],
  [17,13.5,29.5,'Listening pool'],[17,31.5,10.5,'Drowned kiln'],[17,23.5,22.5,'Galleries'],
  [18,9,13.5,'Foxfire'],[19,22.5,16.5,'Heron Falls']
 ];
 for(let [id,x,y,label] of views){
   let row=await p.evaluate(({id,x,y,label})=>{
     paused=true;
     if(state.region!==id)loadDistrict(id);if(state.region===17)state.bag.lantern=1;
     let failures=[],trail=getTrails()[0],goals=[...getTrails().slice(1),...chests,...provinceSites];
     for(let q of goals)if(!walkable(q.x,q.y)||!pathfind(trail,q).length)failures.push(q.name||q.id);
     for(let c of chests)for(let i of c.items)if(!ITEMS[i.id])failures.push(i.id);
     for(let q of provinceSites)if(!ITEMS[q.prize])failures.push(q.prize);
     for(let o of props)if(o.art&&!sceneryFrame(o)?.art&&!failures.includes(o.art))failures.push(o.art);
     for(let t of getTrails())if(!getTrails(t.to).some(p=>p.to===id))failures.push(t.label);
     player.x=cam.x=x;player.y=cam.y=y;cameraLift=heightAt(x,y);
     let q=screen(x,y),a=worldAt(q.x,q.y);
     if(Math.hypot(a.x-x,a.y-y)>.001)failures.push('projection');
     reveal(true);updateHud();
     let start=performance.now();if(!groundAtlas)buildGroundAtlas();let bake=Math.round(performance.now()-start);
     drawWorld(0);drawWorld(1/60);
     return {id,label,bake,goals:goals.length,name:districtMeta[id].name,sites:provinceSites.length,failures};
   },{id,x,y,label});
   results.push(row);console.log(JSON.stringify(row));
   if(dir){fs.mkdirSync(dir,{recursive:true});await p.waitForTimeout(140);await p.screenshot({path:path.join(dir,label+'.png')})}
 }

 assert.deepEqual(errors,[]);assert.deepEqual(results.flatMap(r=>r.failures),[]);
})().catch(err=>{console.error(err);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.close()})
