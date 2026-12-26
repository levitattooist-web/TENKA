/* Size the drawing buffer to the real canvas. The document controls native
   fullscreen, never assume a request succeeded or re-enter on a timer. */
const FieldView=(()=>{
 const zooms=[.76,1,1.28,1.5],views=[1,1];
 const el=document.createElement('div');el.id='lens';
 el.innerHTML='<button aria-label="Zoom out" title="Zoom out (−)">−</button><button aria-label="Zoom in" title="Zoom in (+)">+</button>';
 document.body.appendChild(el);
 const css=document.createElement('style');
 css.textContent=`
 html,body{overscroll-behavior:none}
 body{position:fixed;inset:0;height:100%;height:100dvh}
 #game{-webkit-touch-callout:none;user-select:none}
 .hud-right button.r-full[aria-pressed=true]{border-color:var(--r-gold)}
 .hud-right button.r-full[hidden]{display:none!important}
 #lens{position:absolute;right:var(--r-r);top:calc(var(--r-t) + 175px);display:flex;z-index:7;gap:4px}
 #lens button{background:var(--r-bg);font:21px Georgia;color:#f4d497;width:48px;height:41px;border:1px solid #bda16f88;padding:0}
 #lens button:active{background:#70572d}.r-open #lens,.r-intro #lens{display:none}
 @media(max-width:1100px){#lens{top:calc(var(--r-t) + 162px)}#lens button{width:43px}}
 @media(max-width:745px){#lens{top:calc(var(--r-t) + 142px)}#lens button{width:39px;height:39px}}
 @media(max-height:490px) and (orientation:landscape){#lens{top:calc(var(--r-t) + 51px)}}
 #fieldChoice{position:fixed;z-index:30;width:min(228px,94vw);padding:6px;background:var(--r-bg);box-shadow:0 8px 24px #07112277;border:1px solid var(--r-faint);border-radius:5px;touch-action:manipulation}
 #fieldChoice button{display:block;width:100%;min-height:44px;text-align:left;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
 #fieldChoice button+button{margin-top:5px}
 #fieldChoice button[hidden]{display:none}
 #fieldChoice button:last-child{padding:4px;color:var(--r-brass);font-size:13px;min-height:38px;background:transparent;border-color:transparent;text-align:center}
 `;
 document.head.appendChild(css);
 const doc=document,root=doc.documentElement,full=doc.querySelector('.r-full');
 const native=root.requestFullscreen||root.webkitRequestFullscreen;
 const active=()=>doc.fullscreenElement||doc.webkitFullscreenElement;
 const oldResize=resize;
 let width=0,height=0,raf=0,pendingRequest=false;
 resize=()=>{
   if(!canvas.clientWidth||!canvas.clientHeight)return;
   oldResize();width=canvas.clientWidth;height=canvas.clientHeight;
   let k=+!!state.room;
   if(k&&homes[state.room])locateRoomCamera();
   el.firstChild.disabled=views[k]===(k?1:0);el.lastChild.disabled=views[k]===3
 };
 // Browsers can signal fullscreen before the address bar, screen rotation
 // and visual viewport settle. Only reset canvas buffers on a real resize.
 function measure(){
   if(raf)return;
   raf=requestAnimationFrame(()=>{
    raf=0;
    if(canvas.clientWidth!==width||canvas.clientHeight!==height)resize()
   })
 }
 function sync(){
   if(full){
     full.hidden=!native||(doc.fullscreenEnabled??doc.webkitFullscreenEnabled)===false;
     full.setAttribute('aria-pressed',String(!!active()));
     full.title=active()?'Exit fullscreen':'Enter fullscreen'
   }
   measure()
 }
 async function toggle(){
   // Enter otherwise activates the still-focused button on a later keypress.
   full?.blur();
   if(pendingRequest)return;
   if(!native){toast('For full screen on iPad, use Share → Add to Home Screen.');return}
   pendingRequest=true;
   try{
     if(active())await (doc.exitFullscreen||doc.webkitExitFullscreen).call(doc);
     else await native.call(root)
   }catch{toast('Fullscreen is unavailable here. Try opening the game in its own tab.')}
   finally{pendingRequest=false;sync()}
 }
 function step(delta){
  if(paused||panelOpen)return;
  const k=+!!state.room;
  views[k]=clamp(views[k]+delta,k?1:0,3);
  window.inMagnify=zooms[views[1]];window.outMagnify=zooms[views[0]];
  resize()
 }
 el.firstChild.onclick=e=>{e.currentTarget.blur();step(-1)};
 el.lastChild.onclick=e=>{e.currentTarget.blur();step(1)};
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  if(['+','=','-'].includes(e.key))step(e.key==='-'?-1:1)
 });
 for(let event of ['fullscreenchange','webkitfullscreenchange','visibilitychange'])doc.addEventListener(event,sync);
 for(let event of ['resize','orientationchange','pageshow','focus'])window.addEventListener(event,sync);
 window.visualViewport?.addEventListener('resize',measure);
 if(window.ResizeObserver)new ResizeObserver(measure).observe(canvas);
 resize();sync();
 return {toggle}
})();
