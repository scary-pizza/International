const programmes = {"Diploma":[], "Bachelor's":[], "Master's":[], PhD:[]};

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
$("#menu").onclick=()=>$("#menu").setAttribute("aria-expanded",$("#links").classList.toggle("open"));
$("#links").onclick=()=>{ $("#links").classList.remove("open"); $("#menu").setAttribute("aria-expanded",false) };
document.addEventListener("keydown",e=>{if(e.key==="Escape" && $("#links").classList.contains("open")){$("#menu").click();$("#menu").focus()}});

const cinema=$("#cinema"), video=cinema.querySelector("video");
for(const button of all(".watch")){
  button.onclick=()=>{
    const title=button.querySelector(".cover-title");
    cinema.classList.toggle("portrait", !title);
    $("#film-title").textContent=title?.textContent || button.getAttribute("aria-label").replace("Play student testimonial", "Student Story");
    video.poster=button.querySelector("img").src;
    video.src="media/"+button.dataset.clip+".mp4";
    cinema.showModal();
    video.play().catch(()=>{ /* Native controls remain available */ });
  };
}
cinema.querySelector("button").onclick=()=>cinema.close();
cinema.onclick=e=>{if(e.target===cinema)cinema.close()};
cinema.onclose=()=>{video.pause();video.removeAttribute("src");video.load()};
const questions=all("#faq button");
questions.forEach(button=>button.onclick=()=>{
  const open=button.getAttribute("aria-expanded")==="false";
  questions.forEach(q=>{
    const active=q===button&&open;
    q.setAttribute("aria-expanded",active);
    q.nextElementSibling.hidden=!active;
    if(active&&!reduced.matches)q.nextElementSibling.animate([{opacity:0,transform:"translateY(-6px)"},{opacity:1,transform:"none"}],250);
  });
});
if(innerWidth>=768)questions[0].click();

const form=$("#enquiry"),f=form.elements;
$("#africa a").onclick=e=>{ e.preventDefault(); form.scrollIntoView(); f.fullName.focus({preventScroll:true}); };
const descriptions=["Focused, skill-oriented programmes that prepare students for practical roles in their chosen field.", "Undergraduate degree programmes that build strong foundations and professional skills for a career or further study.", "Postgraduate programmes for advanced knowledge, specialisation and career advancement.", "Research programmes for scholars who wish to contribute original work in their field."];
function selectLevel(level){
  const names=programmes[level]||[];
  all("#levels button").forEach(b=>b.setAttribute("aria-pressed",b.value===level));
  $("#panel").hidden=!level;
  $("#panel").innerHTML=level?"<h3>"+level+" programmes</h3><p></p><a href='#enquiry'>Enquire about programmes →</a>":"Select a programme level.";
  if(level)$("#panel p").textContent=names.join(" • ")||"Contact admissions for the latest programme options and entry requirements.";
  f.preferred.disabled=!level;
  f.preferred.replaceChildren(new Option("Select programme",""));
  [...names,"Not sure yet"].forEach(name=>f.preferred.add(new Option(name,name)));
}
Object.keys(programmes).forEach((level,i)=>{
  f.level.add(new Option(level,level));
  const b=document.createElement("button");
  b.className="card";b.value=level;
  b.innerHTML="<h3>"+level+"</h3><p>"+descriptions[i]+"</p><span aria-hidden='true'>→</span>";
  b.onclick=()=>{f.level.value=level;f.level.dispatchEvent(new Event("change"))};
  $("#levels").append(b);
});
f.level.onchange=()=>selectLevel(f.level.value);
selectLevel(f.level.value);
Object.keys(countries).forEach(name=>$("#countryList").append(new Option(name,name)));
[...new Set(Object.values(countries))].sort((a,b)=>a-b).forEach(code=>f.prefix.add(new Option(code,code)));
f.prefix.value="+91";
f.country.oninput=()=>{if(Object.hasOwn(countries,f.country.value))f.prefix.value=countries[f.country.value]};
f.message.oninput=()=>$("#count").textContent=f.message.value.length+" / 500";
const fields=all("#enquiry [required]");
function validate(el){
  const v=el.value.trim();
  let message="";
  if(!el.disabled){
    if(!v)message="This field is required.";
    else if(el===f.fullName&&!/^(?=.*\p{L})[\p{L}\p{M} ’'-]{2,80}$/u.test(v))message="Enter a valid full name.";
    else if(el===f.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))message="Enter a valid email address.";
    else if(el===f.phone&&!/^\+\d{7,15}$/.test(f.prefix.value+v))message="Enter 7–15 digits including the calling code.";
    else if(el===f.country&&!Object.hasOwn(countries,v))message="Select a country from the list.";
  }
  el.setAttribute("aria-invalid",!!message);
  $("#error-"+el.name).textContent=message?"⚠ "+message:"";
  return !message;
}
fields.forEach(el=>{
  const error=document.createElement("small");
  error.id="error-"+el.name;error.className="error";error.setAttribute("aria-live","polite");
  el.closest("label").append(error);el.setAttribute("aria-describedby",error.id);
  el.onblur=()=>validate(el);
  el.addEventListener("change",()=>validate(el));
});
form.onsubmit=async e=>{
  e.preventDefault();
  const invalid=fields.filter(el=>!validate(el));
  if(invalid.length)return invalid[0].focus();
  if(f.website.value)return;
  const details=[
    "Full name: "+f.fullName.value.trim(),
    "Email: "+f.email.value.trim(),
    "WhatsApp: "+f.prefix.value+f.phone.value.trim(),
    "Country: "+f.country.value,
    "Qualification: "+f.qualification.value,
    "Study level: "+f.level.value,
    "Programme: "+f.preferred.value,
    "",f.message.value.trim()
  ].join("\r\n");
  $("#status").textContent="If your email app did not open, please contact ia@rntu.ac.in directly.";
  location.href="mailto:ia@rntu.ac.in?subject=International%20admissions%20enquiry&body="+encodeURIComponent(details);
};
