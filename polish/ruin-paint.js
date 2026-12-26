/* Projected ground sheets on a world-pixel lattice. Each screen rectangle has
   the same absolute texture coordinates and border samples as its neighbours. */
'use strict';
const RuinPaint=(()=>{
 const rw=220,rh=132,sheets=new Map(),stats={bakes:0,ms:0,worst:0};
 const colours={cedar:[48,77,58],wood:[83,104,57],bamboo:[63,98,65],marsh:[65,88,66],ridge:[92,97,74],farm:[106,119,66],coast:[114,119,81],lake:[78,100,72],under:[34,39,44]};
 let season='',cold=0;
 function reset(){sheets.clear();season='';groundAtlas=null}
 function bake(u,v){
  const start=performance.now(),sx=u*rw,sy=v*rh;
  let tile=sprite(rw,rh,()=>{}),g=tile.getContext('2d'),img=g.createImageData(rw,rh),p=img.data,grain=provinceTexture();
  const winter=season==='winter',autumn=season==='autumn',cave=!!state.ruin.cave;
  // Interpolate fields on a small projected mesh. Only the final colour, grain
  // and surface edges run per pixel. The vertex samples use global coordinates.
  const pitch=4,cols=rw/pitch+1,rows=rh/pitch+1,mesh=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const px=sx+i*pitch,py=sy+j*pitch;
    let a=py/22+px/44,b=py/22-px/44;
    let z=heightAt(a,b);if(z>1)z=heightAt(a+z/22,b+z/22);
    const x=a+z/22,y=b+z/22;
    const t=tileAt(x,y);
    if(!t){mesh.push([24,43,50,0,0,0,0,0]);continue}
    let c=colours[t.biome]||colours.wood,rock=t.kind==='cliff';
    if(rock)c=cave?[15,20,26]:[66,70,61];else if(t.field)c=[135,146,72];
    const h=t.brush||.5,shade=(h-.5)*-33+(rock?0:(z-heightAt(x+.5,y))*8);
    const track=t.track||0,wet=t.wet||0;
    let r=c[0]+shade+(autumn&&!cave?7:0),gr=c[1]+shade,bl=c[2]+shade*.65;
    if(winter&&!cave){r=r*.41+99;gr=gr*.42+105;bl=bl*.54+126}
    if(t.kind==='bridge'){r=121;gr=82;bl=48}
    mesh.push([r,gr,bl,track,wet,t.kind==='bridge'?2:t.field?1:0,rock?1:0,t.shore||0])
  }
  for(let y=0;y<rh;y++){
   let row=(((sy+y)&511)*1024)<<2,mi=(y>>2)*cols,h=(y&3)*.25;
   for(let x=0;x<rw;x++){
    let l=mi+(x>>2),a=mesh[l],b=mesh[l+1],c=mesh[l+cols],d=mesh[l+cols+1],f=(x&3)*.25;
    let A=(1-f)*(1-h),B=f*(1-h),C=(1-f)*h,D=f*h;
    let k=row+(((x+sx)&1023)<<2),noise=grain[k+1],large=grain[k],edge=grain[k+2],m=(y*rw+x)*4;
    let R=A*a[0]+B*b[0]+C*c[0]+D*d[0],G=A*a[1]+B*b[1]+C*c[1]+D*d[1],L=A*a[2]+B*b[2]+C*c[2]+D*d[2];
    let path=A*a[3]+B*b[3]+C*c[3]+D*d[3],water=A*a[4]+B*b[4]+C*c[4]+D*d[4];
    let tx=sx+x,ty=sy+y;
    let grit=noise+large*.14;
    if(a[6]>.5)grit=grit*.5+edge*.29+(grain[k+3]>>3)*4;
    if(path>.015){
      let f=clamp(path*1.13+edge*.004+large*.002,0,1),n=grain[k+3]*.31;
      R+=f*((cave?77:163)+n-R);G+=f*((cave?74:137)+n-G);L+=f*((cave?65:94)+n-L);
      grit*=.83
    }
    if(water>0){
      let w=clamp((water+grain[k+3]*.004-.38)*3.7,0,1),sand=clamp(water*2,0,1);
      let sh=clamp(1-water,0,1),foam=sh*.88+grain[k+3]*.008>.42?44:0;
      R+=sand*(145-R);G+=sand*(139-G);L+=sand*(107-L);
      R+=w*(25+sh*85+foam-R);G+=w*(77+sh*78+foam-G);L+=w*(79+sh*69+foam-L);
      grit=grit*(1-w*.85)+w*grain[k+3]*.44
    }
    if(a[5]===2){
      let u=tx+2*ty+440000,n=u%10;grit=noise*.55+(n<2?-41:n<4?24:3);R=129;G=89;L=57
    }else if(a[5]===1)grit+=(tx+2*ty+440000)%14<6?-19:8;
    if(cave)grit*=.56;
    p[m]=R+grit;p[m+1]=G+grit*.91;p[m+2]=L+grit*.62;p[m+3]=255
   }
  }
  g.putImageData(img,0,0);
  let ox=Math.floor(sy/22+sx/44),oy=Math.floor(sy/22-sx/44);
  // Draw across sheet boundaries using the same source tuft, shadow and stone positions.
  for(let b=oy-8;b<=oy+15;b++)for(let a=ox-2;a<=ox+19;a++){
   let t=tileAt(a,b);if(!t||t.kind==='water'||t.kind==='bridge'||t.kind==='cliff')continue;
   const X=(a-b)*22-sx,Y=(a+b+1)*11-t.z-sy;
   if(X< -27||Y< -15||X>rw+27||Y>rh+15)continue;
   const n=rng(a,b,5);
   if(t.track>.5||cave){
    for(let i=0;i<4;i++){
     let x=X+Math.floor((rng(a,b,i)-.5)*26),y=Y+Math.floor((rng(a,b,i+8)-.5)*10);
     box2(g,x,y,2,1,'#20190d4d');box2(g,x,y-1,2,1,'#f3dbad50')
    }
    continue
   }
   for(let i=0;i<(t.field?11:Math.round(4+n*18));i++){
    let u=rng(a+i,b,4)-.5,v=rng(a,b+i,18)-.5;
    let x=Math.round(X+(u-v)*21),y=Math.round(Y+(u+v)*10);
    if(t.field){x=Math.round(X+((i%4)-(i>>2))*5);y=Math.round(Y+((i%4)+(i>>2)-3)*2.5)}
    let tall=t.field?4:1+Math.floor(4*n*n);
    box2(g,x-2,y,5,1,'#101e203b');box2(g,x,y-tall,1,tall,winter?'#a8ad9c':'#33452798');
    box2(g,x+1,y-tall-1,1,tall,winter?'#e2e6de91':t.field?'#e4ca72b8':n>.8?'#dda55288':'#c7d67577')
   }
  }
  let ms=performance.now()-start;stats.bakes++;stats.ms+=ms;stats.worst=Math.max(stats.worst,ms);
  return tile
 }
 function draw(){
   if(season!==valleySeason()){reset();season=valleySeason()}
   const p=screen(0,0),ox=Math.round(p.x),oy=Math.round(p.y);
   const left=Math.floor(-ox/rw),top=Math.floor(-oy/rh),right=Math.floor((viewport.w-ox)/rw),bottom=Math.floor((viewport.h-oy)/rh);
   for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
     const k=j*1024+i;
     let tile=sheets.get(k);if(!tile)tile=bake(i,j);else sheets.delete(k);
     sheets.set(k,tile);ctx.drawImage(tile,i*rw+ox,j*rh+oy)
   }
   while(sheets.size>88)sheets.delete(sheets.keys().next().value);
   groundAtlas=true;
   for(let c of RuinLand.chunks.values())for(let t of c.shimmer){
     const a=screen(t.x,t.y);if(a.x<0||a.x>viewport.w||a.y<0||a.y>viewport.h)continue;
     const f=Math.sin(t.roll*36+visualTime*1.3);
     box2(ctx,a.x+f*5,a.y,5+f*4,1,'#bee9dc5c')
   }
   // The old ferry crossing. Split planks sit on the same height field as the feet.
   if(Math.abs(cam.x-589)<35&&Math.abs(cam.y-580)<28){
     const pt=(x,y,lift=0)=>{const a=screen(x,y);return [a.x,a.y-lift]};
     for(let i=0;i<42;i++){
       const x=582+i/3,end=x+1/3;
       poly(ctx,[pt(x,582),pt(end,582),pt(end,582,-5),pt(x,582,-5)],'#302525');
       poly(ctx,[pt(x,579),pt(end,579),pt(end,582),pt(x,582)],['#885533','#945e39','#965e3b','#835138','#a26b43'][i%5]);
       line(ctx,...pt(x,579),...pt(x,582),'#492f29');
       line(ctx,...pt(x+.055,579),...pt(x+.055,582),'#e4ab6866');
       for(let j=0;j<3;j++){
         const v=579.18+(i*31+j*53)%70*.028,u=x+.12+(i*47+j*13)%10*.016;
         line(ctx,...pt(u,v),...pt(u,v+.5),'#522f2559')
       }
     }
     for(let y of [579.06,581.94])for(let x=582;x<=596;x+=2){
       if(x<596){
         line(ctx,...pt(x,y,7),...pt(x+2,y,7),'#492d24',3);
         line(ctx,...pt(x,y,8),...pt(x+2,y,8),'#c18c58')
       }
       const [a,b]=pt(x,y);box2(ctx,a-2,b-11,4,16,'#3c2621');box2(ctx,a-1,b-10,1,13,'#905137');box2(ctx,a-3,b-12,5,2,'#a08e6b')
     }
   }
   for(let o of nearbyStaticProps()){
    if(!o.tall&&o.type!=='home'&&o.type!=='vendor')continue;
    if(o.woodId&&state.woods[o.woodId]?.cut)continue;
    const q=screen(o.x,o.y);if(q.x<-120||q.x>viewport.w+120||q.y<-36||q.y>viewport.h+80)continue;
    const h=o.type==='home'?2.4:o.type==='vendor'?.53:o.size||1;
    ell(ctx,q.x+10*h,q.y+3*h,24*h,8*h,'#071d2438');ell(ctx,q.x+3*h,q.y+1*h,12*h,5*h,'#151b2444')
   }
 }
 // A soft distance veil in the field. Persistent surveyed fog lives in the atlas.
 let veil=null;
 function fog(){
  if(!veil||veil.width!==viewport.w||veil.height!==viewport.h)veil=sprite(viewport.w,viewport.h,(g,w,h)=>{
    let c=g.createRadialGradient(w/2,h*.52,Math.min(h,w)*.25,w/2,h*.52,w*.68);
    c.addColorStop(0,'#1c374600');c.addColorStop(.75,'#1a344346');c.addColorStop(1,'#1b374880');
    g.fillStyle=c;g.fillRect(0,0,w,h)
  });
  ctx.drawImage(veil,0,0)
 }
 function machine(o){
   let {x,y}=screen(o.x,o.y);ell(ctx,x,y,32,8,'#131c2290');
   // Oxidised cast-iron headstocks and a rusting cable wheel.
   for(let dx of [-14,12]){
    let xx=x+dx,yy=y+dx*.48;
    box2(ctx,xx-4,yy-45,8,45,'#242b2b');box2(ctx,xx-2,yy-44,2,43,'#79533c');
    line(ctx,xx,yy-36,xx+13,yy+3,'#393838',4);
    line(ctx,xx-1,yy-36,xx+11,yy+2,'#a6724b',1)
   }
   line(ctx,x-20,y-55,x+19,y-36,'#2a2628',7);line(ctx,x-20,y-58,x+19,y-39,'#c18653',2);
   for(let j=0;j<8;j++){let a=j*.7854;line(ctx,x+11,y-28,x+11+Math.cos(a)*14,y-28+Math.sin(a)*15+Math.cos(a)*5,'#73432d',2)}
   ctx.beginPath();ctx.ellipse(x+11,y-28,13,17,-.55,0,6.29);ctx.lineWidth=4;ctx.strokeStyle='#382b27';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#a85f38';ctx.stroke();
   box2(ctx,x+8,y-30,6,6,'#c48c5e')
 }
 return {draw,reset,fog,machine,stats}
})();
