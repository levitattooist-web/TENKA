// Run from TENKA root: node lantern/qa/legacy.cjs. Requires Playwright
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
    const button=name=>page.getByRole('button',{name});
    const src=base+'/renaissance.html',dst=base+'/lantern.html';
    await page.goto(src);await page.locator('#beginBtn').tap();
    let original=await page.evaluate(()=>{
     state.day=5;startExpedition(true);state.gold=156;state.stash.ironblade=1;state.stash.coat=1;equip("ironblade");equip("coat");
     state.discovered.cairn=true;
     state.buildings.push({type:"cabin",id:"cabin-seven",x:5.5,y:28.5});
     chests.find(c=>c.id==='trail').items=[];enemies.find(e=>e.id==='b1').hp=0;
     changeScene(null,6.5,22.5);enterHome(doors[0]);
     const id=homes.farmhouse.props.find(o=>o.label==='Winter cupboard').id;
     state.homeRecords.farmhouse.searched[id]={items:[]};state.homeRecords.farmhouse.slide=true;
     state.roomDrops.push({id:"clue-loose",room:"farmhouse",items:[{id:"rice",n:1}],x:5.5,y:7.5});
     save();return JSON.parse(localStorage.getItem(SAVE))
    });
    assert.equal(original.room,'farmhouse');
    await page.goto(dst);await page.waitForFunction(()=>!paused&&cachedInterior);
    const test=await page.evaluate(()=>{
      let old=localStorage.getItem("tenkaRenaissance_v2");save();
      return {old,newData:JSON.parse(localStorage.getItem(SAVE)),winter:valleySeason(),key:SAVE}
    });
    assert.equal(test.winter,'winter');assert.equal(test.key,'tenkaLantern_v3');
    for(let k of ['day','night','gold','position','stash','bag','armor','weapon','buildings','room','roomDrops','homeRecords','stats','discovered','chestData','enemyData']){
     assert.deepEqual(test.newData[k],original[k],k)
    }
    await page.evaluate(()=>{state.gold+=15;save()});
    await page.reload();await page.waitForFunction(()=>cachedInterior);
    assert.equal(await page.evaluate(()=>state.gold),171);
    assert.equal(await page.evaluate(()=>localStorage.getItem("tenkaRenaissance_v2")),test.old);
    console.log("PASS v7 indoor import, dropped rice, open screen, empty cupboard, gear, building, monsters, wealth, exploration and v7 isolation");
    await page.evaluate(()=>{changeScene(null,8.4,32.2);state.stash.timber=100;state.stash.cloth=100;state.stash.iron=100;state.stash.stone=100;state.gold=900;state.day=1;state.night=false;updateHud()});
    await page.waitForFunction(()=>groundAtlas&&Object.values(valleyAtlas).every(([x,y,im])=>im.complete&&im.naturalWidth>0));
    const frames=await page.evaluate(()=>{
     for(let [type,x,y] of [['stall',11.5,31.5],['smith',6.5,35.5],['well',8.5,29.5],['lantern',4.5,30.5]]){
       if(!validPlacement(type,x,y,null))throw Error('placement '+type);
       chooseBuild(type);dragGhost={type,x,y,valid:true};confirmNewBuild()
     }
     let seasons=[];
     for(let day of [1,6,11,16,21]){
       state.day=day;drawWorld(.016);seasons.push(valleySeason());
     }
     state.day=1;state.night=false;save();updateHud();document.getElementById("toasts").innerHTML='';
     return [seasons,state.buildings.map(s=>s.type),Object.keys(valleyAtlas).length]
    });
    assert.deepEqual(frames[0],["autumn","winter","spring","summer","autumn"]);
    for(let id of ["cabin","smith","stall","well","lantern"])assert.ok(frames[1].includes(id));
    console.log("PASS four seasons, "+frames[2]+" cutouts decoded, camp building placement");
    await page.waitForTimeout(800);
    if(process.env.TENKA_QA_DIR)await page.screenshot({path:path.join(process.env.TENKA_QA_DIR,"expanded.png")});
    await page.reload();await page.waitForFunction(()=>groundAtlas);
    assert.deepEqual(await page.evaluate(()=>state.buildings.map(s=>s.type)),frames[1]);
    assert.deepEqual(errors,[]);
  }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
