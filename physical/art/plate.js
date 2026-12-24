/* TENKA | Kiri Hollow. Original pixel art on a 44x22 grid.
   Run node physical/art/press.cjs from the project root to re-export the sprites.
   Houses have a 5x4 foundation, with a doorway on +y, centred halfway along x.
   Each has three transparent light/door patches and one winter cap over its day sprite. */
(function(){
'use strict';
const native=Object.create(null),cache=new Map();
window.drawHamletArt=function(c,k,sx,sy,scale=1,options={}){
 const house=k==='farmhouse'||k==='merchant'||k==='inn';
 const pose=(options.open?1:0)+(house&&options.night?2:0);
 const id=k;
 let item=native[id];if(!item?.art.naturalWidth)return false;
 const snowy=house&&options.snow&&native[k+4]?.art.naturalWidth;
 if((pose&&native[k+pose]?.art.naturalWidth)||(snowy&&!pose)){
  const patch=native[k+pose];
  if(!house)item=patch;
  else{
   // Flatten overlays before applying occlusion alpha to keep doors and shoji transparent together.
   const key=k+pose+(snowy?'w':'');
   let frame=cache.get(key);
   if(!frame){
    let art=document.createElement('canvas');art.width=item.art.width;art.height=item.art.height;
    const target=art.getContext('2d');
    target.drawImage(item.art,0,0);
    if(pose)target.drawImage(patch.art,item.ox-patch.ox,item.oy-patch.oy);
    if(snowy){let snow=native[k+4];target.drawImage(snow.art,item.ox-snow.ox,item.oy-snow.oy)}
    frame={art,ox:item.ox,oy:item.oy,z:1};cache.set(key,frame)
   }
   item=frame
  }
 }
 /*SHADOW*/
 let {art,ox,oy,z}=item;
 c.drawImage(art,Math.round(sx-ox*scale*z),Math.round(sy-oy*scale*z),Math.round(art.width*scale*z),Math.round(art.height*scale*z));return true
};
