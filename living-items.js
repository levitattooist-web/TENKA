(() => {
  'use strict';
  const pi=Math.PI, sin=Math.sin, cos=Math.cos, round=Math.round;
  const cloth={
    indigo:['#192132','#253951','#355573','#6586a0','#bbd6d0'],
    red:['#2b1924','#5e252d','#9a3733','#ce5236','#ef9a61'],
    pine:['#152329','#22403e','#2f6055','#69917b','#afbea1'],
    slate:['#1b1c29','#342f37','#514a4f','#857775','#b6a597'],
    smoke:['#1b2136','#22405a','#326679','#68a4ab','#c3f7e0'],
    lacquer:['#1f1721','#371f2b','#572433','#8f3b36','#c16243']
  };
  const colors={
    rusty:['#4b3331','#a47752','#d8c1a1','#f8e2bf'],
    ironblade:['#243343','#c89856','#b7c9d2','#fff8db'],
    moonblade:['#243952','#63ccde','#7fbfcf','#e3feff'],
    widow:['#32233f','#ce7b92','#cf9cc8','#fff2fe'],
    cedarbow:['#522f24','#db9d55','#d0b997','#f8eccc']
  };
  const ink='#211a26';
  function dot(x,y,w,h,color){
    ctx.fillStyle=color;ctx.fillRect(round(x),round(y),w,h);
  }
  function segment(ax,ay,bx,by,color,width=1){
    const dx=bx-ax,dy=by-ay,n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy)))||1;
    ctx.fillStyle=color;
    let off=width>>1;
    for(let i=0;i<=n;i++)ctx.fillRect(round(ax+dx*i/n)-off,round(ay+dy*i/n)-off,width,width);
  }
  // Project weapon paths into the same 2:1 ground plane as the terrain.
  const pitch='#171822',straw='#e5b36d',ivory='#fff2c7',bronze='#966136';
  const bank=new Map();
  function paint(key,w,h,fn){
    if(bank.has(key))return bank.get(key);
    const art=sprite(w,h,c=>{
      function r(color,x,y,wide=1,high=1){
        c.fillStyle=color;c.fillRect(round(x),round(y),wide,high);
      }
      function d(color,x,y,rx,ry){
        c.fillStyle=color;
        for(let i=-ry;i<=ry;i++){
          const a=round(rx*Math.sqrt(1-i*i/((ry+.3)**2)));
          c.fillRect(round(x)-a,round(y)+i,2*a+1,1);
        }
      }
      function l(color,x,y,X,Y,width=1){
        const n=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y)))||1,off=width>>1;
        c.fillStyle=color;
        for(let i=0;i<=n;i++)c.fillRect(round(x+(X-x)*i/n)-off,round(y+(Y-y)*i/n)-off,width,width);
      }
      function f(color,...p){
        c.fillStyle=color;
        const h=p.filter((_,i)=>i&1);
        for(let y=Math.ceil(Math.min(...h));y<Math.max(...h);y++){
          let x=[];
          for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
            if((p[i+1]>y)!==(p[j+1]>y))x.push(round(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])));
          }
          x.sort((a,b)=>a-b);
          for(let i=0;i<x.length;i+=2)c.fillRect(x[i],y,x[i+1]-x[i]+1,1);
        }
      }
      fn(r,l,f,d,c);
    });
    if(bank.size>384)bank.delete(bank.keys().next().value);
    bank.set(key,art);return art;
  }
  // One painting per catalogue entry, with materials shared between the kit,
  // the scene props and the small sprite used when it lands on the road.
  const itemUrls=Object.create(null);
  const shadow=paint('shadow',38,16,(_,l,f,d)=>{
    d('#110f2044',19,8,12,4);d('#17132166',18,8,8,3);d('#13101a80',17,8,6,2);
  });
  function treasure(id){
    if(ITEMS[id]?.image)return ITEMS[id].image;const wood=typeof forestIcon==='function'&&forestIcon(id);if(wood)return wood;
    let road=valleyAtlas['road_'+(ITEMS[id]?.kind==='pack'?'pack':id)]?.[2];
    if(road?.naturalWidth)return road;
    if(id==='chart')id='charm';
    if(id==='woodbook')return paint(id,32,32,(r,l,f,d)=>{
      f('#372528',4,8,23,4,28,23,9,28);f('#efddb0',5,9,25,6,27,22,9,27);
      f('#2f5060',4,6,22,2,27,20,8,25);l('#e8c186',7,6,11,24);l('#172d43',9,6,13,22);
      for(let k=0;k<4;k++)l('#dbc898',5+k,8+k*4,9+k,7+k*4);
      f('#ffdf90',16,6,21,5,23,16,18,17);l('#96533c',19,8,20,13);r('#a83827',20,14,2,2)
    });
    if(id==='kilnseal')return paint(id,32,32,(r,l,f,d)=>{
      f('#39282a',3,16,15,10,29,15,28,24,16,29,4,24);f('#91402d',4,16,16,20,16,27,5,23);
      f('#cc6b45',16,20,28,16,27,23,16,27);f('#e8b364',4,15,16,10,28,15,16,21);
      f('#346068',6,15,16,11,26,15,16,19);d('#9ed3b3',16,13,6,3);
      f('#f6e0ae',8,8,16,12,19,8,17,5,20,3,22,7,20,13,16,16,12,15);l('#9a4440',20,4,25,5);
      r('#392526',20,5);l('#f5cf79',17,23,27,19);r('#faefb8',10,9,2,2)
    });
    if(id==='tusk')return paint('item/tusk',32,32,(r,l,f,d,c)=>{poly(c,[[4,5],[15,4],[14,14],[18,21],[29,24],[20,27],[11,24],[6,17]],'#e5bf89');poly(c,[[9,6],[14,6],[13,14],[17,23],[25,25],[13,22],[9,15]],'#ffedca');d('#835b3b',9,5,6,2)});
    if(id==='stew')id='incense';
    if(id==='seed')id='herb';
    return paint('item/'+id,32,32,(r,l,f,d,c)=>{
      const red='#972d31',vermilion='#e25c3b',tin='#7d9da6',cream='#e8d7ae',iron='#3c4b5b',leaf='#799c59',reed='#a1c26b';
      const glint=(x,y,color)=>{r(color,x-2,y,5);r(color,x,y-2,1,5);r(ivory,x,y)};
      function strand(x,y,X,Y,color){
        l('#49272b',x,y,X,Y,3);l(color,x,y,X,Y);
      }
      function goldRim(x,y,w){r(bronze,x,y,w,2);r(straw,x,y,w-1);r(ivory,x+2,y,2)}
      function tassel(x,y){
        d(red,x,y,2,2);r(vermilion,x-1,y-1,2);
        r(bronze,x-2,y+2,5);
        for(let q=-2;q<=2;q++)l(q&1?vermilion:red,x,y+3,x+q,y+5+q%2);
      }
      function knot(x,y,col){
        for(let s of [-1,1]){
          l(col,x,y,x+s*3,y-2);l(col,x+s*3,y-2,x+s*3,y);l(col,x+s*3,y,x,y);
          l(col,x,y,x+s*2,y+3)
        }
        r(straw,x-1,y-1,2,2);
      }
      if(id==='fish'){
        f(iron,3,8,10,14,20,10,29,14,25,20,12,21,4,24,6,16);
        f(tin,5,11,11,15,19,11,27,14,21,19,11,18,4,22,7,16);
        l(cream,11,18,23,18);l(leaf,9,15,19,11,2);l(straw,16,19,12,22,2);
        d(pitch,23,14,2,2);r(ivory,23,13);l(cream,18,12,20,16);
      }else if(id==='knife'){
        f(iron,10,16,22,6,29,5,23,13,15,21);f(tin,11,16,23,7,28,6,16,19);
        l(ivory,15,19,27,7,2);l(bronze,8,14,17,22,3);l(straw,8,14,17,22);
        l(pitch,12,18,4,26,5);l(red,11,19,4,26,3);for(let i=0;i<4;i++)l(straw,4+i*2,24-i*2,6+i*2,26-i*2);
      }else if(id==='ration'){
        d(iron,16,23,12,4);f('#bd9c65',3,23,10,10,16,6,20,7,28,21,26,25,8,26);
        f(ivory,4,22,12,9,17,7,20,9,26,21,18,24,9,24);r('#1e373a',11,17,10,10);r('#35534b',13,18,3,8);
        for(let j=0;j<6;j++)r(straw,11+j*2,12+(j*7)%5,1,2);
      }else if(id==='flask'||id==='bedroll'){
        const reed=id==='flask';if(reed){r(bronze,13,3,6,6);l(straw,13,6,5,16);l(straw,5,16,12,25)}
        r(iron,reed?10:5,8,reed?12:22,18);r(reed?'#828951':'#57707c',reed?11:6,8,reed?10:20,17);
        if(reed){d('#b9b16b',16,8,5,2);r('#c2b768',13,10,2,14);r(bronze,12,6,8,2);r(straw,11,12,10,2);r(straw,11,22,10,2)}
        else{d(bronze,25,17,5,8);d(straw,25,17,4,6);d(iron,25,17,2,4);for(let j of [8,18]){r(bronze,j,7,3,19);r(straw,j,7,1,19)}}
      }else if(id==='repair'||id==='flint'){
        d(iron,15,22,12,5);f(tin,5,22,9,13,19,15,24,23);f('#abc4bf',7,19,10,13,19,15,14,17);
        l(bronze,8,24,25,8,4);l(straw,8,23,25,7);
        if(id==='flint'){glint(7,8,straw);glint(15,6,vermilion)}else{l(iron,17,6,28,16,6);l(tin,17,4,28,14,4)}
      }else if(id==='salt'){
        d(bronze,16,21,13,6);d(straw,16,19,13,5);f(tin,5,19,14,8,21,10,26,19,14,22);f(ivory,5,19,14,8,21,10,17,16);
        glint(20,8,cream);glint(10,15,ivory);
      }else if(colors[id]){
        let [grip,binding,metal,sheen]=colors[id];
        if(id==='cedarbow'){
          l(cream,4,10,23,28);
          for(let i=0;i<23;i++){
            let a=i*pi/45,b=i*2*pi/45;
            let x=4+19*sin(a)+sin(b)*2,y=28-18*cos(a)-sin(b)*3;
            d(pitch,x,y,2,2);d(i%6===0?straw:bronze,x,y,1,1);
            r(i%4===1?ivory:straw,x+1,y-1);
          }
          strand(7,25,25,7,straw);f(cream,26,5,24,11,20,7);
          l('#699899',6,23,11,19,2);l(tin,8,26,12,21,2);
          return;
        }
        l(pitch,9,22,24,8,6);
        for(let i=0;i<19;i++){
          let x=10+i,y=22-i*.83-i*i*.009;
          d(grip,x,y,2,2);r(metal,x-1,y-1,3,3);r(sheen,x+1,y,2);
          if(id==='rusty'&&i%4===2)r('#a15c3c',x-1,y,2);
        }
        l(sheen,28,5,29,2);l(metal,27,5,29,2);
        l(pitch,3,28,11,21,5);l(grip,3,28,11,21,4);
        for(let i=0;i<5;i++)l(i===0?ivory:binding,2+i*2,27-i*2,4+i*2,29-i*2);
        l(pitch,6,17,15,26,4);l(bronze,6,17,15,26,3);l(binding,6,16,15,25);d(binding,11,21,2,2);r(ivory,10,20,2);
        if(id==='moonblade'||id==='widow'){
          glint(23,10,sheen);l(binding,5,27,10,28);l(binding,10,28,14,28);
          if(id==='widow')tassel(17,24);else d(binding,15,27,2,1);
        }
      }else if(id==='coat'||id==='lamellar'||id==='wraps'){
        const armour=id==='lamellar',pal=armour?cloth.lacquer:id==='coat'?cloth.pine:['#392b34','#775a49','#b69a78','#dabd94','#ffffdb'];
        f(pitch,2,18,4,7,10,5,13,2,19,2,22,5,28,7,30,18,25,21,23,20,25,29,7,29,9,20,6,21);
        for(let s of [-1,1]){
          const x=16+s*10;
          f(pal[2],x-3,8,x+3,8,x+3,18,x,20,x-3,19);
          r(pal[1],x+1,9,2,10);r(pal[3],x-2,9,1,8);
          l(pal[4],x-2,16,x+2,15);
          if(armour)for(let i=0;i<3;i++){
            const y=6+i*4;
            r(pal[0],x-4,y,8,4);r(pal[3],x-4,y,7,2);r(straw,x-3,y);r(straw,x+1,y);
          }
        }
        f(pal[1],10,6,14,3,18,3,22,6,22,20,24,28,8,28,10,20);
        f(pal[2],10,6,16,9,20,6,19,25,9,27);
        f(pitch,12,4,19,4,16,11);
        l(pal[3],12,4,18,13,3);l(pal[4],12,4,18,13);
        l(pal[1],20,4,11,18,4);l(pal[3],20,4,11,18,3);l(pal[4],20,4,11,18);
        l(pal[3],14,21,12,26);l(pal[0],17,21,18,27);
        if(armour)for(let i=0;i<6;i++){
          let y=9+i*3;r(pal[0],9,y,14,3);r(pal[3],9,y,13);
          for(let x=10;x<22;x+=3)r(i%2?pal[2]:straw,x,y+1);
        }
        r(pitch,9,16,14,5);r(armour?red:pal[0],9,17,13,3);r(armour?straw:bronze,9,17,13);
        knot(15,18,id==='wraps'?pal[2]:straw);
      }else if(id==='spiritmask'){
        for(let s of [-1,1]){
          let x=16+s*8;
          f(red,x,13,x+s*4,2,x-s*5,9);
          f(cream,x,11,x+s*4,1,x-s*4,10);
          l(vermilion,x,10,x+s*2,5,2);
        }
        f('#b49376',5,9,16,6,27,9,25,21,16,29,7,21);
        f(cream,5,10,15,6,26,10,23,21,16,27,7,20);
        f(ivory,6,11,15,7,16,23,9,20);
        for(let s of [-1,1]){
          let x=16+s*4;
          l(red,x,15,x+s*5,11,2);l(pitch,x-1,16,x+s*4,14,2);
          r(straw,x,15);l(red,x,20,x+s*4,18,2);
          r(vermilion,x-1,10,2);
        }
        f(red,13,20,19,20,16,23);r(pitch,14,24,5);r('#bf3030',15,9,2,3);
      }else if(id==='herb'||id==='tea'){
        let tea=id==='tea';
        for(let i=0;i<7;i++){
          let x=[4,9,12,17,23,27,28][i],y=[14,8,4,10,4,10,16][i];
          l('#686e42',x,y,13+i,26);
          f(tea?'#285447':'#456738',x,y,x+4,y+5,16,22,x-3,y+6);
          f(tea?'#558a70':leaf,x,y,x+1,y+7,16,22,x-3,y+6);
          l(tea?'#8eb27e':reed,x,y,16,20);
          if(!tea&&i%2){d(red,x,y,2,2);r(vermilion,x-1,y-1,2,2);r(ivory,x-1,y-1)}
        }
        if(tea){f(cream,8,16,25,15,21,28,12,29);f('#92785c',25,15,21,28,17,28);l(straw,9,18,23,17)}
        else for(let j=-1;j<=1;j++)l(bronze,16,21,15+j*3,29+j);
        r('#674035',10,20,12,3);r(straw,10,20,11);knot(16,21,tea?red:cream);
      }else if(id==='elixir'||id==='incense'){
        const potion=id==='elixir',pal=potion?['#773b2b','#b65d26','#da8c27','#f8cb56']:['#304343','#59695d','#7a9479','#b7c8ac'];
        for(let j=0;j<4;j++)d(pal[j],16-j,20-j,potion?9-j:11-j,8-j);
        goldRim(9,26,14);
        if(potion){
          r('#ba8e53',13,3,6,11);r('#6e4532',17,4,2,8);
          goldRim(11,6,10);r(cream,12,8,8,3);knot(16,11,red);tassel(21,12);
          r(ivory,10,17,2,5);r(ivory,13,15);d('#9d4122',16,21,3,3);r(ivory,16,19,1,4);r(ivory,15,20,3);
        }else{
          for(let s of [-1,1]){d(straw,16+s*11,17,3,4);d(iron,16+s*11,17,1,2)}
          d(bronze,16,12,8,4);d(straw,16,10,6,2);d(straw,16,6,2,2);goldRim(6,13,20);
          for(let i=-2;i<=2;i++)r(iron,15+i*3,11,2,1);
          l(pitch,19,16,17,21);l(pitch,17,21,20,23);r(straw,7,21,18);
        }
      }else if(id==='timber'){
        for(let [x,y]of [[6,19],[14,24],[11,15]]){
          l('#522e2a',x,y,x+12,y-9,9);
          for(let i=-4;i<=3;i++)l(['#a25830','#885132','#5a3630','#c98951'][i&3],x,y+i,x+13,y-9+i);
          d('#512f24',x,y,4,5);d(straw,x-1,y-1,3,4);d(bronze,x-1,y-1,2,2);r(cream,x-2,y-1,2,2);
          l(cream,x+6,y-9,x+9,y-2,2);
        }
      }else if(id==='iron'||id==='stone'||id==='ink'){
        let pal=id==='stone'?['#3f4946','#707461','#b4aa8f','#e0d1b1']:id==='ink'?['#1b1b24','#383241','#58596a','#a69584']:[iron,'#6c8294','#b0bfbe','#f6fff6'];
        for(let k=id==='iron'?2:1;k>0;k--){
          let x=k===2?-1:1,y=k===2?4:id==='iron'?-3:0;
          f(pal[0],x+2,y+14,x+18,y+6,x+28,y+11,x+29,y+18,x+12,y+27,x+1,y+21);
          f(pal[1],x+2,y+14,x+13,y+19,x+12,y+26,x+2,y+21);
          f(pal[2],x+2,y+14,x+18,y+6,x+28,y+11,x+12,y+20);l(pal[3],x+2,y+14,x+12,y+19);
          if(id==='ink'){
            d(pitch,20,12,4,2);l(red,8,15,20,21,4);l(straw,10,14,17,18);
          }else if(id==='stone'){
            l(pal[1],13,12,16,14);l(pal[1],16,14,10,19);
            for(let i=0;i<8;i++)r(i%2?leaf:reed,7+i,12-Math.floor(i/2),2,2);
          }else l(pal[3],x+10,y+11,x+17,y+8);
        }
      }else if(id==='cloth'||id==='silk'){
        const pal=id==='silk'?['#572633','#8f3445','#ca5357','#eb7a6a']:['#5d6b72','#899696','#c7c2a6','#f2e9c9'];
        for(let j=2;j>=0;j--){
          const y=10+j*5,x=j%2;
          d(pal[0],x+15,y+4,13,4);
          r(pal[1],x+4,y,23,6);r(pal[2],x+4,y,21,3);r(pal[3],x+5,y,17);
          r(pal[0],x+6,y+4,17);r(pal[3],x+6,y+5,16);
        }
        f(pal[2],4,10,11,4,24,5,27,10);
        for(let i=0;i<4;i++)r(pal[3],8+i*4,8,2);
        r(bronze,14,5,4,22);r(straw,14,5,2,22);knot(16,14,cream);
        if(id==='silk')for(let j=0;j<3;j++){let y=12+j*5;r(ivory,7,y,4);r(straw,8,y-1,2,3);r(straw,21,y,2)}
      }else if(id==='rice'){
        f('#a37848',10,3,22,4,20,10,27,18,26,25,21,29,8,28,4,24,5,18,12,10);
        d('#ce9e62',14,20,9,8);d('#e7c084',12,19,6,6);r('#dba868',12,5,5,7);r(ivory,12,5,3,3);
        for(let i=-2;i<=2;i++)l(bronze,15+i,10,16+i*3,15);
        goldRim(10,9,12);knot(15,10,red);
        r(cream,12,16,8,9);r(red,13,17,6,7);l(cream,14,18,18,22);l(cream,14,22,18,18);r(cream,16,18,1,5);
      }else if(id==='coin'||id==='copper'){
        let copper=id==='copper';
        for(let [x,y]of [[10,20],[10,16],[10,12],[20,23],[20,19],[20,15]]){
          d(copper?'#60342c':'#8d501e',x,y+2,8,5);
          d(copper?'#c47342':straw,x,y,8,5);
          d(copper?'#9a5030':'#c07a27',x,y,6,4);
          d(copper?'#d08e56':'#edaf36',x,y,5,3);
          r('#593228',x-2,y-1,5,3);r(copper?'#b6a28b':ivory,x-4,y-4,4);r(cream,x-2,y+2,4);
        }
        if(!copper)glint(25,10,ivory);
      }else if(id==='jade'){
        strand(11,7,18,2,red);strand(18,2,22,9,vermilion);
        d('#1c605e',17,14,10,9);
        f('#1c605e',26,13,24,24,16,29,6,27,14,24,17,20);
        d('#439e83',16,14,9,8);d('#78d0a4',15,12,7,6);d('#23474d',14,13,3,3);d('#16222c',14,13,2,2);
        l(cream,9,11,13,8,2);l('#78d0a4',22,21,17,26,2);l(red,14,12,11,6,2);
      }else if(id==='pearl'||id==='moonpearl'){
        let moon=id!=='pearl';
        d(moon?'#9fd1ff2c':'#f1ebd029',16,16,14,14);
        for(let i=0;i<5;i++)d((moon?['#4e406c','#7556a0','#897cc7','#82bbd6','#ceefe8']:['#725876','#927e8f','#beb0b2','#e4d4c2','#f4efd8'])[i],16-i,16-i,11-i,11-i);
        d('#ffffff',11,11,2,2);r('#fff6e6',18,22,3);r('#c2e9ed',21,21,2);
        if(moon){glint(23,6,ivory);glint(7,23,tin)}
      }else if(id==='fan'){
        f(red,2,12,8,6,16,4,24,6,30,12,16,26);
        for(let i=-5;i<=5;i++){
          let x=16+i*2.7,y=4+i*i*.32;
          l(i%2?bronze:straw,16,25,x,y);r(straw,x-1,y,3,2);
        }
        d(red,16,12,6,5);l(ivory,12,12,16,14);l(ivory,16,14,19,10);
        goldRim(13,23,7);tassel(16,25);
      }else if(id==='comb'){
        for(let i=0;i<11;i++)l(i%2?ivory:cream,5+i*2,13,5+i*2,25-(i===4?5:0));
        d(cream,15,11,12,6);r(red,4,10,23,6);
        goldRim(4,15,23);l(bronze,7,14,22,11);
        for(let i of [10,18,22]){d(straw,i,11+i%3,2,2);r(ivory,i,11+i%3)}
      }else if(id==='relic'||id==='charm'){
        if(id==='charm'){
          strand(11,11,15,3,red);strand(15,3,21,11,red);
          f(bronze,8,11,13,7,20,7,24,12,24,27,8,27);
          r(straw,9,12,14,15);r('#276464',10,12,12,13);knot(16,10,red);
          d(straw,16,19,4,4);d('#276464',16,19,3,3);r(straw,15,17,2,5);tassel(25,22);
        }else{
          r(cream,6,6,20,20);r('#d4a869',7,7,18,2);r('#d4a869',7,23,18,2);
          for(let x of [4,24]){
            r(bronze,x,3,5,26);r(straw,x+1,5,2,21);r(red,x,6,5,2);r(red,x,24,5,2);
          }
          for(let x of [10,13,19,22])for(let i=0;i<4;i++)r(iron,x-1,10+i*3,1+i%2,2);
          r(red,15,6,2,20);knot(16,15,red);tassel(16,22);
        }
      }else if(id==='seal'){
        d('#506567',16,9,6,5);d('#a9bdac',15,8,5,4);d('#284040',16,9,2,2);strand(10,6,16,9,red);tassel(8,6);
        r('#6a7e78',9,12,15,12);r('#abbaa3',9,12,10,12);r(cream,10,13,3,9);
        goldRim(7,13,18);r(red,6,22,20,6);r(vermilion,8,22,13,4);goldRim(6,21,20);
        for(let x=8;x<24;x+=4)r(cream,x,24,2,2);
      }
    });
  }
  itemIcon=function(id){
    if(ITEMS[id]?.image)return ITEMS[id].image.src;
    const k=ITEMS[id]?id:'coin';let plate=valleyAtlas['road_'+(ITEMS[id]?.kind==='pack'?'pack':id)]?.[2];if(plate)return plate.src;
    return itemUrls[k]||(itemUrls[k]=treasure(k).toDataURL());
  };
  hudLastWeapon='';
  const medicine=document.createElement('style');
  medicine.textContent='.slot:nth-child(3) b:before{background-image:url("'+itemIcon('herb')+'")!important}';
  document.head.appendChild(medicine);
  // Chests, stacked freight, rice bales and cooperage. All structural edges
  // use the map's 2:1 axes. The hinge is on the rear wall, not screen-up.
  const bronzeBound=['#29202a','#59322b','#834733','#9f6240','#c58252','#392c2b','#bb7d43','#f0bf6c'];
  const palettes={
    wood:bronzeBound,
    store:['#231c25','#3e2428','#512731','#7b3233','#a84735','#281e24','#c3813e','#f9d080'],
    iron:['#19181f','#28323d','#3c434f','#505961','#867764','#161f2b','#8a979b','#d7d9c7'],
    gold:['#211627','#362031','#5e2330','#813429','#a63e31','#89501d','#df9530','#ffda75'],
    cargo:['#2c2020','#563728','#764e34','#95663e','#b68551','#69472b','#bb8952','#dab371']
  };
  function baggage(key,open=false){
    return paint('cargo/'+key+open,80,64,(r,l,f,d,c)=>{
      c.translate(40,46);
      function caseAt(ox,oy,w,z,h,kind,lift=false){
        const shade=palettes[kind]||bronzeBound,front=w/2,back=z/2;
        const offset=(back-front)/2;
        const left=-front-back,right=front+back,b=front-back,t=-front+back;
        const crate=kind==='cargo',brass=kind==='gold',metal=kind==='iron';
        c.save();c.translate(ox,oy);
        d('#0b0a1648',2,1,w+z>>1,6);d('#150f1e58',0,0,round(right*.8),round(right*.4));
        // X- and Y-facing walls. Paint individual boards inside the rails.
        for(let i=0;i<=w+z;i++){
          const x=left+i,y=round(offset+(i<=w?i*.5:front-(i-w)*.5));
          const j=i<=w?i:i-w,n=i<=w?w:z,index=i<w?3:1;
          r(shade[0],x,y-h,1,h+1);
          for(let k=0;k<h-2;k++){
            let v=rng(i,k,5);
            const t=k%4===0?0:k%4===1?1:v<.17?-1:0;
            let col=k%4===0?shade[1]:shade[index+t];
            if(j===1||j===n-1)col=shade[3];
            if(j&&j<n)r(col,x,y-2-k)
          }
          if(j===0||j===n||j===1||j===n-1)r(shade[0],x,y-h,1,h);
          if(!crate&&j>=2&&j<n-1&&(j===2||j===n-2||j===3||j===n-3)){
            r(shade[5],x,y-h,1,h-1);
            if(j===2||j===n-3){r(shade[6],x,y-h,1,h-2);r(shade[7],x,y-h+3);r(shade[7],x,y-4)}
          }
          if(!crate&&j>0&&j<n&&j%3===1)r(shade[4],x,y-2);
          if(crate&&j%5===3){r(shade[5],x,y-h,1,h);r(shade[7],x,y-h,1,h-1)}
        }
        const a=left,u=offset-h,v=u+front,top=u-back+front;
        f(shade[0],a,u,t,top-front,right,v-front,b,v);
        if(lift){
          f('#2d171c',a+2,u,t,top-front+1,right-2,v-front,b,v-1);
          l(shade[4],a,u,b,v);l(shade[2],b,v,right,v-front);
          l(pitch,t,top-front,right,v-front,2);
          f(shade[0],t,top-front,t+2,top-front-z+1,right+2,v-front-z+1,right,v-front+1);
          f(shade[2],t+1,top-front,t+3,top-front-z+3,right+1,v-front-z+2,right-1,v-front);
          l(shade[6],t+2,top-front-z+1,right+2,v-front-z+1);
          l(shade[1],t+2,top-front-3,right-2,v-front-5);
          l(shade[1],t+3,top-front-6,right-1,v-front-8);
          for(let j of [3,w-3])r(shade[6],t+j,top-front+round(j/2)-3,2,4)
        }else{
          for(let j=0;j<=z;j++){
            let x=a+j,y=u-round(j/2);
            l(shade[j===0||j===z?0:j%4===0?2:j%4===1?4:3],x,y,x+w,y+front);
            if(j<z&&j%2===0)l(shade[2],x,y+1,x+w,y+front+1);
            if(j>0&&j<z){r(shade[4],x+2,y+1);r(shade[4],x+6,y+3)}
          }
          l(shade[4],a,u-1,b,v-1);l(shade[2],b,v-1,right,v-front-1);
          l(shade[0],a,u+2,b,v+2);l(shade[0],b,v+2,right,v-front+2);
          if(crate){
            for(let i=3;i<w;i+=5){
              l(shade[5],a+i,u+round(i/2),t+i,top-front+round(i/2),2);
              l(shade[7],a+i,u+round(i/2),t+i,top-front+round(i/2));
            }
            const xc=round(a+w/2),yc=u+round(front/2)+4;
            r('#e5c497',xc-2,yc,5,6);r('#a53d2c',xc-1,yc+1,3,3);r(ivory,xc,yc+2);
          }else{
            for(let i of [2,w-3]){
              l(shade[5],a+i,u+round(i/2),t+i,top-front+round(i/2),3);
              l(shade[6],a+i,u+round(i/2),t+i,top-front+round(i/2),2);
              l(shade[7],a+i,u+round(i/2),t+i,top-front+round(i/2));
            }
            if(kind==='store'||brass){
              d(shade[6],0,-h-1,3,2);d(shade[1],0,-h-1,2,1);
              r(shade[7],0,-h-2,1,3);r(shade[7],-1,-h-1,3);
            }
          }
        }
        if(!crate){
          const x=a+front,y=u+round(front*.5)+5;
          d(shade[0],x,y,3,3);d(shade[6],x,y,2,2);r(shade[7],x-1,y-2,2,1);
          if(!lift)r('#291b20',x,y-1,1,2);
          l(shade[0],x,y-3,x,y-5);
          r(shade[7],x,y-4);
          const ex=b+back,ey=v-round(back*.5)+5;
          d(shade[0],ex,ey,2,2);r(shade[6],ex-1,ey-1,3);r(shade[6],ex-1,ey+1,3);
          if(brass||metal){l(shade[6],a,u+3,b,v+3);l(shade[6],b,v+3,right,v-front+3)}
        }
        c.restore();
      }
      function bale(x,y,p){
        c.save();c.translate(x,y);
        d('#0f0d1b78',1,0,10,4);d('#60392a',0,-7,8,9);
        for(let i=0;i<6;i++){
          d(i%2?'#94623c':'#a37442',0,-6-i,7,5);
        }
        for(let j=-7;j<=7;j++){
          const t=round(j*j*.057);
          for(let k=0;k<12;k++){
            const lit=(j<0?.5:0)+rng(j,k,p);
            r(lit>1.15?'#e0b566':lit>.8?'#ba8a50':lit>.35?'#a17442':'#795034',j,-15+t+k);
          }
        }
        d('#65422f',0,-14,7,3);d('#cf9954',0,-14,6,2);
        for(let i=-2;i<=2;i++)r('#805430',i*2,-15,1,3);
        for(let i of [-12,-5]){
          for(let j=-7;j<=7;j++){const y=i-round(j*j*.044);r('#62432e',j,y,1,2);r(j%2?'#cdaf6f':'#e2c17b',j,y)}
        }
        for(let i of [-4,3]){l('#663822',i,-13,i,-2);l('#e0ba77',i-1,-13,i-1,-2)}
        r('#e5cb90',-2,-11,5,6);r('#953025',-1,-10,3,4);r('#efc68f',0,-9,1,2);
        c.restore();
      }
      function vat(){
        d('#150d1985',2,1,12,5);d('#392620',0,0,10,4);
        for(let i=-10;i<=10;i++){
          let y=round(i*i*.035);
          r(['#523729','#764734','#98603c','#6e412b'][(i+15)%4],i,-18-y,1,21);
          for(let j of [-16,-12,-3,0]){
            r('#261f1f',i,j-y,1,2);
            r(i<0?'#958064':'#5e5551',i,j-y);
          }
        }
        d('#352321',0,-21,10,4);d('#ad7c4f',0,-21,9,3);
        for(let j=-6;j<=6;j+=3)l('#6e482f',j,-23,j+2,-19);
        l('#e3ba7c',-7,-22,-2,-24);r('#f6d9a0',-2,-24,3);
        d('#512b24',-3,-18,2,1);
      }
      if(key==='b_barrel'){vat();return}
      if(key==='b_crate'){caseAt(0,0,16,12,13,'cargo');return}
      if(key==='b_sacks'){bale(-5,-3,3);bale(5,2,4);return}
      if(key==='storage'||key==='crates'){
        const stack=key==='storage';
        if(stack)caseAt(-1,-7,20,14,15,'store');
        caseAt(stack?-1:-4,stack?-20:-4,16,12,12,'cargo');
        bale(8,2,7);caseAt(-9,5,14,10,11,'cargo');
      }else caseAt(0,0,20,14,13,key,open);
    });
  }
  const oldPack=drawPackObject,oldScenery=sceneryFrame;
  sceneryFrame=function(o){
    if(o.art!=='b_sacks'&&o.art!=='b_crate'&&o.art!=='b_barrel')return oldScenery(o);
    return o.frame={art:baggage(o.art),sx:40,sy:46,w:80,h:64}
  };
  // The first animation frame may precede this script on a streaming load.
  for(let o of props)if(o.art==='b_sacks'||o.art==='b_crate'||o.art==='b_barrel')o.frame=null;
  const rareHue={common:'#fbe6ad',uncommon:'#c1e698',rare:'#9ce6fc',epic:'#f4b6e4',legendary:'#ffd468'};
  function gleam(p,x,y,color,delay){
    const alpha=ctx.globalAlpha,s=(sin(visualTime*3.2+delay)+1)*.5;
    const n=1+round(s**5*2);
    ctx.globalAlpha=alpha*(.28+.72*s);dot(p.x+x-n,p.y+y,2*n+1,1,color);
    dot(p.x+x,p.y+y-n,1,2*n+1,color);dot(p.x+x,p.y+y,1,1,ivory);ctx.globalAlpha=alpha;
  }
  drawPackObject=function(o,p){
    const t=o.type,x=round(p.x),y=round(p.y);
    if(t==='drop'){
      if(!o.items?.length)return true;
      const id=(o.items.find(v=>v.id!=='coin')||o.items[0]).id;
      const color=rareHue[ITEMS[id]?.rarity]||ivory;
      ctx.drawImage(shadow,x-18,y-8);
      const size=ITEMS[id]?.kind==='weapon'?26:21;
      const art=paint('dropped/'+id,size,size,(r,l,f,d,c)=>{
        c.drawImage(treasure(id),0,0,size,size);
      });
      if(o.items.length>1)ctx.drawImage(treasure('coin'),x-12,y-9,16,14);
      ctx.drawImage(art,x-(size>>1),y-size+4);
      gleam(p,8,2-size,color,o.x);
      return true;
    }
    if(t==='chestwood'||t==='lootChest'||t==='storage'||t==='crates'){
      let key=t==='chestwood'?'store':t==='lootChest'?o.style||'wood':t;
      ctx.drawImage(baggage(key,!!o.opened),x-40,y-46);
      if(t==='lootChest'&&!o.opened)gleam(p,-5,-20,o.style==='gold'?rareHue.legendary:ivory,o.x);
      return true;
    }
    return oldPack(o,p);
  };
})();
