const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');let root=process.cwd(),server=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.setHeader('Content-Type',f.endsWith('.webp')?'image/webp':f.endsWith('.js')?'text/javascript':'text/html');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>server.listen(8975,'127.0.0.1',r));let b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||path.join(root,'chromium-tmp/chromium'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],env:{...process.env,LD_LIBRARY_PATH:path.join(root,'chromium-tmp')}});let p=await b.newPage({viewport:{width:1366,height:1024},hasTouch:true,isMobile:true,deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e)});p.on('console',e=>{if(e.type()==='error')console.log(e.text())});await p.goto('http://127.0.0.1:8975/'+(process.argv[2]||'physical.html'));const folder=process.env.TENKA_QA_DIR||'/tmp/tenka-evidence';fs.mkdirSync(folder,{recursive:true});async function shot(file){await p.waitForTimeout(440);await p.screenshot({path:folder+'/'+file+'.png'})};await p.locator('#beginBtn').click();await p.waitForTimeout(350);
await p.waitForTimeout(1850);await shot("camp");
async function outdoors(x,y,n,day=1,night=false,weather='clear'){
 await p.evaluate(({x,y,n,day,night,weather})=>{
  if(state.room)changeScene(null,x,y);
  player.x=cam.x=x;player.y=cam.y=y;player.dir=0;
  state.night=night;state.weather=weather;state.day=day;player.hp=maxHP();
  reveal(true);updateHud();document.getElementById('toasts').innerHTML=''
 },{x,y,n,day,night,weather});await shot(n)
}
await outdoors(6.5,26.5,'path');
await outdoors(6.5,22.7,'door');
await outdoors(9.5,17.5,'village');
await outdoors(9.5,17.5,'lights',2,true);
await outdoors(9.5,17.5,'snow',6,false,'rain');
await outdoors(9.5,17.5,'fog',11,false,'mist');
await outdoors(25.8,26.5,'bridge',1);
await outdoors(25.8,26.5,'stream',4,false,'rain');
await outdoors(18.6,20.5,'ruins',3);
await outdoors(34,14.5,'shrine',1);
await outdoors(33.4,14.8,'shrine-moon',2,true);
for(let [i,name] of [[0,'cutter'],[1,'merchant'],[2,'inn']]){
 await p.evaluate(i=>{
  state.day=1;state.night=i===2;state.weather='clear';player.hp=maxHP();
  let door=doors[i];changeScene(null,door.x,door.y);enterHome(door);
  document.getElementById('toasts').innerHTML=''
 },i);
 await shot(name)
}
await p.setViewportSize({width:1024,height:1366});await shot('tallroom');
await outdoors(9.5,17.5,'tall');
await p.setViewportSize({width:1194,height:834});await outdoors(9.5,17.5,'tablet');await outdoors(9.5,17.5,'tablet-night',2,true);
await p.evaluate(()=>{let v=props.find(o=>o.type==='home'&&o.home==='farmhouse');player.x=cam.x=v.x-1.9;player.y=cam.y=v.y-2.7;reveal();updateHud()});
await shot("back");
assert.deepEqual(errors,[]);console.log('PASS: all cameras rendered');
await b.close();server.close()})().catch(e=>{console.error(e);process.exit(1)})
