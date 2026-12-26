/* Run at repository root. Compare against the preserved v12.1 map generator. */
const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs');
const state={ruin:{},buildings:[]};
const source=file=>vm.runInNewContext(fs.readFileSync(file,'utf8')+'\nRuinLand',{state,W:1152,H:1152,clamp:(v,l,r)=>Math.max(l,Math.min(r,v))});
const world=source('province13/ruin-land.js'),legacy=source('polish/ruin-land.js');
const refs=w=>JSON.stringify([...w.sites.filter(a=>!['millrace','queue'].includes(a.id)),...w.portals.slice(0,10)]);
let n=0;
for(const seed of [22042,...Array.from({length:100},(_,i)=>i*743+1)]){
 state.ruin={};state.buildings=[];world.init(seed);
 if(legacy){legacy.init(seed);assert.equal(refs(world),refs(legacy))}
 const saved=state.ruin.anchors13;
 if(n===0)console.log(saved);
 assert.equal(world.portals.length,14);
 assert.ok(saved.cart);
 for(const [id,coords] of Object.entries(saved)){
    assert.ok(!world.tile(coords.x,coords.y).block);
    if(id==='cart')continue;
    const exit=world.portals.find(q=>q.id==='out-'+id),a=exit.x,b=exit.y,open=[[a,b]],seen=new Set();
    while(open.length){
     const [x,y]=open.pop(),k=x+','+y;if(seen.has(k)||world.tile(x,y).block)continue;
     seen.add(k);open.push([x-1,y],[x+1,y],[x,y-1],[x,y+1]);
     assert.ok(Math.abs(x-a)<25)
    }
    for(const [dx,dy] of id==='millrace'?[[-7,-8],[0,-17]]:[[8,-8],[-8,-15],[2,-15]])assert.ok(seen.has([a+dx,b+dy].join(',')),id)
 }
 const first=JSON.stringify(saved);
 state.buildings=[...Object.values(saved)];world.init(seed);
 assert.equal(first,JSON.stringify(state.ruin.anchors13));
 state.ruin={};world.init(seed);
 for(const [id,q] of Object.entries(state.ruin.anchors13))assert.ok(Math.hypot(q.x-saved[id].x,q.y-saved[id].y)>3.4);
 n++
}
console.log('PASS',n,'seeds • legacy landmark and portal coordinates, no overlap with old homes, reload, routes to loot and exits');
