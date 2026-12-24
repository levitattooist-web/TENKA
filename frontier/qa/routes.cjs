/* Run from root: node frontier/qa/routes.cjs */
const fs=require('fs'),vm=require('vm');
vm.runInThisContext(fs.readFileSync('frontier-world.js','utf8').split('const canvas=document')[0]+'\n'+fs.readFileSync('province.js','utf8')+`
let tests=0,stats=0,issues=[];
for(let id=0;id<16;id++)if(id!==5){
 for(const seed of [0,1,27,'river',12341,4294967291,...Array.from({length:48},(_,i)=>i*257)]){
 makeProvince(id,seed);
 let dirs=[[22,2],[22,39],[43,20],[2,20]].filter((_,i)=>[id>3,id<12,id%4!==3,id%4!==0][i]),reach=new Set(),q=[dirs[0]];
 while(q.length){let [x,y]=q.pop(),k=x+y*W;
 if(x<=0||x>=W-1||y<=0||y>=H-1||reach.has(k)||tiles[y][x].block)continue;
 reach.add(k);q.push([x+1,y],[x-1,y],[x,y-1],[x,y+1])}
 let goals=[...dirs.map(([x,y])=>({x,y,name:'exit'})),...chestSpecs,...provinceSites,...provinceHomes.map(h=>({...h,y:h.y+2.5})),...props.filter(o=>o.type==='vendor'),...enemySpecs];
 for(let {x,y,name,type} of goals){
   tests++;
   if(!reach.has(Math.floor(x)+Math.floor(y)*W))issues.push([id,name||type,x,y,tiles[Math.floor(y)][Math.floor(x)].kind].join(' '));
 }
 stats+=1;
 }
}
console.log({tests,stats,fail:issues.length,reason:[...new Set(issues)]});if(issues.length)process.exitCode=1;
`);
