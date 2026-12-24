/* Adjust native viewport, never scale the pointer plane independently. */
(()=>{
 const zooms=[.76,1,1.28,1.5],views=[1,1];
 const el=document.createElement('div');el.id='lens';
 el.innerHTML='<button aria-label="Zoom out" title="Zoom out (−)">−</button><button aria-label="Zoom in" title="Zoom in (+)">+</button>';
 document.body.appendChild(el);
 const css=document.createElement('style');
 css.textContent='#lens{position:absolute;right:var(--r-r);top:calc(var(--r-t) + 175px);display:flex;z-index:7;gap:4px}#lens button{background:var(--r-bg);font:21px Georgia;color:#f4d497;width:48px;height:41px;border:1px solid #bda16f88;padding:0}#lens button:active{background:#70572d}.r-open #lens,.r-intro #lens{display:none}@media(max-width:1100px){#lens{top:calc(var(--r-t) + 162px)}#lens button{width:43px}}@media(max-width:745px){#lens{top:calc(var(--r-t) + 142px)}#lens button{width:39px;height:39px}}@media(max-height:490px) and (orientation:landscape){#lens{top:calc(var(--r-t) + 51px)}}';
 document.head.appendChild(css);
 function step(delta){
  if(paused||panelOpen)return;
  const k=+!!state.room;
  views[k]=clamp(views[k]+delta,k?1:0,3);
  window.inMagnify=zooms[views[1]];window.outMagnify=zooms[views[0]];
  resize();if(k)locateRoomCamera();
  el.firstChild.disabled=views[k]===(k?1:0);el.lastChild.disabled=views[k]===3;
 }
 const oldResize=resize;
 resize=()=>{oldResize();let k=+!!state.room;el.firstChild.disabled=views[k]===(k?1:0);el.lastChild.disabled=views[k]===3;};
 el.firstChild.onclick=()=>step(-1);el.lastChild.onclick=()=>step(1);
 window.addEventListener('keydown',e=>{if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&['+','=','-'].includes(e.key))step(e.key==='-'?-1:1)});
 resize();
})();
