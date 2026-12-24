/* Run from the game root with Node + Playwright. This exercises the rendered
   Frontier build in a disposable browser context. The opening uses touch.
   Later economy tests inject fixtures and call the same commands as the UI. */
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
 await p.goto('http://127.0.0.1:'+httpd.address().port+'/frontier.html');
 const tap=s=>p.locator(s).first().tap();
 const snap=async s=>{if(process.env.TENKA_QA_DIR)await p.screenshot({path:path.join(process.env.TENKA_QA_DIR,'camp-'+s+'.png'),scale:'css'})};
 const point=async pos=>{
   let [x,y]=await p.evaluate(({x,y})=>{
     const a=screen(x,y),r=canvas.getBoundingClientRect();
     return [r.left+a.x*r.width/canvas.width,r.top+a.y*r.height/canvas.height]
   },pos);
   await p.touchscreen.tap(x,y)
 };
 await tap('#beginBtn');
 await p.waitForFunction(()=>!paused);
 const initial=await p.evaluate(()=>({gold:state.gold,bag:state.bag,sites:state.buildings.length}));
 assert.equal(initial.gold,0);assert.equal(initial.bag.tent,1);assert.equal(initial.sites,0);
 await tap('#buildBtn');await snap('menu');
 await tap('[aria-label="Pitch canvas tent"]');
 const choice=await p.evaluate(()=>({ghost:dragGhost,bad:{x:player.x,y:player.y}}));
 assert.ok(choice.ghost.valid);
 await point(choice.bad);assert.equal(await p.locator('#fieldConfirm').isDisabled(),true);
 await point(choice.ghost);assert.equal(await p.locator('#fieldConfirm').isDisabled(),false);
 await tap('[onclick*="rotate"]');await snap('placement');await tap('#fieldConfirm');
 assert.ok(await p.evaluate(()=>state.buildings[0].flip&&!held('tent')));
 await p.locator('#fieldName').fill('Fern Pass');await tap('.field-name button');await snap('named');
 const before=await p.evaluate(()=>24*state.day+state.hour);
 await tap('[onclick*="pauseFor(8)"]');
 assert.ok(await p.evaluate(()=>24*state.day+state.hour)-before>=7.999);
 assert.equal(await p.evaluate(()=>state.buildings[0].name),'Fern Pass');
 await point(choice.ghost);
 await p.waitForFunction(()=>panelOpen&&panelType==='camp');
 await tap('[onclick*="stock()"]');
 await tap('[onclick*="transfer(\'ration\',1)"]');
 assert.ok(await p.evaluate(()=>held('ration')===3&&state.buildings[0].store.ration===1));
 await p.reload();await tap('#beginBtn');
 await p.waitForFunction(()=>!paused);
 assert.ok(await p.evaluate(()=>state.buildings[0].name==='Fern Pass'&&held('ration')===3&&state.buildings[0].store.ration===1));
 await point(choice.ghost);await p.waitForFunction(()=>panelOpen&&panelType==='camp');
 await tap('[onclick*="stock()"]');await tap('[onclick*="stockTab(1)"]');
 await tap('[onclick*="transfer(\'ration\',1)"]');
 assert.ok(await p.evaluate(()=>held('ration')===4&&!state.buildings[0].store.ration));
 console.log('Touch placement, rotation, rejection, property naming, eight hours of sleep, storing, reloading and retrieval passed.');
 const report=await p.evaluate(()=>{
   const steps=[];
   function check(ok,msg){if(!ok)throw Error(msg);steps.push(msg)}
   const home=()=>state.buildings.at(-1);
   let q=home();q.store={timber:8};
   const previous=state.bag.ration;state.bag.fieldkit=1;state.bag.stone=3;
   openCampObject(q);FrontierCamp.pack();
   check(home()===q&&q.store.timber===8&&!held('tent')&&!held('timber')&&held('ration')===previous,'Overweight packing rolls back atomically');
   delete state.bag.stone;
   q.store={cloth:1};
   openCampObject(q);FrontierCamp.pack(true);
   check(held('tent')===1&&!held('fieldkit')&&q.store.cloth===1&&q.type==='chest','Loaded cache survives packing');
   openCampObject(q);FrontierCamp.pack();
   check(held('fieldkit')&&held('cloth')===1&&!home(),'Store and contents recovered');
   const settle=(id)=>{
    chooseBuild(id);if(!dragGhost?.valid)throw Error('No site for '+id);
    confirmNewBuild();if(buildMode)throw Error('Failed to place '+id);
    return home()
   };
   const resupply=extra=>{state.bag={...extra,pack:1,knife:1,wraps:1,flint:1};state.gold=300};
   resupply({tent:1,cloth:2,repair:2,toolroll:1,silk:1});
   q=settle('tent');openCampObject(q);
   FrontierCamp.upgrade();check(q.kit==='stormtent'&&q.level===2,'Storm tent upgrade');
   FrontierCamp.upgrade();check(q.level===3&&FrontierCamp.bench(),'Expedition tent bench');
   FrontierCamp.pack();check(held('expedition')===1,'Upgraded shelter packs intact');
   q=settle('expedition');resupply({timber:4,stone:2,repair:1});
   openCampObject(q);FrontierCamp.upgrade();FrontierCamp.pack();
   check(q.level===4&&home()===q&&!held('expedition'),'Permanent expedition outpost');
   // Move the test character to a second clearing for the independent recipes.
   Object.assign(player,{x:8.4,y:32.2});
   resupply({timber:2,herb:1,rice:1,pot:1});
   q=settle('fire');openCampObject(q);FrontierCamp.cook();
   check(held('stew')===1&&held('pot')===1&&!held('rice')&&!held('herb'),'Cooking consumes ingredients once');
   FrontierCamp.extinguish();check(!state.buildings.some(q=>q.type==='fire'),'Fire can be extinguished');
   resupply({timber:3,cloth:2});
   FrontierCamp.make('tent');check(held('tent')===1&&held('timber')===2&&!held('cloth'),'Additional tent crafted');
   FrontierCamp.make('fieldkit');check(held('fieldkit')===1&&!held('timber'),'Field chest crafted');
   resupply({timber:4,stone:1});
   q=settle('cabin');openCampObject(q);
   check(q.type==='cabin'&&!held('timber')&&!held('stone'),'Permanent structure paid for');
   resupply({timber:5,stone:2,iron:1});FrontierCamp.upgrade();
   check(q.level===2&&FrontierCamp.bench(),'Residence upgrade adds bench');
   closePanel();
   let h=doors.find(q=>q.id==='farmhouse');
   Object.assign(player,{x:h.x,y:h.y});enterHome(h);
   resupply({timber:2,cloth:1});
   openBuild();FrontierCamp.reclaim();let deed=home();
   check(deed.room==='farmhouse'&&!held('cloth')&&!held('timber'),'Abandoned property reclaimed');
   resupply({timber:3,repair:1});FrontierCamp.upgrade();
   check(deed.level===2&&FrontierCamp.bench(),'Private workshop restored');
   resupply({timber:2,iron:1,cloth:1});FrontierCamp.page('kit');
   const indoorRecipe=document.querySelector('[aria-label="Make folding workbench"]');
   if(indoorRecipe)indoorRecipe.click();
   check(held('toolroll')===1,'Advanced field equipment crafted indoors');
   deed.store={tea:1};closePanel();Object.assign(player,{x:6.5,y:9.45});insideInteract(homes.farmhouse.exit);save();
   const region=state.region;
   loadDistrict(6);
   Object.assign(player,{x:19.5,y:20.5});
   resupply({timber:4,stone:3,seed:1,flask:1});
   const field=settle('garden'),well=settle('well');
   state.water=0;openCampObject(well);FrontierCamp.refill();
   check(state.water===3,'Flask replenished from the well');
   advanceHours(24);openCampObject(field);FrontierCamp.harvest();FrontierCamp.harvest();
   check(held('rice')===2&&held('herb')===1,'Irrigated fertile harvest once per day');
   closePanel();
   let testCount=0;
   for(let i=0;i<16;i++){
     loadDistrict(i);
     let valid=false;
     for(let y=5;y<H-5&&!valid;y+=4)for(let x=5;x<W-5&&!valid;x+=4){
       if(!walkable(x+.5,y+.5))continue;
       Object.assign(player,{x:x+.5,y:y+.5});
       valid=['tent','cabin'].every(t=>{let a=firstFree(t);return validPlacement(t,a.x,a.y,null)})
     }
     if(valid)testCount++;
   }
   check(testCount===16,'Dry tent and cabin sites found across all 16 districts');
   loadDistrict(10);
   const owner=Object.values(homes).find(h=>h.owned);
   state.room=owner.id;resupply({timber:2,cloth:1});FrontierCamp.reclaim();
   check(!state.buildings.some(b=>b.type==='deed')&&held('cloth')===1,'Occupied home cannot be claimed');
   state.room=null;loadDistrict(region);
   check(home().store.tea===1&&home().level===2&&home().room==='farmhouse','Restored property and stores survived district unload');
   return steps
 });
 console.log(report);
 assert.deepEqual(errors,[]);
})().catch(async e=>{console.error(e);if(p)console.log((await p.locator('body').innerText()).slice(-600));process.exitCode=1}).finally(async()=>{await browser?.close();httpd.close()});
