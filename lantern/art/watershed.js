/* TENKA • Master ground plate. Run once at build time via print.cjs.
   All locations in continuous world coordinates. No changes to walkable cells. */
function paintWatershed(){
  let w=2820,h=1412,c=sprite(w,h,g=>{}).getContext('2d',{willReadFrequently:true});
  atlasOX=1366;atlasOY=222;
  let seed=525745,rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  let cells=Float32Array.from({length:512*512},()=>rand()-.5);
  function n(x,y){let u=Math.floor(x),v=Math.floor(y);x-=u;y-=v;x=x*x*(3-2*x);y=y*y*(3-2*y);let a=u&511,b=(u+1)&511,d=(v&511)*512,e=((v+1)&511)*512;
    return (cells[d+a]*(1-x)+cells[d+b]*x)*(1-y)+(cells[e+a]*(1-x)+cells[e+b]*x)*y}
  let P=(x,y)=>[(x-y)*22+atlasOX,(x+y)*11+atlasOY],pt=([x,y])=>[x*31.113,y*31.113];
  c.fillStyle='#000';c.fillRect(0,0,w,h);
  // Red channel is road wear. Green is stone paving. Build the falloffs in plan.
  c.save();c.translate(atlasOX,atlasOY);c.scale(1,.5);c.rotate(Math.PI/4);c.lineJoin=c.lineCap='round';
  function road(points,wide,flag=0){
   c.beginPath();let last=pt(points[0]);c.moveTo(...last);
   for(let i=1;i<points.length;i++){
    let a=pt(points[i]),b=pt(points[i+1]||points[i]);
    c.quadraticCurveTo(...a,(a[0]+b[0])/2,(a[1]+b[1])/2);
   }
   for(let i=12;i>=1;i--){let v=255-Math.round(220*(i-1)/11);c.lineWidth=wide*31*(.54+i*.079);c.strokeStyle='rgb('+v+','+Math.round(v*flag)+',0)';c.stroke()}
  }
  road([[7.15,31.7],[8.8,32.1],[10.3,32.3]],3.55);
  road([[8,32],[9.7,30.3],[10.4,29]],1.55);
  road([[12.8,30.3],[13.6,31.9],[15.6,31.9],[19.4,27.4],[22.8,26.7],[25.1,26.5],[28,26.5],[31.4,24.6],[33.6,19.9],[36.3,16.5],[35.5,13]],2.13);
  road([[9,32.6],[10.2,33.75],[12.5,33.6],[14.25,32.6],[15.55,31.4]],2.05);
  road([[8.4,32],[7.3,30.5],[7.7,27.8],[6.3,25.3],[6.55,23.9],[7.4,22.25]],1.55);
  road([[12.3,33],[12.9,30.5],[11.9,27.2],[16,24.4],[19.6,23.6]],1.05);
  road([[31.2,24.5],[33.7,28.3],[34.3,32.25]],1.44);
  road([[19.6,27.5],[19.25,24.8],[20.1,21.4],[19.4,19.5],[18.5,15.5],[16.4,11.7]],1.95);
  road([[18.5,19.35],[21,18.9],[23,16.2],[25.4,15.5],[28,15.5],[31.2,14.6],[35.4,11.4]],1.85);
  road([[6,23.5],[2.4,22.5],[2.35,18.3],[4.1,16],[6,16]],1.52);
  road([[10.3,17.45],[12.55,16.85],[15.2,17.25],[18.7,19.4]],1.65);
  road([[6,21.3],[6.6,23.3],[9.8,22.6],[9.9,19.4],[10.45,17.2],[9.45,16.1],[5.8,16.6],[4.6,15.35],[4.45,13.8]],2.1,.9);
  road([[9.9,19],[10.8,17.5],[12.6,17.2],[12.45,15.45]],2.75,1);
  road([[35.5,14.9],[35.45,10.55],[35.5,8.1]],3.4,1);
  road([[33.55,11.2],[37.42,11.2]],3,.95);
  road([[14.25,10],[16.2,11.3]],2.2,.65);
  c.restore();
  let mask=c.getImageData(0,0,w,h).data,map=c.createImageData(w,h),d=map.data;
  const bound=t=>t<0?0:t>1?1:t,lerp=(a,b,m)=>a+(b-a)*m;
  let edges=[],petals=[],ferns=[],stones=[],bank=[];
  for(let j=0;j<h;j++){
   let Y=(j-atlasOY)/22;
   for(let i=0;i<w;i++){
    let idx=(j*w+i)*4,X=(i-atlasOX)/44,x=Y+X,y=Y-X;
    if(x< -11||x>57||y< -11||y>53){d[idx]=36;d[idx+1]=51;d[idx+2]=45;d[idx+3]=255;continue}
    let a=n(i/153,j/91),b=n(i/62,j/38),f=n(i/25,j/13),l=n(i/8,j/4),micro=n(i/3,j/2),speck=rand()-.5;
    let heat=bound(.46+a*.99+b*.66+f*.48+l*.26+(y<15&&x<20?.22:0));
    let grit=10*f+17*l+18*micro+speck*21,bright=44*a+23*b+grit;
    let r=51+heat*71+bright,g=77+heat*49+bright*.93,bl=58+heat*4+bright*.52;
    let edge=bound(.5+b*2+f*.8+l*.5);
    // Warp the painted trail in screen space. Hard stone joints live on world axes.
    let q=4*((j+Math.round(f*4+l*2))*w+i+Math.round(b*8+l*6)),path=mask[q]/255||0,flag=mask[q+1]/255||0;
    let worn=bound((path+f*.23+l*.27+micro*.21+speck*.21-.16)*1.65);
    if(worn>0){
      let tone=grit*.85+a*22+b*24+path*28;
      r=lerp(r,151+tone,worn);g=lerp(g,114+tone*.96,worn);bl=lerp(bl,76+tone*.88,worn);
      if(rand()<.0023&&flag<.5)stones.push([i,j,worn]);
      if(flag>.05){
       let row=y*3.35+f*.055,cell=Math.floor(row),col=x*2.3+cell*.46+l*.034,t=col-Math.floor(col),s=row-cell;
       let seam=t<.066||s<.12||s+t<.28||s+t>1.88;
       let v=113+cells[(cell*813+Math.floor(col))&65535]*32+bright*.55+grit*.45;
       if(seam)v=66+grit*.88+f*17;else if(t<.17||s<.24)v+=24;else if(s>.87||t>.92)v-=18;
       let m=bound((flag-.28+f*.3+l*.21+speck*.15)*1.84);
       r=lerp(r,v+12,m);g=lerp(g,v+4,m);bl=lerp(bl,v-6,m)
      }
    }
    // Riverbed. Scalloped edges, reflected sky, wooded dark shallows, stone shelves.
    let centre=26.5+Math.sin((y-.5)*.23)*2,dx=x-centre,dist=Math.abs(dx)+l*.11+f*.22+micro*.053;
    if(dist<1.65){
     let wash=bound((1.63-dist)*4.2),depth=bound((1.5-dist)*2.1),sh=n(i*.038,j*.43);
     let v=12*b+f*22+micro*8+sh*21+l*10+speck*6;
     let foam=dist>1.22&&dist<1.34?16+sh*46:0;
     r=lerp(r,83-53*depth+v+foam,wash);g=lerp(g,97+7*depth+v*1.5+foam,wash);bl=lerp(bl,76+33*depth+v*1.68+foam,wash);
     if(dist>1.29&&rand()<.047)bank.push([i,j,dist]);
    }else if(worn<.58&&rand()<.0115*(1+edge*1.9))ferns.push([i,j,heat,edge,worn]);
    d[idx]=r;d[idx+1]=g;d[idx+2]=bl;d[idx+3]=255;
   }
  }
  c.putImageData(map,0,0);
  for(let [i,j,t] of ferns){
    let dry=t>.63,hi=dry?'#d3be76aa':'#afbc6d9f',lo=dry?'#4f4527a6':'#2339298a',s=rand();
    box2(c,i-1,j,3,1,lo);box2(c,i,j-1,1+rand(),1,hi);
    if(s>.53)for(let k=0;k<3;k++){let a=i-2+k*2,b=j-(1+rand()*3);box2(c,a,b,1,j-b,lo);box2(c,a+k-1,b-1,1,1+rand(),hi)}
    if(s>.992){for(let k=0;k<4;k++)box2(c,i+rand()*9-5,j-rand()*5,1+rand(),1,t<.43?'#f6debb':'#edb75f')}
  }
  function rubble(x,y,r,rock){
   let X=Math.round(x),Y=Math.round(y),a=Math.round(r*1.45),b=Math.max(1,Math.round(r*.54));
   poly(c,[[X-a,Y],[X-1,Y+b+2],[X+a+2,Y+1],[X+1,Y-b]],'#26282872');
   poly(c,[[X-a,Y],[X-a+1,Y-b],[X+2,Y-b-1],[X+a,Y-1],[X+a-1,Y+1],[X,Y+b]],rock?'#5e6456':'#ab8a67');
   box2(c,X-a+1,Y-b,a,1,rock?'#a6a689':'#dfc79b');
   box2(c,X+1,Y,Math.max(1,a-2),1,rock?'#303c39':'#816845')
  }
  for(let [x,y,v] of stones)rubble(x,y,(1-v)*3+rand()*1.7,false);
  for(let [x,y,v] of bank)rubble(x,y,(v-1)*5+rand()*2,true);
  // Irregular flagstones on the worn threshold of each door
  for(let [a,b] of [[4.5,14.32],[6.5,22.32],[12.5,16.32],[35.5,10.4]]){
    for(let m=-1;m<2;m++)for(let l=0;l<3;l++){
     let x=a+m*.62+rand()*.07,y=b+l*.4;
     let pts=[[x-.285,y],[x-.235,y-.155],[x+.26,y-.174],[x+.287,y+.14],[x-.27,y+.185]].map(t=>P(...t));
     poly(c,pts.map(([x,y])=>[x,y+2]),'#424338');poly(c,pts,['#968c75','#b9aa89','#a49b82'][(m+l+1)%3]);
     line(c,...pts[1],...pts[2],'#eee1b696')
    }
  }
  for(let a of [15,26]){
   let x0=26.5+Math.round(Math.sin(a*.23)*2),y0=a+.5;
   function rect(x,y,dx,dy,col,h=0){
    let pts=[[x,y],[x+dx,y],[x+dx,y+dy],[x,y+dy]].map(([x,y])=>{let p=P(x+x0,y+y0);p[1]+=h;return p});poly(c,pts,col)
   }
   rect(-2.8,-1.43,5.64,3,'#1d2a2ab5',8);rect(-2.8,-1.43,5.6,2.86,'#402f24',3);
   for(let i=0;i<23;i++){
    let x=-2.8+i*.244;rect(x,-1.44,.25,2.88,'#3e3027');rect(x,-1.42-rand()*.08,.207,2.86+rand()*.08,['#ad8251','#985d39','#a97748','#906442'][Math.floor(rand()*4)]);
    rect(x,-1.46,.036,2.84,'#e9c785ba');for(let j=0;j<5;j++)rect(x+rand()*.215,-1.42+rand()*2.4,.025,.12+rand()*.4,'#58322177');
    for(let y of [-1.14,1.12])rect(x+.072,y,.067,.055,'#402b26')
   }
  }
  // Draped shadows. Leave the camp free of permanent building marks.
  let shade=sprite(202,94,(g)=>{g.translate(101,47);g.scale(1,.46);let a=g.createRadialGradient(0,0,3,0,0,100);a.addColorStop(0,'#101c22da');a.addColorStop(.54,'#0d1f2aa1');a.addColorStop(.78,'#14222d43');a.addColorStop(1,'#1c232900');g.fillStyle=a;g.fillRect(-101,-101,202,202)});
  function shadow(x,y,r,a){c.globalAlpha=a;c.drawImage(shade,Math.round(x-r),Math.round(y-r*.47),Math.round(r*2),Math.round(r*.94));c.globalAlpha=1}
  for(let o of props){
    if(o.trim)continue;
    let [x,y]=P(o.x,o.y),r=o.size||1;
    if(o.tall||o.type==='maple'||o.type==='pine'){
      shadow(x,y,21*r,.79);shadow(x+25*r,y+10*r,46*r,.58);
      for(let k=0;k<11;k++)shadow(x+r*(rand()*62-6),y+r*(rand()*33-5),r*(9+rand()*11),.35)
    }else if(o.type==='home'||o.type==='shrine'){
      shadow(x+27,y+18,121,.85);shadow(x,y,116,1);
      for(let i=-2;i<=2;i++)for(let j=0;j<4;j++)shadow(...P(o.x+i+.07,o.y-1.5+j*.97),37,.8)
    }else if(o.type!=='bridge')shadow(x+5,y+2,18*r,.66)
  }
  // Grass, petals, spent copper leaves and windfall are on top of soil.
  paintVerge(c);
  for(let [a,b] of [[4.1,26.2],[9,26.4],[13.7,30.9],[2.5,29.4],[4,32.5],[9.85,36.2],[14.2,20.2],[3.2,16.6],[13.2,9.6],[18.4,30.2],[31,12.8],[38.5,10.5]]){
    let [x,y]=P(a,b);for(let k=0;k<72;k++){
      let i=x+(rand()+rand()-1)*49,j=y+(rand()+rand()-1)*23;
      box2(c,i,j,2,1,'#50331894');box2(c,i,j-1,1+rand(),1,['#e2a142','#eec267','#cc7135','#a85736'][k%4])
    }
  }
  return c.canvas
}
