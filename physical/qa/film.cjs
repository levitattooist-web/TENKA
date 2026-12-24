// Capture a fixed-step review of the live renderer. Scenes use test loadouts. No change to wall-clock play.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');let root=process.cwd(),server=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.setHeader('Content-Type',f.endsWith('.webp')?'image/webp':f.endsWith('.js')?'text/javascript':'text/html');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>server.listen(8984,'127.0.0.1',r));let b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||path.join(root,'chromium-tmp/chromium'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],env:{...process.env,LD_LIBRARY_PATH:path.join(root,'chromium-tmp')}});let p=await b.newPage({viewport:{width:1200,height:800},hasTouch:true,isMobile:true,deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e)});p.on('console',e=>{if(e.type()==='error')console.log(e.text())});await p.addInitScript(()=>{const real=requestAnimationFrame;window.requestAnimationFrame=fn=>fn.name==='loop'?0:real(fn)});await p.goto('http://127.0.0.1:8984/'+(process.argv[2]||'physical.html'));const folder=process.env.TENKA_QA_DIR||'/tmp/tenka-evidence';fs.mkdirSync(folder,{recursive:true});
await p.locator('#beginBtn').tap();await p.waitForTimeout(650);
await p.evaluate(()=>{
 window.outMagnify=1.5;window.inMagnify=1.46;resize();drawWorld(0);
 window.tape=document.createElement('canvas');tape.width=420;tape.height=280;
});
for(let n=0;n<540;n+=10){
 const rows=await p.evaluate(start=>{
   const c=tape.getContext('2d');let rows=[];
   function place(x,y,face,night,day,armor){
    state.night=night;state.day=day;state.weather='clear';state.armor=armor;
    changeScene(null,x,y);Object.assign(player,{heading:face,bearing:face,dir:face,action:''});reveal(true);
   }
   for(let k=start;k<start+10;k++){
    if(k===13){chosenPace='walk';moveTo(6.5,26.5)}
    if(k===53)chosenPace='jog';
    if(k===103)approach(doors[0]);
    if(k===172&&state.room){chosenPace='walk';seekInside(activeRoomTargets().find(x=>x.kind==='slide'))}
    if(k===264&&state.room){chosenPace='jog';seekInside(activeRoomTargets().find(x=>x.label==='Tool shelf'))}
    if(k===330){
      if(panelOpen)closePanel();
      place(23.5,26.5,0,false,3,'coat');chosenPace='jog';state.weapon='cedarbow';
    }
    if(k===343)moveTo(29.5,26.5);
    if(k===426){
      place(10.5,19.5,4,true,2,'lamellar');chosenPace='walk';state.weapon='moonblade';
    }
    if(k===433)moveTo(8.5,16.5);
    if(k===519)faceToward(player,{x:9.5,y:17.5});
    update(1/60);update(1/60);drawWorld(1/30);
    const gain=Math.max(tape.width/canvas.width,tape.height/canvas.height),w=Math.round(canvas.width*gain),h=Math.round(canvas.height*gain);
    c.imageSmoothingEnabled=false;c.drawImage(canvas,Math.round((tape.width-w)/2),Math.round((tape.height-h)/2),w,h);
    rows.push(tape.toDataURL('image/png').split(',')[1]);
    if(k%30===0)console.log(k,state.room,player.x,player.y);
   }
   return rows;
 },n);
 for(let i=0;i<rows.length;i++)fs.writeFileSync(path.join(folder,String(n+i).padStart(4,'0')+'.png'),Buffer.from(rows[i],'base64'));
 if(n%30===0)console.log(n,await p.evaluate(()=>[state.room,player.x,player.y,player.gait,player.action,!!panelOpen]));
}
assert.deepEqual(errors,[]);await b.close();server.close()})().catch(e=>{console.error(e);process.exit(1)})
