/* Staged visits to the three heirloom caches. A real assigned home, work shifts,
   and reloads test production totals separately from movement and combat. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=process.cwd();
const host=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('.css')?'text/css':file.endsWith('.mp3')?'audio/mpeg':file.endsWith('.webp')?'image/webp':file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');
 fs.createReadStream(file).pipe(res)
});
let browser,page;
(async()=>{
 await new Promise(r=>host.listen(0,'127.0.0.1',r));
 const exe=process.env.CHROMIUM_PATH||path.join(root,'chromium-tmp','chromium');
 browser=await chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe,env:{...process.env,LD_LIBRARY_PATH:path.dirname(exe)}}:{})});
 page=await browser.newPage({viewport:{width:1194,height:834},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 page.setDefaultTimeout(18000);
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 const tap=s=>page.locator(s).first().tap();
 const snap=async name=>{if(process.env.TENKA_QA_DIR)await page.screenshot({path:path.join(process.env.TENKA_QA_DIR,'rewards-'+name+'.png'),scale:'css'})};
 await page.goto('http://127.0.0.1:'+host.address().port+'/province.html');
 await page.evaluate(()=>{$('seedBox').value='461352'});
 await tap('#beginBtn');await tap('#setOut');await page.waitForFunction(()=>!paused);

 const run=(f,arg)=>page.evaluate(f,arg);
 const home=await run(()=>[player.x,player.y]);
 await run(()=>{
  const audio=sfx;window.heard=[];
  sfx=function(key,...params){if(['rare','homecoming'].includes(key))window.heard.push(key);return audio(key,...params)};
  return true
 });
 // Test equipment, comparison and the physical item dropped by the player.
 for(const [id,site,index] of [['reedblade','lock','reach'],['nightsteel','lantern','night'],['sashcoat','shaft','haori']]){
   const result=await run(([id,site,index])=>{
     const anchor=site==='shaft'?RuinLand.portals.find(q=>q.id==='in-shaft').to:RuinLand.sites.find(q=>q.id===site);
     state.ruin.cave=site==='shaft'?'shaft':null;streamHere(anchor,true);
     enemies.forEach(q=>q.hp=0);
     const c=chests.find(q=>q.id==='heirloom-'+index);
     changeScene(null,c.x-.7,c.y);
     if(!canTouch(c)||!walkable(c.x,c.y))throw Error('Inaccessible '+index);
     interact(c);
     return [c.items[0].id,ITEMS[id].image.src.length,$('panelBody').querySelector('.r-vs')?.textContent]
   },[id,site,index]);
   assert.equal(result[0],id);assert.ok(result[1]>160);assert.match(result[2],/vs /);
   if(id==='reedblade')await snap('gear');
   await tap('[onclick="takeAll()"]');
   assert.equal(await run(id=>held(id),id),1);
   await tap('#bagBtn');await tap('[onclick*="useGood"][onclick*="'+id+'"]');
   assert.ok(await run(id=>wearing(id),id));
   await run(()=>closePanel());
   if(id==='reedblade')assert.ok(await run(()=>ITEMS[state.weapon].reach>2.1&&weaponDamage()===20));
   if(id==='nightsteel'){
     const diff=await run(()=>{let base=weaponDamage();state.night=true;let dark=weaponDamage();state.night=false;return dark-base});
     assert.equal(diff,11)
   }
   if(id==='sashcoat')assert.equal(await run(()=>cap()),29);
 }
 assert.deepEqual(await run(()=>window.heard),['rare','rare','rare']);
 await run(()=>{
   // A loose weapon, ammunition and the early firearm all have to be Canvas drawables.
   const a=player;
   for(const id of ['reedblade','nightsteel','sashcoat','arrow','matchlock','shot']){
     drawPackObject({x:a.x,y:a.y,type:'drop',items:[{id,n:1}]},screen(a.x,a.y))
   }
   state.ruin.cave=null;streamHere(state.ruin.rescue,true);changeScene(null,621,576);
   for(const e of enemies)e.hp=0;
   const crate=chests.find(o=>o.id==='iron-ark');interact(crate);takeAll();
   if(panelOpen)closePanel();
   interact(RuinHearth.targets()[0]);RuinHearth.recruit('cloth');closePanel()
 });
 const result=await run(home=>{
    const [x,y]=home;streamHere({x,y},true);changeScene(null,x,y);chooseBuild('braced');confirmNewBuild();
    const b=state.buildings[0];RuinHearth.settle(b.id);RuinHearth.feed('ration');closePanel();
    RuinHearth.tick(.3);
    const p={x:x+7,y:y};
    streamHere(p,true);changeScene(null,p.x,p.y);RuinHearth.tick(.3);advanceHours(1);
    changeScene(null,x,y);RuinHearth.tick(.3);
    if(b.lastReturn)throw Error('Short stroll triggered an expedition');
    const far=RuinLand.sites.find(q=>q.id==='works');
    streamHere(far,true);changeScene(null,far.x,far.y);RuinHearth.tick(.3);
    advanceHours(16,true);save();
    return {record:b.road,store:b.store}
 },home);
 assert.equal(result.record.shifts,2);
 assert.deepEqual(result.record.made,{iron:1,stone:2,cloth:1});
 assert.deepEqual(result.record.used,{ration:1});
 assert.deepEqual(result.store,result.record.made);
 await page.reload();await tap('#beginBtn');await page.waitForFunction(()=>booted&&!paused);
 const summary=await run(home=>{
   const sounds=[],audio=sfx;sfx=(k,...args)=>{if(k==='homecoming')sounds.push(k);return audio(k,...args)};
   const [x,y]=home;streamHere({x,y},true);changeScene(null,x,y);RuinHearth.tick(.3);RuinHearth.tick(.3);
   const b=state.buildings[0];
   return [b.lastReturn,$('roadWelcome')?.textContent,sounds,b.id]
 },home);
 assert.equal(summary[0].shifts,2);assert.deepEqual(summary[0].made,result.record.made);
 assert.match(summary[1],/1 rice parcel/);assert.match(summary[1],/1 iron/);
 assert.match(summary[1],/Ren/);assert.deepEqual(summary[2],['homecoming']);
 await page.waitForTimeout(650);await snap('homecoming');
 assert.ok(await run(()=>state.journal.some(text=>text.includes('1 iron')&&text.includes('1 rice parcel'))));
 await page.reload();await tap('#beginBtn');await page.waitForFunction(()=>booted&&!paused);
 assert.ok(await run(()=>!$('roadWelcome')&&state.buildings[0].lastReturn.shifts===2&&wearing('sashcoat')&&wearing('nightsteel')&&cap()===29));
 const boxes=await run(()=>{
   const out=[];
   for(const name of ['lock','lantern','shaft']){
     const anchor=name==='shaft'?RuinLand.portals.find(q=>q.id==='in-shaft').to:RuinLand.sites.find(q=>q.id===name);
     streamHere(anchor,true);out.push(chests.find(q=>q.id.startsWith('heirloom-')).items.length)
   }
   return out
 });
 assert.deepEqual(boxes,[0,0,0]);assert.deepEqual(errors,[]);
 console.log('PASS · three heirlooms, comparisons, drop rendering, 16-hour expedition, completed shifts, journal and reload',summary[1]);
})().catch(async e=>{
 console.error(e);
 if(page){
   console.error(await page.evaluate(()=>({body:document.body.innerText.slice(-700),state:typeof state==='undefined'?null:state.ruin?.hearth})).catch(()=>null));
 }
 process.exitCode=1
}).finally(async()=>{await browser?.close();host.close()});
