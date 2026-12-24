/* Convert three RGBA sprite masters to aligned smooth, pre-sized sources.
   Pass three 1254 × 1254 PNGs in order. The alpha atlas is consumed at 1:1. */
const fs=require('fs'),{execFileSync}=require('child_process');
const [first,second,third]=process.argv.slice(2);
const cuts=[
 ['cabin',third,'595x596+19+20',93,.52,.81],
 ['stall',third,'564x547+652+70',62,.48,.81],
 ['smith',third,'609x575+9+665',70,.5,.80],
 ['ruin',third,'610x576+644+666',94,.5,.79],
 ['sakura',first,'679x609+0+0',147,.4,.90],
 ['torii',first,'545x604+674+0',104,.51,.87],
 ['tent',first,'568x515+10+713',68,.5,.825],
 ['shrine',first,'646x680+608+574',141,.5,.814],
 ['well',second,'370x418+33+5',41,.5,.87],
 ['ishi',second,'273x423+496+7',20,.49,.90],
 ['kasa',second,'402x418+837+6',50,.5,.84],
 ['cart',second,'415x344+3+448',53,.49,.81],
 ['rock',second,'402x348+426+446',38,.5,.8],
 ['bamboo',second,'415x408+837+414',82,.50,.87],
 ['post',second,'350x447+47+807',35,.37,.93],
 ['susuki',second,'424x408+402+829',32,.5,.8],
 ['timber',second,'402x330+845+886',39,.5,.85],
];
let frames={};
for(let [name,file,rect,width,ax,ay] of cuts){
 let args=[file,"-crop",rect,"+repage"];
 if(name==="shrine")args.push('-channel','A','-fx','i>110&&i<263&&j<30?0:u','+channel');
 if(name==="bamboo")args.push('-channel','A','-fx','i<141&&j<19?0:u','+channel');
 if(name==="kasa")args.push('-channel','A','-fx','i>152&&j>407?0:u','+channel');
 let data=execFileSync('convert',[...args,'-filter','Lanczos','-resize',width+'x','-channel','A','-level','17%,86%','+channel','-unsharp','0x0.82+0.85+0.019','-strip','-quality','96','webp:-']);
 if(data.indexOf('RIFF')<0)throw Error(name);data=data.subarray(data.indexOf('RIFF'));frames[name]=[ax,ay,"data:image/webp;base64,"+data.toString('base64')]
}
fs.writeFileSync('relics.js','/* TENKA • The paper road / source-normalised anchor fractions */\nconst valleyAtlas={};\n'+Object.keys(frames).map(k=>"valleyAtlas."+k+"="+JSON.stringify(frames[k])+";").join('\n')+'\nfor(let q of Object.values(valleyAtlas)){let im=new Image();im.src=q[2];q[2]=im}\n');
