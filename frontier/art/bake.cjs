/* 1254px transparent atlas. Calibrated anchors align poles, feet and tent floor centres. */
const parts=[['tent','369x316+20+80',66,.51,.76],['stormtent','430x342+401+55',79,.52,.73],['expedition','408x348+845+57',89,.5,.76],['fieldkit','350x277+36+500',34,.5,.73],['pot','295x365+476+435',32,.5,.87],['toolroll','380x335+855+467',41,.5,.74],['pack','293x370+56+850',44,.5,.87],['post','298x399+496+829',37,.38,.96],['lantern','210x393+942+842',22,.35,.89]];
const fs=require('node:fs'),exec=require('node:child_process').execFileSync;
let output='/* TENKA • Road kit. See frontier/art/bake.cjs */\n';
for(let [key,rect,width,x,y] of parts){
 const data=exec('convert',[process.argv[2],'-crop',rect,'+repage','-filter','Lanczos','-resize',width+'x','-channel','A','-level','17%,86%','+channel','-modulate','94,83,100','-unsharp','0x0.75+0.83+0.014','-strip','-quality','97','webp:-']);
 output+='valleyAtlas.road_'+key+'=['+x+','+y+',new Image()];valleyAtlas.road_'+key+'[2].src="data:image/webp;base64,'+data.toString('base64')+'";\n'
}
fs.writeFileSync('frontier-art.js',output)
