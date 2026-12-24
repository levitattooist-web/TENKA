// Exercise the active map and field controls against a disposable, touch-enabled profile.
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
 const width=Number(process.env.ATLAS_WIDTH||1180),height=Number(process.env.ATLAS_HEIGHT||Math.floor(width*.75));
 p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 p.setDefaultTimeout(6000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 const url='http://127.0.0.1:'+server.address().port+'/';
 await p.goto(url+'frontier.html');
 const button=name=>p.getByRole('button',{name,exact:true}).tap();
 const snap=async name=>{if(process.env.TENKA_QA_DIR){await p.waitForTimeout(240);await p.screenshot({path:path.join(process.env.TENKA_QA_DIR,'atlas-'+name+'.png'),scale:'css'})}};
 await p.locator("#addBook summary").tap();
 if(await p.locator('#seedBox').count())await p.locator('#seedBox').fill(process.env.TENKA_ATLAS_SEED||'393338');
 await p.locator('#beginBtn').tap();
 await p.waitForTimeout(360);
 const tapMap=async (x,y)=>{const a=await p.locator('#bigMap').boundingBox();await p.touchscreen.tap(a.x+x*a.width/440,a.y+y*a.height/396)};
 if(process.env.TENKA_ATLAS_ROUTE){
   // From a fresh start, walk the river road and read the ferryman's only chart.
   const path=await p.evaluate(()=>{
     moveTo(19.5,26.5);
     for(let j=0;j<600&&(waypoints.length||pending);j++)update(1/60);
     const spot=fieldTargets().find(q=>q.good==='story');
     if(!spot)throw Error('No letter on riverbank');
     approach(spot);
     for(let j=0;j<600&&(waypoints.length||pending);j++)update(1/60);
     return {chart:held('chart'),log:fieldLog().lore,x:player.x,y:player.y}
   });
   console.log(path);assert.equal(path.chart,1);
   await p.waitForTimeout(1300);await snap('letter');
   await button('Keep travelling');
   await p.evaluate(()=>openInventory());await button('Read');
   await p.evaluate(()=>openMap());
   await button('Province');await tapMap(168,48);
   await p.waitForTimeout(3650);await snap('first-chart');
   assert.equal(await p.evaluate(()=>held('chart')),0);
   assert.deepEqual(errors,[]);
   return;
 }
 await p.getByRole('button',{name:'Map',exact:true}).tap();
 await snap('local');
 const data=await p.evaluate(()=>({
  day:state.day,region:state.region,locals:fieldTargets().map(q=>[q.id,q.x,q.y]),x:player.x,y:player.y
 }));
 console.log(data);
 assert.equal(data.region,5);assert(data.locals.length);
 await button('+ Pin');
 const [cx,cy]=[18+data.x*404/46,198+(data.y-21)*404/46];
 await tapMap(cx,cy);
 const marker='Oars & amber <gem> "stone"';
 await p.locator('#ftName').fill(marker);
 await button('Save pin');assert.equal(await p.evaluate(()=>state.marks.length),1);
 assert.equal(await p.locator('#panelBody gem').count(),0);
 assert.equal(await p.locator('#panelBody .ft-row span').first().textContent(),marker);
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem(SAVE)).marks[0].note),marker);
 await button('Province');await snap('fog');
 await p.evaluate(()=>{addCargo('chart');useGood('chart');FrontierAtlas.sheet('province')});await snap('read');
 assert.equal(await p.evaluate(()=>held('chart')),0);
 assert.equal(await p.evaluate(()=>Object.values(state.atlas).filter(v=>v.charted).length),3);
 await p.evaluate(()=>{for(let i=0;i<16;i++)fieldLog(i).charted=true;FrontierAtlas.sheet('province')});await snap('all');
 await tapMap(64,49);
 assert.equal(await p.locator('.ft-way h3').textContent(),'Frostpine Pass');
 await p.locator('.ft-way button').tap();
 console.log(await p.evaluate(()=>({route:fieldRouteTarget(),walking:waypoints.length,sig:lastMapSignature})));
 assert.equal(await p.evaluate(()=>state.atlas.destination),0);
 await p.evaluate(()=>{openMap();FrontierAtlas.stop()});
 await button('Remove note');assert.equal(await p.evaluate(()=>state.marks.length),0);
 // Gather through the atlas. Advance the same movement ticks as gameplay.
 for(let [label,item] of [['Gather cedar','timber'],['Gather stone','stone'],['Pick herbs','herb']]){
   await p.locator('#panelBody .ft-link').filter({hasText:label}).first().tap();
   const stock=await p.evaluate(id=>{
     for(let n=0;n<600&&(waypoints.length||pending);n++)update(1/60);
     const r={item:id,n:held(id),ready:fieldTargets().filter(q=>q.good===id).length};
     openMap();return r
   },item);
   console.log(stock);assert(stock.n>0);
 }
 const checkpoint=await p.evaluate(()=>{
   const record={...state.harvest};save();
   const key=SAVE;
   closePanel();activate(JSON.parse(localStorage.getItem(key)),key);
   const restored=JSON.stringify(record)===JSON.stringify(state.harvest);
   const removed=!fieldTargets().some(q=>record[q.id]);
   state.day+=3;
   const regrown=Object.keys(record).every(k=>fieldNodes.some(q=>q.id===k&&fieldReady(q)));
   return {restored,removed,regrown}
 });
 console.log(checkpoint);assert(Object.values(checkpoint).every(Boolean));
 const runs=await p.evaluate(()=>{
   let out={total:0,lore:0,unreachable:[],resources:{},sampled:[]};
   paused=true;
   for(let i=0;i<16;i++){
     const id=(5+i)%16;
     loadDistrict(id);
     const origin=id===5?brandNew(state.seed).position:getTrails()[0];
     const start={x:Math.floor(origin.x)+.5,y:Math.floor(origin.y)+.5};
     const queue=[start],visited=new Set([keyAt(start.x,start.y)]);
     // Check actor-sized walks on a cardinal flood. A solid resource is
     // approachable if the surrounding lane lies within contact range.
     for(let k=0;k<queue.length;k++){
       const q=queue[k];
       for(let [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
         let x=q.x+a,y=q.y+b,s=keyAt(x,y);
         if(!visited.has(s)&&walkable(x,y)){visited.add(s);queue.push({x,y})}
       }
     }
     let resources={};
     for(let q of fieldNodes){
       let near=queue.find(p=>canTouch(q,p));
       if(!near)out.unreachable.push([id,q.id,q.x,q.y]);
       out.total++;if(q.good==='story')out.lore++;
       resources[q.good]=(resources[q.good]||0)+1;
       if(!near||out.sampled.includes(q.good)||!fieldReady(q))continue;
       Object.assign(player,near);state.bag={pack:1,knife:1,flask:1};state.water=1;
       reveal(true);fieldInteract(q);closePanel();
       if(q.good==='story'){
         if(!fieldLog(id).lore?.[q.id]||!held(q.prize)||fieldReady(q))throw Error('Missing record or gift '+q.id);
         fieldInteract(q);if(held(q.prize)>1)throw Error('Duplicate gift');
       }else if(q.good==='water'){
         if(state.water!==3)throw Error('Dry source');
       }else if(!held(q.good)||fieldReady(q))throw Error('Gather failed '+q.id);
       out.sampled.push(q.good);
     }
     out.resources[id]=resources;
   }
   return out
 });
 console.log(runs);assert.equal(runs.lore,31);assert.deepEqual(runs.unreachable,[]);
 assert.equal(runs.sampled.length,9);
 assert.deepEqual(errors,[]);
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();server.close()});
