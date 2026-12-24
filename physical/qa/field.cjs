const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');let root=process.cwd(),server=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.setHeader('Content-Type',f.endsWith('.webp')?'image/webp':f.endsWith('.js')?'text/javascript':'text/html');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>server.listen(8786,'127.0.0.1',r));let b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||path.join(root,'chromium-tmp/chromium'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],env:{...process.env,LD_LIBRARY_PATH:path.join(root,'chromium-tmp')}});let p=await b.newPage({viewport:{width:1366,height:1024},hasTouch:true,isMobile:true,deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e)});p.on('console',e=>{if(e.type()==='error')console.log(e.text())});await p.goto('http://127.0.0.1:8786/'+(process.argv[2]||'physical.html'));const folder=process.env.TENKA_QA_DIR||'/tmp/tenka-evidence';fs.mkdirSync(folder,{recursive:true});async function shot(file){await p.waitForTimeout(440);await p.screenshot({path:folder+'/'+file+'.png'})};await p.locator('#beginBtn').click();await p.waitForTimeout(350);
const assertZoom=async()=>p.evaluate(()=>{
 const {width,height}=canvas.getBoundingClientRect();
 if(Math.abs(width/height-viewport.w/viewport.h)>.008)throw Error("stretched view");
 let r=canvas.getBoundingClientRect(),mark=screen(player.x,player.y);
 const f=pointFromEvent({clientX:r.left+mark.x*width/canvas.width,clientY:r.top+mark.y*height/canvas.height});
 const ground=worldAt(f.sx,f.sy);
 if(dist(player,ground)>.06)throw Error('zoom mapping');
});
await p.locator('#lens button').last().tap();await assertZoom();await p.locator('#lens button').last().tap();await assertZoom();
await p.waitForTimeout(1500);await shot('welcome');
console.log(await p.evaluate(()=>{
 const times=[],types={};for(let o of props)if(o.art?.match(/b_tree_pine|b_tree_oak_large|j_pine_garden|j_ginkgo_gold/)){
  let v=sceneryFrame(o);if(v)(types[o.art]??=[]).push(v.sy)
 }
 return Object.entries(types).map(([type,all])=>[type,all.length,Math.min(...all),Math.max(...all)]);
}));
async function set(x,y,heading,night=false,day=1,weather='clear'){
 await p.evaluate(args=>{
  const [x,y,heading,night,day,weather]=args;
  if(state.room)changeScene(null,x,y);
  Object.assign(player,{x,y,bearing:heading,heading,dir:Math.round(heading)%8,action:'',hp:maxHP()});
  cam.x=x;cam.y=y;state.night=night;state.day=day;state.weather=weather;
  reveal(true);updateHud();document.getElementById('toasts').innerHTML=''
 },[x,y,heading,night,day,weather]);await p.waitForTimeout(450);
}
await set(9.5,17.5,7);await shot("yard");
await set(9.5,17.5,1,true);await shot("lamps");
await set(11.5,19.67,7);await shot("farm");
await set(23.5,30.5,6);await shot("angler");
await set(25.6,26.6,2);await shot("bridge-detail");
await set(8.1,31.62,7);
console.log(await p.evaluate(()=>{
 const report=[];
 for(let [type,x,y] of [['workbench',4.5,28.5],['smith',6.5,28.5],['stall',10.5,34.5],['rack',6.5,34.5],['garden',5.5,33.5],['trophy',8.5,29.5]]){
  let valid=validPlacement(type,x,y);report.push([type,valid]);if(valid)state.buildings.push({type,x,y,id:type+'-test'});
 }
 state.weapon='moonblade';state.armor='lamellar';return report;
}));
await p.waitForTimeout(1550);await shot("makers");
await set(5.85,30.29,1.5);await shot('workshop');
await set(9.5,17.5,1);await p.evaluate(()=>{let door=doors[1];changeScene(null,door.x,door.y);enterHome(door);state.armor="coat";});
await p.waitForTimeout(700);await p.locator('#lens button').last().tap();await p.locator('#lens button').last().tap();
await p.evaluate(()=>{moveTo(4.4,6.2)});await p.waitForTimeout(1700);await shot("study");await assertZoom();
console.log(await p.evaluate(()=>TenkaBodies.metrics));
assert.deepEqual(errors,[]);await b.close();server.close()})().catch(e=>{console.error(e);process.exit(1)})
