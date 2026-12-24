// TENKA · Kiri Hollow. Living brush library. All drawing is on first use only.
// One unit = one pixel on the 44 × 22 world grid. Zero is where the roots touch the earth.
const groveFrame = (()=>{
 const sizes=new Map(),masters=new Map(),aliases={
   prayer_bell:'bell',b_tree_pine:'cedar',b_tree_dead:'snag',j_pine_garden:'garden',b_tree_oak_large:'oak',b_tree_oak_small:'oak',b_tree_oak_autumn:'autumn',j_maple_green:'oak',
   j_maple_red_large:'maple',j_maple_red_small:'maple',j_sakura_weeping:'cherry',j_sakura_small:'cherry',j_ginkgo_gold:'ginkgo',
   j_bamboo_grove:'bamboo',j_bamboo_small:'bamboo',b_rock_mossy:'moss',j_rock_mossy:'stone',b_rock_small:'pebbles',b_rock_medium:'stone',j_rocks_zen:'stones',
   j_shrub_round:'fern',j_shrub_red:'red',j_shrub_azalea:'azalea',b_bush_berry:'berry',b_reeds:'reed',b_grass_tall:'grass',b_grass_short:'grass',b_flowers_white:'white',b_flowers_yellow:'yellow',b_flowers_purple:'purple',f_crop_wheat_stage4:'grain',b_mushrooms_brown:'browncap',b_mushrooms_red:'agaric',b_stump:'stump',b_log_nwse:'log'
 };
 const ramps={
  bark:'19191b 2b211f 443126 604231 806044 a5895a d6b67c f5dfa1',
  snag:'1f2024 322f2c 4d463c 655c50 847663 a6997c d9c69f eee8d2',
  pine:'121e22 192c2a 203934 295044 3a6249 55764d 78925c a1ad74',
  fir:'101a1b 19282b 213932 2d4e40 43644b 607d53 8c975c bcb475',
  jade:'121d25 182e32 203f41 2c5755 436e64 62836c 899e7c b1b48e',
  spring:'132326 223730 334833 526839 728944 95a552 bcc868 d9d98e',
  gold:'34252a 523225 744325 955a26 ba7a2b da9c36 eebf5c f8df94',
  persimmon:'35242a 4b2c26 703a2a 8e4827 ae6029 c88238 e6ac5a f0d383',
  maple:'2c2025 47262a 622d25 823925 a14928 be5d2c d97839 f2ac5a',
  lilac:'433039 684950 895966 aa777b c48c94 dfaaa3 f4c8ba fae6cf',
  blossom:'48353b 765459 9b6b6b b68483 d9aca4 e8cbb7 f8e1ca fff7eb',
  olive:'182325 253129 364634 4c6039 687b40 879451 a8b060 d2c57c',
  oak:'162424 21342a 354633 4d5c34 616f3a 838b48 a9a456 d1c77e',
  bamboo:'132625 22372d 344c38 4b613d 62733f 82934e a9b661 ced48a',
  snow:'202631 303f4b 435867 627781 889c9f a3b4b6 c3d3d1 e9ecdc',
  granite:'202427 353532 464941 656658 80826c 95987d bab996 d4cdac',
  slate:'222528 313839 444d4c 596465 6d7973 929e8b b1b49e d2ccb5'
 };
 for(const key in ramps)ramps[key]=ramps[key].split(' ').map(n=>0xff000000|parseInt(n.slice(4)+n.slice(2,4)+n.slice(0,2),16));
 const {min,max,round,sin,cos,abs,floor}=Math;
 const col=(p,i)=>p[min(7,max(0,i|0))];
 function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function paint(kind,variant,season){
  let seed=593+variant*33287;
  for(let i=0;i<kind.length;i++)seed=Math.imul(seed,33)+kind.charCodeAt(i);
  function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296}
  const rand=(n=1)=>(rnd()*2-1)*n,pick=arr=>arr[floor(rnd()*arr.length)];
  const W=160,H=160,X=80,Y=143,pixels=new Uint32Array(W*H),winter=season==='winter',spring=season==='spring',summer=season==='summer';
  const wood=kind==='snag'?ramps.snag:ramps.bark,green=variant%2?ramps.olive:ramps.oak;
  function dot(x,y,c){pixels[(round(y)+Y)*W+round(x)+X]=c}
  function line(x,y,u,v,c){
   let dx=u-x,dy=v-y,n=max(abs(round(u)-round(x)),abs(round(v)-round(y)),1);
   for(let i=0;i<=n;i++)dot(x+dx*i/n,y+dy*i/n,c)
  }
  function oval(x,y,r,h,c){
   for(let j=-floor(h);j<=h;j++){
    let d=round(Math.sqrt(1-j*j/(h*h))*r),base=(Y+round(y)+j)*W+X+round(x);pixels.fill(c,base-d,base+d+1)
   }
  }
  function ground(r){
   oval(0,1,r,r*.34,0x36101a1a);oval(0,1,r*.64,r*.25,0x69101b1b);
   for(let i=0;i<r;i++)dot(rand(r),rand(r*.32)+1,pick([wood[1],green[1],green[2],wood[3]]))
  }
  // Tapered curved heartwood with interrupted longitudinal grain and lichen.
  function limb(x,y,u,v,width,end=0,bend=rand(2),pal=wood){
   let dx=u-x,dy=v-y,n=max(1,Math.ceil(Math.hypot(dx,dy))),nx=-dy/n,ny=dx/n;
   if(nx+ny<0){nx=-nx;ny=-ny}
   for(let i=0;i<=n;i++){
    let t=i/n,b=4*t*(1-t)*bend+rand(.32),w=(width+(end-width)*t)*.5,a=x+t*dx+nx*b,f=y+t*dy+ny*b;
    if(w<.9){dot(a,f,pal[1]);continue}
    for(let j=-w;j<=w+.45;j+=.7){
     let t=j/w,q=t<-.75?1:t<-.17?4:t<.1?3:t<.65?2:1;
     if(rnd()<.27)q+=rand(1)<0?-1:1;
     dot(a+j*nx,f+j*ny,col(pal,q))
    }
   }
  }
  function roots(x,y,r){
   ground(r*1.6);
   for(let i=0;i<8;i++){
    let ang=i*.79+rand(.2),a=x+cos(ang)*r*(.85+rnd()),b=y+sin(ang)*r*.48;
    limb(x,y-r*.6,a,b,r*.54,1,rand(1));
    if(i%2)line(a,b,a+rand(4),b+1,wood[1])
   }
  }
  // Each spray is made of many short, broken strokes. Underside first, lit cap last.
  function spray(x,y,r,h,p,level,droop=.3){
   let n=r*h*.48+4,tilt=rand(.22);
   for(let ring=0;ring<3;ring++)for(let i=0;i<n;i++){
    let a=rnd()*6.283,s=Math.sqrt(rnd())*(1.05-ring*.13),u=cos(a)*s,v=sin(a)*s;
    let xx=x+u*r,yy=y+(v+u*tilt+droop*u*u+.3-ring*.38)*h;
    let tint=level-1.8+ring*1.22-u*.49-v*.8+rand(.68);
    let c=col(p,tint),d=col(p,tint+.96);
    dot(xx,yy,c);dot(xx+1,yy,c);
    if(i%3)dot(xx-1,yy+1,c);
    if(i%4)dot(xx,yy-1,d);
    if(i%7===0){dot(xx-2,yy-1,c);dot(xx+1,yy+2,d)}
   }
  }
  function tuft(x,y,r,h,p,level){
   for(let i=0;i<7;i++){
    let a=(i%3-1)*r*.58+rand(r*.25),b=h*(1.1-floor(i/3))*.65+rand(h*.42);
    let d=.46+rnd()*.3;
    spray(x+a,y+b,r*d,h*d,p,level-b/h-a/r*.52+rand(.75))
   }
   spray(x-r*.2,y-h*.68,r*.62,h*.54,p,level+1.15)
  }
  function canopy(){
   let dead=kind==='snag',weep=kind==='cherry',gold=kind==='ginkgo',red=kind==='maple',oak=kind==='oak';
   let pal=dead?wood:weep?(variant%2?ramps.lilac:ramps.blossom):spring?ramps.spring:summer?(red?ramps.olive:ramps.oak):red?(variant===2?ramps.persimmon:ramps.maple):oak?green:gold||variant!==1?ramps.gold:ramps.persimmon;
   let sign=variant%2?1:-1,lean=sign*(gold?3:7+rnd()*5),h=gold?80:oak?76:dead?58:62;
   let crown=gold?26:oak?35:dead?23:weep?34:30;
   let stemW=gold?6:oak?11:7,knots=[],leaf=[];
   roots(0,0,stemW);
   let px=0,py=0;
   for(let i=0;i<6;i++){
    let w=(1-i/6)*stemW,x=(i%2===0?.65:-.33)*lean+rand(3),y=-(.185+i*.15)*h;
    if(gold)x*=.35;
    knots.push([x,y]);limb(px,py,x,y,w,w-stemW/6,rand(2));
    px=x;py=y
   }
   for(let i=0;i<11;i++){
    let ix=floor(i/2),sg=i%2?sign:-sign,[x,y]=knots[ix];
    let reach=sg*crown*(1.13-ix*.125)*(.75+rnd()*.32),lift=h*(.125+rnd()*.105);
    let ax=x+reach*.39,ay=y-lift*.45+rand(4),bx=x+reach*.78,by=y-lift*.52+rand(3),cx=x+reach,cy=y-lift;
    let w=stemW*(.51-ix*.061);
    limb(x,y,ax,ay,w,w*.76);limb(ax,ay,bx,by,w*.75,w*.44);limb(bx,by,cx,cy,w*.42,1);
    let fx=ax+sg*rand(6),fy=ay-lift*.74;limb(ax,ay,fx,fy,w*.45,1);
    limb(fx,fy,fx+sg*4,fy-5,1);limb(bx,by,bx+sg*6,by-7,1);
    limb(cx,cy,cx+rand(6),cy-6,1);limb(cx,cy,cx+sg*(3+rnd()*3),cy+rand(3),1);
    const size=oak?10:gold?8:9,depth=ix*.36+2.15-sg*.4;
    leaf.push([cx,cy-3,size,depth+.35],[fx,fy-3,size*1.1,depth-.14]);
    if((weep||oak)&&ix<4)leaf.push([bx,by,size,depth-.43]);
    if(i===0||i===1)leaf.push([cx+sg*3,cy+3,5,depth+.2])
   }
   leaf.push([px,py-5,10,4.83]);
   if(dead)return;
   leaf.sort((a,b)=>b[1]-a[1]);
   for(let [x,y,s,l] of leaf){
    if(winter){
     if(rnd()<.72){
      let b=x+rand(3);line(x,y+3,b,y-2,wood[2]);line(b-4,y-1,b+4,y-2,wood[1]);
      spray(b,y-2,s*.48,1.35,ramps.snow,4.8)
     }
     continue;
    }
    if(weep)for(let i=0;i<5;i++){
     let xx=x+rand(s),n=4+rnd()*15,u=rand(3);
     for(let j=0;j<n;j++){
      if(rnd()>.2){let a=xx+u*j/n;dot(a,y+j,col(pal,l+rand(1.5)));if(rnd()<.5)dot(a+1,y+j,col(pal,l+.8))}
     }
    }
    tuft(x,y,s*(.85+rnd()*.35),s*(gold?.85:oak?.78:.54),pal,l)
   }
  }
  function cedar(garden){
   let p=[ramps.pine,ramps.fir,ramps.jade][variant%3],s=variant%2?1:-1,h=garden?58:91+variant*6;
   roots(0,0,6);
   let nodes=[[0,0]],x=0,y=0,tiers=garden?6:17;
   for(let i=1;i<=tiers;i++){
    let f=i/tiers,a=garden?s*(i%2?5:-6)+rand(4):f*s*5+rand(.65),b=-h*(.12+f*.88),w=(1-f)*6;
    limb(x,y,a,b,w+6/tiers,w,rand(.8));
    nodes.push([a,b]);x=a;y=b
   }
   for(let j=1;j<=tiers;j++){
    let [x,y]=nodes[j],f=j/tiers,L=(.97-f)*24+4;
    for(let k=0;k<(garden?1:3);k++){
     let side=k===2?rand(.42):garden?(j%2?-s:s):k?1:-1;
     if(garden){
      let a=x+side*(12+rnd()*9),b=y-5;
      limb(x,y,a,b,3,1,2);
      limb(a,b,a+side*5,b-4,2,1);
      tuft(a,b-4,11,4,p,3.3-side*.8+rand(.5));
      if(winter){let old=seed;spray(a-3,b-7,9,2,ramps.snow,5);seed=old}
     }else{
      let len=L*(.72+rnd()*.47),dx=len*side,dy=len*(k===2?.46:.35)+rand(4);
      let a=x+dx,b=y+dy;
      limb(x,y,a,b,1.7,.8,1.5);
      for(let m=0;m<3;m++){
       let brightness=1+m*1.51+f-side*.64+rand(.45)-(k===2?.5:0);
       for(let i=0;i<4+len*1.25;i++){
        let t=rnd(),u=x+dx*t+rand(2.6),v=y+(dy+1)*t+1-t*t*2+rand(1.7)-m*1.5;
        let c=col(p,brightness+rand(.85)),rx=side*(1+rnd()*4)+rand(2),ry=1+rnd()*(2+len*.15)-m*.9;
        line(u,v,u+rx,v+ry,c);line(u-1,v,u+rx*.65,v+ry*.64,c);
        dot(u-1,v-1,col(p,brightness+rand(.52)+.74))
       }
      }
      if(winter){let old=seed;spray(x+dx*.48,y+dy*.4-2,len*.45,1.7,ramps.snow,4.5);seed=old}
     }
    }
   }
   spray(x,y,garden?10:3,garden?4:6,winter?ramps.snow:p,4.8)
  }
  function bamboo(){
   const p=ramps.bamboo;ground(15);
   // Timber bamboo grows in fans. Upper culms bend over under the wet leaf weight.
   for(let i=0;i<11;i++){
    let x=rand(11),y=rand(3),h=47+rnd()*43,dx=x*.48+rand(11),w=i<5?1:2,n=11+(i%4),shade=i<5?0:i%3===1?2:1;
    for(let j=0;j<h;j++){
     let a=x+dx*(j/h)**1.5;
     dot(a-1,y-j,p[1]);dot(a,y-j,p[2+shade]);dot(a+1,y-j,p[1+shade]);
     if(w===2)dot(a-1,y-j,p[3+shade]);
     if(j%n===5){line(a-w,y-j,a+1,y-j,p[1]);dot(a-1,y-j-1,p[4+shade]);dot(a,y-j-1,p[3+shade])}
     if(j%n!==8||j<h*.25)continue;
     let d=rnd()>.5?1:-1,u=a+d*(6+rnd()*8),v=y-j-5;
     line(a,y-j,u,v,p[1]);
     const tint=j/h*2.8-d*.38+shade*.45;
     for(let k=0;k<34;k++){
      let l=rnd(),b=u+rand(6),c=v+rand(3),q=col(p,1+rand(1.2)+tint+(v-c)*.52);
      line(b,c,b+d*(1+l*5),c+5-l*7,q);line(b,c+1,b+d*(1+l*5),c+5-l*7,q);
      if(k%3===0)dot(b,c-1,col(p,tint+2))
     }
     if(winter){let old=seed;spray(u,v-2,5,1,ramps.snow,4);seed=old}
    }
   }
   for(let i=0;i<4;i++)spray(rand(10),-3,6,3,p,2.5)
  }
  function shrub(){
   let azalea=kind==='azalea',red=kind==='red',berry=kind==='berry',p=red&&!(spring||summer)?ramps.maple:berry?ramps.olive:ramps.fir;
   ground(14);
   for(let i=0;i<7;i++){
    let x=rand(10),y=-rnd()*9-4;
    tuft(x,y,5,3.4,p,2.2-y*.15-x*.1);
    if(winter)spray(x,y-3,4,1.5,ramps.snow,4);
    else if(azalea||berry)for(let j=0;j<4;j++){
     let u=x+rand(6),v=y+rand(3),q=azalea?ramps.blossom:ramps.maple;
     dot(u,v,q[4]);dot(u+1,v,q[6]);dot(u,v-1,q[7])
    }
   }
  }
  function rock(){
   let small=kind==='pebbles',zen=kind==='stones',r=small?5.6:zen?12:kind==='stone'?14:11,p=variant%2?ramps.granite:ramps.slate;
   ground(zen?26:r*1.3);
   function lump(x,y,r,h,moss){
    for(let j=-h|0;j<h*.27;j++){
     let k=(j/h+.34)*1.41,w=(1-k*k*.57)*r;
     let a=-w+rand(.8),b=w+rand(.9),t=-r*.21+j*.34;
     for(let i=a;i<=b;i++){
      let l=i<t?3.8:i<r*.56+j*.33?2.3:1.1;
      if(j/h<-.55-abs(i*.53/r)-i*.13/r)l=5.2;
      if(i-a<1.2||b-i<1||j>h*.11)l=1;
      if(abs(i-t)<1&&j/h<-.4)l+=1;
      dot(x+i,y+j,col(p,l+rand(.89)))
     }
    }
    if(moss||winter)spray(x-r*.19,y-h*.85,r*.7,h*.15,winter?ramps.snow:ramps.olive,3.6);
    for(let i=0;i<r;i++){
     let a=x-r+rand(r*.3),b=y+rand(h*.19);
     line(a,b,a+rand(2),b-rnd()*4,col(green,2+rnd()*4))
    }
   }
   lump(0,0,r,r*(1.06+rnd()*.49),!zen&&!small);lump(-r,.5,r*.62,r*.67,!small);lump(r,r*.25,r*.47,r*.4,false);
   if(zen)lump(r*1.84,0,r*.52,r*.96,false)
  }
  function meadow(){
   let reed=kind==='reed',grain=kind==='grain',mush=kind==='browncap'||kind==='agaric',flower=kind==='white'||kind==='yellow'||kind==='purple';
   let p=grain?ramps.gold:green;ground(11);
   for(let i=0;i<54;i++){
    let x=rand(12),y=rand(4),h=rnd()*(grain?8:reed?16:9)+(grain?9:reed?5:3),dx=grain?rand(2):rand(5),a=x+dx,b=y-h;
    line(x,y,a,b,col(p,1+rnd()*3));line(x+dx*.45-1,y-h*.45,a,b,col(p,3+rnd()*3));
    if(grain||reed&&i%5===0||flower&&i%4===0){
     let q=grain||kind==='yellow'?ramps.gold:kind==='purple'?ramps.lilac:reed?ramps.bark:ramps.snow;
     if(flower){
      dot(a-1,b,q[4]);dot(a,b,q[7]);dot(a+1,b-1,q[7]);dot(a,b-1,q[6]);dot(a-1,b-2,q[7])
     }else{
      line(a,b,a+1,b-5,q[4]);line(a-1,b,a,b-5,q[6]);dot(a,b-2,q[7])
     }
    }
   }
   if(mush)for(let i=0;i<5;i++){
    let a=-8+i*4+rand(1),b=rand(2)+3,r=2+rnd()*2,q=kind==='agaric'?ramps.maple:wood;
    line(a,b,a,b-r*2,wood[6]);oval(a,b-r*2,r,2,q[3]);oval(a-.5,b-r*2-1,r-.5,1,q[5]);dot(a-1,b-r*2-2,wood[7])
   }
  }
  function log(){
   ground(11);
   let cut=kind==='stump',x=cut?0:12,y=cut?-11:3;
   if(cut)roots(0,0,7);
   limb(cut?0:-14,cut?0:-9,x,y,11,10,.3);
   for(let j=0;j<3;j++)oval(x,y,5-j*1.37,(cut?3:4)-j,col(wood,j===1?4:6));
   dot(x,y,wood[2]);spray(cut?-4:-9,cut?-2:-12,4,1.4,green,3.6)
  }
  // The prayer bell. Bronze relief and a tiny raised tile roof, both pitched 2:1.
  function belfry(){
   const bronze=[0xff1b1816,0xff2a2b21,0xff3d4630,0xff566347,0xff657f63,0xff76a68c,0xff90cfc4,0xffbef6fe],
      roof=[0xff18131b,0xff281e1f,0xff322c2d,0xff443c39,0xff554c47,0xff6b625a,0xff918277,0xffbbb19d];
   const stone=ramps.granite,rope=ramps.maple;
   oval(2,0,23,9,0x440b1218);oval(0,0,16,7,0x77121917);
   for(let z=0;z<=3;z++)for(let u=-17;u<=17;u++)for(let v=-6;v<=6;v++){
    const t=z<3?(u===-17?2:1):u===-17||v===6?5:(u+15)%8===0?2:3;
    dot(u+v,(v-u)/2-z,col(stone,t+rnd()*1.5))
   }
   // Headstock, side timbers, rain-darkened shoes and iron bindings.
   for(let i=-1;i<=1;i+=2){
    let x=i*14,b=-x/2-3;
    oval(x,b,5,2,stone[1]);oval(x,b-1,4,2,stone[4]);
    for(let j=1;j<42;j++)for(let q=-2;q<=2;q++){
     let t=[1,4,3,2,0][q+2];
     if(j===3||j===4||j===31||j===36)t=j===4||j===31?0:2;
     dot(x+q,b-j,col(wood,t+(rnd()<.22?1:0)))
    }
    for(let v=0;v<4;v++){
     let a=x-3+v%2,c=b-29+v;
     line(a,c,a+5,c+2.5,wood[v===2?4:1])
    }
    if(i===-1){
     for(let j=0;j<5;j++)line(x-3,b-21-j,x+2,b-23-j,rope[j===1?6:j===3?2:4]);
     line(x-3,b-22,x-6,b-13,rope[3]);line(x-3,b-22,x-2,b-12,rope[5]);
     line(x-5,b-17,x-7,b-12,rope[4])
    }
    for(let j=0;j<3;j++)line(x+j,b-26,4*i+j,b-37,wood[1+j]);
    for(let j=0;j<8;j++){let a=x+rand(6),c=b+rand(2);line(a,c,a+rand(2),c-rnd()*4,col(green,2+rnd()*4))}
   }
   for(let j=0;j<5;j++)line(-21,-31-j,21,-52-j,wood[[1,2,3,2,1][j]]);
   for(let i=-1;i<=1;i+=2)line(3*i,-29,i,-42,bronze[2]);
   // Raised lotus crown, relief bosses, centre strike point and flared lip.
   oval(0,-29,4,3,bronze[2]);oval(0,-29,3,2,bronze[5]);
   for(let i=0;i<=22;i++){
    let r=i<4?4+1.1*i:i<16?7+i*.1:i<20?9:11;
    let y=-29+i;
    if(i===0)for(let q=0;q<20;q++)oval(0,y+q,q<3?5+q:q<18?8:10,2,bronze[0]);
    dot(-r,y,bronze[0]);dot(r,y,bronze[0]);
    for(let x=1-r|0;x<r;x++){
     let f=x/r,q=2.2+Math.exp(-((f+.44)**2)*8)*3.04-f*.39+.29;
     if(i===4||i===9||i===18||i===21)q+=1.5;
     if(i===5||i===10||i===19||i===22)q-=1.8;
     let a=y+2*(1-f*f);
     dot(x,a+1,col(bronze,q-1));
     dot(x,a,col(bronze,q+rand(.47)));
     if(i>2&&i<19&&(x===-5||x===4))dot(x,a,col(bronze,q-1))
    }
   }
   for(let x=-6;x<=6;x+=3)for(let y=-22;y<=-20;y+=2){
    dot(x,y+1,bronze[1]);dot(x,y+2,bronze[6])
   }
   oval(-1,-12,3,3,bronze[1]);oval(-1,-13,2,2,bronze[5]);dot(-2,-14,bronze[7]);
   // The braided pull cord terminates on the walkable side of the plinth.
   for(let j=0;j<13;j++){
    dot(1,-7+j,wood[1]);dot(0,-7+j,wood[j%3===0?4:6])
   }
   for(let j=0;j<6;j++){
    dot(0,3+j,rope[5]);dot(-1,3+j,rope[3]);dot(1,3+j,rope[1])
   }
   // Tiles wrap over the visible rake. A restrained curl lifts the two ends.
   for(let v=-10;v<=10;v++){
    let q=abs(v);
    for(let u=-18;u<=18;u++){
     let x=u+v,y=(v-u)*.5-53+1.17*q-.03*q*q-(u/18)**6*3;
     if(u===-18)line(x,y,x,(v-u)*.5-42,col(wood,q%3===0?4:2));
     if(v===10){
      line(x,y,x,y+3,wood[1]);dot(x,y+2,wood[u%3===0?5:3]);dot(x,y+1,roof[1])
     }
     let n=q===0?5:(u+21)%3===0?5:(u+21)%3===1?2:3;
     if(u===-18||u===18)n=6;
     let tile=col(roof,n+rand(.8));
     dot(x,y,tile);dot(x,y-1,tile);if(q%4===2)dot(x,y+1,roof[2])
    }
   }
   for(let v=-10;v<=10;v++){
    let x=-18+v,y=(v+18)*.5-56+1.17*abs(v)-.03*v*v;
    dot(x,y+3,wood[4]);dot(x,y+2,wood[2]);dot(x,y+1,roof[1]);
    dot(x,y,roof[5]);dot(x,y-1,roof[6])
   }
   for(let u=-20;u<=20;u++){
    let y=-u*.5-54-(u/18)**6*2;
    dot(u,y,roof[1]);dot(u,y-1,roof[u%3?4:3]);dot(u,y-2,roof[6])
   }
   for(let i=-1;i<=1;i+=2){
    let x=i*20,y=-x*.5-58;
    oval(x,y,2,2,roof[0]);dot(x,y,wood[6]);dot(x,y-1,wood[4]);
    oval(i*16+9,(-16*i+9)/2-46,2,1,green[3])
   }
   for(let i=0;i<3;i++)spray(rand(12)+5,-49+rand(5),1.7,.7,green,3)
  }
  if(kind==='bell')belfry();
  else if(kind==='cedar'||kind==='garden')cedar(kind==='garden');
  else if(kind==='bamboo')bamboo();
  else if(['oak','autumn','cherry','maple','ginkgo','snag'].includes(kind))canopy();
  else if(['fern','red','azalea','berry'].includes(kind))shrub();
  else if(['pebbles','stone','stones','moss'].includes(kind))rock();
  else if(kind==='log'||kind==='stump')log();
  else meadow();
  let x0=W,y0=H,x1=0,y1=0;
  for(let i=0;i<pixels.length;i++){
   if(!pixels[i])continue;
   let x=i%W,y=(i/W)|0;
   x0=min(x,x0);x1=max(x,x1);y0=min(y,y0);y1=max(y,y1)
  }
  const w=x1-x0+1,h=y1-y0+1,out=canvas(w,h);
  out.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer),W,H),-x0,-y0);
  return {art:out,sx:X-x0,sy:Y-y0,w,h}
 }
 // Delayed, bounded first-use work. Trekking into the next grove should only
 // require a blit and a size conversion. Suspend while the tab is hidden.
 let current='',generation=0;
 const warm=['cedar','oak','maple','bamboo','cherry','ginkgo','garden','autumn'];
 function prepare(season){
  const id=++generation;let i=0;
  function next(){
   if(id!==generation||i>=warm.length*3||document.hidden)return;
   if(window.requestIdleCallback)window.requestIdleCallback(run);
   else window.setTimeout(run,70)
  }
  function run(idle){
   if(id!==generation||document.hidden)return;
   if(idle&&idle.timeRemaining()<4){next();return}
   while(i<warm.length*3){
    let k=warm[i%warm.length],v=floor(i++/warm.length),base=k+v;
    if(!masters.has(base)){masters.set(base,paint(k,v,season));break}
   }
   next()
  }
  next()
 }
 return function groveFrame(o,season='autumn'){
  let k=aliases[o.art];if(!k)return null;
  if(current!==season){current=season;masters.clear();sizes.clear();prepare(season)}
  let v=Math.abs(Math.round((o.x||0)*83+(o.y||0)*47))%3,base=k+v,z=o.size||1;
  if(o.art.includes('small')&&k!=='pebbles')z*=.69;
  if(o.art==='b_grass_short')z*=.6;
  // Pollard the front verge beside the hearth and rice field, keeping the fire and doors legible.
  if(!o.distant){
   if(['cedar','oak','ginkgo','garden','maple','cherry','bamboo','autumn'].includes(k))z*=.84;
   const {x,y}=o;
   if(x>12&&x<15&&y>34&&y<38&&k==='maple')z*=.61;
   if(x>13&&x<16&&y>30&&y<35&&['oak','bamboo','maple'].includes(k))z*=.7;
   if(x>9&&x<16&&y>21&&y<27&&['cedar','cherry','ginkgo','oak'].includes(k))z*=.7;
   if(x>18&&x<21&&y>28&&y<32&&k==='cedar')z*=.77
  }
  z=max(.3,min(1.5,round(z*10)*.1));
  let key=base+'/'+z,cache=sizes.get(key);if(cache)return cache;
  let source=masters.get(base);
  if(!source){source=paint(k,v,season);masters.set(base,source)}
  if(z===1)return source;
  const w=round(source.w*z),h=round(source.h*z),art=canvas(w,h),g=art.getContext('2d');
  g.imageSmoothingEnabled=false;g.drawImage(source.art,0,0,w,h);
  cache={art,sx:round(source.sx*z),sy:round(source.sy*z),w,h};sizes.set(key,cache);
  return cache
 }
})();
function groveBell(ctx,x,y){
 const b=groveFrame({art:'prayer_bell'},valleySeason());
 ctx.drawImage(b.art,Math.round(x)-b.sx,Math.round(y)-b.sy-7);
 return true
}
