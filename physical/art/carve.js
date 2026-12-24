/* TENKA | Kawa district. Hand-built pixel sprites, rendered once per pose.
   Keyed to a 44x22 ground diamond. Anchor = projected footprint centre.
   The tools, fittings, roof assemblies and furniture are authored here. */
(function(){
'use strict';
const cache=new Map(),native={};
const ink='#231e27',line='#38282b',beam='#593c32',oak='#885638',sun='#ba8050',straw='#ddb875',rice='#fee7a3',dusk='#253344';
function make(k,open,night,snow=false){
 const house=['farmhouse','merchant','inn'].includes(k),w=house?292:114,h=house?304:116,ox=w/2,oy=house?220:82;
 const art=document.createElement('canvas');art.width=w;art.height=h;
 const c=art.getContext('2d');c.translate(ox,oy);c.imageSmoothingEnabled=false;
 let seed=9384;const r=n=>(seed=16807*seed%2147483647)%n;
 function rect(x,y,a,b,t){c.fillStyle=t;c.fillRect(Math.round(x),Math.round(y),a,b)}
 function pix(x,y,t,size=1){rect(x,y,size,size,t)}
 function seg(p,q,t,d=1){let n=Math.max(1,Math.round(Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]))));for(let i=0;i<=n;i++)pix(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n,t,d)}
 function poly(ps,t,o){
  let a=ps.map(p=>p[1]);
  for(let j=Math.floor(Math.min(...a));j<=Math.ceil(Math.max(...a));j++){
   let cuts=[];for(let i=0;i<ps.length;i++){let [x,y]=ps[i],[u,v]=ps[(i+1)%ps.length];if((j<y)!=(j<v))cuts.push(x+(u-x)*(j-y)/(v-y))}
   cuts.sort((a,b)=>a-b);for(let i=0;i<cuts.length;i+=2)rect(Math.round(cuts[i]),j,Math.round(cuts[i+1])-Math.round(cuts[i])+1,1,t)
  }
  if(o)ps.forEach((p,i)=>seg(p,ps[(i+1)%ps.length],o))
 }
 // Heights on the original cutting pattern are course numbers. Add headroom
 // between the sill and lintel. Bases, joinery and the roof pitches stay intact.
 // 27 courses from floor to lintel now give 38px (1.97 m), plus an 8px plinth.
 const elevation=z=>house?z+Math.max(0,Math.min(z-8,27))*11/27+
    (k==='inn'?Math.max(0,Math.min(z-43,22))*10/22:0):z;
 const P=(u,v,z=0)=>[u-v-(house?11:0),(u+v-(house?99:0))/2-elevation(z)];
 const L=(a,b,t,d)=>seg(P(...a),P(...b),t,d);
 const face=(v,u,a,b,h,t,o=ink,side=false)=>poly([[u,a],[b,a],[b,h],[u,h]].map(([x,z])=>side?P(v,x,z):P(x,v,z)),t,o);
 const top=(x,y,z,a,b,t,o=ink)=>poly([P(x,y,z),P(a,y,z),P(a,b,z),P(x,b,z)],t,o);
 function box(x,y,z,a,b,h,T,F,S,o=ink){
  face(b,x,z,a,h,F,o);face(a,y,z,b,h,S,o,true);top(x,y,h,a,b,T,o)
 }
 function bell(x,y,j=0){
  rect(x,y-3,1,5,ink);rect(x-3,y+1,7,11,ink);rect(x-4,y+3,9,7,ink);
  rect(x-2,y+2,5,9,j?'#bd7235':'#9f3226');rect(x-3,y+3,7,7,j?'#e3ac4f':'#d4582e');
  rect(x-2,y+3,4,7,j?'#ffe39a':'#f9903d');rect(x-2,y+4,2,4,j?'#fff6ba':'#ffcd63');
  for(let i of [4,7,9])rect(x-3,y+i,7,1,'#83332670');rect(x-1,y+12,2,3,'#b73a2c');pix(x,y+13,straw)
 }
 function vines(x,y,n){
  for(let i=0;i<n;i++){let a=x+r(9)-4,b=y+r(5)-2;for(let j=0;j<2+r(6);j++){let t=r(2)?'#465638':'#354634';pix(a,b,t,3);pix(a+1,b+1,'#657236',2);pix(a,b,r(3)?'#879345':'#b5b554');a+=r(5)-2;b+=r(4)}}
 }
 function frame(side,v,x,y,a,b,mode,light){
  let Q=(x,z)=>side?P(v,x,z):P(x,v,z),F=(x,y,a,b,t,o)=>face(v,x,y,a,b,t,o,side),S=(x,y,a,b,t,d)=>seg(Q(x,y),Q(a,b),t,d);
  if(mode==='door')seed=930;
  if(mode==='door'&&open){
   F(x,y,a,b,'#151925');
   F(x+3,y+1,a-2,b-4,night?'#3f2830':'#262230');
   // Beyond the slid-back lattice, a sliver of lamp and light across the threshold.
   F(x+5,y+8,x+12,b-6,night?'#b05629':'#674131');
   for(let i=0;i<3;i++) S(x+6+i*2,y+9,x+6+i*2,b-7,night?'#f6a045':'#a16b3c');
   S(x+4,y+3,a-1,y+3,'#7d4d34');S(x+5,y+2,a-1,y+2,light?straw:oak);
   S(x+2,y+1,x+2,b-1,sun);
   S(a-2,y+1,a-2,b-1,line,2);S(a-3,y+1,a-3,b-1,oak);return
  }
  const solid=mode==='wood',paper=light?(side?'#e27636':'#ffd177'):(side?'#8c725a':'#d3af7e');
  F(x,y,a,b,solid?side?'#5f4137':'#825437':paper);
  if(!solid){
   for(let j=y+1;j<b;j++){
    let d=Math.min(j-y,b-j);
    if(d<4)S(x+1,j,a-1,j,light?['','#bc5134','#c36737','#d6853e'][d]:['','#644233','#795343','#956e4d'][d])
   }
  }
  for(let i=x+1;i<a;i++){
   if(solid){S(i,y+1,i,b-1,[line,oak,beam,'#52302d'][i%4]);continue}
   if((i-x)%4===0||mode==='door'&&(i-x)%2===0)S(i,y+1,i,b-1,side?line:beam);
   else if(r(3)===0)S(i,y+r(5)+1,i,b-1,light?'#ffdd82':'#eee5cc')
  }
  if(!solid)for(let i=y+5;i<b;i+=5)S(x,i,a,i,side?line:beam);
  S((a+x)/2,y,(a+x)/2,b,line,2);
  S(x,y,a,y,ink,2);S(x,y,a,y,side?beam:sun);S(x,b,a,b,ink,2);
  if(mode==='door'||solid){F(x,y,a,y+6,side?beam:oak);S(x+1,y+5,a-1,y+5,side?oak:sun);S((a+x)/2,y,(a+x)/2,y+6,line,2);pix(...Q((a+x)/2+3,y+10),ink,2);pix(...Q((a+x)/2+3,y+10),straw)}
 }
 function roof(x0,x1,v0,v1,z,rise,hip=0,variant=0){
  // End planes converge on the ridge. A bow in the rafters lifts the outer tips.
  const m=(v0+v1)/2,X=x1-x0,span=(v1-v0)/2,thatch=variant===1;
  const dark=thatch?['#2c272a','#4d3426','#77492d','#956334']:['#11131e','#191f29','#202732','#39434d'];
  const light=thatch?['#412327','#895336','#b77c46','#dbac66']:['#141925','#252833','#313a46','#58606a'];
  function H(side,s,t){
   const curb=thatch?1:9;
   const curl=Math.max(0,1-4*Math.min(s,1-s))**2*curb*(1-t)**2;
   const h=z+t*rise+curl-(thatch?0:3)*Math.sin(t*Math.PI);
   if(side===1||side===3)return P(side===1?x1-t*hip:x0+t*hip,v0+span*t+2*span*(1-t)*s,h);
   return P(x0+t*hip+(X-2*t*hip)*s,side===0?v1-span*t:v0+span*t,h)
  }
  if(!hip){
   // Side wall under a carved gable.
   const A=P(x1,m,z+rise),B=P(x1,v0,z),C=P(x1,v1,z);
   poly([A,B,C],'#ad967e',ink);
   for(let i=-6;i<93;i++){
    let v=i,p=P(x1,v,z),mh=rise*(1-Math.abs(v-m)/span);
    if(mh>4)rect(p[0],p[1]-mh+1,1,Math.floor(mh)-1,['#91715a','#957a60','#a48562','#9c765a'][r(4)])
   }
   for(let v=2;v<90;v+=8){
    let height=rise*(1-Math.abs(m-v)/span);
    L([117,v,z],[117,v,z+height-2],line,3);L([117,v,z],[117,v,z+height-2],beam)
   }
   frame(1,x1,m-14,z+3,m+14,z+17,'wood',false);
   for(let i=0;i<12;i++){
    let a=m-11+i*2;
    L([x1,a,z+6],[x1,a,z+16],i%2===0?ink:oak)
   }
   L([x1,m-26,z+16],[x1,m+26,z+16],line,3);L([x1,m-26,z+16],[x1,m+26,z+16],sun);
   seg(A,P(x1,m,z),line,3);seg(B,C,ink,3);seg(A,B,line,4);seg(A,C,line,3);
   let [cx,cy]=P(x1,m,z+24);
   for(let u=-4;u<=4;u++){
    let h=4-Math.abs(u);
    rect(cx+u,cy-h,1,1+2*h,u%2?'#77412c':'#a47946')
   }
   pix(cx,cy,straw,2)
  }
  poly([P(x0+hip,m,z+rise),P(x1-hip,m,z+rise),P(x1,v0,z),P(x0,v0,z)],dark[0]);
  const sides=hip?[3,2,1,0]:[2,0];
  for(let side of sides){
   const Q=(s,t)=>H(side,s,t),pal=side===0?light:dark,dim=(side&1)?v1-v0:X,jobs=Math.ceil(dim/(thatch?4:5));
   if(side>=2){
    poly([Q(0,0),Q(1,0),Q(1,1),Q(0,1)],dark[0],dark[0]);
    // Only the rear silhouette is visible. Avoid extraneous detail at subpixel thickness.
    for(let j=0;j<jobs;j++)poly([Q(j/jobs,0),Q((j+1)/jobs,0),Q((j+1)/jobs,1),Q(j/jobs,1)],pal[1],pal[1]);
    for(let a of [0,1]){let p=Q(a,0),q=Q(a,1);seg(p,q,ink,3);if(!hip&&a===1)poly([p,P(x1,v0,z),q],dark[0],dark[0])}
    continue
   }
   for(let n=0;n<jobs;n++){
    let s=n/jobs,a=(n+1)/jobs,b=Q(s,0),e=Q(a,0);
    poly([b,e,[e[0],e[1]+5],[b[0],b[1]+5]],ink,ink);seg([b[0],b[1]+3],[e[0],e[1]+3],side?line:beam)
   }
   // Lay courses from the eave up. Clip individual tile ribs at the hip instead of fanning them.
   const rows=thatch?6:9;
   for(let row=0;row<rows;row++){
    const lo=row/rows,hi=(row+1)/rows,spanLeft=side?span:hip;
    const at=(u,t)=>{
     const width=dim-2*spanLeft*t;
     return Q(width===0?.5:Math.max(0,Math.min(1,(u-spanLeft*t)/width)),t)
    };
    for(let j=0;j<jobs;j++){
     const a=j*dim/jobs,b=(j+1)*dim/jobs;
     if(b<lo*spanLeft||a>dim-lo*spanLeft)continue;
     const A=at(a,lo),B=at(b,lo),C=at(b,hi),D=at(a,hi);
     const fill=pal[!r(11)?1:2];
     poly([A,B,C,D],fill,fill);
     if(!thatch){
      seg(A,D,pal[0]);seg([A[0]+1,A[1]],[D[0]+1,D[1]],pal[3]);
      seg(A,B,pal[1]);if(!r(2))pix(A[0]+2,A[1]-1,pal[3]);if(!row){pix(...A,ink,3);pix(A[0]+1,A[1]+1,pal[3])}
     }else{
      seg(A,B,pal[1]);for(let i=0;i<4;i++){
       let u=a+r(4),v=lo+r(3)*.01;
       seg(at(u,v),at(u,v+.03+r(8)*.01),pal[1+r(3)])
      }
     }
    }
   }
   // A bundle of straw is darkest at the damp cut edge, then catches light at the crest.
   // Long strokes following each rafter break up otherwise perfect isometric courses.
   if(thatch){
    const deep=side?['#48342a','#5e3b28','#70412a','#834f30','#915f39','#a46c3c','#b87a4a']:['#653c2c','#87522f','#9d5d32','#b0713c','#ba8346','#cd9551','#e2ad61','#eec776'];
    for(let u=0;u<dim;u+=.58){
     let inset=side?span:hip;
     let point=t=>Q(Math.max(0,Math.min(1,(u-inset*t)/(dim-inset*2*t||.01))),t);
     let tmax=Math.min(1,(dim-u)/inset,u/inset);
     let root=point(0),fray=r(5)+1;
     seg(root,[root[0],root[1]+fray],deep[r(3)]);pix(root[0],root[1]+2,deep[2+r(3)]);
     for(let t=0;t<tmax;t+=.045){
      let tuft=Math.cos(.21*u+t*1.3)+Math.sin(.65*u),streak=Math.sin(18*t+.27*Math.sin(.18*u)),idx=Math.round(3.2+t*1.3+.5*tuft+.44*streak+r(3)-1);
      let tone=deep[Math.max(0,Math.min(deep.length-1,idx))];
      seg(point(t),point(Math.min(tmax,t+.06)),tone)
     }
    }
    for(let v of [.12,.46,.81]){
     for(let j=0;j<dim;j++){
      let p=Q(j/dim,v+Math.sin(j*.18)*.004);pix(...p,deep[2+r(2)]);if(r(2))pix(p[0],p[1]-1,deep[5+r(2)])
     }
    }
   }else{
    // Ceramic half-round tiles with fluted highlights and separate iron gutter tips.
    for(let j=0;j<jobs;j++){
     let u=j/jobs*dim,tmax=hip?Math.min(1,(dim-u)/(side?span:hip),u/(side?span:hip)):1;
     function ridge(t){let m=side?span:hip;return Q(Math.max(0,Math.min(1,(u-t*m)/(dim-2*t*m||.1))),t)}
     for(let row=0;row<rows;row++){
      let t=row/rows;if(t>=tmax)continue;
      let [x,y]=ridge(t),[a,b]=ridge(Math.min(tmax,t+1/rows));
      seg([x+2,y],[a+2,b],pal[0],2);seg([x,y],[a,b],pal[1],2);
      seg([x+1,y],[a+1,b],r(7)?pal[3]:(side?'#424a56':'#747a7b'));
      pix(x+1,y,pal[1]);pix(x+1,y-1,side?'#525761':'#8b8d83');
     }
     let p=Q(j/jobs,0);rect(p[0]-1,p[1],5,3,'#141922');rect(p[0],p[1]-1,3,5,pal[1]);rect(p[0],p[1],3,3,pal[3]);pix(p[0]+1,p[1]+1,ink)
    }
   }
   for(let a of [0,1]){
    for(let i=0;i<rows;i++){
     let p=Q(a,i/rows),q=Q(a,(i+1)/rows);
     if(thatch){
      seg(p,q,pal[1],2);seg(p,q,pal[3]);pix(p[0],p[1],pal[0]);
     }else{
      seg(p,q,'#161722',6);seg(p,q,'#222736',4);seg(p,q,'#464c59',3);seg(p,q,'#87857d');pix(p[0]+2,p[1]+2,pal[0],2);pix(p[0]+1,p[1]+1,'#98855d')
     }
    }
   }
  }
  let a=P(x0+hip-4,m,z+rise+2),b=P(x1-hip+3,m,z+rise+2);
  seg(a,b,ink,6);seg(a,b,light[1],4);seg(a,b,light[3]);
  if(thatch){
   for(let u=x0+hip-6;u<x1-hip+7;u++){
    let p=P(u,m-5,z+rise+4),q=P(u,m+6,z+rise+3);
    seg(p,q,u%8===0?beam:[straw,'#b6874c','#ecbf78','#ae7b45'][r(4)]);pix(q[0],q[1]+1,beam)
   }
   for(let i of [x0+hip-6,x1-hip+5])L([i,m-8,z+rise+5],[i,m+6,z+rise+3],line,2);
   for(let i of [x0+hip+4,x1-hip-4]){
    for(let d of [1,-1]){L([i,m-7*d,z+rise-3],[i,m+6*d,z+rise+10],ink,3);L([i,m-7*d,z+rise-3],[i,m+6*d,z+rise+10],sun)}
   }
  }else{
   for(let i=x0+hip-4;i<=x1-hip+4;i++){
    let [x,y]=P(i,m,z+rise+3);rect(x,y-2,1,3,'#181e29');pix(x,y-2,'#707478');pix(x,y+1,'#575c66');if(i%6===0)rect(x,y-2,1,4,'#35383d')
   }
   for(let p of [a,b]){
    let [x,y]=p;rect(x-4,y-8,9,10,'#191e25');rect(x-3,y-7,7,8,'#4a4950');rect(x-2,y-6,5,6,line);rect(x-1,y-5,3,3,'#ab884d');pix(x,y-4,'#f1c975');
    for(let d of [-1,1]){seg([x+d,y-8],[x+5*d,y-12],ink,2);seg([x+d,y-8],[x+5*d,y-12],'#7b7664')}
   }
  }
 }
 function facade(){
  const inn=k==='inn',farm=k==='farmhouse',merchant=k==='merchant';
  // Stone footings, raised sill and weathered boards.
  box(-1,-1,0,111,89,5,'#837975','#766c62','#49464b');
  for(let u=0;u<109;u+=7+r(6)){L([u,89,0],[u,89,5],line);L([u+1,89,4],[u+5,89,4],'#a5997a')}
  for(let v=0;v<88;v+=8+r(4))L([111,v,0],[111,v,5],ink);
  box(0,0,5,110,88,8,oak,beam,line);
  for(let u=0;u<110;u+=4)L([u,81,8],[u,88,8],r(4)?beam:sun);
  const h=inn?76:merchant?51:43;
  box(1,1,8,109,82,h,beam,farm?'#996b49':'#c0a07a',farm?'#614133':'#89705e');
  for(let a=1;a<109;a+=3)L([a,82,8],[a,82,17],a%2?beam:line);
  for(let a=1;a<82;a+=3)L([109,a,8],[109,a,17],a%2?line:ink);
  for(let j of [10,16,35,38,...(inn?[41,54,56,62,68,70]:[])]){
   L([1,82,j],[109,82,j],line,2);L([109,82,j],[109,1,j],ink,2);
   L([1,82,j+1],[109,82,j+1],oak)
  }
  for(let u of [1,21,40,68,87,107]){
   L([u,82,8],[u,82,h],ink,3);L([u+1,82,9],[u+1,82,h],beam);L([u,82,9],[u,82,h],sun)
  }
  for(let v of [1,21,41,61,80]){L([109,v,8],[109,v,h],ink,3);L([109,v,8],[109,v,h],beam)}
  for(let v of [3,23,43,63]){frame(1,109,v,18,v+15,33,v===23||v===43?'paper':'wood',night&&v===43&&!farm);if(inn)frame(1,109,v,43,v+15,65,'paper',night&&v!==3)}
  for(let u of [4,24,71,90]){frame(0,82,u,18,u+15,33,farm&&u===4?'wood':'paper',night&&(u===24||!farm));if(inn)frame(0,82,u,43,u+15,65,'paper',night)}
  if(inn)frame(0,82,43,43,66,65,'paper',night);
  frame(0,82,43,8,66,35,'door',night&&!farm);

  if(inn){
   for(let u=0;u<110;u+=5)L([u,86,38],[u,86,46],line,2);
   L([0,86,46],[110,86,46],beam,3);L([0,86,46],[110,86,46],sun)
  }
  if(!farm){
   poly([P(-2,82,44),P(112,82,44),P(112,96,39),P(-2,96,39)],'#424454',ink);
   for(let u=0;u<112;u+=4){L([u,82,44],[u,96,39],dusk);L([u+1,82,44],[u+1,96,39],'#687180')}
   L([-2,96,39],[112,96,39],ink,3);L([-2,96,39],[112,96,39],'#737583')
  }
  // Vertical gable screen, bracketed shutters and upper-floor gallery.
  if(merchant){
   for(let v=2;v<84;v+=2)L([112,v,39],[112,v,44],v%4?line:sun);
   L([112,2,44],[112,84,44],ink,3);L([112,2,44],[112,84,44],oak);
  }
  if(inn){
   for(let v=0;v<=84;v+=4)L([110,v,38],[110,v,50],ink,2);
   for(let h of [40,48,50]){L([110,0,h],[110,84,h],ink,3);L([110,0,h],[110,84,h],h===50?sun:beam)}
   for(let u=0;u<=108;u+=7){L([u,84,39],[u,84,68],line,2);L([u,84,39],[u,84,66],beam)}
   for(let h of [46,51]){L([0,85,h],[109,85,h],ink,3);L([0,85,h],[109,85,h],h===51?sun:oak)}
   for(let u of [12,57,95])bell(...P(u,84,67),false);
  }
  // Graduated roof overhang shadows, then stone treads with irregular aggregate.
  face(82,2,27,109,40,'#27131c41',null);face(109,3,29,82,44,'#15121c5c',null,true);
  for(let i=3;i>0;i--){
   let x=39-i,y=88+i*4,z=8-i*2;
   box(x,y-4,0,71+i,y,z,'#907365','#5b4739','#453732');
   for(let u=x;u<=71+i;u++){
    if(!(u%11))L([u,y-3,z],[u,y,z],beam);
    if(!r(2))pix(...P(u,y-r(3),z),r(5)?'#ae916d':'#584338')
   }
   L([x,y,z],[71+i,y,z],'#c7a781')
   for(let u=x+2;u<71+i;u+=7){
    if(i===3||u<x+6||u>65)pix(...P(u,y-1,z),u%3?'#878458':'#5b6846',2)
   }
  }
  seed=8921;roof(-7,117,-6,93,inn?75:merchant?52:43,inn?42:farm?64:43,farm?32:inn?25:0,farm?1:0);
  if(!farm)for(let u of [3,38,70,105]){L([u,90,5],[u,90,37],ink,3);L([u,90,5],[u,90,37],oak);L([u,90,5],[u,90,8],'#766756',3)}
  seed=8371;if(farm){
   for(let n=0;n<16;n++){let u=r(113),v=50+r(43);let [x,y]=P(u,v,43+(93-v)*64/49.5);if(u>46-(v-50)&&u<65+(v-50))for(let i=0;i<7;i++)pix(x+r(7),y+r(3),['#5c5b34','#81803e','#5f552d'][r(3)],2)}
   for(let i of [4,79,84,92,102])vines(...P(i,94,40),6);
   L([9,90,9],[22,90,26],beam,3);L([11,90,8],[24,90,25],sun,1);
   L([12,90,28],[32,90,12],line,3);L([12,90,28],[32,90,12],oak,2);
  }else{
   const color=inn?'#234456':'#963b30',shade=inn?'#162536':'#59202a',edge=inn?'#5f8179':'#c56a3d';
   for(let u of [41,50,59]){
    let bottom=24+r(3);face(91,u,bottom,u+8,34,color,shade);L([u+1,91,bottom+1],[u+7,91,bottom+1],edge);L([u+2,91,29],[u+5,91,30],straw,2);L([u+3,91,bottom],[u+3,91,33],shade)
   }
   face(91,77,16,87,34,shade);face(91,78,17,86,33,oak);for(let j of [20,25,30]){L([80,91,j],[84,91,j],straw);L([82,91,j-2],[82,91,j+1],rice)}
  }
  for(let u of farm?[36]:inn?[]:[35,69])bell(...P(u,94,farm?33:34),inn);
  // Soot-black cavities and lichen follow the slope instead of the screen axes.
  if(!farm)for(let n=0;n<(inn?29:64);n++){
   let U=2+r(109),V=52+r(37);if(inn&&(U<25-(V-52)*.55||U>88+(V-52)*.55))continue;
   let t=(93-V)/49.5,height=(inn?75:52)+t*(inn?42:43)-3*Math.sin(t*Math.PI);
   let [x,y]=P(U,V,height);for(let i=0;i<r(7)+4;i++){
    let a=x+r(7),b=y+r(4);pix(a,b,['#2d3445','#545d59','#565e46','#3d4240','#474d4c'][r(5)],r(2)+1);if(!r(8))pix(a-1,b,'#927b4e')
   }
  }
  if(merchant){
   // An old shop's street sign and shuttered shutters.
   poly([P(109,2,44),P(117,1,40),P(117,82,40),P(109,82,44)],'#272a32',ink);
   for(let v=2;v<81;v+=4){L([109,v,44],[117,v,40],'#646570');L([109,v+1,44],[117,v+1,40],ink)}
   L([117,1,40],[117,82,40],ink,3);L([117,1,40],[117,82,40],'#706c62');
   for(let i=0;i<11;i++){let a=25+i;L([110,a,36],[110,a,23+r(4)],i%3===0?beam:'#956b40')}
   for(let v of [53,54])L([109,v,34],[126,v,34],ink,2);
   face(122,47,13,61,32,'#612d2d',ink,true);face(122,48,14,60,31,'#ae4c35',beam,true);
   face(122,49,16,59,30,'#833629',sun,true);L([122,47,33],[122,61,33],sun);
   for(let j of [20,26]){L([122,51,j],[122,56,j],rice);L([122,53,j-2],[122,53,j+2],straw,2)}
   L([112,54,34],[122,54,34],oak);
  }
  if(inn){
   // The inn's rain canopy wears the same ochre crest as the innkeeper's blue curtain.
   for(let u of [35,73]){L([u,100,0],[u,100,38],ink,4);L([u,100,3],[u,100,38],oak,2);L([u,100,2],[u,100,5],'#635453',4)}
   poly([P(31,103,37),P(54,103,49),P(78,103,37)],'#352c2e',ink);
   poly([P(54,103,49),P(54,81,49),P(78,81,37),P(78,103,37)],'#2b3240',ink);
   for(let u=54;u<78;u+=4){let z=49-(u-54)/2;L([u,103,z],[u,81,z],'#49505a');L([u+1,103,z],[u+1,81,z],ink)}
   L([31,103,37],[54,103,49],ink,4);L([54,103,49],[78,103,37],ink,4);
   L([31,103,37],[54,103,49],'#8f794f',2);L([54,103,49],[78,103,37],'#8f794f',2);
   L([54,103,49],[54,81,49],'#697687',2);
   face(103,51,38,57,44,'#bb8144',line);pix(...P(53,103,42),rice,2);
   bell(...P(36,103,35),true);bell(...P(73,103,35),true);bell(...P(54,103,37),true);
  }
  for(let [u,z] of (farm?[[24,25],[75,23],[101,27]]:merchant?[[9,26],[103,21]]:[[73,23]])){let [x,y]=P(u,82,z);rect(x,y,4,2,line);rect(x+2,y-1,3,2,ink);rect(x+1,y+2,2,2,ink);pix(x+1,y+4,straw)}
  for(let u of [2,108])vines(...P(u,89,8),6);for(let v of [12,24,30])vines(...P(110,v,10),3)
  if(farm){
   // Piled straw, a sickle and a small reed-cutting rake propped beneath the overhang.
   for(let v of [12,24]){
    for(let i=-6;i<7;i++){
     let z=21+r(6);L([113,v+i,2],[110,v+i*.56,z],['#ad753e','#866042','#c59454','#74432c'][r(4)])
    }
    for(let z of [9,16])L([114,v-5,z],[114,v+6,z],line,2)
   }
   L([113,62,2],[111,56,36],ink,3);L([113,62,2],[111,56,36],sun);
   L([111,49,35],[111,62,35],beam,2);
   for(let i=0;i<6;i++)L([111,49+i*2,35],[112,49+i*2,39],oak)
  }else{
   for(let v of [4,31,61,80]){
    L([111,v,1],[111,v,37],ink,4);L([111,v,2],[111,v,37],beam,2);L([110,v,9],[110,v,36],oak);
    for(let j=0;j<3;j++)L([109,v-2-j,32+j*2],[113,v+2+j,32+j*2],j===2?sun:line,2)
   }
   if(inn){
    for(let v of [16,32,48,64])bell(...P(116,v,31),false);
    for(let i=0;i<6;i++){
     let a=i*13,d=r(4);
     face(113,a,22+d,a+12,31,'#21404c',ink,true);
     L([113,a,23+d],[113,a+12,23+d],'#63837a');
     if(d<=2){pix(...P(113,a+4,29),straw,2);pix(...P(113,a+6,28),straw,2)}
    }
   }
   if(merchant){
    for(let z of [20,33])L([111,60,z],[120,60,z],sun);
    for(let i of [30,64,83])vines(...P(110,i,42),3)
   }
   for(let u of [5,105])vines(...P(u,94,39),3)
  }
  // Moss and rust collect in the ceramic channels, a few persimmon leaves against the ridge.
  for(let i=0;i<(farm?36:58);i++){
   let u=r(88)+11,v=r(37)+54,t=(93-v)/49.5;
   if(farm&&(u<t*32-6||u>117-t*32))continue;
   let [x,y]=P(u,v,(inn?75:merchant?52:43)+t*(inn?42:farm?64:43)-(farm?0:3)*Math.sin(t*Math.PI));
   if(r(2))continue;
   for(let j=0;j<r(3)+1;j++){let a=x+r(7),b=y+r(4);pix(a,b,'#513525');pix(a+1,b-1,r(3)?'#ab5d2e':'#d9a447');if(!r(3))pix(a+2,b-1,'#9a622b')}
  }
 }
 function ceramic(x,y,z,S=false){
  let U=S?3:6,Q=(a,b)=>P(x+a,y,z+b);let p=P(x,y,z),h=U*2.5;
  for(let i=0;i<h;i++){
   let w=Math.round(U*(i>h-3?.62:.8+.42*Math.sin(i/h*4)));
   rect(p[0]-w,p[1]-i,w*2+1,1,ink);rect(p[0]-w+1,p[1]-i,w*2-2,1,'#293959');rect(p[0]-w+1,p[1]-i,w,1,'#436989');if(i>h*.48)pix(p[0]-w+2,p[1]-i,'#8acccf')
  }
  for(let a of [1,3]){let b=p[1]-h+a;rect(p[0]-U+1,b,2*U-1,1,a===1?'#ce9a61':'#b57c53')}
  rect(p[0]-U+2,p[1]-h,2*U-3,1,ink);
  if(!S){rect(p[0]-6,p[1]-8,13,2,'#c3985d');rect(p[0]-2,p[1]-9,4,5,'#dfc893');pix(p[0],p[1]-8,line,2)}
 }
 function desk(){
  for(let a of [-11,9])for(let b of [-6,4])box(a,b,0,a+2,b+2,6,oak,beam,line);
  box(-14,-8,6,14,8,9,sun,beam,line);for(let i=-6;i<8;i+=3)L([-13,i,9],[12,i,9],oak);
  top(-8,-4,10,3,4,'#efe1af',beam);for(let i=-6;i<0;i+=2)L([i,-2,10],[i,1,10],oak);
  L([3,5,10],[6,-3,10],ink);ceramic(8,-3,9,true)
 }
 function dresser(){
  const tall=k!=='trunk',sh=k==='shelf',h=sh?42:tall?32:13,m=sh?13:11;
  box(-m,-5,1,m,5,h,sun,'#603e2e','#452d2a');for(let u=-4;u<6;u+=3)L([m,u,2],[m,u,h-1],line);
  for(let i=0;i<30;i++){let u=r(2*m-3)-m+1,v=r(8)-4;L([u,v,h],[u+2,v,h],oak)}
  if(sh){
   for(let z of [2,12,22,32]){
    face(5,-11,z,11,z+8,ink);
    if(z===12||z===32){ceramic(-4,4,z+1,true);ceramic(5,4,z+1,true)}
    else if(!open||z===22)for(let i=-9;i<11;i+=3){
     let t=[oak,'#374e50','#993c2b','#ab9d76','#5c5051'][r(5)];let h=z+5+r(3);
     face(5,i,z,i+2,h,t,line);pix(...P(i+1,5,h-1),straw)
    }
    L([-12,5,z],[12,5,z],ink,3);L([-12,5,z],[12,5,z],sun)
   }
  } else{
   for(let i=2;i<h-1;i+=5){
    let a=open&&i===7?12:5;if(a===12)box(-9,4,i,9,a,i+4,line,oak,beam);
    face(a,-9,i,9,i+4,oak);L([-8,a,i+3],[8,a,i+3],sun);
    for(let x of [-5,5]){pix(...P(x,a,i+2),ink,2);pix(...P(x,a,i+2),straw)}
   }
   for(let u of [-11,9])for(let z of [0,h-4]){L([u,5,z],[u,5,z+3],ink,3);pix(...P(u+1,5,z+2),sun)}
  }
  L([-m,5,h],[m,5,h],line,2);L([-m,5,h],[m,5,h],straw)
 }
 function furnishing(){
  if(k==='jar')ceramic(0,0,0);
  else if(k==='lamp'){box(-5,-5,0,5,5,3,oak,line,ink);box(-3,-3,3,3,3,18,rice,'#ffe691','#f09d43');for(let j=5;j<=17;j+=3){L([-3,3,j],[3,3,j],'#aa6136');L([3,-3,j],[3,3,j],'#88432e')}box(-4,-4,18,4,4,20,sun,beam,line);L([-2,0,20],[2,0,20],ink,2)}
  else if(k==='table')desk();
  else if(k==='trunk'||k==='cabinet'||k==='shelf')dresser();
  else if(k==='screen'){
   for(let i=0;i<3;i++){let x=-16+i*11,y=i===1?-2:1;frame(0,y,x,3,x+11,37,'paper',false);L([x,y,0],[x,y,37],line,2);L([x+11,y,0],[x+11,y,37],line,2);L([x,y,37],[x+11,y,37],oak,2)}
  }else if(k==='stove'){
   box(-11,-9,0,11,9,9,'#81665a','#654739','#553b38');face(9,-6,1,5,7,ink);for(let i=-4;i<=3;i++){let b=r(4)+2;L([i,9,2],[i,9,b],'#463336');pix(...P(i,9,2),'#786260')}
   box(-10,-8,9,10,8,11,'#303336',line,ink);for(let i=0;i<6;i++){rect(-6-i/2, -11-i,13+i,1,ink);rect(-5-i/2,-11-i,7,1,'#50504b')}
   rect(-9,-17,19,2,ink);rect(-7,-18,15,1,'#765342');rect(-5,-19,11,1,'#ce9b62');rect(-2,-21,5,2,ink)
  }else if(k==='basket'){for(let j=0;j<8;j++){let a=4+j/3;box(-a,-a,j,a,a,j+1,beam,j%2?sun:oak,j%2?oak:beam,j%2?line:beam)}for(let i=-4;i<=4;i+=2){L([i,5,1],[i,7,8],straw);L([7,i,1],[7,i,8],oak)}if(!open)for(let i=0;i<12;i++)pix(r(11)-5,r(5)-12,['#5c7438','#879742','#db7335','#a53426'][r(4)],3)}
  else if(k==='mat'){
   top(-11,-10,0,10,10,'#776343',line);
   for(let v=-9;v<10;v+=4)L([-10,v,0],[10,v,0],beam);
   let edge=open?-2:8;top(-11,-9,1,edge,9,'#caa25f',line);
   for(let u=-10;u<=edge;u+=2)L([u,-8,1],[u,8,1],u%4?'#b69255':'#d9ba7b');
   for(let v of [-9,8]){L([-11,v,1],[edge,v,1],dusk,2);L([-11,v,2],[edge,v,2],'#596b56')}
   for(let v=-7;v<8;v++)L([edge,v,1],[edge+1+r(3),v,1],v%2?straw:oak);
   if(open){top(0,-6,1,8,6,ink,line);box(-4,-8,1,-1,8,4,straw,oak,beam);}
  }
  else if(k==='scroll'){top(-8,-5,1,8,5,'#e8d89d',line);for(let i of [-8,7])L([i,-7,3],[i,7,3],oak,2);for(let i=-4;i<4;i+=3)L([i,-3,1],[i,3,1],beam);pix(...P(5,2,1),'#b54328',2)}
 }
 // One story prop for each corner. Furniture tops carry evidence of their owners.
 function objectTops(){
  const volume=(u,v,z,col)=>{
   box(u-5,v-3,z,u+5,v+3,z+2,col,'#dfbe83','#ab7e50');
   L([u-5,v-3,z+2],[u-5,v+3,z+2],straw);
   L([u-3,v-2,z+2],[u-3,v+2,z+2],ink)
  };
  function blossom(vaseX,vaseY,vaseZ){
   ceramic(vaseX,vaseY,vaseZ,true);
   let [x,y]=P(vaseX,vaseY,vaseZ+8);
   for(let i=0;i<7;i++){
    let a=x+r(11)-7,b=y-2-r(9);
    seg([x,y],[a,b],'#45332a');pix(a,b,'#6d783c',2);
    if(r(2)){pix(a-1,b-1,'#bc6848',2);pix(a,b-1,'#ffe3ac')}
   }
  }
  function bowl(x,y,z,offset=0){
   let [a,b]=P(x,y,z),c=offset?'#567473':'#794139';
   rect(a-2,b-3,5,3,c);rect(a-3,b-5,7,4,ink);rect(a-2,b-5,5,3,'#ede2b7');rect(a-2,b-4,5,2,'#bc995e');pix(a-1,b-4,'#714732');pix(a+1,b-3,'#547043');
  }
  if(k==='cabinet'){blossom(6,0,32);volume(-5,0,32,'#46545c')}
  if(k==='shelf'){volume(-5,0,42,'#863c36');volume(-4,1,45,'#465456');ceramic(6,-1,42,true)}
  if(k==='trunk'){
   for(let u of [-7,6]){L([u,-5,13],[u,5,13],ink,2);L([u,5,13],[u,5,1],ink,2);pix(...P(u,5,11),straw)}
   face(5,-2,8,1,13,'#ad8954');pix(...P(-1,5,10),ink)
  }
  if(k==='supper'||k==='accounts'){
   for(let a of [-12,10])for(let b of [-6,4])box(a,b,0,a+2,b+2,6,oak,beam,line);
   box(-16,-9,6,16,9,9,'#9d623c',beam,line);
   for(let i=-6;i<10;i+=3)L([-15,i,9],[14,i,9],oak);
   if(k==='supper'){
    for(let [u,v] of [[-10,2],[2,-5],[10,3]]){
     bowl(u,v,9,v>0);
     L([u-4,v+2,10],[u+3,v+2,10],straw);L([u-4,v+4,10],[u+3,v+4,10],sun)
    }
    ceramic(-10,-6,9,true);
   }else{
    volume(-9,1,9,'#223c42');volume(-8,1,12,'#933c2c');
    top(-2,-6,10,11,3,'#442c23');for(let u=0;u<11;u+=2){
     L([u,-5,10],[u,2,10],sun);
     for(let j of [-4,-2,1])pix(...P(u,j+r(2),11),straw)
    }
    for(let i=0;i<7;i++)pix(...P(5+r(6),4+r(3),10),'#e7bb5b',2)
   }
  }
  if(k==='screen'){
   // Gilt mountain byobu with a dipping swallow, cedar and red sun.
   for(let i=0;i<3;i++){
    let u=-16+i*11,v=i===1?-2:1;
    face(v,u+1,4,u+10,35,['#ba995c','#d4ad68','#c79754'][i],line);
    if(i===2){let [x,y]=P(u+6,v,28);rect(x-2,y-2,5,5,'#bc4830');rect(x-1,y-3,3,7,'#bc4830')}
    for(let j=2;j<10;j++){
     let U=u+j,z=10+Math.round(4*Math.sin(.34*U)+r(2));
     L([U,v,z],[U,v,17+Math.round(4*Math.sin(U*.33+3)+r(2))],'#998255');
     L([U,v,6],[U,v,z],'#877954');L([U,v,5],[U,v,6+r(3)],'#556355')
    }
    if(i===0){
     let [a,b]=P(u+5,v,7);seg([a,b],[a-1,b-13],line,2);
     for(let j=0;j<20;j++)pix(a+r(6)-3,b-r(6)-9,'#3e4733',2)
    }
    if(i===1)for(let j=0;j<2;j++){let [a,b]=P(u+4+j*3,v,26+j*2);pix(a,b,ink);pix(a+1,b+1,ink);pix(a+2,b,ink)}
   }
  }
  if(k==='bedding'||k==='futon'||k==='quilt'){
   // 46 x 22 = 1.92 x .92m under the inside projection. A narrower
   // reed cutter’s child's quilt carries the same five-petal sashiko.
   const alt=k==='futon',small=k==='quilt',l=small?17:23,w=small?9:11;
   box(-l,-w,0,l,w,2,'#d9bb81','#ab744a','#855740');
   for(let i=-l+2;i<l;i+=3)L([i,w,1],[i,w,2],straw);
   box(-l+2,-w+1,2,l-9,w-1,5,alt?'#923f38':'#355159',alt?'#713125':'#25414b','#30253c');
   for(let u=-l+5;u<l-12;u+=5)for(let v=2-w;v<w-1;v+=5){
    let [x,y]=P(u,v,5);
    pix(x,y,alt?'#c9714b':'#5d7e79',3);pix(x+1,y+1,straw);pix(x-1,y+1,oak);pix(x+3,y+1,oak)
   }
   for(let u of [-l+3,-l+6,l-12])L([u,1-w,5],[u,w-1,5],straw);
   box(l-11,1-w,5,l-7,w-1,7,'#f5dfb9','#d3a576','#c69b69');
   box(l-6,-6,2,l-2,6,6,'#e0c5a0','#caa373','#ba8b60');
   for(let v of [-5,5]) L([l-6,v,6],[l-2,v,6],'#bf8660');
   if(alt)box(-l+4,1-w,5,-l+9,w-1,7,'#743328','#b14a32','#67202a');
  }
  if(k==='stove'){
   let p=P(0,0,15);
   for(let j=0;j<18;j++){
    let a=j*.19;pix(p[0]-Math.cos(a)*6,p[1]-Math.sin(a)*10-4,ink,2)
   }
   seg([-6,-15],[-12,-20],ink,3);seg([-6,-16],[-12,-21],'#81766d');pix(-9,-16,'#a8a592')
  }
  if(k==='sake'){
   for(let i=0;i<16;i++){
    let w=11-Math.floor(Math.pow(Math.abs(i-8)/5,2));rect(-w,-i,w*2+1,1,ink);
    rect(-w+1,-i,w*2-2,1,i%5===0?beam:'#a38251');
    rect(-w+1,-i,w-1,1,i%5===0?sun:'#d1af72');
   }
   for(let j=-6;j<=6;j+=4)rect(j,-16,1,16,beam);
   rect(-8,-17,17,3,ink);rect(-7,-17,15,2,'#ad8c5d');rect(-4,-12,8,10,'#ebd29d');rect(-3,-10,6,6,'#9b3623');pix(-1,-8,straw,2)
  }
  if(k==='chest'){
   let black='#191a23',brass='#92603b',glint='#ecb65a',red='#712627',h=11;
   for(let u of [-11,8])for(let v of [-6,4])box(u,v,0,u+3,v+2,3,brass,line,black);
   box(-12,-7,2,12,7,h,'#61302a','#552320','#381d23');
   face(7,-10,4,10,h-2,red,black);
   for(let z of [3,h-1]){
    L([-12,7,z],[12,7,z],brass);L([12,-7,z],[12,7,z],'#76482d');
    pix(...P(-10,7,z),glint);pix(...P(10,7,z),glint)
   }
   for(let x of [-11,-8,8,11]){
    L([x,7,2],[x,7,h],black,2);
    for(let z of [3,8])pix(...P(x,7,z),glint)
   }
   L([12,-4,7],[12,4,7],black,3);L([12,-3,7],[12,3,7],brass);
   if(open){
    top(-10,-6,h,10,5,black,'#ba8048');
    face(-7,-12,h,12,24,black,ink);face(-7,-10,h+2,10,22,'#662226',brass);
    for(let n=0;n<11;n++)pix(...P(r(18)-9,-7,14+r(7)),r(2)?brass:glint);
    L([-12,-7,24],[12,-7,24],glint);
    face(7,-2,5,2,9,brass,black);pix(...P(-1,7,8),glint)
   }else{
    box(-12,-7,h,12,7,15,'#742922','#973027','#381d22');
    top(-11,-6,15,11,6,'#491f20',brass);
    for(let n=0;n<8;n++){
     let a=n*.7854,u=Math.cos(a)*3,v=Math.sin(a)*3;pix(...P(u,v,15),glint,2)
    }
    pix(...P(0,0,15),rice,2);
    for(let u of [-10,-7,7,10]){
     L([u,-6,15],[u,6,15],black,2);L([u,7,11],[u,7,15],brass);
     for(let v of [-4,4])pix(...P(u,v,15),straw)
    }
    face(7,-3,5,3,13,brass,black);face(7,-2,6,2,12,glint,brass);pix(...P(-1,7,10),ink,2);
    L([-12,7,13],[-5,7,13],straw);L([4,7,13],[11,7,13],straw)
   }
  }
  if(k==='sacks'){
   function sack(x,y,h,shade){
    let pal=shade?['#4a3328','#795038','#b4814f','#d4a971']:['#684630','#a5794f','#c99c68','#e5c380'];
    for(let i=0;i<h;i++){
     let w=Math.round(4+Math.sin(i/h*Math.PI)*2.6-(i>h-4?2:0));
     rect(x-w,y-i,2*w+1,1,ink);rect(x+1-w,y-i,w*2-1,1,pal[0]);
     rect(x+1-w,y-i,w+2,1,pal[1]);rect(x+1-w,y-i,w,1,pal[2]);pix(x-w+2,y-i,pal[3]);if(r(2))pix(x+r(6)-3,y-i,pal[1])
    }
    rect(x-3,y-h,6,3,line);rect(x-2,y-h-2,5,3,pal[2]);rect(x-3,y-h-1,6,1,pal[3]);
    rect(x-3,y-h+1,6,1,shade?'#713a29':'#334a47');rect(x-2,y-h+2,4,1,straw);
    rect(x-4,y-9,6,7,straw);rect(x-3,y-8,4,5,'#9f4733');pix(x-2,y-7,'#ffdc96');pix(x-1,y-5,rice)
   }
   sack(4,-1,17,true);sack(-5,4,13,false)
  }
  if(k==='woodpile'){
   for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){
    let x=i*6+j*3-6,y=1-j*4;
    let p=P(-11,x,y),q=P(11,x,y),u=q[0],v=q[1];
    for(let z=0;z<6;z++)seg([p[0],p[1]-z],[u,v-z],[ink,line,beam,oak,sun,line][z],2);
    rect(u-3,v-5,7,5,ink);rect(u-2,v-6,5,7,ink);rect(u-2,v-5,5,5,'#ce9956');rect(u-1,v-4,3,3,'#885130');pix(u,v-3,straw);
    for(let k=0;k<3;k++)pix(...P(r(18)-9,x,y+4),sun)
   }
   L([-4,0,16],[-4,9,3],line,2);L([-4,0,16],[-4,9,3],straw)
  }
  if(k==='stool'){
   for(let u of [-4,3])for(let v of [-4,3])box(u,v,0,u+2,v+2,7,oak,beam,line);
   box(-6,-6,7,6,6,9,sun,oak,line);
   for(let u of [-5,-1,4])L([u,-5,9],[u,5,9],oak);
   for(let u of [-4,4])pix(...P(u,3,9),straw)
  }
  if(k==='bucket'){
   for(let i=0;i<10;i++){
    let w=Math.round(4+i/5);rect(-w,-i,w*2+1,1,ink);rect(-w+1,-i,w*2-1,1,i%6===2?line:beam);
    for(let x=-w+1;x<w-2;x+=3)rect(x,-i,2,1,i%6===2?line:x<0?sun:oak)
   }
   rect(-5,-11,11,4,line);rect(-4,-11,9,3,'#42525b');rect(-3,-10,4,1,'#87aba5');
   seg([-6,-8],[5,-13],ink,2);seg([-6,-8],[5,-13],oak)
  }
  if(k==='gardenLamp'){
   box(-4,-4,0,4,4,3,'#8a846b','#615e54','#32343a');box(-2,-2,3,2,2,14,'#676354','#716e5a','#3a3b3c');
   box(-4,-4,14,4,4,17,'#787363','#635e51','#464648');box(-3,-3,17,3,3,23,'#705f58','#f8bf5d','#d38539');
   L([0,3,18],[0,3,22],rice,2);box(-5,-5,23,5,5,25,'#6d6952','#545344','#333532');
   for(let i=0;i<5;i++)rect(-7+i,-25-i,14-i*2,1,i<2?'#515448':'#78734f');
   rect(-2,-32,4,4,'#393d3d');rect(-2,-32,3,2,'#828567')
  }
  if(k==='silkRoll'){
   for(let [a,b,h,p,l] of [[-2,4,0,'#71342e','#c36d48'],[0,0,6,'#254557','#54869a'],[-2,-3,12,'#897242','#d3b16a']]){
    box(a-10,b-3,h,a+10,b+3,h+5,l,p,line);L([a-10,b+2,h+5],[a+10,b+2,h+5],p);
    for(let u of [a-6,a+6])L([u,b-3,h+5],[u,b+3,h+5],straw)
   }
  }
 }
 // Frost collects between the raised ribs and beneath the crest. This is authored in
 // roof coordinates, then exported as one transparent pose per house by press.cjs.
 function frost(){
  let farm=k==='farmhouse',inn=k==='inn',hip=farm?32:inn?25:0,z=inn?75:farm?43:52,rise=farm?64:inn?42:43;
  let light=['#5c6469','#747f8a','#879399','#9ba8ac','#b3bfc0','#d3d8cf','#e6e3d6'];
  let shadow=['#464e5b','#4e606a','#6e7b88','#828e9b','#93a2a6','#b5c0be','#d5d7c6'];
  for(let side of (hip?[1,0]:[0])){
   for(let i=0;i<156;i++){
    let t=i/156,m=side?49.5:hip,span=side?99:124,width=span-2*m*t;
    for(let j=0;j<width*1.65;j++){
     let u=m*t+j/1.65,d=j/(1.65*width);
     let curve=farm?0:9*(Math.max(0,1-4*Math.min(d,1-d)))**2*(1-t)**2-3*Math.sin(t*Math.PI);
     let h=z+t*rise+curve;
     let p=side?P(117-t*hip,-6+u,h):P(-7+u,93-49.5*t,h);
     let valley=Math.sin(u*.26+t*7)+.66*Math.sin(t*20-u*.23)+Math.sin(u*.131+t*11+24);
     let intensity=t*.95+.32*valley+.06*r(5)+.22*Math.cos(u*.084);
     if(intensity<.38&&i>3||d<.018||d>.978)continue;
     if(intensity<.67&&r(3)===1)continue;
     let v=Math.round(Math.min(6,Math.max(0,3.7+intensity-r(2)-(!farm&&u%5<1.5?1.5:0))));
     pix(...p,(side?shadow:light)[v]);
    }
   }
  }
  seg(P(-7+hip-1,43,4+rise+z),P(118-hip,43,4+rise+z),light[4],2);
  for(let u=-7+hip;u<117-hip;u++){
   let [x,y]=P(u,43,4+rise+z);rect(x,y-r(2),1,2,light[r(3)+4])
  }
  if(!farm)for(let u=0;u<=109;u++){
   if(inn&&u>31&&u<78||!r(7))continue;
   let [x,y]=P(u,95,39);
   rect(x,y,1,r(3)+1,shadow[3+r(3)])
  }
 }
 if(snow)frost();else if(house)facade();else{furnishing();objectTops()}
 return {art,ox,oy,house}
}
window.drawHamletArt=function(c,k,sx,sy,scale=1,options={}){
 const house=k==='farmhouse'||k==='merchant'||k==='inn';
 const open=options.open===true, night=house&&options.night===true;
 const id=k;
 let item=native[id];
 if(!item){
  const key=k+Number(open)+2*Number(night);item=cache.get(key);
  if(!item){item=make(k,open,night);cache.set(key,item)}
 }
 if(options.shadow!==false){
  c.save();c.translate(Math.round(sx),Math.round(sy));c.scale(scale,scale);c.fillStyle='#100e20';c.globalAlpha*=house?.3:.32;
  c.beginPath();if(house){c.moveTo(-106,-5);c.lineTo(4,52);c.lineTo(120,-2);c.lineTo(14,-61);c.closePath()}else c.ellipse(1,1,['scroll','lamp','bucket','jar'].includes(k)?8:14,5,0,0,Math.PI*2);
  c.fill();c.restore()
 }
 let {art,ox,oy,z=1}=item;if(!art.width)return false;
 c.drawImage(art,Math.round(sx-ox*scale*z),Math.round(sy-oy*scale*z),Math.round(art.width*scale*z),Math.round(art.height*scale*z));return true
};
function prop(id,ox,oy,z,url){let art=new Image();art.src='data:image/png;base64,'+url;native[id]={art,ox,oy,z}}
})();
