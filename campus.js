(() => {
 const buttons = [...document.querySelectorAll('.event-grid button')];
 const slides = buttons.map(b => ({src:b.dataset.full,alt:b.querySelector('img').alt}));
 slides.push({src:'images/campus-7.webp',alt:'Festival fashion showcase'});
 const modal = document.querySelector('#photos');
 const pic = modal.querySelector('img');
 const [close,previous,next] = modal.querySelectorAll('button');
 let current=0, start;
 function show(n) {
   current=(n+slides.length)%slides.length;
   Object.assign(pic,slides[current]);
   modal.querySelector('span').textContent=(current+1)+' / '+slides.length;
   modal.querySelector('p').textContent=slides[current].alt;
 }
 buttons.forEach((b,i)=> b.onclick=()=>{show(i);modal.showModal()});
 close.onclick=()=>modal.close();
 previous.onclick=()=>show(current-1);
 next.onclick=()=>show(current+1);
 modal.onclick=e=>{if(e.target===modal)modal.close()};
 modal.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();show(current+(e.key==='ArrowLeft'?-1:1));
   }
 };
 pic.ontouchstart=e=>start=e.touches[0];
 pic.ontouchend=e=>{
   if(!start)return;
   const end=e.changedTouches[0],dx=end.clientX-start.clientX;
   if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(end.clientY-start.clientY))show(current+(dx<0?1:-1));
   start=null;
 };
})();

(() => {
 const viewport=document.querySelector('.logo-window');
 const belt=viewport.firstElementChild, list=belt.firstElementChild;
 const toggle=document.querySelector('.accreditation button');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const repeat=list.cloneNode(true);
 repeat.setAttribute('aria-hidden','true');
 belt.append(repeat);
 let paused=motion.matches, hovering=false, touching=false, last=0, pos=0, resume=0, visible=false, frame;
 function tick(t){
   const width=list.offsetWidth;
   if(!hovering && !touching && !viewport.matches(":focus-visible") && t>resume && width){
     if(Math.abs(viewport.scrollLeft-pos)>1) pos=viewport.scrollLeft;
     pos=(pos+Math.min(50,t-last)*0.038)%width;
     viewport.scrollLeft=pos;
   }
   last=t;
   frame=requestAnimationFrame(tick);
 }
 function refresh(){
   cancelAnimationFrame(frame);
   if(visible&&!paused){last=performance.now();frame=requestAnimationFrame(tick)}
   toggle.setAttribute('aria-label',(paused?'Play':'Pause')+' logo scrolling');
   toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="'+(paused?'M6 3L21 12L6 21Z':'M5 4h5v16H5ZM14 4h5v16h-5Z')+'"/></svg>';
 }
 toggle.hidden=false;
 toggle.onclick=()=>{paused=!paused;resume=0;refresh()};
 viewport.onpointerenter=e=>{hovering=e.pointerType==='mouse'};
 viewport.onpointerleave=()=>{hovering=false};
 viewport.ontouchstart=()=>{touching=true};
 viewport.ontouchend=viewport.ontouchcancel=()=>{touching=false;resume=performance.now()+3500};
 motion.onchange=()=>{paused=motion.matches;refresh()};
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()}).observe(viewport);
 refresh();
})();
