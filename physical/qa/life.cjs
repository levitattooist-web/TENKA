// Run from the TENKA root with Playwright, using node physical/qa/life.cjs.
// Interactions use actual touch events. Workshop and expedition fixtures are
// injected for focused checks. They are independent of the retail route test.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=process.cwd(),bin=path.join(root,'chromium-tmp');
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
 p=await browser.newPage({viewport:{width,height:Math.round(width*.75)},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 p.setDefaultTimeout(9000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await p.goto(process.env.TENKA_URL||'http://127.0.0.1:'+server.address().port+'/physical.html');
 const button=name=>p.getByRole('button',{name,exact:true}).tap();
 const snap=async name=>{if(process.env.TENKA_QA_DIR)await p.screenshot({path:path.join(process.env.TENKA_QA_DIR,'life-'+name+'.png'),scale:'css'})};
 async function visit(role,clue){
  const pos=await p.evaluate(role=>{
   const q=visibleVillagers().find(a=>a.role===role);
   if(!q)throw Error('No visible '+role);
   const pt=screen(q.x,q.y),r=canvas.getBoundingClientRect();
   const x=r.left+pt.x*r.width/canvas.width,y=r.top+(pt.y-18)*r.height/canvas.height;
   return {x,y,overlay:document.elementFromPoint(x,y)?.id,pick:pick(pt.x,pt.y-18,clickCandidates())?.id};
  },role);
  assert.equal(pos.pick,'visitor-'+role);
  assert.equal(pos.overlay,'game');
  await p.touchscreen.tap(pos.x,pos.y);
  if(role==='merchant'){
   await p.waitForFunction(()=>panelOpen&&panelType==='merchant');
   assert.match(await p.locator('#panelTitle').innerText(),/Sora/);
   await button('Close panel');
  }else await p.waitForFunction(name=>document.getElementById('toasts').textContent.includes(name),clue);
  assert.ok(await p.evaluate(role=>visibleVillagers().some(a=>a.role===role&&canTouch(a)),role));
  console.log('Touch interaction passed',role);
 }
 async function fixture(x,y){
  await p.evaluate(([x,y])=>{
   player.x=x;player.y=y;cam.x=x;cam.y=y;reveal(true);
  },[x,y]);
  await p.waitForTimeout(320);
 }
 await button('Light the fire');await p.waitForTimeout(300);
 await snap('camp');await visit('merchant');
 await p.waitForFunction(()=>visibleVillagers().some(a=>a.role==='guard'&&a.moving));
 await visit('guard','Isao');await snap('talk');
 await p.evaluate(()=>state.buildings.push(
  {type:'workbench',x:4.5,y:28.5,id:'test-bench'},
  {type:'smith',x:6.5,y:28.5,id:'test-smith'},
  {type:'stall',x:10.5,y:34.5,id:'test-stall'}));
 await p.waitForFunction(()=>visibleVillagers().some(a=>a.role==='carpenter'&&a.action==='hammer'));
 await snap('workshop');await visit('carpenter','Kei');
 await p.evaluate(()=>startExpedition(true));await p.waitForTimeout(450);
 assert.deepEqual(await p.evaluate(()=>visibleVillagers().map(a=>a.role)),['merchant','guard']);
 await snap('night');await visit('merchant');
 await p.evaluate(()=>startExpedition(false));await p.waitForTimeout(350);await p.reload();
 await p.waitForFunction(()=>visibleVillagers().some(a=>a.role==='carpenter'));
 assert.equal(await p.evaluate(()=>visibleVillagers().filter(a=>a.role==='carpenter').length),1);
 await fixture(10.5,19.5);await snap('farm');await visit('farmer','Mugi');
 await fixture(23.5,30.5);await snap('river');await visit('fisherman','Nagi');
 const callers=['monk','labourer','samurai','miner','landowner','official','elder'];
 const names=['Enkai','Nao','Katsu','Gin','Chiyo','Osamu','Ume'];
 await fixture(6.98,24.03);
 for(let i=0;i<=7;i++){
  const today=await p.evaluate(([day,roles])=>{
   state.day=day;updateLife(.02);
   return visibleVillagers().filter(a=>roles.includes(a.role)).map(a=>a.role);
  },[i+1,callers]);
  assert.deepEqual(today,[callers[i%7]]);
  if(i===0)await snap('pilgrim');
  await visit(callers[i%7],names[i%7]);
 }
 assert.deepEqual(await p.evaluate(()=>{
  state.night=true;updateLife(.02);
  return visibleVillagers().filter(a=>inHollow()&&a.y<25.5).map(a=>a.role);
 }),[]);

 // Stress developed camps with valid deterministic placements. Only the
 // resident simulation runs in this block, so timings exclude rendering.
 const count=Number(process.env.TENKA_LIFE_LAYOUTS||10);
 const result=await p.evaluate(([count,roles])=>{
  const base=fresh().buildings;
  const regulars=['merchant','guard','farmer','fisherman','carpenter','blacksmith','traveller'];
  const seenActions=new Set();
  player.x=8.4;player.y=32.2;cam={x:19,y:25};viewport={w:3000,h:2000};
  for(let x=0;x<W;x++)for(let y=0;y<H;y++)state.seen[keyAt(x,y)]=1;
  let t=0;
  for(let setup=0;setup<count;setup++){
   state.buildings=base.slice();state.day++;state.night=true;updateLife(.2);
   const visitor=roles[(state.day-1)%roles.length],expected=[...regulars,visitor];
   state.night=false;
   let seed=0;
   for(const type of ['workbench','smith','stall','storage','cabin','garden','well','rack']){
    for(let trial=0;trial<60;trial++){
     const x=3.5+Math.floor(rng(setup,++seed,1)*10),y=27.5+Math.floor(rng(setup,++seed,2)*10);
     if(validPlacement(type,x,y,null)){state.buildings.push({type,x,y,id:type});break}
    }
   }
   updateLife(.2);
   const last={},travel={};
   const start=performance.now();
   for(let frame=0;frame<2400;frame++){
    updateLife(1/30);
    const residents=visibleVillagers();
    if(residents.length!==expected.length)throw Error('Layout '+setup+' missing a visitor');
    for(const a of residents){
     const role=a.role,old=last[role];
     function check(ok,reason){if(!ok)throw Error([setup,role,frame,reason].join(' '))}
     check(Number.isFinite(a.x+a.y+a.phase+a.heading+a.actionT),'non-finite pose');
     check(walkable(a.x,a.y),'walked through building');
     if(role===visitor){
      check(dist(a,{x:11.9,y:19.2})>.75&&dist(a,{x:14.4,y:18.02})>1,'walked through props');
      check(dist(a,doors.find(q=>q.id==='farmhouse'))>.85,'blocked farmhouse');
     }
     if(a.action)seenActions.add(role+' '+a.action);
     if(old){
      const d=dist(a,old);travel[role]=(travel[role]||0)+d;
      if(d>.00001){
       const arc=Math.atan2((a.y-old.y)-(a.x-old.x),(a.y-old.y)+(a.x-old.x))*4/Math.PI;
       check(Math.abs((arc-a.heading+12)%8-4)<=1,'facing against movement');
       check(Math.abs(((a.phase-old.phase+1)%1)*1.42/1.4-d)<.00001,'stride mismatch');
      }
     }
     last[role]={x:a.x,y:a.y,phase:a.phase};
    }
   }
   t+=performance.now()-start;
   for(const role of expected)if(!(travel[role]>1))throw Error('Layout '+setup+' immobilised '+role);
  }
  return {layouts:count,ticks:count*2400,actions:[...seenActions],testMs:t};
 },[count,callers]);
 for(const action of ['carpenter hammer','blacksmith hammer','fisherman fish','farmer farm','traveller carry','merchant search'])
  assert.ok(result.actions.includes(action),action);
 assert.deepEqual(errors,[]);
 console.log('PASS • Kiri residents',result);
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.close()});
