/* Bake original transparent workshop sheet into the same small source family as relics.js.
   Inputs are four cells at 627 by 627 each. Axes pass through the base, not the centre of the image. */
const fs=require('node:fs'),{execFileSync:exec}=require('node:child_process');
const src=process.argv[2],parts=[
 ['workbench','598x480+12+113',39,.5,.745],['rack','560x550+655+58',29,.50,.84],
 ['garden','596x480+15+709',44,.5,.646],['trophy','386x600+747+629',22,.5,.84]
];
let js='// TENKA | Crafts, source-aligned alpha atlas. Regenerate with physical/art/tools.cjs.\n';
for(const [key,rect,width,x,y] of parts){
 let webp=exec('convert',[src,'-crop',rect,'+repage','-filter','Lanczos','-resize',width+'x','-channel','A','-level','17%,86%','+channel','-modulate','94,83,100','-unsharp','0x0.75+0.83+0.014','-strip','-quality','97','webp:-']);
 if(webp.subarray(0,4).toString()!=='RIFF')throw Error(key);
 js+='valleyAtlas.'+key+'=['+x+','+y+',new Image()];valleyAtlas.'+key+'[2].src="data:image/webp;base64,'+webp.toString('base64')+'";\n';
}
fs.writeFileSync('physical-tools.js',js);
