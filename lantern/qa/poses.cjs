const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');let root=process.cwd(),server=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.setHeader('Content-Type',f.endsWith('.webp')?'image/webp':f.endsWith('.js')?'text/javascript':'text/html');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>server.listen(8859,'127.0.0.1',r));let b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||path.join(root,'chromium-tmp/chromium'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],env:{...process.env,LD_LIBRARY_PATH:path.join(root,'chromium-tmp')}});let p=await b.newPage({viewport:{width:1194,height:834},hasTouch:true,isMobile:true,deviceScaleFactor:1});p.on('pageerror',e=>console.log('ERROR',e));p.on('console',e=>{if(e.type()==='error')console.log(e.text())});await p.goto('http://127.0.0.1:8859/'+(process.argv[2]||'lantern.html'));async function shot(file){await p.waitForTimeout(570);await p.screenshot({path:'/tmp/silk/'+file+'.png'})};await p.locator('#beginBtn').click();await p.waitForTimeout(350);
const data=await p.evaluate(()=>{
 let dirs=['s','sa','a','aw','w','wd','d','ds'],frames=[],n=0;
 const a=document.createElement('canvas');a.width=8*61;a.height=61*8;
 let b=a.getContext('2d');b.fillStyle='#a0936d';b.fillRect(0,0,500,500);ctx.fillStyle='#a0936d';ctx.fillRect(0,0,500,500);
 let ans=dirs.map((key,j)=>{
   keys.clear();player.x=cam.x=8.4;player.y=cam.y=32.2;
   player.artAction=null;player.dodgeT=0;player.moving=false;
   for(let k of key)keys.add(k);
   let d,vel;
   for(let i=0;i<8;i++){
      let ox=player.x,oy=player.y;
      for(let h=0;h<4;h++)update(1/60);
      if(i===0){d=player.dir;vel=charDir(player.x-ox,player.y-oy)}
      const p=worldAt(30+i*61,50);drawHuman(player,'player',p.x,p.y);
   }
   b.drawImage(canvas,0,0,488,61,0,j*61,488,61);
   ctx.fillStyle='#a0936d';ctx.fillRect(0,0,500,500);return [d,vel]
 });
 window.b64=a.toDataURL();
 keys.clear();
 for(let step of ['walk','run','pickup','eat','talk','sit','idle'])for(let armour of ['wraps','coat','lamellar','spiritmask']){
   state.armor=armour;
   for(let k=0;k<8;k++){
     player.dir=k;player.moving=step==='walk';player.dodgeT=step==='run'?.12:0;
     animateActor(step);
     for(let h=0;h<CHARACTER_ANIMATIONS[step].frames;h++){
        visualTime+=.10;drawHuman(player,'player',player.x,player.y);n++;
     }
   }
 }
 for(let id of Object.keys(ITEMS)){
   drawObj({x:8,y:32,type:'drop',items:[{id,n:1}]});
   if(ITEMS[id].kind==='weapon'){
     player.dodgeT=0;player.cool=0;state.weapon=id;player.stamina=100;attack();
     for(let i=0;i<30;i++){update(1/60);drawHuman(player,'player',player.x,player.y)}
   }
 }
 return [ans,n,new Set(Object.keys(ITEMS).map(itemIcon)).size];
});
console.log(data);
if(process.env.TENKA_QA_DIR)fs.writeFileSync(path.join(process.env.TENKA_QA_DIR,'directions.png'),Buffer.from((await p.evaluate(()=>window.b64)).split(',')[1],'base64'));
assert.deepEqual(data[0],Array.from({length:8},(_,k)=>[k,k]));assert.equal(data[2],30);await b.close();server.close()})().catch(e=>{console.error(e);process.exit(1)})
