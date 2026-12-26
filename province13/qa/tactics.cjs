// Controlled terrain and kit for repeatable combat tests. Run from the repo root.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=process.cwd();
const httpd=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('.css')?'text/css':file.endsWith('.mp3')?'audio/mpeg':file.endsWith('.webp')?'image/webp':file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');
 fs.createReadStream(file).pipe(res)
});
let browser,p;
(async()=>{
 await new Promise(r=>httpd.listen(0,'127.0.0.1',r));
 const exe=process.env.CHROMIUM_PATH||path.join(root,'chromium-tmp','chromium');
 browser=await chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe,env:{...process.env,LD_LIBRARY_PATH:path.dirname(exe)}}:{})});
 p=await browser.newPage({viewport:{width:1194,height:834},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 p.setDefaultTimeout(8000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.goto('http://127.0.0.1:'+httpd.address().port+'/province.html');
 const tap=s=>p.locator(s).first().tap();
 if(!await p.locator('#seedBox').isVisible())await tap('#addBook summary');
 await p.fill('#seedBox','4217');await tap('#beginBtn');await tap('#setOut');
 await p.waitForFunction(()=>booted&&!paused);
 const status=()=>p.evaluate(()=>({hp:player.hp,ap:state.skirmish?.ap,turn:state.skirmish?.turn,enemy:state.skirmish?.enemy,active:RuinTactics.active(),wear:state.condition?.[state.weapon],id:state.weapon,arrow:held('arrow'),shot:held('shot'),foes:enemies.filter(e=>e.id.startsWith('qa-')).map(e=>e.hp),drops:drops.filter(v=>v.id.startsWith('drop-qa')).length,kills:state.stats.kills,detail:$('orders').textContent}));
 const stage=async(force=false)=>p.evaluate(force=>{
   const ox=Math.floor(player.x),oy=Math.floor(player.y);
   let b;
   for(let r=0;r<15&&!b;r++)for(let i=-r;i<=r&&!b;i++)for(let j=-r;j<=r&&!b;j++){
     let x=ox+i+.5,y=oy+j+.5;
     if(campAt(x,y))continue;
     let clear=true;
     for(let k=0;k<=6;k++)for(let h=-1;h<=1;h++)if(!walkable(x+k,y+h)||Math.abs(heightAt(x+k,y+h)-heightAt(x,y))>4)clear=false;
     if(clear)b={x,y}
   }
   if(!b)throw new Error('No suitable clear test lane');
   const {x,y}=b;
   player.x=cam.x=x;player.y=cam.y=y;player.stamina=100;player.hp=100;state.energy=100;
   state.wounds=0;state.night=false;state.weather='clear';state.disengage=5;
   for(let id of ['herb','cedarbow','arrow','matchlock','shot','repair'])state.bag[id]=id==='arrow'?2:1;
   function foe(i,offset,role){
     return {id:'qa-'+i,...physicalPose(),role,hp:38,maxHp:38,x:x+offset,y,homeX:x+offset,homeY:y,type:'bandit',stationary:true,aggro:false,moving:false,windup:0,flash:0}
   }
   enemies=[foe(1,3),foe(2,5,'archer')];
   if(force)state.weapon='cedarbow';
   reveal(true);
   let cover={x:x+1.5,y,type:'cabin'};state.buildings.push(cover);
   const blocked=!RuinTactics.start(enemies[0]);state.buildings.pop();
   const engaged=RuinTactics.start(enemies[0]);
   return {blocked,engaged,b}
 },force);
 const lane=await stage();
 assert.ok(lane.blocked&&lane.engaged,'A cabin should prevent line of sight');
 assert.equal((await status()).ap,6);
 assert.match((await status()).detail,/Step in and strike/);
 await tap('#t-strike');await p.waitForFunction(()=>!state.skirmish?.walk);
 assert.equal((await status()).ap,2);
 assert.equal((await status()).foes[0],26);
 assert.equal((await status()).wear,98);
 await tap('#t-guard');assert.equal((await status()).ap,1);
 await tap('#t-end');await p.waitForFunction(()=>state.skirmish?.turn===2);
 const guarded=await status();
 assert.ok(guarded.hp<100&&guarded.hp>89);
 await tap('#t-treat');assert.equal((await status()).hp,100);
 await tap('#t-retreat');const escaped=await status();
 assert.ok(!escaped.active&&escaped.hp<100);
 await p.evaluate(()=>openInventory(false));
 await p.getByText(/Mend equipped gear/).tap();
 assert.equal((await status()).wear,100);await p.evaluate(()=>closePanel());
 await stage(true);
 if(process.env.TENKA_QA_DIR)await p.screenshot({path:path.join(process.env.TENKA_QA_DIR,'orders.png')});
 await tap('#t-next');await tap('#t-strike');
 assert.deepEqual((await status()).foes,[38,18]);assert.equal((await status()).arrow,1);
 await p.waitForFunction(()=>player.action!=='attack');
 await p.keyboard.press('j');assert.equal((await status()).kills,1);
 await tap('#t-end');await p.waitForFunction(()=>state.skirmish?.turn===2);
 const empty=await status();assert.equal(empty.arrow,0);
 assert.match(empty.detail,/No arrows/);assert.ok(await p.locator('#t-strike').isDisabled());
 await p.keyboard.press('x');assert.equal((await status()).id,'matchlock');
 await tap('#t-strike');const result=await status();
 assert.equal(result.kills,2);assert.equal(result.shot,0);assert.equal(result.drops,2);assert.equal(result.active,false);
 await stage();
 const prev=await p.evaluate(()=>({x:player.x,y:player.y,pt:screen(player.x+1,player.y+1),w:canvas.width,h:canvas.height}));
 await p.touchscreen.tap(prev.pt.x*1194/prev.w,prev.pt.y*834/prev.h);
 await p.waitForFunction(()=>!state.skirmish?.walk);
 assert.equal((await status()).ap,4);
 await p.keyboard.press('r');assert.equal((await status()).active,false);
 // Persistence uses a real encounter because synthetic foes have no streamed spawn.
 await p.evaluate(()=>{
   state.weapon='cedarbow';state.bag.arrow=8;state.disengage=0;state.armor='wraps';
   player.x=cam.x=614.5;player.y=cam.y=575.5;
   streamHere(player,true);reveal(true);
   if(!RuinTactics.start(enemies.find(e=>e.id==='raker1')))throw new Error('Could not challenge the Rakers')
 });
 await tap('#t-strike');
 const snap=await p.evaluate(()=>[state.skirmish.ap,held('arrow'),enemies.find(e=>e.id==='raker1').hp,state.skirmish.target]);
 await p.reload();await tap('#beginBtn');
 await p.waitForFunction(()=>booted&&RuinTactics.active());
 const loaded=await p.evaluate(()=>[state.skirmish.ap,held('arrow'),enemies.find(e=>e.id==='raker1').hp,state.skirmish.target]);
 assert.deepEqual(loaded,snap);assert.equal(loaded[1],7);
 if(process.env.TENKA_QA_DIR)await p.screenshot({path:path.join(process.env.TENKA_QA_DIR,'rakers.png')});
 await tap('#t-strike');
 assert.equal(await p.evaluate(()=>enemies.find(e=>e.id==='raker1').hp),0);
 // Force low health on the same fight. A defeat should move back to the
 // anchor, leave valuables in the field and clear both AI and input locks.
 await p.evaluate(()=>{player.hp=1;state.gold=100;state.bag.iron=2});
 await tap('#t-end');await p.waitForFunction(()=>state.stats.deaths===1);
 const recovered=()=>p.evaluate(()=>({
  hp:player.hp,home:dist(player,state.anchor)<.01,gold:state.gold,iron:held('iron'),
  active:RuinTactics.active(),deaths:state.stats.deaths,
  loss:drops.find(q=>q.id.startsWith('drop-pack-'))?.items,
  hidden:getComputedStyle($('orders')).display==='none'
 }));
 const afterLoss=await recovered();
 assert.ok(afterLoss.hp===100&&afterLoss.home&&!afterLoss.active&&afterLoss.hidden);
 assert.equal(afterLoss.gold,82);assert.equal(afterLoss.iron,1);
 assert.equal(afterLoss.loss.find(it=>it.id==='coin').n,18);
 await p.reload();await tap('#beginBtn');await p.waitForFunction(()=>booted&&!paused);
 assert.deepEqual(await recovered(),afterLoss);
 assert.deepEqual(errors,[]);
 console.log('Tactical checks passed',JSON.stringify({lane,guarded,escaped,result,snap,loaded,afterLoss}));
})().catch(async e=>{console.error(e);if(p)console.error(await p.evaluate(()=>document.getElementById('orders')?.textContent));process.exitCode=1}).finally(async()=>{await browser?.close();httpd.close()})
