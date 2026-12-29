(()=>{
const $=selector=>document.querySelector(selector);
const all=selector=>[...document.querySelectorAll(selector)];
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const photos=[
 ["students","Student life","International students together on campus"],
 ["music","Music on campus","Friends playing guitar on the lawn"],
 ["library","University library","Students studying in the library"],
 ["lab","Computer lab","Students working together in a computer lab"]
];
function gallery(root, data, hero=false){
 const stage=root.querySelector(".slides"),nav=root.querySelector(".dots");
 let index=0, timer, paused=reduced.matches, start;
 const frames=data.map(([file,caption,description],i)=>{
   const frame=document.createElement("div");
   const image=new Image();
   image.alt=description||caption;
   image.loading=hero?"eager":"lazy";
   image.fetchPriority=hero&&!i?"high":"low";
   if(file){image.src="images/"+file+".webp";frame.append(image)}
   else {const quote=document.createElement("span");quote.className="quote";quote.textContent="“";quote.setAttribute("aria-hidden","true");frame.append(quote)}
   if(!hero){
     const title=document.createElement("p");
     title.textContent=caption;
     frame.append(title);
   }
   frame.setAttribute("role","group");
   frame.setAttribute("aria-label",(i+1)+" of "+data.length);
   stage.append(frame);
   const tab=document.createElement("button");
   tab.setAttribute("aria-label","Show "+caption);
   if(hero){
     const preview=image.cloneNode();
     preview.alt="";
     preview.fetchPriority="low";
     tab.append(preview);
   }
   tab.onclick=()=>show(i,true);
   nav.append(tab);
   return frame;
 });
 function schedule(){
   clearTimeout(timer);
   if(hero&&!paused&&!document.hidden&&(!root.matches(":focus-within")||document.activeElement===$("#pause"))&&!nav.matches(":hover"))
     timer=setTimeout(()=>show(index+1),8000);
 }
 function show(n,manual=false){
   index=(n+frames.length)%frames.length;
   stage.setAttribute("aria-live",manual?"polite":"off");
   frames.forEach((frame,i)=>{
     frame.setAttribute("aria-hidden",i!==index);
     nav.children[i].setAttribute("aria-current",i===index);
   });
   if(hero)$("#position").textContent=data[index][1];
   schedule();
 }
 const [back,next]=root.querySelectorAll(".controls button");
 back.onclick=()=>show(index-1,true);
 next.onclick=()=>show(index+1,true);
 root.addEventListener("keydown",e=>{
   if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
     e.preventDefault();show(index+(e.key==="ArrowLeft"?-1:1),true);
   }
 });
 root.ontouchstart=e=>start=e.touches[0];
 root.ontouchend=e=>{
   if(!start)return;
   const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
   if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))show(index+Math.sign(-dx),true);
   start=null;
 };
 if(hero){
   const toggle=$("#pause");
   function update(){
     toggle.setAttribute("aria-label",paused?"Play slideshow":"Pause slideshow");
     toggle.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="'+(paused?'M6 4L20 12L6 20Z':'M6 5H10V19H6ZM14 5H18V19H14Z')+'"/></svg>';
     schedule();
   }
   toggle.onclick=()=>{paused=!paused;update()};
   reduced.onchange=()=>{paused=reduced.matches;update()};
   document.addEventListener("visibilitychange",schedule);
   root.onfocusin=schedule;root.onfocusout=()=>setTimeout(schedule,0);
   nav.onmouseenter=nav.onmouseleave=schedule;
   update();
 }
 show(0);
}
gallery($("#campusTour"),photos,true);
})();
