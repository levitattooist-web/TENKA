// Node + Playwright. Local regression harness sets room and player positions
// explicitly. Run loop.cjs separately to exercise the real, continuous tap route.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),bin=path.join(root,'chromium-tmp');
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('.webp')?'image/webp':file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');
 fs.createReadStream(file).pipe(res)
});
let browser,p;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const executable=process.env.CHROMIUM_PATH||path.join(bin,'chromium');
 browser=await chromium.launch({headless:true,...(fs.existsSync(executable)?{executablePath:executable,env:{...process.env,LD_LIBRARY_PATH:bin}}:{})});
 const width=Number(process.env.KIRI_WIDTH||1366);
 p=await browser.newPage({viewport:{width,height:Math.round(width*.75)},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 p.setDefaultTimeout(9000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await p.goto(process.env.TENKA_URL||'http://127.0.0.1:'+server.address().port+'/physical.html');
 await p.locator('#beginBtn').click();
 const output=process.env.TENKA_QA_DIR;
 if(output)fs.mkdirSync(output,{recursive:true});
 async function capture(name){
   if(!output)return;
   await p.waitForTimeout(470);
   await p.screenshot({path:path.join(output,'rooms-'+name+'.png'),scale:'css'})
 }
 for(let id of ['farmhouse','merchant','inn']){
  const counts=await p.evaluate(id=>{
   const assert=(ok,...details)=>{if(!ok)throw Error([id,...details].join(' '))};
   const door=doors.find(o=>o.id===id);
   state.day=1;state.night=id==='inn';state.weather='clear';player.hp=maxHP();
   changeScene(null,door.x,door.y);
   for(let n=0;n<3;n++)assert(houseStep(door.x,door.y-.5+(n*4+2)/22)===6-2*n,'stair height',n);
   enterHome(door);
   document.getElementById('toasts').innerHTML='';
   assert(state.room===id,'door failed');
   const h=homes[id],r=state.homeRecords[id],origin={x:player.x,y:player.y};
   assert(indoorWalk(origin.x,origin.y),'blocked spawn');
   let paths=0,targets=0,blocked=0;
   for(let open of [false,true]){
    r.slide=open;
    assert(indoorWalk(h.slide.x,h.slide.y)===open,'panel mask');
    for(let y=1.5;y<10;y++)for(let x=1.5;x<12;x++){
     if(!indoorWalk(x,y))continue;
     const route=pathfind(origin,{x,y});
     if(x>h.partition+1&&!open){
      assert(!route.length,'screen bypass',x,y);
      blocked++;continue
     }
     if(x===origin.x&&y===origin.y)continue;
     assert(route.length,'unreachable floor',x,y);
     paths++;let last=origin;
     for(let v of route){
      assert(clearFootpath(last,v),'collision in path',x,y,v.x,v.y);
      last=v
     }
    }
    for(let q of activeRoomTargets()){
     if(q.x>h.partition+1&&!open)continue;
     pending=null;waypoints=[];
     if(!canReachRoom(q)){
      seekInside(q);
      assert(waypoints.length&&canReachRoom(q,waypoints.at(-1)),'out of reach',q.label)
     }
     targets++
    }
   }
   pending=null;waypoints=[];r.slide=false;
   // v8 allowed actors and items to overlap a new decorative footprint.
   const prop=h.decor[0],d={room:id,x:prop.x,y:prop.y,items:[{id:'tea',n:2}]};
   player.x=d.x;player.y=d.y;state.roomDrops.push(d);
   settleIndoorFeet();
   assert(indoorWalk(d.x,d.y)&&indoorWalk(player.x,player.y),'legacy coordinates');
   assert(d.items[0].n===2&&d.items[0].id==='tea','lost drop');
   assert((player.x-h.slide.x)*(prop.x-h.slide.x)>=0,'wrong side on restore');
   state.roomDrops.pop();player.x=origin.x;player.y=origin.y;locateRoomCamera();
   return {paths,targets,blocked}
  },id);
  assert.ok(counts.paths&&counts.blocked&&counts.targets);
  console.log(id,counts);await capture(id)
 }
 for(let [w,h] of [[1366,1024],[1024,1366],[1194,834]]){
  await p.setViewportSize({width:w,height:h});
  for(let i=0;i<=2;i++){
   if(i)await p.locator('#lens button').last().click();
   const bad=await p.evaluate(()=>{
    const failures=[],r=state.homeRecords.inn;
    r.slide=true;
    for(let y=1.5;y<10;y++)for(let x=1.5;x<12;x++){
     if(!indoorWalk(x,y))continue;
     player.x=x;player.y=y;locateRoomCamera();
     const f=screen(x,y);
     if(f.x<19||f.x>viewport.w-19||f.y<54||f.y>viewport.h-15)failures.push([x,y])
    }
    player.x=7.5;player.y=4.5;locateRoomCamera();
    return failures
   });
   assert.deepEqual(bad,[],w+'x'+h+' zoom index '+i);
   if(i===2)await capture('cross-'+w)
  }
  for(let i=0;i<2;i++)await p.locator('#lens button').first().click()
 }
 assert.deepEqual(errors,[]);
 console.log('PASS · steps, spawn, routes, walls, furniture reach, screen aperture, legacy positions, nine camera fits')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{
 if(browser)await browser.close();
 server.close()
})
