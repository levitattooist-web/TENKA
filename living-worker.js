'use strict';
self.document={createElement:()=>new OffscreenCanvas(1,1)};
let staticBuckets=null,props=[],tiles=[],enemySpecs=[],chestSpecs=[];
const W=46,H=42,TW=44,TH=22,HALF=22,HH=11;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),keyAt=(x,y)=>x+','+y;
function rng(x,y=0,s=0){let q=Math.sin(x*127.1+y*311.7+s*37.31)*43758.5453;return q-Math.floor(q)}
function poly(c,points,color){c.fillStyle=color;c.beginPath();c.moveTo(Math.round(points[0][0]),Math.round(points[0][1]));for(let i=1;i<points.length;i++)c.lineTo(Math.round(points[i][0]),Math.round(points[i][1]));c.closePath();c.fill()}
function box2(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function ell(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function line(c,x,y,x2,y2,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(Math.round(x)+.5,Math.round(y)+.5);c.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);c.stroke()}
function sprite(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;let a=c.getContext('2d');a.imageSmoothingEnabled=false;fn(a,w,h);return c}
importScripts('province.js?v=10');
self.Image=class {};importScripts('living-wilds.js?v=11');
onmessage=({data:{id,seed}})=>{
 if(id>=16)makeWilds(id,seed);else makeProvince(id,seed);
 const {canvas,ox,oy}=(id>=16?wildGround(id):provinceGround(id)),image=canvas.transferToImageBitmap();
 postMessage({id,seed,canvas:image,ox,oy},[image])
};
