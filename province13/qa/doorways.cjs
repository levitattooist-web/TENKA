// Run from the game root with Node and Playwright. Isolate the doorway test
// by placing the wanderer on each doorstep. All crossings run in real time.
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
 p=await browser.newPage({viewport:{width:1194,height:834},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 p.setDefaultTimeout(12000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.goto('http://127.0.0.1:'+httpd.address().port+'/province.html');
 const tap=s=>p.locator(s).first().tap();
 await tap('#beginBtn');await tap('#setOut');
 await p.waitForFunction(()=>booted&&!paused);
 const touch=async q=>{
   const [x,y]=await p.evaluate(q=>{
     const r=canvas.getBoundingClientRect(),pt=screen(q.x,q.y);
     return [r.left+pt.x*r.width/canvas.width,r.top+pt.y*r.height/canvas.height]
   },q);
   await p.touchscreen.tap(x,y)
 };
 const check=async id=>{
   await p.waitForFunction(id=>state.room===id,id);
   assert.deepEqual(errors,[]);
   const start=await p.evaluate(()=>visualTime);
   await p.waitForFunction(t=>visualTime>t+.18,start);
   const frame=await p.evaluate(()=>{
     const sample=document.createElement('canvas');
     sample.width=32;sample.height=20;
     const g=sample.getContext('2d');
     g.drawImage(canvas,0,0,32,20);
     const colors=new Set(new Uint32Array(g.getImageData(0,0,32,20).data.buffer)).size;
     return {colors,saved:JSON.parse(localStorage[SAVE]).room};
   });
   assert.ok(frame.colors>10,'Blank scene after entering '+(id||'the street'));
   assert.equal(frame.saved,id);assert.deepEqual(errors,[]);
   return frame.colors
 };
 for(let pass=0;pass<2;pass++){
   for(const id of ['farmhouse','merchant','inn']){
     const q=await p.evaluate(id=>{
       const d=doors.find(o=>o.id===id);
       player.x=cam.x=d.x;player.y=cam.y=d.y+.13;cameraLift=heightAt(d.x,d.y);reveal(true);
       return d
     },id);
     await touch(q);
     let inside=await check(q.id);
     if(!pass){
       await p.reload();await tap('#beginBtn');await check(q.id)
     }
     const exit=await p.evaluate(()=>homes[state.room].exit);
     await touch(exit);
     const outside=await check(null);
     console.log(pass,q.id,'sampled colours inside / outside',inside,outside)
   }
   await p.evaluate(()=>{graphicsMode='performance';soundOn=false})
 }
 // Re-enter from the doorstep via E and walk through the exit without
 // touching it. The positive world Y direction is S + A.
 await p.keyboard.press('e');
 await check('inn');
 await p.keyboard.down('s');await p.keyboard.down('a');
 await check(null);
 await p.keyboard.up('a');await p.keyboard.up('s');
 assert.deepEqual(errors,[]);
 console.log('PASS keyboard and touch thresholds, save/reload, nonblank frames and continuing animation');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();httpd.close()});
