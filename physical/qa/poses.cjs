const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');let root=process.cwd(),server=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.setHeader('Content-Type',f.endsWith('.webp')?'image/webp':f.endsWith('.js')?'text/javascript':'text/html');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>server.listen(8859,'127.0.0.1',r));let b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||path.join(root,'chromium-tmp/chromium'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],env:{...process.env,LD_LIBRARY_PATH:path.join(root,'chromium-tmp')}});let p=await b.newPage({viewport:{width:1194,height:834},hasTouch:true,isMobile:true,deviceScaleFactor:1});p.on('pageerror',e=>console.log('ERROR',e));p.on('console',e=>{if(e.type()==='error')console.log(e.text())});await p.goto('http://127.0.0.1:8859/'+(process.argv[2]||'physical.html'));await p.locator('#beginBtn').click();await p.waitForTimeout(600);
const data=await p.evaluate(()=>{
 const cv=document.createElement('canvas');cv.width=1512;cv.height=1100;
 const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.fillStyle='#142131';ctx.fillRect(0,0,cv.width,cv.height);
 ctx.font='24px Georgia';ctx.fillStyle='#f2d6a0';ctx.fillText('TENKA     /     Field studies     •     Kiri Hollow',50,52);
 ctx.fillStyle='#ceb697';ctx.font='16px Georgia';ctx.textAlign='right';ctx.fillText('09     /     CHARACTERS',1455,52);
 let i=0;const t=performance.now(),samples=[];
 const sample=(role,heading,gait,phase,action,actionT,weapon,armor,label)=>{
  const a=performance.now(),v=TenkaBodies.frame({heading,gait,action,actionT,phase},role,true,1,{armor,weapon});samples.push(performance.now()-a);
  let x=(i%9)*158+124,y=237+Math.floor(i/9)*207;
  ctx.fillStyle='#232f39';ctx.fillRect(x-74,y-155,149,193);
  ctx.fillStyle='#17222b';ctx.beginPath();ctx.ellipse(x,y+2,34,12,0,0,Math.PI*2);ctx.fill();
  ctx.drawImage(v.tile,x-v.x*2,y-v.y*2,v.tile.width*2,v.tile.height*2);
  ctx.fillStyle='#ecd8b1';ctx.textAlign='center';ctx.fillText(label,x,y+29);i++
 };
 for(let role in TenkaBodies.roster)sample(role,.5,'idle',0,'',0,'rusty','',''+(role==='player'?'Rōnin':role[0].toUpperCase()+role.slice(1)));
 for(let k=0;k<9;k++)sample('player',k%8,'walk',k/9,'',0,'rusty','coat',['S','SW','W','NW','N','NE','E','SE','S'][k]);
 for(let [label,action,weapon,armor] of [['Rest','sit'],['Search','pickup'],['Carry','carry'],['Hammer','craft'],['Guard','block'],['Strike','attack'],['Draw','attack','cedarbow'],['Lamellar','','','lamellar'],['Mask','','','spiritmask']])sample('player',7,'idle',0,action,.53,weapon||'ironblade',armor,label);
 for(let k=0;k<9;k++)sample('player',6,'jog',k/9,'',0,'moonblade','wraps','Jog 0'+(k+1));
 for(let id in ITEMS)if(!itemIcon(id).startsWith('data:image/'))throw Error('missing '+id);
 return {png:cv.toDataURL(),report:[performance.now()-t,samples.sort((a,b)=>a-b)[22],samples[42],TenkaBodies.metrics]};
});
fs.mkdirSync(process.env.TENKA_QA_DIR||'/tmp/tenka-evidence',{recursive:true});
fs.writeFileSync(path.join(process.env.TENKA_QA_DIR||'/tmp/tenka-evidence','rig.png'),Buffer.from(data.png.split(',')[1],'base64'));console.log('pose bench',data.report);await b.close();server.close()})().catch(e=>{console.error(e);process.exit(1)})
