// Run from project root with Node 24 and Playwright. Export indexed PNGs with shared feet.
// Set CHROMIUM_PATH if using a custom browser. Otherwise use Playwright's installed Chromium.
const root=process.cwd(),{chromium}=require('playwright'),path=require('path'),fs=require('fs'),zlib=require('zlib');
(async()=>{
 let local=path.join(root,'chromium-tmp/chromium');
 let b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync(local)?local:undefined),headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],env:{...process.env,LD_LIBRARY_PATH:path.join(root,'chromium-tmp')}});
 let p=await b.newPage();p.on('pageerror',console.error);let src=fs.readFileSync('physical/art/carve.js','utf8').replace('window.drawHamletArt=function','window.art=make;window.drawHamletArt=function');await p.addScriptTag({content:src});
 let entries=await p.evaluate(()=>{
 const result={};for(let k of 'farmhouse merchant inn cabinet table screen bedding stove shelf jar lamp basket scroll trunk mat gardenLamp silkRoll supper accounts quilt futon sake chest bucket sacks woodpile stool'.split(' ')){
  let base;
  for(let ix=0;ix<(['inn','merchant','farmhouse'].includes(k)?5:['shelf','cabinet','trunk','basket','mat','chest'].includes(k)?2:1);ix++){
   let {art,ox,oy,house}=window.art(k,!!(ix&1),!!(ix&2),ix===4),ctx=art.getContext('2d'),w=art.width,h=art.height,data=new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer);
   let x0=w,x1=0,y0=h,y1=0;
   if(ix===0)base=data;
   for(let i=0;i<data.length;i++){
    if(house&&ix&&ix!==4){if(data[i]===base[i])data[i]=0;else if(!data[i])throw new Error('transparent difference on house '+k)}
    if(data[i]){x0=Math.min(x0,i%w);y0=Math.min(y0,Math.floor(i/w));x1=Math.max(x1,i%w);y1=Math.max(y1,Math.floor(i/w))}
   }
   if(x1<x0)throw new Error('empty '+k+' '+ix);
   let pixels=[];for(let y=y0;y<=y1;y++)pixels.push(...data.slice(y*w+x0,y*w+x1+1));
   result[k+(ix||'')]={pixels,width:x1-x0+1,height:y1-y0+1,ox:ox-x0,oy:oy-y0,house}
  }
 }return result
 });await b.close();
 const chunk=(name,data)=>{let out=Buffer.alloc(data.length+12);out.writeUInt32BE(data.length);out.write(name,4);out.set(data,8);out.writeUInt32BE(zlib.crc32(out.subarray(4,out.length-4)),out.length-4);return out};
 function indexed({pixels,width,height}){
  const pal=Array.from(new Set([0,...pixels])),lut=new Map(pal.map((color,i)=>[color,i]));if(pal.length>256)throw new Error('too many colors');
  const palette=Buffer.alloc(3*pal.length),trans=Buffer.alloc(pal.length);
  pal.forEach((v,i)=>{palette[3*i]=v;palette[3*i+1]=v>>8;palette[3*i+2]=v>>16;trans[i]=v>>>24});
  const data=Buffer.alloc((width+1)*height);for(let y=0;y<height;y++)for(let x=0;x<width;x++)data[(width+1)*y+x+1]=lut.get(pixels[y*width+x]);
  let header=Buffer.alloc(13);header.writeUInt32BE(width,0);header.writeUInt32BE(height,4);header[8]=8;header[9]=3;
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('PLTE',palette),chunk('tRNS',trans),chunk('IDAT',zlib.deflateSync(data,{level:9})),chunk('IEND',Buffer.alloc(0))]).toString('base64');
 }
 let runtime=fs.readFileSync('physical/art/plate.js','utf8');
 let content=runtime.replace('/*SHADOW*/',src.slice(src.indexOf(' if(options.shadow'),src.indexOf(' let {art,ox,oy,z=1}=item;')));
 for(let [id,entry] of Object.entries(entries)){let url=indexed(entry);content+="prop('"+id+"',"+entry.ox+","+entry.oy+",1,'"+url+"');\n";console.log(id,url.length)}
 content+=src.slice(src.indexOf('function prop(id'));
 fs.writeFileSync('physical-joinery.js',content)
})().catch(e=>{console.error(e);process.exit(1)})
