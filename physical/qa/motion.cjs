// Run from TENKA root: node physical/qa/motion.cjs. Requires Playwright
// and Chromium (bundled, CHROMIUM_PATH or Playwright's default).
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const http=require('node:http');
const {chromium}=require('playwright');
const root=process.cwd(),localBin=path.join(root,'chromium-tmp/chromium');
const exe=process.env.CHROMIUM_PATH||(fs.existsSync(localBin)?localBin:undefined);
const server=http.createServer((req,res)=>{
  let file=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
    res.writeHead(404);res.end();return
  }
  res.setHeader('Content-Type',file.endsWith('.webp')?'image/webp':file.endsWith('.js')?'text/javascript':'text/html');
  fs.createReadStream(file).pipe(res)
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({headless:true,executablePath:exe,args:['--no-sandbox','--disable-dev-shm-usage'],
      env:{...process.env,...(exe===localBin?{LD_LIBRARY_PATH:path.dirname(localBin)}:{})}});
    const page=await browser.newPage({viewport:{width:1366,height:1024},hasTouch:true});
    const errors=[];
    page.setDefaultTimeout(9000);
    page.on('pageerror',e=>{errors.push(String(e));if(errors.length===1)console.error(e)});
    const next=base+'/physical.html';
    await page.goto(next);await page.locator('#beginBtn').tap();
    for(let pace of ['Jog','Sprint','Walk','Sneak']){
      assert.equal(await page.locator('#paceBtn').textContent(),pace);await page.locator('#paceBtn').tap()
    }
    await page.waitForTimeout(300);
    let result=await page.evaluate(()=>{
      function ticks(n){
        for(let i=0;i<n;i++)update(1/60)
      }
      function reset(h=6,x=8.4,y=32.2){
        keys.clear();pending=null;waypoints=[];
        Object.assign(player,physicalPose(),{x,y,heading:h,bearing:h,dir:h,stamina:100,hp:70,dodgeT:0,swing:0});
        state.room=null;panelOpen=false;
      }
      const directions=['s','sa','a','aw','w','wd','d','ds'].map((k,i)=>{
         reset((i+4)%8);
         for(let key of k)keys.add(key);
         let first=-1,settled=-1,maxArc=0,mismatch=0;
         for(let j=0;j<16;j++){
           let ox=player.x,oy=player.y;ticks(1);
           if(player.moving){
             if(first<0)first=j+1;
             if(player.dir!==charDir(player.x-ox,player.y-oy))mismatch++;
             maxArc=Math.max(maxArc,Math.abs((player.heading-player.bearing+12)%8-4))
           }
           if(settled<0&&!player.turning)settled=j+1
         }
         return [i,player.dir,player.heading,first,settled,Math.round(maxArc*100)/100,mismatch]
      });
      let speeds=[];
      for(let m of ['r','','shift','c']){
         reset(5,8.5,32.2);keys.add('w');keys.add('d');if(m)keys.add(m);
         // Travel along the -y world axis into an open run.
         let residual=0,walked=0;
         for(let i=0;i<41;i++){
           let prev=player.phase,x=player.x,y=player.y;ticks(1);
           if(!player.moving)continue;
           let d=Math.hypot(player.y-y,player.x-x);
           walked+=d;residual=Math.max(residual,Math.abs((player.phase-prev+1)%1-d*1.4/paceTable[player.gait].stride))
         }
         let speed=player.speed,st=player.stamina,mode=player.gait;
         keys.clear();let t=0;while(player.moving&&t++<24)ticks(1);
         speeds.push({mode,speed,st,brakeTicks:t,residual,walked});
      }
      reset(1);keys.add('c');ticks(2);
      const crouches=player.gait==='crouch';
      reset(3,8.2,33.5);keys.add('a');keys.add('w');dodge();ticks(25);
      const stopped=player.x>7.5&&player.x<8.1&&walkable(player.x,player.y);
      reset(5,6.5,22.68);keys.add('d');keys.add('w');ticks(19);
      const indoor=state.room==='farmhouse';
      if(indoor){keys.add('s');keys.add('a');ticks(50)}
      const exited=indoor&&state.room===null;
      const contacts=[];
      for(let b of [...state.buildings.map(b=>({...b,kind:'building'})),chests[0],...staticInteractions().filter(x=>x.kind==='merchant')]){
        reset();approach(b);
        const p=waypoints.at(-1)||player;
        contacts.push([b.type||b.name,b.kind,canTouch(b,p),dist(p,b)])
      }
      const actions=[];reset();heal();actions.push(player.action);ticks(80);actions.push(player.action);
      equip('rusty');actions.push(player.action);ticks(60);rest();actions.push(player.action);
      tickPlayer(.4);actions.push(player.actionT);
      const enemyHomes=enemies.filter(e=>!walkable(e.x,e.y,false)).map(e=>e.id);
      return {directions,speeds,crouches,stopped,indoor,exited,contacts,actions,enemyHomes}
    });
    console.log('Directional samples: input, actual, heading, first motion, turn ticks, peak deviation, mismatches',result.directions);console.table(result.speeds);
    assert.ok(result.directions.every(d=>d[0]===d[1]&&d[0]===Math.round(d[2])%8&&d[3]<=6&&d[4]<=8&&d[5]<1&&d[6]===0));
    assert.deepEqual(result.speeds.map(x=>x.mode),['walk','jog','sprint','sneak']);
    assert.deepEqual(result.speeds.map(x=>x.speed),[1.25,2.7,4.25,.78]);
    assert.ok(result.speeds.every(x=>x.residual<1e-12&&x.brakeTicks<=6));
    assert.ok(result.speeds.every(x=>(x.st===100)===(x.mode!=='sprint')));
    assert.ok(result.crouches&&result.stopped&&result.indoor&&result.exited);
    assert.ok(result.contacts.every(x=>x[2]));
    assert.deepEqual(result.actions.slice(0,4),['eat','','equip','sit']);
    assert.ok(result.actions[4]>0&&result.actions[4]<1);
    assert.deepEqual(result.enemyHomes,[]);
    // Execute every original icon and loose-item branch, and bake every
    // actor at both physical scales. This catches missing renderer helpers
    // which are only reached after acquiring a particular piece of gear.
    const rendered=await page.evaluate(()=>{
      let sprites=0,items=0;
      for(const id of Object.keys(ITEMS)){
        if(!itemIcon(id).startsWith('data:image/'))throw Error('Bad icon '+id);
        if(!drawPackObject({type:'drop',x:3,y:4,items:[{id,n:1},{id:'coin',n:2}]},{x:32,y:32}))throw Error('Missing drop '+id);
        items++
      }
      function bake(actor,role,inside,gear){
        let frame=TenkaBodies.frame(actor,role,inside,0,gear);
        if(!frame.tile.width||!frame.tile.height||!Number.isFinite(frame.x+frame.y))throw Error('Empty sprite '+role);
        sprites++
      }
      for(let indoors of [false,true]){
        for(const role of Object.keys(TenkaBodies.roster)){
          bake({heading:4.5,gait:'walk',phase:.2},role,indoors,{});
          bake({heading:1,gait:'idle'},role,indoors,{});
        }
        for(const action of Object.keys(actionLengths))for(const gear of [
          {weapon:'rusty',armor:'wraps'}, {weapon:'cedarbow',armor:'coat'}, {weapon:'moonblade',armor:'lamellar'}
        ])bake({heading:7.5,action,actionT:.5},'player',indoors,gear)
      }
      return {items,sprites}
    });
    console.log('PASS icon and ground-item branches, character atlas smoke test',rendered);
    assert.deepEqual(errors,[]);
    console.log('PASS all reversals, cadence, braking, sprint cost, pace taps, crouch, dodge collision, doors, interaction distances and action progress');
  }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
