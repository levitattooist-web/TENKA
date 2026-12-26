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
 #displayGuide{font:14px/1.52 system-ui;color:#c7d5dd}
 #displayGuide .guide-status{font:19px/1.3 var(--r-serif);color:#eed29a;margin:0 0 10px}
 #displayGuide ol{margin:8px 0 12px;padding-left:20px}
 #displayGuide li{padding:3px 0}
 #displayGuide strong{color:#ffeac3;font-weight:500}
 #displayGuide aside{padding:9px 12px;background:#0c1629a8;border-left:2px solid #d4ac6a;margin:14px 0}
 #displayGuide button{min-height:46px}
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
 const leave=doc.exitFullscreen||doc.webkitExitFullscreen;
 const active=()=>!!(doc.fullscreenElement||doc.webkitFullscreenElement);
 const capable=()=>!!(native&&leave)&&(doc.fullscreenEnabled??doc.webkitFullscreenEnabled)!==false;
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
 const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
 const oldResize=resize;
 let width=0,height=0,raf=0,pendingRequest=false,wasFull=active(),leaving=false,explained=false;
 let showGuide=ios,denied=false;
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
   const on=active(),app=standalone();
   // An exit may come from the address bar, tab switch, or OS protection.
   // Preserve game / menu state and never seek another fullscreen grant here.
   if(wasFull&&!on){
     if(!leaving&&!app){
       showGuide=ios;
       if(!explained){
         toast('Fullscreen ended. See Journal → Display for options.');
         explained=true
       }
     }
     leaving=false
   }
   wasFull=on;
   if(full){
     full.hidden=app&&!on;
     full.setAttribute('aria-pressed',String(on));
     full.title=on?'Exit fullscreen':(!capable()||showGuide?'Display options':'Enter fullscreen');
     full.setAttribute('aria-label',full.title)
   }
   const guide=doc.getElementById('displayGuide');
   if(guide&&panelOpen&&panelType==='displayHelp')status(guide);
   measure()
 }
 function status(guide){
   const on=active(),app=standalone(),cta=guide.querySelector('[data-native]');
   guide.querySelector('.guide-status').textContent=on?'Browser fullscreen':app?'Home Screen mode':denied?'Fullscreen request declined':capable()?'Browser view':'Fullscreen unavailable here';
   cta.hidden=!(on||(!app&&capable()));
   cta.textContent=on?'Exit fullscreen':denied?'Try fullscreen again':'Enter fullscreen';
   guide.querySelector('aside').hidden=!(denied||(!capable()&&!app));
   guide.querySelector('.guide-install').hidden=app
 }
 function help(){
   // Opening a normal journal panel must never cancel a turn, placement
   // preview, trade or map session.
   if(!booted||paused||buildMode||state.skirmish||(panelOpen&&!['journal','displayHelp'].includes(panelType))){
     toast('For display options open Journal → Display when travelling.');
     return
   }
   const journal=panelType==='journal';
   const html='<div id="displayGuide"><div role="status" class="guide-status"></div>'+
     '<aside>Open the game directly in a browser tab. A preview frame or browser setting may restrict fullscreen.</aside>'+
     '<p>Browser fullscreen can end after a security prompt or when switching apps. TENKA only requests it when you tap the button.</p>'+
     '<div class="guide-install"><h3>On iPad</h3><p>Launch from the Home Screen to play without Safari’s toolbar or repeated fullscreen requests.</p>'+
     '<ol><li>Open the game link in <strong>Safari</strong>.</li><li>Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>. Look under View More if needed.</li>'+
     '<li>Enable <strong>Open as Web App</strong> if offered, then tap <strong>Add</strong>. Launch the TENKA icon.</li></ol>'+
     '<p><strong>Saves may be separate.</strong> To keep playing an existing save, stay in the same browser or app where you started it. An internet connection is required to open the game.</p></div>'+
     '<div class="frow"><button data-return>'+(journal?'‹ Journal':'Return to game')+'</button><button class="primary" data-native></button></div></div>';
   panel('Display','Field settings',html,'displayHelp');
   const guide=doc.getElementById('displayGuide');
   guide.querySelector('[data-return]').onclick=()=>journal?openJournal(false):closePanel();
   guide.querySelector('[data-native]').onclick=ev=>{ev.currentTarget.blur();toggle(true)};
   status(guide)
 }
 function failure(){
   if(denied)return;
   denied=true;
   leaving=false;
   showGuide=true;
   if(!active()&&panelType!=='displayHelp')help();
   else if(active())toast('Use the browser controls to leave fullscreen.');
   sync()
 }
 async function toggle(confirmed=false){
   // Enter otherwise activates the still-focused button on a later keypress.
   full?.blur();
   if(pendingRequest)return;
   if(!active()&&(!capable()||standalone()||(!confirmed&&showGuide&&!buildMode&&!state.skirmish&&!panelOpen)))return help();
   showGuide=denied=false;
   leaving=active();
   pendingRequest=true;
   try{
     if(leaving)await leave.call(doc);
     else await native.call(root)
   }catch{failure()}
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
 for(let event of ['fullscreenerror','webkitfullscreenerror'])doc.addEventListener(event,failure);
 for(let event of ['resize','orientationchange','pageshow','focus'])window.addEventListener(event,sync);
 window.visualViewport?.addEventListener('resize',measure);
 if(window.ResizeObserver)new ResizeObserver(measure).observe(canvas);
 resize();sync();
 return {toggle,help}
})();
