/* TENKA / Age of Ruin. Rigid bone meshes in metres, z up, +y forward.
   A tiny orthographic depth pass bakes a pose only when the atlas misses.
   The world remains a single Canvas2D painter. No WebGL readback. */
const TenkaBodies=(()=>{
'use strict';
const {sin,cos,PI,round,min,max,floor,abs,sqrt}=Math,TAU=2*PI,tan30=Math.sqrt(.75);
const add=(p,x=0,y=0,z=0)=>[p[0]+x,p[1]+y,p[2]+z], blend=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
const ink=0x211e29,gold=0xeeb75c, linen=0xffeac0, wood=0xac6840,iron=0x4b5565, hair=0x292331, red=0xd5472e,skin=0xdf965d;
const scaleColor=(v,s)=>min(255,(v>>16)*s)<<16|min(255,(v>>8&255)*s)<<8|min(255,(v&255)*s);
const roster={
 deer:[1.7],boar:[1.7],fox:[1.7],
// stature, haori, hakama, obi, headwear, kit, shoulder factor, optional skin
 player:[1.70,0x355983,0x263043,0xeab777,'suge','blade',1],
 samurai:[1.76,0x57222f,0x2b2934,0xeb9c44,'kabuto','blade',1.06],
 farmer:[1.59,0x72855d,0x494458,0xe7b876,'kasa','hoe',.99,0xc37b45],
 merchant:[1.68,0x286266,0x432c44,0xd79656,'knot','purse',1.11],
 monk:[1.65,0xcb712f,0x573731,0xffe3a3,'tonsure','staff',.95],
 fisherman:[1.74,0x5a809a,0x364456,0x9e3a2b,'band','rod',1.01,0xba7045],
 labourer:[1.72,0xa98750,0x3a4240,0x584337,'band','basket',1.09,0xbc7348],
 blacksmith:[1.78,0x814039,0x3a3238,0xd5ab6a,'band','hammer',1.14,0xbf7148],
 carpenter:[1.69,0x457c82,0x263747,0xd39955,'band','mallet',1.05],
 miner:[1.61,0x635346,0x393746,0xbd8246,'hood','pick',1.08,0xbc774a],
 traveller:[1.64,0x86455b,0x41334d,0xedc19c,'suge','basket',.92],
 guard:[1.79,0x3d5574,0x32364c,0xa7372e,'jingasa','spear',1.05],
 bandit:[1.72,0x983930,0x453036,0xb08258,'mask','blade',1.04,0xb6744f],
 archer:[1.67,0xb77a31,0x3d3543,0x924033,'jingasa','blade',.97,0xb6734c],
 landowner:[1.66,0x714873,0x34253d,0xd7b769,'knot','fan',1.12],
 official:[1.73,0x36465c,0x572837,0xdf9653,'eboshi','scroll',1.03],
 elder:[1.56,0x77726d,0x433945,0xb57b4a,'silver','staff',.91,0xd69e72],
 spirit:[1.8,0x88c9bd,0x467776,0xbcffea,'hood','veil',.92,0xb3f0da],
 guardian:[1.98,0x374857,0x343140,0xe79939,'kabuto','blade',1.18,0x99604d]
};
const cache=new Map(),memory={},circles={},metrics={hit:0,bake:0,pixels:0};
const tex= (n)=>circles[n]||(circles[n]=Array.from({length:n},(_,i)=>[cos(i*TAU/n),sin(i*TAU/n)]));
function pose(role,heading,gait,phase,act,t,armour,weapon,room,variant){
 const [height,coat,trouser,belt,hat,kit,broad,skinTone]=roster[role];
 const hero=role==='player', demon=role==='guardian', ghost=role==='spirit', elder=role==='elder';
 const steel=['lamellar','sashcoat'].includes(armour)||demon||role==='samurai', mask=armour==='spiritmask',bow=weapon==='cedarbow',gun=weapon==='matchlock';
 const cloth=steel?(hero?0x37445c:coat):mask?0x497779:armour==='coat'?0x446f7a:coat;
 const skinC=skinTone||skin, headwear=mask?'knot':hat;
 const P=SCALE.plan/(room?SCALE.inside:SCALE.outside);
 const ss=2, U=P*ss*((height+(variant%5-2)*.013)/1.70),w=room?144:96,h=room?136:90,ox=w/2,oy=room?96:64;
 const W=w*ss,H=h*ss,ang=heading*PI/4,C=cos(ang),S=sin(ang);
 const scratch=memory[w]||(memory[w]={depth:new Float32Array(W*H),pixels:new Int32Array(W*H)});
 const {depth,pixels}=scratch;depth.fill(-50);pixels.fill(0);
 // Orthographic camera pitched 30 degrees. Depth increases towards the eye.
 const project=([x,y,z])=>{const b=x*S+y*C;return [ox*ss+(x*C-y*S)*U,oy*ss+(.5*b-tan30*z)*U,b*tan30+.5*z]};
 function tri(a,b,c,col){
  let ax=a[0],ay=a[1],u=b[0]-ax,v=b[1]-ay,p=c[0]-ax,q=c[1]-ay,det=u*q-v*p;
  if(abs(det)<.0001)return;
  const l=max(0,Math.ceil(min(ax,b[0],c[0])-.5)),r=min(W-1,floor(max(ax,b[0],c[0])-.5)),
   top=max(0,Math.ceil(min(ay,b[1],c[1])-.5)),btm=min(H-1,floor(max(ay,b[1],c[1])-.5));
  let d1=b[2]-a[2],d2=c[2]-a[2],dx=(q*d1-v*d2)/det,dy=(u*d2-p*d1)/det;
  // Flat facet lighting in camera space with warm left sky and low fill.
  let nx=dx*U,ny=dy*U,lum=.79+(.53*nx+.75*ny+.34)/sqrt(1+nx*nx+ny*ny)*.46;
  const colour=scaleColor(col,lum);
  for(let j=top;j<=btm;j++){
   let i=j*W+l, Y=j+.5-ay,X=l+.5-ax;
   let s=(X*q-Y*p)/det,f=(Y*u-X*v)/det,z=a[2]+dx*X+dy*Y;
   for(let k=l;k<=r;k++,s+=q/det,f-=v/det,z+=dx,i++){
    if(s<-.0001||f<-.0001||s+f>1.0001||z<depth[i])continue;
    depth[i]=z;pixels[i]=colour;
   }
  }
 }
 const quad=(a,b,c,d,color)=>{tri(a,b,c,color);tri(c,d,a,color)};
 function ring(prev,next,col,n,pleats){
  for(let i=0;i<n;i++){
   const j=i===n-1?0:i+1;
   quad(prev[i],prev[j],next[j],next[i],pleats&&i%2?scaleColor(col,.81):col);
  }
 }
 function cap(v,color){for(let i=1;i<v.length-1;i++)tri(v[0],v[i],v[i+1],color)}
 // Each loft section is centre, half-width, half-depth, material from previous section.
 function loft(sections,n=10,pleats=false){
  let last=null;
  for(let [p,x,y,col] of sections){
   const next=tex(n).map(([c,s])=>project(add(p,x*c,y*s,0)));
   if(last)ring(last,next,col,n,pleats);else cap(next,col);
   last=next;
  }
  cap(last,sections[sections.length-1][3]);
 }
 function bone(a,b,r,s,col,n=6){
  let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len=sqrt(x*x+y*y+z*z);
  if(len<.0001)return;
  x/=len;y/=len;z/=len;
  let d=sqrt(y*y+z*z),v=d<.001?0:z/d,k=d<.001?1:-y/d;
  let start=[],end=[];
  for(let [c,f] of tex(n)){
   let i=(y*k-z*v)*f,j=v*c-x*k*f,h=k*c+x*v*f;
   start.push(project(add(a,i*r,j*r,h*r)));end.push(project(add(b,i*s,j*s,h*s)));
  }
  ring(start,end,col,n);cap(start,col);cap(end,col);
 }
 const orb=(p,x,y,z,col)=>loft([[add(p,0,0,-z),x*.5,y*.5,col],[p,x,y,col],[add(p,0,0,z),x*.5,y*.5,col]],8);
 const band=(p,x,y,z,col,n=10)=>loft([[p,x,y,col],[add(p,0,0,z),x,y,col]],n);
 let feet=[];
 if(role==='deer'||role==='boar'||role==='fox'){
  // Cervid, vulpine and porcine gait share a sagittal rig. Offsets in metres.
  const deer=role==='deer',boar=role==='boar',fox=role==='fox';
  const moving=gait!=='idle',fast=gait==='jog'||gait==='sprint',pace=phase*TAU;
  const dip=act==='graze'||act==='wind';
  const high=(deer?.83:boar?.51:.37)+(moving?.035*sin(pace*2):.009*sin(pace));
  const russet=deer?0xb57949:boar?0x5a4138:0xcd5924,shade=deer?0x784738:boar?0x362932:0x782f23;
  const flank=deer?.205:boar?.25:.128,length=fox?.24:.365;
  const chest=[0,length,high],haunch=[0,-length,high-.025];
  bone(haunch,chest,flank*.86,flank,russet,10);
  orb(chest,flank,flank*.92,flank*1.12,russet);
  orb(haunch,flank*.92,flank*1.15,flank,russet);
  if(!boar)bone(add(haunch,0,0,-flank*.65),add(chest,0,.03,-flank*.68),flank*.48,flank*.48,0xe0b583);
  for(let side of [-1,1])for(let end of [-1,1]){
   const a=add(end>0?chest:haunch,side*flank*.59),cycle=pace+(side*end>0?PI:0)+(end<0?.2:0);
   const sweep=moving?sin(cycle)*(fast?.255:.123)*(fox?.66:1):.024*side;
   const lift=moving?max(0,cos(cycle))*(fast?.14:.075):0;
   const toe=[a[0],a[1]+sweep,.025+lift];
   const knee=add(blend(a,toe,.48),0,end*.068+.55*lift);
   const hock=add(blend(a,toe,.74),0,-.059);
   bone(a,knee,flank*.52,flank*.27,russet);
   bone(knee,hock,flank*.27,.035,shade);bone(hock,toe,.035,.023,boar?ink:shade);
   orb(toe,.035,.052,.027,ink);feet.push(project(add(toe,0,0,-toe[2])));
   if(deer)for(let n=0;n<4;n++)orb(add(a,side*.067,-end*.11*n,.109+.028*(n%2)),.018,.026,.015,0xf6d495);
  }
  const head=add(chest,0,dip?.42:deer?.265:.209,(deer?.47:boar?.015:.12)-(dip?(deer?1.06:.25):0));
  const nose=add(head,0,deer?.192:boar?.284:.151,boar?-.1:-.052);
  bone(chest,head,flank*.91,flank*.51,russet);
  if(!boar)bone(add(chest,0,.117,-.034),add(head,0,.038,-.043),flank*.55,.061,0xe4c69b);
  orb(head,boar?.185:.114,.143,boar?.165:.117,russet);
  bone(head,nose,boar?.18:.084,boar?.077:.041,russet);
  orb(nose,boar?.076:.046,.038,boar?.058:.033,ink);
  for(let i of [-1,1]){
   orb(add(head,i*(boar?.154:.087),.095,.035),.024,.019,.019,ink);
   bone(add(head,.061*i,0,.047),add(head,.149*i,-.051,.21),.065,.009,fox?ink:shade,5);
   if(boar)bone(add(nose,i*.074,-.024,-.02),add(nose,.099*i,0,.075),.033,.003,linen);
   if(deer&&!dip){
    const fork=add(head,.155*i,-.067,.297);
    bone(add(head,.062*i,0,.1),fork,.026,.018,0xe1ba78);
    bone(fork,add(fork,i*.085,-.105,.156),.02,.003,0xd9b777);
    bone(fork,add(fork,i*.07,.104,.136),.018,.004,linen)
   }
  }
  const tail=add(haunch,sin(pace)*.06,fox?-.43:-.23,fox?-.12:.018);
  bone(haunch,tail,.079,fox?.094:.032,deer?linen:russet);
  if(fox)bone(tail,add(tail,0,-.174,.047),.094,.019,linen);
  if(boar)for(let j=0;j<7;j++)bone(add(chest,0,-j*.073,.2),add(chest,0,-j*.073-.06,.33-j*.012),.049,.008,ink)
 }else{
 const run=gait==='jog'||gait==='sprint',sprint=gait==='sprint',walk=run||gait==='walk'||gait==='sneak';
 const crouch=gait==='crouch'||gait==='sneak',kneel=act==='sit'||act==='sleep', strike=act==='attack',guard=act==='block';
 const load=act==='carry',gust=sin((act==='fish'?t:phase)*TAU),pulse=sin(t*PI), work=['farm','hammer','mine','chop','craft','woodcut','mining','farming'].includes(act),reach=['search','pickup','door','equip'].includes(act);
 const down=act==='dodge'?.38:act==='hurt'?.13:reach&&act!=='door'?.23*pulse:work?.11*pulse:0;
 const bend=(elder?.22:run?sprint?.33:.21:crouch?.32:.05)+(kneel?.13:0)+(act==='hurt'?-.26:down*1.3)+(work?.12:0);
 const stride=({sprint:2.95,jog:2.25,walk:1.42,sneak:1.06}[gait]||0)/1.7*1.7/(U/P/ss);
 const stance=run?sprint?.30:.35:.512,bob=walk?(run?.052:.026)*-cos(phase*TAU*2-(run?1.96:.18)):gust*.007;
 let hipZ=(kneel?.27:crouch?.68:run?.819:.87)-down+bob,hip=[walk?.033*sin(phase*TAU):0,kneel?-.1:0,hipZ];
 const twist=walk?(run?.21:.115)*cos(phase*TAU+.28):strike?.41*cos(PI*t):0;
 const spine=(z,y=0,x=0)=>add(hip,x+z*.12*twist,z*sin(bend)+y+x*twist,z*cos(bend));
 const shoulder=spine(.50), neck=spine(.568), face=add(neck,0,.036,.14);
 let hands=[];
 const boot=steel?0x372a2b:0x3a2c2a;
 for(let side of [-1,1]){
  const ph=(phase+(side>0?.5:0))%1,fr=(ph-stance)/(1-stance);
  // The planted ankle follows inverse root displacement. Swing is eased into the next contact.
  let y=walk?stride*stance*(ph<stance?.5-ph/stance:fr*fr*(3-2*fr)-.5):side*(guard?.27:.079),
   z=walk&&ph>=stance?(run?.245:crouch?.055:.098)*sin(PI*fr):0;
  if(run&&ph>=stance)y-=.18*sin(TAU*fr);
  if(kneel){y=-.27;z=.04}
  const ankle=[side*(crouch?.17:.114),y,.09+z],upper=add(hip,side*.094,0,0);
  const dy=ankle[1]-upper[1],dz=upper[2]-ankle[2],d=Math.max(.01,Math.hypot(dy,dz));
  const reach=sqrt(max(.002,.411**2-d*d/4));
  const knee=add(blend(upper,ankle,.5),side*.016,dz*reach/d,dy*reach/d);
  feet.push(project([ankle[0],y,0]));
  let foot=add(ankle,0,.045,-.051);
  band(add(foot,0,0,-.035),.062,.137,.045,boot,8);orb(add(foot,0,.012,.016),.063,.135,.033,steel?iron:0x715042);
  band(add(foot,0,.025,.042),.062,.031,.018,gold,6);
  bone(knee,ankle,.073,.048,steel?iron:hero?0xb6a384:0x937a63,8);
  for(let t of [.37,.77])bone(blend(knee,ankle,t),blend(knee,ankle,t+.087),.069,.066,boot);
  bone(upper,knee,.136,.115,trouser,9);
  bone(knee,blend(knee,ankle,.24),.118,.075,trouser,8);
  bone(add(knee,0,0,.065),add(knee,0,0,-.04),.115,.11,trouser);
 }
 // Pleated haori tails, fitted waist, bound collar and overlapping lapels.
 const long=kit==='staff'||kit==='fan'||kit==='scroll'||ghost||role==='merchant';
 let hem=spine(kneel?-.09:long?-.475:steel?-.255:-.20,walk?-.045:0);
 loft([[hem,.281*broad,walk?.27:.218,trouser],[spine(.01),.21*broad,.147,steel?iron:long?trouser:cloth],[spine(.16),.192,.141,cloth]],14,true);
 band(hem,.284*broad,walk?.271:.222,.027,steel||mask?gold:scaleColor(cloth,.68),14);
 loft([[spine(.065),.203*broad,.145,cloth],[spine(.225),.169*broad,.131,cloth],[spine(.456),.239*broad,.148,cloth],[spine(.518),.193*broad,.13,cloth],[neck,.095,.09,cloth]],12);
 bone(neck,add(face,0,0,-.06),.069,.077,skinC);
 if(!steel){
  // A woven vertical selvedge on the left. Three coloured bands at the cuff.
  bone(spine(.084,.145,-.077),add(hem,-.125,walk?.233:.186,.006),.016,.016,belt,4);
  if(role==='merchant'||role==='landowner'||hero&&armour==='coat')for(let side of [-1,1]){
   const root=spine(.348,-.11,.146*side);
   bone(root,add(root,.018*side,0,.115),.012,.012,linen,4);
  }
 }
 for(let j of [-1,1]){
  const a=spine(.506,.107,j*.10),b=spine(.222,.126,-j*.059);
  bone(a,b,.028,.03,j===1?linen:scaleColor(linen,.64));
 }
 band(spine(.114),.207*broad,.161,.102,steel?0x792d32:belt);
 band(spine(.125),.216*broad,.17,.025,steel?gold:0x683735);
 orb(spine(.163,.164,.036),.04,.034,.034,gold);
 if(steel){
  for(let i=0;i<4;i++){
   const anchor=spine(.206+i*.063,.012);band(anchor,(.21+i*.009)*broad,.173,.062,iron,12);
   band(anchor,(.213+i*.009)*broad,.176,.016,i%2?gold:0xb63829,12);
  }
 }else if(role==='blacksmith'||role==='carpenter'||role==='merchant'){
  bone(spine(.407,.132),spine(-.18,.202),.087,.139,role==='merchant'?0x243549:0x61372a,4);
  bone(spine(.38,.193,-.08),spine(.38,.193,.08),.018,.018,belt);
 }
 if(kit==='basket'||hero||role==='farmer'||role==='fisherman'){
  const m=spine(.172,-.244);
  band(m,.192,.13,hero&&state.pack==='largepack'?.43:.333,hero&&state.pack!=='pack'?0x314e5a:0x9e5936,8);for(let i of [0,.25,.31])band(add(m,0,0,i),.199,.14,.031,0xd89c56,8);
  bone(add(m,-.22,0,.344),add(m,.22,0,.344),.074,.074,role==='farmer'?0xc69c5d:0x67988d,8);
  for(let j of [-1,1])bone(spine(.51,-.21,.12*j),spine(.16,.147,.13*j),.023,.023,0x8d4b30);
 }
 // Two arms with independent wrist targets. Tool offsets remain in hand space.
 const attackAngle=2.75*t-.4;
 const draw=act==='draw'||strike||guard||act==='wind';
 // A two-handed matchlock anchored in local shoulder space. Carry it on
 // the pack until raised. Both hands recoil with the stock, at real scale.
 const recoil=gun&&strike?Math.max(0,1-Math.abs(t-.36)*6):0;
 const stock=gun?spine(.415+.048*recoil,.208-.08*recoil,-.088):null;
 const barrel=d=>draw?add(stock,.043*d,d,.045*d+.112*recoil*d):spine(.209+.91*d,-.363,.041-.48*d);
 for(let side of [-1,1]){
  const sh=add(shoulder,side*.205*broad,twist*side*.195,-.036);
  const swing=side*(walk?cos(phase*TAU+(run?.48:.12))*(run?.35:.235):.035);
  let wrist=add(sh,side*.065,swing+.045,run?-.29+max(0,swing*.55):-.518+abs(swing)*.4);
  const main=side<0;
  if(load)wrist=spine(.24,.327,side*.202);
  else if(kneel)wrist=spine(.04,.32,side*.185);
  else if(draw&&gun)wrist=barrel(main?0:.314);
  else if(draw&&bow)wrist=spine(.458,main?.509:.126+(strike?t*.22:0),main?-.105:.035);
  else if(draw&&main)wrist=act==='wind'?spine(.19+.49*t,.31-.15*t,-.31):guard?spine(.365,.307,-.07):spine(.49-.23*t,.34+.208*sin(PI*t),-.24+.47*t);
  else if(guard)wrist=spine(.345,.30,.035);
  else if(work&&(main||act==='farm'))wrist=spine(.586-.54*pulse,.275+.217*pulse,side*.107);
  else if((act==='drink'||act==='eat'||act==='talk')&&main)wrist=spine(.222+(act==='talk'?.184:.462)*pulse,.23,.005);
  else if(reach)wrist=spine((act==='pickup'?-.13:.22)+.071*sin(t*TAU+side),.185+.30*pulse,side*.104);
  else if(main&&['spear','staff','rod','hoe','fan','scroll','pick'].includes(kit))wrist=spine(.182,.29,-.264);
  else if(act==='hurt'||act==='dodge')wrist=spine(.39,.23,.106*side);
  let elbow=add(blend(sh,wrist,.48),side*(run?.08:.044),run?-.198:-.082,-(run?.119:.097));
  bone(sh,elbow,.103,.127,cloth,8);
  orb(elbow,.126,.113,.109,cloth);
  bone(elbow,wrist,.098,.05,steel?iron:scaleColor(cloth,.87),8);
  bone(blend(elbow,wrist,.22),blend(elbow,wrist,.36),.108,.099,steel?gold:belt);
  bone(blend(elbow,wrist,.75),wrist,.066,.05,steel?0x683a2f:linen);
  orb(wrist,.056,.049,.064,steel?boot:skinC);
  if(steel||role==='guard'){
   for(let i=0;i<3;i++){const p=add(sh,.048*side,0,-.077*i);band(p,.124,.16,.073,iron,8);band(p,.128,.165,.019,gold,8)}
  }else if(hero||role==='merchant'||kit==='fan'){
   orb(add(sh,side*.096,.02,-.084),.016,.042,.042,linen);
  }
  hands.push(wrist);
 }
 const hand=hands[0];
 function sword(grip,v,sheathed){if(weapon==='knife')v=v.map(n=>n*.55);
  const at=t=>add(grip,v[0]*t,v[1]*t,v[2]*t),fittings=['moonblade','reedblade'].includes(weapon)?0x7af4fa:['widow','nightsteel'].includes(weapon)?0xee8ebb:gold;
  bone(at(-.15),at(.105),.026,.027,ink);bone(at(-.129),at(-.092),.036,.036,fittings);
  bone(at(.077),at(.11),.083,.083,fittings,8);
  const metal=weapon==='rusty'?0xd8b491:['moonblade','reedblade'].includes(weapon)?0xc0fffc:['widow','nightsteel'].includes(weapon)?0xffbddb:0xe1edf0;
  const tip=add(at(demon?1.22:.89),.039,0,.035);
  bone(at(.102),at(.666),.039,.033,sheathed?0x452a2c:metal);
  bone(at(.666),tip,.034,.011,sheathed?ink:metal);
  if(sheathed)bone(blend(at(.666),tip,.73),tip,.046,.027,fittings);
  else bone(add(at(.125),0,0,.02),add(at(.665),0,0,.019),.015,.013,0xffffff);
 }
 if(load){
  const p=spine(.235,.35);
  for(let i=0;i<3;i++){let a=add(p,-.364,0,.083*i),b=add(p,.364,0,.083*i);bone(a,b,.065,.065,wood);bone(a,add(a,-.015),.051,.051,gold)}
 }else if(act==='drink'||act==='eat'){
  orb(add(hand,0,.021,.038),.067,.067,.074,act==='eat'?linen:0x79a09c);
 }else if(work||!walk&&['hammer','mallet'].includes(kit)){
  const axe=act==='chop'||act==='woodcut',pick=act==='mine'||act==='mining',farm=act==='farm'||act==='farming';
  const end=add(hand,0,(farm?.88:pick||axe?.56:.30)*sin(pulse*1.98+.24), (farm?.88:.41)*cos(pulse*2.22+.24)-(farm?.45:0));
  bone(blend(hand,end,-.22),end,.028,.026,wood);
  bone(add(end,-.118,0,0),add(end,.13,0,0),.066,.07,kit==='mallet'?0xd59b61:iron,5);
  if(farm||pick||axe)bone(end,add(end,0,.1,-.18),.089,.067,0xb8b8ad,4);
 }else if(gun){
   bone(barrel(-.34),barrel(-.13),.079,.063,0x69422c,8);
   bone(barrel(-.16),barrel(.56),.056,.033,0x9d5133,8);
   bone(add(barrel(-.09),0,0,.038),add(barrel(.983),0,0,.038),.041,.031,0x586575,8);
   for(let d of [-.27,-.03,.535,.9]){
    const h=d>0?.032:0;
    bone(add(barrel(d),0,0,h),add(barrel(d+.029),0,0,h),d>0?.047:.076,d>0?.047:.074,gold,8);
   }
   if(draw){
     bone(barrel(-.047),add(barrel(-.095),.052,0,.129),.019,.015,0xd7ad70);
     if(strike&&t>=.24&&t<=.43){
       const muzzle=add(barrel(1),0,0,.038);
       bone(muzzle,add(muzzle,0,.245,.026),.095,.021,0xffc16c,7);
       orb(muzzle,.081,.079,.072,0xfff4bb)
     }
   }
 }else if(bow){
  let p=draw?hand:spine(.26,-.254);
  const a=add(p,.102,-.16,.75),b=add(p,-.102,-.16,-.65);
  for(let n of [a,b]){
   const elbow=add(blend(p,n,.56),0,.078,0);
   bone(p,elbow,.026,.019,0xc99450);bone(elbow,n,.021,.012,wood);
   bone(n,draw?hands[1]:add(p,0,-.16,0),.008,.008,linen);
  }
  if(draw)bone(hands[1],add(hand,0,.43,0),.018,.014,linen);
  if(role==='archer'){
   const a=spine(.028,-.184,.147),b=spine(.557,-.252,-.13);
   bone(a,b,.104,.082,0x45292a);bone(b,blend(b,a,.095),.087,.094,gold);
   for(let i=-1;i<=1;i++)bone(b,add(b,-.073+.054*i,0,.158+.043*i),.015,.029,linen)
  }
 }else if(kit==='blade'){
  if(draw||!hero){
   let v=guard?[.704,.07,.707]:act==='wind'?[-.23,.87-.83*t,.08+.88*t]:strike?[-.48*cos(attackAngle),sin(attackAngle)*.9,cos(attackAngle)*.84]:[-.16,.64,-.749];
   sword(hand,v,false);
  }else sword(spine(.163,.31,.211),[.103,-.896,-.43],true);
 }else if(kit==='staff'||kit==='spear'||kit==='pick'||kit==='hoe'||kit==='rod'){
  const rod=kit==='rod',staff=kit==='staff',spear=kit==='spear',fishing=act==='fish';
  let tip=add(hand,0,fishing?1.57:rod?.44:.147,fishing?.49+.096*gust:spear?1.06:staff?.78:.921);
  bone(fishing?add(hand,0,-.205,-.065):[hand[0],hand[1]-.207,walk?.131:.012],tip,.026,.018,wood);
  if(spear||staff)bone(tip,add(tip,0,.05,spear?.29:.09),.061,.005,staff?gold:0xd0e5eb,5);
  else if(!rod)bone(add(tip,-.178),add(tip,.165),.034,.059,iron);
  if(fishing)bone(tip,add(tip,0,.257,-1.537),.012,.007,linen);
  if(spear)bone(add(tip,0,0,-.021),add(tip,.096,-.13,-.32),.058,.015,red);
 }else if(kit==='scroll'||kit==='fan'||kit==='purse'){
  if(kit==='purse')orb(spine(.11,.102,.192),.072,.086,.088,0xae6032);
  else bone(hand,add(hand,0,.098,.28),.033,kit==='fan'?.18:.041,linen);
 }
 // Faces, wrapped headcloth, tied hair and stitched reed rain hats.
 const scarf=mask?0xa5eee4:hero?red:role==='bandit'?0x582631:belt;
 if(hero||kit==='blade'||ghost){
  band(spine(.51),.171,.177,.088,scarf,12);
  if(hero||ghost){
   const root=spine(.558,-.137,-.079),tip=add(root,-.085+.09*gust,-(run?.614:walk?.356:.226),run?-.1:-.39);
   let middle=add(blend(root,tip,.5),-.082,-.076,.048*gust);
   bone(root,middle,.067,.048,scarf,4);bone(middle,tip,.058,.02,scarf,4);
  }
 }
 orb(face,.116,.113,.127,skinC);
 const wig=elder?0xd7c9b7:hair;
 // Warm cheek plane and brow under headwear, legible at native resolution.
 orb(add(face,0,.048,-.017),.088,.077,.079,scaleColor(skinC,1.15));
 if(headwear!=='tonsure'){
  orb(add(face,0,-.063,.042),.123,.108,.113,wig);
  band(add(face,0,0,.041),.125,.126,.038,wig);
 }
 for(let j of [-1,1]){
  orb(add(face,j*.109,0,-.01),.024,.034,.044,skinC);
  bone(add(face,j*.022,.124,.004),add(face,j*.077,.106,.014),.009,.015,ink,4);
 }
 orb(add(face,0,.124,-.029),.024,.019,.029,skinC);
 if(kit==='purse'||role==='official'||role==='blacksmith')bone(add(face,-.065,.094,-.055),add(face,.065,.094,-.055),.023,.023,ink);
 if(headwear==='mask'||elder||mask||demon)orb(add(face,0,.046,-.067),.111,.089,.077,elder?wig:mask?linen:0x59232a);
 if(mask){
  for(let j of [-1,1]){
   bone(add(face,.066*j,.108,.024),add(face,.117*j,.06,.149),.051,.007,linen,5);
   bone(add(face,.026*j,.137,.003),add(face,.087*j,.111,.034),.013,.016,red,4);
  }
 }
 if(headwear==='knot'||elder||headwear==='mask')orb(add(face,0,-.104,.159),.069,.071,.063,wig);
 if(headwear==='hood')orb(add(face,0,-.056,.057),.151,.144,.144,cloth);
 if(headwear==='eboshi')bone(add(face,0,0,.07),add(face,0,-.055,.299),.125,.074,ink,8);
 if(headwear==='band')band(add(face,0,0,.033),.132,.135,.06,linen,12);
 if(headwear==='kabuto'){
   const p=add(face,0,0,.073);
   orb(p,.176,.156,.149,iron);band(add(p,0,0,-.058),.214,.202,.046,ink);
   for(let j of [-1,1]){
    band(add(p,.157*j,-.04,-.22),.062,.158,.169,iron,8);
    let joint=add(p,.137*j,.152,.067);
    bone(add(p,0,.17,0),joint,.028,.045,gold);bone(joint,add(p,j*.192,.126,.225),.048,.009,gold);
   }
 }
 if(['suge','kasa','jingasa'].includes(headwear)){
  let a=add(face,0,-.012,.059),r=headwear==='suge'?.334:headwear==='kasa'?.373:.296;
  let high=headwear==='kasa'?.151:.189,top=add(a,0,0,high),rice=headwear!=='jingasa';
  loft([[a,r,r,0x553625],[add(a,0,0,.032),r,r,rice?0xf1ba71:gold],[add(a,0,0,high-.03),.071,.071,rice?0xc68944:iron],[top,.048,.048,rice?0x986237:ink]],16,true);
  for(let [c,s] of tex(12))bone(add(top,c*.037,s*.037,-.013),add(a,c*r,s*r,.036),.008,.009,rice?0xf9cd7e:0x89929b,4);
  band(top,.054,.054,.018,0x533026,8);
 }
 }
 // Resolve four subpixels, work only in the occupied rectangle and trim the atlas.
 let left=W,right=0,top=H,bottom=0;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(pixels[j*W+i]){
  if(i<left)left=i;if(i>right)right=i;if(j<top)top=j;if(j>bottom)bottom=j
 }
 left=max(1,(left>>1)-1);top=max(1,(top>>1)-1);right=min(w-2,(right>>1)+1);bottom=min(h-2,(bottom>>1)+1);
 const tile=document.createElement('canvas');tile.width=right-left+1;tile.height=bottom-top+1;
 const c=tile.getContext('2d'),im=c.createImageData(tile.width,tile.height),buffer=im.data;
 let q=0;
 for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
  let f=j*2*W+i*2,r=0,g=0,b=0,a=0;
  for(let u=0;u<4;u++){
   let t=f+(u&1)+(u>>1)*W,col=pixels[t];if(!col)continue;
   a++;r+=col>>16;g+=col>>8&255;b+=col&255;
  }
  if(a){
   const e=a<3?.81:1.055;
   buffer[q]=r*e/a;buffer[q+1]=g*e/a;buffer[q+2]=b*e/a;buffer[q+3]=min(255,90*a);
  }else if(pixels[f-W]||pixels[f-1]||pixels[f+2]||pixels[f+W*2]){
   buffer[q]=24;buffer[q+1]=18;buffer[q+2]=30;buffer[q+3]=94;
  }
  q+=4;
 }
 c.putImageData(im,0,0);
 return {tile,x:ox-left,y:oy-top,feet:feet.map(([x,y])=>[x/2-ox,y/2-oy])}
}
function frame(actor,role,room,clock,gear){
 if(!roster[role])role='traveller';
 let heading=round((actor.heading??actor.dir??0)*2+16)%16/2, gait=actor.gait||(actor.moving?'walk':'idle');
 let act=actor.action||'',t=actor.actionT||0;
 if(actor.windup>0){act='wind';t=1-actor.windup/ENEMY[role==='archer'?'bandit':role].wind}
 if(actor.blocking)act='block';
 if(actor.hitFlash>0)act='hurt';
 const variant=role==='player'?2:(actor.variant??2)%5;
 if(!Number.isFinite(heading))heading=0;
 let still=gait==='idle'||gait==='crouch', steps=still?6:16;
 let f=still?(act?0:clock*.52+variant*.075):actor.phase||0;
 let tick=round(f*steps)%steps, gesture=!act||act==='block'||act==='carry'?0:round(t*10);
 let key=[role,room?1:0,heading,gait,tick,act,gesture,gear.armor,gear.weapon,gear.pack,variant].join('/');
 let found=cache.get(key);
 if(found){metrics.hit++;if(cache.size>570){cache.delete(key);cache.set(key,found)}return found}
 let art=pose(role,heading,gait,tick/steps,act,gesture/10,gear.armor,gear.weapon,room,variant);
 if(cache.size>=640){let k=cache.keys().next().value;let old=cache.get(k);metrics.pixels-=old.tile.width*old.tile.height;cache.delete(k)}
 cache.set(key,art);metrics.bake++;metrics.pixels+=art.tile.width*art.tile.height;return art;
}
drawHuman=function(actor,type,x,y,_scale,flash){
 const bowman=type==='bandit'&&actor.role==='archer';
 const p=screen(x,y),room=!!state.room,hero=type==='player',v=frame(actor,bowman?'archer':type,room,visualTime,hero?state:bowman?{weapon:'cedarbow'}:{});
 const cx=round(p.x),cy=round(p.y)-(!room&&hero&&typeof houseStep==='function'?houseStep(x,y):0);
 const w=room?10:7;
 ell(ctx,cx+1,cy,w+1,w*.43,'#170f2180');
 for(let [a,b] of v.feet)ell(ctx,cx+a,cy+b,w*.49,w*.25,'#130e2075');
 if(!room&&!state.night){
  ctx.save();ctx.translate(cx,cy);ctx.transform(1,-.07,-.42,-.21,0,0);
  if(!v.shade){
   const mask=document.createElement('canvas');mask.width=v.tile.width;mask.height=v.tile.height;
   const g=mask.getContext('2d');g.drawImage(v.tile,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#1a1726';g.fillRect(0,0,mask.width,mask.height);v.shade=mask
  }
  ctx.globalAlpha*=.33;ctx.drawImage(v.shade,-v.x,-v.y);ctx.restore();
 }
 ctx.drawImage(v.tile,cx-v.x,cy-v.y);
 if(flash||actor.hitFlash>0||type==='spirit'){
  ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha*=type==='spirit'?.33:.59;ctx.drawImage(v.tile,cx-v.x,cy-v.y);ctx.restore();
 }
 if(hero&&actor.action==='attack'&&actor.stroke){
  // World-space point of impact is frozen on release. A defeated target may be gone by this frame.
  const t=actor.actionT,shot=actor.stroke,d=screen(shot.x,shot.y),ry=d.y-17,dx=d.x-cx,dy=ry-cy+18;
  if(shot.firearm&&t>.23){
   const h=Math.max(.01,Math.hypot(dx,dy*2));
   const x=cx+dx*24/h,y=cy-23+dy*24/h;
   if(t<.46)line(ctx,x,y,d.x,ry,'#ffe3b4a6',1);
   for(let i=0;i<4;i++)ell(ctx,x+t*i*1.7,y-8*t-2*sin(i),1.6+3*t,1.5+t,'#d3c7b45e');
  }else if(shot.bow&&!shot.firearm&&t<.83){
   const a=min(1,t*1.43),b=max(a-.24,0);
   line(ctx,cx+dx*b,cy-18+dy*b,cx+dx*a,cy-18+dy*a,'#edcf97',1);
   box2(ctx,cx+dx*a,cy-18+dy*a,2,2,'#fffcd2');
  }else if(!shot.bow&&t>.14&&t<.90){
   const theta=Math.atan2(shot.y-y+shot.x-x,shot.x-x-shot.y+y);
   const len=min(48,max(26,Math.hypot(dx,dy*2)-3));
   ctx.save();ctx.globalAlpha*=.76*sin(PI*t);ctx.beginPath();
   ctx.ellipse(cx,cy-17,len,len*.52,0,theta-1.4+t*1.9,theta-.53+t*1.9);
   ctx.lineWidth=1.4;ctx.strokeStyle=shot.hue;ctx.stroke();ctx.restore();
  }
 }
 if(type==='spirit')for(let i=0;i<4;i++)box2(ctx,cx+sin(i*13+visualTime)*9,cy-((visualTime*14+i*9)%37),1,2,'#ace6d6');
};
return Object.freeze({frame,metrics,roster});
})();
