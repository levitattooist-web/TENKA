/* TENKA • Kiri Hollow. All decorative artwork below is drawn once, at startup.
 * The HUD reads existing controls. It never ticks or writes to the save. */
(()=>{
'use strict';
const get=q=>document.querySelector(q), root=document.documentElement;
const gold='#e6c88e', cream='#fff0c9', ink='#101a2c';
function paint(w,h,draw,scale=3){
 const cv=document.createElement('canvas'); cv.width=w*scale;cv.height=h*scale;
 const c=cv.getContext('2d'); c.scale(scale,scale);c.fillStyle=c.strokeStyle=gold;c.lineJoin='round';c.lineCap='round';draw(c);
 return 'url('+cv.toDataURL()+')';
}
function mark(name,w,h,draw,s){root.style.setProperty('--r-'+name,paint(w,h,draw,s))}
function line(c,path,width=1.45,color=gold){c.lineWidth=width;c.strokeStyle=color;c.stroke(new Path2D(path))}
function shape(c,path,fill=gold){c.fillStyle=fill;c.fill(new Path2D(path))}
function ring(c,x,y,r,width,color=gold){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}}
function blossom(c,petal,heart){
 for(let i=0;i<5;i++){
   c.rotate(Math.PI*2/5);
   shape(c,'M0 -4 Q-14 -13 -12 -22 Q-10 -31 -3 -31 L0 -26 L3 -31 Q10 -31 12 -22 Q14 -13 0 -4Z',petal);
   shape(c,'M0 -5 Q-5 -11 0 -18 Q5 -11 0 -5 M0 -22 l1.3 1.3 -1.3 1.3 -1.3 -1.3Z',heart)
 }
 ring(c,0,0,4,0,petal)
}
mark('mon',86,86,c=>{
 c.translate(43,43);ring(c,0,0,41,1.2);ring(c,0,0,37.5,2.5);
 blossom(c,cream,ink)
});
mark('satchel',24,24,c=>{line(c,'M8 7V4Q12 1 16 4V7 M5 11L3.5 19Q4 22 12 21Q20 22 20.5 19L19 11 M4 7H20V11L14 14H10L4 11Z M10 12H14V16H10Z')});
mark('map',24,24,c=>{line(c,'M2 6 L9 3L15 6L22 3V18L15 21L9 18L2 21Z M9 3V18M15 6V21');line(c,'M5 15l1 -1 M10 12l2 1 M17 10l3 -3 M17 7l3 3',1)});
mark('build',24,24,c=>{line(c,'M4 10L12 3L20 10L23 11H1Z M5 11V20H19V11 M10 20V14H14V20 M2 20H22 M12 1V3 M3 8L1 9 M21 8L23 9')});
mark('book',24,24,c=>{line(c,'M3.5 6Q3 3 7 3H20V18H7Q1 18 4 21H20M3.5 6v14M7 4V18 M10 7h6 M10 10h4')});
mark('full',24,24,c=>line(c,'M9 4H4V9 M15 4H20V9 M9 20H4V15 M15 20H20V15',1.8));
mark('sound',24,24,c=>line(c,'M3 9H7L12 5V19L7 15H3Z M15 8 Q19 12 15 16 M18 5Q25 12 18 19',1.7));
mark('muted',24,24,c=>line(c,'M3 9H7L12 5V19L7 15H3Z M16 9L22 15M16 15L22 9',1.7));
mark('step',24,24,c=>{shape(c,'M2 9L9 12L2 15L5 12Z M6 4L17 12L6 20L12 12Z');line(c,'M14 4L22 12L14 20',1.7,cream)});
mark('block',24,24,c=>{line(c,'M12 2Q8 6 3 6Q4 17 12 22Q20 17 21 6Q16 6 12 2Z');shape(c,'M12 6Q9 9 7 9Q8 14 12 18Z',cream)});
mark('coin',24,24,c=>{ring(c,12,12,9.5,1.7);ring(c,12,12,7.2,0);c.clearRect(9,9,6,6)});
mark('sun',24,24,c=>{ring(c,12,12,5.4,0);c.translate(12,12);for(let i=0;i<12;i++){c.rotate(Math.PI/6);line(c,'M0 -8V-10.5',1.45)}});
mark('moon',24,24,c=>shape(c,'M16 3C0 0 -2 22 12 22Q20 22 22 14C13 20 5 7 16 3 M18 5L19 8L22 9L19 10L18 13L17 10L14 9L17 8Z',cream));
mark('divider',288,12,c=>{
 shape(c,'M0 6 L126 5.4L126 6.6Z M288 6 L162 5.4L162 6.6Z M133 6L136 3L139 6L136 9Z M149 6L152 3L155 6L152 9Z M144 1L149 6L144 11L139 6Z'); 
});
mark('corner',24,24,c=>{line(c,'M1 21V1H21 M4 15V4H15',1);shape(c,'M8 8H13L15 15L8 13Z')});
mark('wave',40,20,c=>{
 for(let y=0;y<=2;y++){
  for(let x=-1;x<=2;x++){let ox=x*40+y%2*20,oy=y*10+10;
   for(let i=1;i<=4;i++){c.beginPath();c.arc(ox,oy,i*5,Math.PI,Math.PI*2);c.fillStyle='#10182c';c.fill();c.strokeStyle='#d0ad68';c.lineWidth=.65;c.stroke()}
  }
 }
},2);
mark('twig',620,292,c=>{
 // A single branch of winter plum, blocked in like a woodcut.
 const bark='#111626',rim='#977d59';
 shape(c,'M624 -7L566 31L485 42L459 48L420 51L398 45L363 50L340 48L314 57L278 51L234 22L194 14L147 15L195 17L230 26L272 54L299 64L333 62L363 57L394 55L427 65L472 58L505 61L544 55L571 55L621 30Z',bark);
 shape(c,'M566 47L518 75L478 105L442 118L409 140L368 139L335 151L310 171L329 153L369 132L405 131L431 110L473 99L513 66L548 40Z M514 73L508 117L489 148L489 184L471 215L484 184L484 144L501 116L505 67Z M341 50L285 82L225 95L196 89L162 100L125 91L87 106L126 93L160 104L197 94L230 99L290 87L329 66Z',bark);
 line(c,'M594 39L545 47L506 56L479 54M545 52L475 102L436 114 M503 117L487 147L487 179M329 61L362 54L394 51M268 89L228 98L196 93',1,rim);
 line(c,'M360 136L320 123L297 129L275 118 M481 99L471 128L429 163L420 184 M485 157L539 132L577 129 M235 96L192 62L165 58L147 42 M303 61L321 18L356 5 M429 55L457 25L460 10 M514 72L578 84L621 81 M513 68L534 21L498 3',3.4,bark);
 let buds=[[458,27,6],[183,64,7],[198,94,8],[216,84,5],[275,118,6],[306,126,8],[288,83,6],[279,57,11],[315,22,9],[324,35,5],[357,51,7],[448,119,9],[468,127,5],[437,158,6],[405,133,6],[489,172,9],[501,149,6],[533,133,9],[564,83,6],[613,83,9],[402,50,11],[421,56,7],[521,61,8],[533,51,5],[147,43,6],[162,102,6],[91,102,4],[357,8,5],[559,38,11],[543,38,5],[622,22,7],[325,147,5],[195,15,8],[393,132,9],[471,210,5],[530,24,5],[135,95,6]];
 buds.forEach(([x,y,r],i)=>{c.save();c.translate(x,y);c.scale(r/32,r/32);c.rotate(i*2.7);blossom(c,['#f7d0b0','#c18978','#e3b299','#bd6950'][i%4],bark);c.restore()});
 for(let i=0;i<30;i++){let x=65+(i*97)%535,y=Math.min(253,78+x*.1+(i*77)%116);c.save();c.translate(x,y);c.rotate(i*.86);shape(c,'M0 -5 Q-6 0 0 5 Q6 0 0 -5Z',i%3?'#cf95818c':'#e4b991c4');c.restore()}
},1.5);
const intro=get('.intro'),cover=get('#introCover');
const isTouch=matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0;
root.classList.toggle('t-touch',isTouch);
const hint=intro.querySelector('p:not(.intro-copy)');
hint.textContent='Follow the stone lanterns up and right from camp to Kiri Hollow. Search the abandoned homes and bring your finds back to the fire.';
intro.querySelector('footer').textContent='Autosaves on this device  ·  Art and sound by Gridwright';
if(isTouch)intro.querySelector('.intro-keys').textContent='Tap the ground to walk. Tap an object to approach and interact.';
get('.seal').textContent=get('.mon').textContent='';
get('.brand').title='TENKA · Beyond the Lantern';
get('.slot:nth-child(2) b').textContent=get('.touch-block b').textContent='';
get('#bagBtn').setAttribute('aria-label','Inventory');
get('#soundBtn').setAttribute('aria-label','Toggle sound');
const full=get('[onclick="fullscreen()"]');
if(full){
 full.setAttribute('aria-label','Fullscreen');
 full.textContent='';
 full.classList.add('r-full');
 if(!document.documentElement.requestFullscreen||!document.fullscreenEnabled)full.hidden=true;
}
function syncClock(){get('.clock').classList.toggle('r-night',get('#clockText').textContent.includes('Night'))}
function syncSound(){const b=get('#soundBtn');const muted=b.textContent==='◌';b.classList.toggle('r-muted',muted);b.setAttribute('aria-pressed',String(!muted))}
function syncCover(){root.classList.toggle('r-intro',!cover.classList.contains('hidden'))}
function syncPanel(){
 const p=get('#panel'),id=get('#panelKicker').textContent;
 root.classList.toggle('r-open',p.classList.contains('open'));
 if(syncPanel.last!==id)get('#panelBody').scrollTop=0;
 syncPanel.last=id;
}
function watch(el,fn,options={childList:true}){fn();new MutationObserver(fn).observe(get(el),options)}
watch('#introCover',syncCover,{attributes:true,attributeFilter:['class']});
watch('#clockText',syncClock);watch('#soundBtn',syncSound);
watch('#panel',syncPanel,{attributes:true,attributeFilter:['class']});
watch('#panelKicker',syncPanel);
const style=document.createElement('style');
style.textContent=`
:root{
 --r-serif:Georgia,"Times New Roman",serif;
 --r-brass:#e4c48b;--r-faint:#baa07180;--r-gold:#f1d69f;--r-cream:#f7e8cc;
 --r-bg:linear-gradient(125deg,#1c2a43f5,#111c31eb 64%,#141d33eb);
 --r-shadow:0 4px 14px #07102242;
 --r-l:max(19px,env(safe-area-inset-left));--r-r:max(19px,env(safe-area-inset-right));--r-t:max(16px,env(safe-area-inset-top));--r-b:max(19px,env(safe-area-inset-bottom));
}
body{color:var(--r-cream);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-text-size-adjust:100%;font-variant-numeric:tabular-nums}
button,button.small,button.wide{border:1px solid #a4916c88;color:var(--r-cream);background:linear-gradient(154deg,#263857,#1a2a44);border-radius:3px;padding:10px 14px;min-height:40px;font-weight:500;box-shadow:inset 0 1px 0 #acbfdf16}
button.primary,.intro button.primary{background:linear-gradient(155deg,#f7dc9c,#d3a964 90%);border-color:#f4d69d;color:#151e2f;text-shadow:0 1px 0 #fff4;box-shadow:inset 0 0 0 2px #dbb373,inset 0 0 0 3px #6e522e99;letter-spacing:.025em}
button:hover:not(:disabled){background-color:#334766;background-image:linear-gradient(140deg,#344968,#26374c);border-color:#ead097;box-shadow:0 1px 12px #d9aa5f20,inset 0 1px 0 #b8d0ef20}
button.primary:hover:not(:disabled){background:linear-gradient(125deg,#fff0bd,#e3be7e);color:#192339;box-shadow:inset 0 0 0 2px #d5b376,inset 0 0 0 3px #a3814c,0 0 18px #f9d58b33}
button:active:not(:disabled){transform:translateY(1px);filter:brightness(1.2)}
button:disabled{opacity:.48}
button:focus-visible{outline:2px solid #f4d99f;outline-offset:3px}
button.danger{color:#ffa797;border-color:#c97460}
button[hidden]{display:none!important}
/* The title screen shares the live scene, with a margin of dark paper for the title. */
.r-open .mini{visibility:hidden}.r-intro :is(#hud,.mini,.area,.tools,.controls,.hotbar,.toast-stack){display:none}
.r-intro #game{transform:translateX(14%) scale(1.12);transform-origin:50% 50%;pointer-events:none}
.modal-cover{backdrop-filter:none;-webkit-backdrop-filter:none;place-items:center start;overflow:auto;isolation:isolate;background:linear-gradient(90deg,#0a1223 0%,#0d172afc 14%,#0e192df2 27%,#111d33c0 40%,#08122308 62%),linear-gradient(0deg,#060e1feb,#07122530 24%,transparent 75%,#0b1427a8)}
.modal-cover:before,.modal-cover:after{content:"";position:absolute;z-index:-1;pointer-events:none}
.modal-cover:before{bottom:0;left:0;width:75%;height:29%;background:var(--r-wave) 0 0 / 40px 20px;opacity:.16;mask-image:radial-gradient(ellipse at 0 100%,black,transparent 71%);-webkit-mask-image:radial-gradient(ellipse at 0 100%,black,transparent 71%)}
.modal-cover:after{top:0;right:0;width:min(52vw,900px);height:47%;background:var(--r-twig) right top/100% auto no-repeat}
.intro{margin-left:clamp(38px,7vw,140px);max-width:unset;width:min(35vw,465px);padding:30px 0;box-shadow:none;background:none;border:none;text-align:left;text-shadow:0 2px 6px #01050e78}
.intro .seal,.brand .mon{display:block;border:none;padding:0;box-shadow:none;background:var(--r-mon) center/contain no-repeat}
.intro .seal{width:clamp(60px,6.8vw,90px);height:clamp(60px,6.8vw,90px);filter:drop-shadow(0 4px 14px #d3954226)}
.intro h1{font:500 clamp(63px,6.8vw,98px)/1.04 var(--r-serif);letter-spacing:.12em;color:#ffedc7;margin:22px 0 10px -3px;-webkit-font-smoothing:antialiased}
.intro h2{margin:0;color:var(--r-brass);font:500 clamp(12px,1.25vw,16px)/1.35 var(--r-serif);letter-spacing:.29em;text-transform:uppercase}
.intro h2:after{content:"";display:block;width:min(88%,340px);height:12px;background:var(--r-divider) center/100% 100% no-repeat;margin:27px 0 26px}
.intro .intro-copy{font:italic clamp(19px,1.62vw,25px)/1.4 var(--r-serif);color:#ffeac0;margin:0 0 14px;max-width:18em;text-wrap:balance}
.intro p:not(.intro-copy){font-size:clamp(14px,1.1vw,16px);line-height:1.65;color:#e0dfd8;margin:0;max-width:29em;text-wrap:pretty}
.intro .intro-keys{gap:13px;color:#cdd1d9;font-size:13px;margin:22px 0 13px;line-height:1.6}
.intro button.primary{padding:14px 22px;min-height:52px;font:600 19px var(--r-serif);width:min(100%,355px);text-align:center;border-radius:2px;letter-spacing:.04em;position:relative}
.intro button.primary:before,.intro button.primary:after{content:"";display:block;position:absolute;top:calc(50% - 3px);left:24px;width:6px;height:6px;transform:rotate(45deg);background:#4e3927}
.intro button.primary:after{left:auto;right:24px}
.intro footer{font-size:11px;letter-spacing:.01em;color:#b4bcc6;margin-top:15px;line-height:1.5}
.key{border:1px solid #d4b67e60;border-radius:3px;min-width:19px;height:18px;background:#17253bdd;color:var(--r-gold);font-size:10px;letter-spacing:.025em}
#hud{top:var(--r-t);left:var(--r-l);right:var(--r-r)}
.hud-group,.hud-right{align-items:center}
.hud-group{background:var(--r-bg);border:1px solid var(--r-faint);border-radius:3px;box-shadow:var(--r-shadow);gap:0;padding:8px 14px 8px 9px}
.hud-card{box-shadow:none;border:0;border-radius:0;padding:0;background:none;pointer-events:none}
.brand>div+div{display:none}.brand .mon{width:45px;height:45px;margin-right:12px}
.vitals{width:152px}
.bar-label{font-size:10px;line-height:1.15;font-weight:550;letter-spacing:.08em;color:#f5e7cb;margin-bottom:3px}
.bar-label span+span{letter-spacing:.05em;color:#fbedd1}
.meter{height:6px;border-radius:0;background:#060e1b;border:0;margin-bottom:6px;box-shadow:0 1px 0 #e6c88e21;transform:skewX(-18deg)}
.fill{background:linear-gradient(90deg,#bb534a,#f3936c);box-shadow:inset 0 1px #ffd69b5e}
.fill.stamina{background:linear-gradient(90deg,#3a8d7b,#9edcb4)}
.resources{border-left:1px solid #dac18e44;min-width:auto;padding-left:15px;margin-left:17px;gap:14px}
.stat{gap:3px}
.stat small{font-weight:500;font-size:10px;color:#ddd5bf}
.stat b{font:500 18px/1.22 var(--r-serif);color:var(--r-gold)}
.stat small:before,.clock:before,.hud-right button:before,.tools button:before,.slot:nth-child(3) b:before{
 content:"";display:inline-block;width:20px;height:20px;margin-right:7px;background:var(--r-satchel) center/contain no-repeat;vertical-align:middle}
.stat small:before{width:14px;height:14px;margin-right:4px}
.stat:first-child small:before{background-image:var(--r-coin)}
.hud-right{gap:6px}.clock{padding:0 9px 0 40px;position:relative;text-shadow:0 1px 4px #010616,0 1px 8px #071122;color:var(--r-cream)}
.clock:before{background-image:var(--r-sun);position:absolute;top:calc(50% - 13px);left:3px;width:26px;height:26px;filter:drop-shadow(0 1px 4px #000a)}
.clock.r-night:before{background-image:var(--r-moon)}
.clock b{font:500 17px/1.35 var(--r-serif);color:#ffedc6}
.clock small{font-size:12px;color:#e1e2df;line-height:1.6}
.hud-right button,.tools button{font-size:14px;min-height:44px;background:var(--r-bg);border-color:var(--r-faint);display:flex;align-items:center;justify-content:center;box-shadow:var(--r-shadow);padding:9px 12px}
.hud-right button:not(#bagBtn){min-width:44px;padding:9px;font-size:0}
.hud-right button:not(#bagBtn):before{margin:0}
#soundBtn:before{background-image:var(--r-sound)}#soundBtn.r-muted:before{background-image:var(--r-muted)}
.hud-right button.r-full:before{background-image:var(--r-full)}
.tools{right:var(--r-r);bottom:var(--r-b);gap:5px}
.tools button small{margin-left:7px;font-size:10px;color:#dec288}
.tools button:first-child:before{background-image:var(--r-map)}
#buildBtn:before{background-image:var(--r-build)}
.tools button:last-child:before{background-image:var(--r-book)}
.mini,.mini:hover:not(:disabled){width:112px;height:112px;top:calc(var(--r-t) + 58px);right:var(--r-r);border:1px solid #bda16f99;padding:6px;background:#0b1829de;box-shadow:0 1px 10px #0004,inset 0 0 0 3px #111c2e,inset 0 0 0 4px #bda16f52}
.mini canvas{display:block;width:100%;height:100%}
.mini:before,.mini:after,#panel:before,#panel:after{position:absolute;content:"";width:20px;height:20px;top:-1px;left:-1px;background:var(--r-corner) center/contain no-repeat;pointer-events:none;z-index:2}
.mini:after,#panel:after{top:auto;left:auto;bottom:-1px;right:-1px;transform:rotate(180deg)}
.area{top:calc(var(--r-t) + 80px);left:calc(var(--r-l) + 5px);width:min(33%,360px);text-shadow:0 2px 4px #030712,0 3px 14px #071120}
.area:before{content:"";position:absolute;inset:-14px -36px -12px -40px;z-index:-1;background:radial-gradient(ellipse at 0 25%,#0a1226a0,transparent 72%)}
.area{isolation:isolate}
.area h2{font:500 26px/1.18 var(--r-serif);color:#fff1cd;letter-spacing:.025em;text-shadow:inherit}
.area p{font:italic 15px/1.28 var(--r-serif);color:#e7deca;margin:4px 0}
.objective{position:relative;display:inline-block;margin:7px 0 0 -5px;max-width:100%;font-size:13px;line-height:1.45;padding:7px 17px 7px 21px;border:none;color:#f3e8d2;background:linear-gradient(90deg,#101d31dc,#0b192b99 80%,transparent)}
.objective:before{content:"";position:absolute;left:7px;top:13px;background:#e5bb6e;width:6px;height:6px;transform:rotate(45deg)}
.toast-stack{top:20%;width:max-content;max-width:46vw;z-index:2}
.toast{border:0;border-radius:0;color:#ffe5b0;box-shadow:none;background:linear-gradient(90deg,transparent,#0d192df2 13%,#0d192df2 87%,transparent);padding:9px 36px;line-height:1.35;font-size:14px}
.toast.bad{color:#ffb09d}
.controls{left:var(--r-l);bottom:var(--r-b);gap:9px}
.legend{font-size:11px;line-height:1.85;letter-spacing:.015em;color:#e1e4dc;border:0;background:linear-gradient(90deg,#0d192db8,transparent);box-shadow:none;opacity:.94;padding:4px 4px 4px 7px}
.prompt{min-height:44px;border:1px solid #c2a66fbc;min-width:140px;max-width:30vw;font-size:15px;font-family:var(--r-serif);padding:10px 16px;background:var(--r-bg);color:var(--r-cream);display:flex;align-items:center;justify-content:center}
.prompt .key{height:21px;min-width:21px;margin-right:9px}
.hotbar{gap:5px;bottom:var(--r-b)}
.slot{height:60px;min-width:72px;padding:5px 11px;border:1px solid var(--r-faint);background:var(--r-bg);color:var(--r-cream);box-shadow:var(--r-shadow);justify-content:center;touch-action:none}
.slot.active{border-color:#d6b271;box-shadow:inset 0 0 0 2px #142031,inset 0 0 0 3px #a9894f73,0 3px 13px #09101e5e;background:linear-gradient(145deg,#2d3a51,#16243b)}
.slot .key{height:18px;min-width:18px;top:-7px;left:6px;font-size:9px;color:#f6dc9e;letter-spacing:.03em;background:#132038}
.slot b{height:30px;display:flex;align-items:center;justify-content:center;font:500 18px/1 var(--r-serif)}
.slot span:last-child{font-size:11px;font-weight:500;line-height:1.28}
.slot img{display:block;width:29px;height:29px}.slot:nth-child(2) b,.touch-block b{width:23px;background:var(--r-step) center/contain no-repeat}
.touch-block b{background-image:var(--r-block)}
.slot:nth-child(3) b:before{width:24px;height:24px;margin-right:2px;background-image:url("${itemIcon('herb')}");image-rendering:pixelated}
#buildBanner{top:calc(var(--r-t) + 77px);width:max-content;max-width:60vw;background:#111f33fb;color:#f1e6cd;line-height:1.5;border-radius:2px;box-shadow:var(--r-shadow)}
#buildBanner button{min-height:39px}
#panel{top:calc(var(--r-t) + 63px);right:var(--r-r);bottom:calc(var(--r-b) + 66px);width:min(430px,44vw);background:linear-gradient(135deg,#182944fb,#101c31fc 75%,#0e192dfb);border:1px solid #ae9063;border-radius:3px;box-shadow:0 15px 55px #050c18a1,inset 0 0 0 3px #101c31,inset 0 0 0 4px #ae906342}
#panelHead{position:relative;isolation:isolate;align-items:center;gap:12px;padding:17px 17px 16px 21px;border-color:#d2b77559;background:linear-gradient(135deg,#243958,#18263e);flex-shrink:0}
#panelHead:before{content:"";position:absolute;z-index:-1;inset:0;background:var(--r-wave) left top/40px 20px;opacity:.18;mask-image:linear-gradient(90deg,transparent 22%,#000);-webkit-mask-image:linear-gradient(90deg,transparent 22%,#000)}
#panelHead small{letter-spacing:.16em;font-size:10px;color:#d2b579;font-weight:600}
#panelHead h2{font:500 25px/1.2 var(--r-serif);letter-spacing:.015em;color:#ffedc6;margin:4px 0 0}
#panelHead button{background:#101c2c91;width:41px;height:41px;flex-shrink:0;padding:0;font:500 25px/1 var(--r-serif);color:#e5ca91}
#panelBody{padding:18px 19px 22px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#94764e #142039}
#panelBody .panel-lead{font:italic 18px/1.4 var(--r-serif);color:#f1e2be}
#panelBody .section{font:500 19px/1.3 var(--r-serif);padding-top:13px;margin:18px 0 8px;color:#efd5a0;border-color:#d7b46846}
#panelBody .note{font-size:13px;line-height:1.56;color:#c1cbd4}
#panelBody .item,#panelBody .feature{border:1px solid #8199b13d;border-radius:2px;background:linear-gradient(130deg,#263a5661,#2034525e);padding:12px;margin:7px 0}
#panelBody .item{border-left:2px solid var(--rarity,#747f91);grid-template-columns:42px 1fr auto;padding:10px;row-gap:5px}
.item.uncommon{--rarity:#86cba8}.item.rare{--rarity:#86bbea}.item.epic{--rarity:#c3a3f1}.item.legendary{--rarity:#f4ca74}
.item-art{width:41px;height:41px;background:#101c31b0;border-color:#b49b6a66;border-radius:2px}
.item b{color:#fcf0d9;line-height:1.4;font-size:14px;font-weight:600}
.item small{font-size:12px;line-height:1.4;color:#bdc9d3}
.item .rarity{font-size:9px;color:var(--rarity,#aab9c7);letter-spacing:.12em}
.item .lore{font:italic 14px/1.38 var(--r-serif);color:#d4cab5}
.item button{padding:8px 11px;min-width:56px;font-size:13px}
.feature h3{font:500 18px/1.3 var(--r-serif);color:#fae6bf}
.feature p{font-size:13px;line-height:1.5;color:#c9d1d6}
.feature small{font-size:12px;line-height:1.5;color:#dbbc80}
.chip{border-radius:2px;border-color:#64768c;background:#152139;font-size:11px}
.banner{font-size:13px;line-height:1.6;color:#e9d6ae;border-radius:1px;border:0;border-left:2px solid #c2a364;background:#b5975414;padding:9px 13px}
.t-touch .legend,.t-touch .slot .key,.t-touch .prompt .key,.t-touch .tools small{display:none}
.t-touch .touch-block{display:flex!important}
.t-touch .hotbar .slot{min-width:74px;height:66px}
.t-touch .slot span:last-child{font-size:12px}
.t-touch .prompt{font:500 17px/1.3 var(--r-serif);padding:11px 14px;min-height:50px}
.t-touch .prompt:before{content:"";width:7px;height:7px;background:var(--r-brass);transform:rotate(45deg);margin-right:11px}
.t-touch #panel button,.t-touch .tools button,.t-touch #buildBanner button,.t-touch .hud-right button{min-height:46px;min-width:46px}
.t-touch button:hover:not(:active):not(:disabled):not(.primary):not(.mini){background:var(--r-bg);box-shadow:var(--r-shadow)}
.t-touch #panelHead button{width:46px}
.t-touch .tools button{padding:9px 11px}
.t-touch .tools button:before{width:19px;height:19px}
.t-touch button:active:not(:disabled){background-color:#a38351}
@media(max-width:1160px){
 .tools button small{display:none}.tools button{padding-inline:10px}
 .area{width:30%}.area h2{font-size:23px}.area p{font-size:14px}
 .intro{margin-left:5vw;width:min(38vw,445px)}
 .intro .intro-keys{font-size:12px;gap:8px}
 .slot{min-width:63px}
 #panel{width:min(416px,46vw)}
}
@media(max-width:965px){
 :root{--r-l:max(11px,env(safe-area-inset-left));--r-r:max(11px,env(safe-area-inset-right));--r-t:max(11px,env(safe-area-inset-top));--r-b:max(13px,env(safe-area-inset-bottom))}
 .brand .mon{width:34px;height:34px;margin-right:9px}.vitals{width:127px}.resources{gap:10px;padding-left:10px;margin-left:11px}.stat b{font-size:16px}
 .hud-right button{padding:8px}.clock{padding-left:30px;margin-right:0}.clock b{font-size:15px}.clock small{font-size:11px}.clock:before{width:21px;height:21px}
 .mini,.mini:hover:not(:disabled){width:99px;height:99px}
 .tools button{flex-direction:column;gap:3px;font-size:12px;padding:7px 8px;min-width:58px;min-height:50px}
 .tools button:before{margin:0}
 .t-touch .hotbar .slot,.hotbar .slot{min-width:59px;padding:5px 9px;height:60px}
 .hotbar .slot span:last-child{font-size:11px}
 .legend{display:none}.area{width:39%}.area h2{font-size:21px}
 #panel{width:min(416px,49vw)}
}
@media(max-width:780px),(max-height:660px){
 .intro{padding:16px 0;width:41vw;margin-left:4vw}
 .intro h1{font-size:clamp(42px,7vw,63px);margin:9px 0 6px -2px}
 .intro .seal{width:47px;height:47px}
 .intro h2{font-size:12px}.intro h2:after{margin:12px 0}
 .intro .intro-copy{font-size:18px;margin-bottom:9px}.intro p:not(.intro-copy){font-size:13px;line-height:1.5}
 .intro button.primary{margin-top:5px;padding:10px;min-height:45px;font-size:17px}.intro .intro-keys{margin:13px 0 9px;font-size:12px;gap:5px}
 .intro footer{font-size:10px;margin-top:11px}
}
@media(max-width:1100px) and (orientation:portrait){
 .r-intro #game{transform:translateY(-7%) scale(1.02)}
 .modal-cover{place-items:stretch center;background:linear-gradient(0deg,#0a1325 0%,#0e1a2dfc 31%,#0e192cff 33%,transparent 54%,transparent 63%,#091226b0 81%,#0b1429 100%)}
 .modal-cover:after{width:52vw;opacity:.8}
 .intro{margin:0;padding:0 0 max(32px,env(safe-area-inset-bottom));width:min(84%,510px);display:flex;flex-direction:column;align-items:center;text-align:center}
 .intro h1{font-size:clamp(49px,10.2vw,79px);margin:10px 0 3px .12em}
 .intro h2{font-size:clamp(11px,2.2vw,15px)}
 .intro h2:after{display:none}
 .intro .seal{margin-top:max(4vh,env(safe-area-inset-top));width:clamp(42px,9vw,64px);height:clamp(42px,9vw,64px)}
 .intro .intro-copy{margin-top:auto;margin-bottom:13px;font-size:clamp(17px,3.7vw,23px)}
 .intro p:not(.intro-copy){font-size:clamp(13px,2vw,16px);line-height:1.52;text-wrap:balance}
 .intro .intro-keys{justify-content:center;font-size:clamp(12px,2vw,14px);max-width:88%;margin:13px auto 9px;text-wrap:balance}
 .intro button.primary{margin-top:10px}
 .intro footer{font-size:10px;margin-top:14px}
}
@media(max-width:745px){
 .brand,.clock,.stat small:before,.tools small{display:none}
 #hud{flex-wrap:nowrap;gap:4px}.hud-group{flex:0 0 auto;padding:6px 8px}.hud-right{gap:4px}
 .vitals{width:105px}.bar-label{font-size:9px}.resources{padding:0 0 0 8px;margin-left:8px;gap:8px}.stat small{font-size:9px}.stat b{font-size:14px}
 .hud-right button,.t-touch .hud-right button{min-width:41px;min-height:43px;font-size:0;padding:6px}.hud-right button:not(#bagBtn){min-width:41px}.hud-right button:before{margin:0;width:22px;height:22px}.hud-right #bagBtn{font-size:0}
 .mini,.mini:hover:not(:disabled){width:78px;height:78px;top:calc(var(--r-t) + 57px)}
 .area{left:var(--r-l);top:calc(var(--r-t) + 67px);width:min(62%,270px)}.area h2{font-size:20px}.area p{font-size:13px}.objective{font-size:11px;line-height:1.4;margin-top:4px}
 .toast-stack{top:27%;max-width:85vw}.toast{font-size:12px;padding:8px 28px}
 .tools{right:var(--r-r);bottom:var(--r-b);flex-direction:column;gap:4px}
 .tools button,.t-touch .tools button{min-width:55px;padding:5px;font-size:10px;min-height:47px}
 .hotbar{bottom:var(--r-b);left:var(--r-l);transform:none;gap:4px}
 .t-touch .hotbar .slot,.hotbar .slot{min-width:51px;padding:5px 7px;height:57px}
 .t-touch .hotbar .slot span:last-child,.hotbar .slot span:last-child{font-size:10px;max-width:90px;overflow:hidden;text-overflow:ellipsis}
 .slot:nth-child(3) b:before{width:21px;height:21px}
 .controls{left:var(--r-l);bottom:calc(var(--r-b) + 69px)}.t-touch .prompt,.prompt{max-width:68vw;min-height:44px;min-width:0;font-size:15px}
 #panel{left:auto;right:var(--r-r);width:calc(100vw - var(--r-l) - var(--r-r));max-width:440px;bottom:var(--r-b);top:calc(var(--r-t) + 64px)}
 #panelHead{padding:13px 14px}#panelHead h2{font-size:22px}#panelBody{padding:12px 13px 16px}
 #panelBody .item{grid-template-columns:35px 1fr auto;gap:8px;padding:8px}
 .item-art{width:34px;height:36px}.item b{font-size:13px}
 #buildBanner{max-width:92vw;font-size:12px;top:calc(var(--r-t) + 64px)}
}
@media(max-width:389px){
 :root{--r-l:5px;--r-r:5px}
 .vitals{width:88px}.vitals .bar-label{font-size:8px;letter-spacing:0}.resources{gap:4px;padding-left:5px;margin-left:5px}.stat b{font-size:13px}
 .hud-group{padding:6px}.hud-right{gap:3px}.hud-right button,.t-touch .hud-right button,.hud-right button:not(#bagBtn){min-width:37px}
 .hotbar .slot span:last-child,.t-touch .hotbar .slot span:last-child{max-width:64px}.hotbar{gap:3px}.t-touch .hotbar .slot,.hotbar .slot{min-width:48px;padding:4px}
 .tools button,.t-touch .tools button{min-width:48px}
}
@media(max-height:490px) and (orientation:landscape){
 .intro{width:44vw;margin-left:4vw;padding:10px 0}
 .intro .seal,.intro .intro-copy,.intro h2:after,.area p,.legend,.mini,.clock,.brand{display:none}
 .intro h1{font-size:43px;line-height:1.1;margin:4px 0}
 .intro h2{font-size:10px;margin-bottom:12px}
 .intro p:not(.intro-copy){font-size:12px}.intro .intro-keys{margin:9px 0}.intro footer{margin-top:6px}
 .tools{flex-direction:row}
 .hotbar,.t-touch .hotbar{left:var(--r-l);transform:none}
 .controls{bottom:calc(var(--r-b) + 68px)}
 .area{top:calc(var(--r-t) + 67px);width:33vw}.area h2{font-size:17px}.objective{font-size:11px}
 .toast-stack{top:21%}
 #panel{top:8px;bottom:8px;width:min(396px,55vw)}
}
@media(max-height:735px) and (orientation:portrait){
 .intro{padding-bottom:max(14px,env(safe-area-inset-bottom))}
 .intro .intro-copy{display:none}.intro p:not(.intro-copy){margin-top:auto;font-size:12px}.intro .intro-keys{margin-top:9px;font-size:11px}
}
@media(prefers-reduced-motion:reduce){button,.fill,.toast{transition:none;animation:none}}
`;
document.head.append(style);
})();
