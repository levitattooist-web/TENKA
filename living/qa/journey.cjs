// No loot, position or time injection. Issue the game's navigation commands
// and advance fixed movement ticks to cover multiple days in one test.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');let root=process.cwd(),server=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.setHeader('Content-Type',f.endsWith('.webp')?'image/webp':f.endsWith('.js')?'text/javascript':'text/html');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>server.listen(8975,'127.0.0.1',r));let b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync(path.join(root,'chromium-tmp/chromium'))?path.join(root,'chromium-tmp/chromium'):undefined),headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],env:{...process.env,LD_LIBRARY_PATH:path.join(root,'chromium-tmp')}});let p=await b.newPage({viewport:{width:1194,height:834},hasTouch:true});const errors=[];p.setDefaultTimeout(2800);
p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,380))});
const url='http://127.0.0.1:8975/living.html';
const tap=s=>p.locator(s).first().tap();
const test=async (cmd,msg)=>{if(!await p.evaluate(cmd))throw Error(msg||cmd)};
const snap=async name=>{if(process.env.TENKA_QA_DIR){await p.waitForTimeout(3650);await p.screenshot({path:path.join(process.env.TENKA_QA_DIR,name+'.png')})}};
const step=async cmd=>{
 const r=await p.evaluate(cmd=>{
   if(panelOpen)closePanel();
   eval(cmd);
   let n=0;
   for(;n<3600&&(pending||waypoints.length);n++)update(1/60);
   updateHud();
   return {d:state.region,h:clockLabel(),p:[player.x,player.y].map(x=>x.toFixed(1)),panel:panelOpen?panelType:state.room,steps:n,bag:state.bag,toast:$('toasts').lastChild?.textContent}
 },cmd);
 console.log(cmd.slice(0,46),JSON.stringify(r));assert.ok(r.steps<3600)
};
const walkToBuilding=type=>step("approach({...state.buildings.find(b=>b.type==='"+type+"'),kind:'building'})");
const cross=async id=>{
 await step('approach(getTrails().find(q=>q.to==='+id+'))');
 await test("panelType==='road'");await tap('[onclick^="crossTrail"]');
 await test('state.region==='+id)
};
const site=good=>step("approach(fieldTargets().filter(q=>q.good==='"+good+"').sort((a,b)=>dist(player,a)-dist(player,b))[0])");
async function place(t,name){
 await p.evaluate(t=>{if(panelOpen)closePanel();openBuild(true,t==='cabin'?'home':'camp')},t);
 await tap(t==='cabin'?'[aria-label="Place cedar hut"]':'[aria-label="Pitch canvas tent"]');
 if(!await p.evaluate(()=>dragGhost?.valid))throw Error(await p.evaluate(()=>$('fieldCheck')?.textContent||$('toasts').lastChild?.textContent||'No site'));await tap('#fieldConfirm');
 await p.locator('#fieldName').fill(name);await tap('.field-name button');
 await test('state.buildings.at(-1).name==='+JSON.stringify(name));
}
async function cache(id){
 await tap('[onclick="FrontierCamp.stock()"]');await tap('[onclick="transfer(\''+id+'\',1)"]');
 await test('stockAt.b.store.'+id+'===1')
}
await p.goto(url);
await p.evaluate(()=>localStorage.setItem('tenkaPhysical_v4','preserve-v9'));
await tap('#addBook summary');await p.locator('#seedBox').fill('371');await tap('#beginBtn');await tap('#pick-strong');await tap('#pick-woodsman');await tap('#pick-light');await tap('#setOut');
await test('!state.gold&&!state.buildings.length&&state.energy===100||(!state.gold&&!state.buildings.length&&state.energy>99)');
assert.deepEqual(await p.evaluate(()=>state.bag),{pack:1,tent:1,bedroll:1,knife:1,flint:1,flask:1,ration:4,wraps:1});
await site('timber');await site('stone');
await cross(4);await step('moveTo(34.5,14.5)');await site('story');await test("panelType==='reading'||panelOpen");
await step('approach(chests[0])');await test("panelType==='loot'");await tap('[onclick="takeAll()"]');
await cross(8);
await step('moveTo(32.5,17.5)');
await place('tent','Moon Gate');
await tap('[onclick*="pauseFor(8)"]');
await step('approach(doors[0])');await test("state.room==='farmhouse'");
await step("seekInside(homes[state.room].props.find(q=>q.type==='cabinet'))");await test("panelType==='loot'");await tap('[onclick="takeAll()"]');
await snap('Cabinet');
await step('seekInside(homes[state.room].exit)');await test('!state.room');
await walkToBuilding('tent');await cache('ration');await tap('[onclick^="openCampObject"]');await tap('[onclick="FrontierCamp.pack()"]');
await test('!state.buildings.length&&held("tent")===1&&held("ration")===5');
await step('moveTo(21.5,28.5)');
await place('cabin','Heron House');await walkToBuilding('cabin');await cache('cloth');
await p.evaluate(()=>closePanel());await snap('Homestead');
await cross(12);await step('moveTo(17.5,28.5)');await place('tent','Moon Basin camp');await walkToBuilding('tent');await cache('ration');
await p.evaluate(()=>closePanel());await snap('Basin');
const prior=await p.evaluate(()=>({slot:SAVE,bag:state.bag,home:state.regions[8].buildings[0],camp:state.buildings[0]}));
await p.reload();await tap('#beginBtn');
const current=await p.evaluate(()=>({slot:SAVE,bag:state.bag,home:state.regions[8].buildings[0],camp:state.buildings[0]}));
assert.deepEqual(current,prior);
await cross(8);await walkToBuilding('cabin');await test("state.buildings[0].name==='Heron House'&&state.buildings[0].store.cloth===1");
await tap('[onclick="FrontierCamp.stock()"]');await tap('[onclick="stockTab(1)"]');await tap('[onclick="transfer(\'cloth\',1)"]');
await test('held("cloth")===1&&!state.buildings[0].store.cloth');
await step('approach(doors[0])');await test('state.room==="farmhouse"&&Object.values(state.homeRecords.farmhouse.searched)[0].items.length===0');
await p.evaluate(()=>openJournal());await tap('[onclick="changeBook()"]');await tap('[onclick="newJourney()"]');await tap('#setOut');
await test('state.region===5&&state.buildings.length===0&&readBooks().length===2&&localStorage.tenkaPhysical_v4==="preserve-v9"');
assert.deepEqual(errors,[]);
console.log('PASS · zero start, four districts, discovery, campsite, sleep, scavenging, packing, named home, second camp, storage and re-entry. Original book preserved.');
await b.close();server.close()
})().catch(e=>{console.error(e);process.exit(1)})
