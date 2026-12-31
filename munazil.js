/* ASTRO 28 Munazil — source-driven data and time-only interface.
 * Entry/exit values intentionally remain blank until verified from image 3.
 * Do not add dates, months, inferred astronomical values, or generated timings.
 */
const MUNAZIL = window.ASTRO_MUNAZIL_DATA;
;
const I18N = {
 en:{title:"The 28 Munazil",subtitle:"A continuous entry/exit-time cycle. No calendar dates or months are used.",language:"Language",search:"Search number, name or type…",current:"Current Munzila",previous:"Previous",next:"Next",entry:"Entry time",exit:"Exit time",remaining:"Time to next entry",all:"All 28",daily:"1 Daily predictions",medical:"2 Medical advice",station:"3 Lunar station",dua:"4 Supplication",open:"Open records",printOne:"Print selected Munzila (1–4)",printAll:"Print all 112 records",missing:"Entry/exit source data is awaiting verification from image 3.",unavailable:"Not available until verified",noResults:"No matching Munazil or record.",record:"Record",duration:"Duration",source:"Times must be transcribed from this Munzila’s third image.",selected:"Selected Munzila",images:"Images",missingImage:"Image not found",status:"Source verification",ready:"28 records · 112 image paths defined",incomplete:"Timing and image verification incomplete"},
 ar:{title:"المنازل القمرية الثمانية والعشرون",subtitle:"دورة مستمرة تعتمد على وقت الدخول والخروج فقط، دون استخدام التواريخ أو الأشهر.",language:"اللغة",search:"ابحث بالرقم أو الاسم أو النوع…",current:"المنزلة الحالية",previous:"السابقة",next:"التالية",entry:"وقت الدخول",exit:"وقت الخروج",remaining:"الوقت المتبقي للدخول التالي",all:"جميع المنازل 28",daily:"1 التوقعات اليومية",medical:"2 النصائح الطبية",station:"3 المنزلة القمرية",dua:"4 الدعاء",open:"عرض السجلات",printOne:"طباعة المنزلة المحددة (1–4)",printAll:"طباعة السجلات الـ112",missing:"بيانات الدخول والخروج بانتظار التحقق من الصورة الثالثة.",unavailable:"غير متاح حتى التحقق",noResults:"لا توجد نتائج مطابقة.",record:"السجل",duration:"المدة",source:"يجب نقل الأوقات من الصورة الثالثة لهذه المنزلة.",selected:"المنزلة المحددة",images:"الصور",missingImage:"الصورة غير موجودة",status:"التحقق من المصدر",ready:"28 سجلاً · تم تعريف 112 مسار صورة",incomplete:"لم يكتمل التحقق من الأوقات والصور"},
 ha:{title:"Matsugunan Wata 28",subtitle:"Zagaye mai gudana bisa lokacin shiga da fita kawai; ba a amfani da ranaku ko watanni.",language:"Harshe",search:"Nemo da lamba, suna ko nau'i…",current:"Matsugunin yanzu",previous:"Na baya",next:"Na gaba",entry:"Lokacin shiga",exit:"Lokacin fita",remaining:"Lokaci zuwa shiga na gaba",all:"Duka 28",daily:"1 Hasashen yau da kullum",medical:"2 Shawarwarin lafiya",station:"3 Matsugunin wata",dua:"4 Addu'a",open:"Buɗe bayanai",printOne:"Buga matsugunin da aka zaɓa (1–4)",printAll:"Buga duk bayanai 112",missing:"Ana jiran tabbatar da lokacin shiga da fita daga hoto na uku.",unavailable:"Ba ya samuwa sai an tabbatar",noResults:"Ba a sami sakamakon da ya dace ba.",record:"Bayani",duration:"Tsawon lokaci",source:"Dole ne a kwafi lokuta daga hoto na uku na wannan matsuguni.",selected:"Matsugunin da aka zaɓa",images:"Hotuna",missingImage:"Ba a sami hoton ba",status:"Tabbatar da tushe",ready:"Bayanai 28 · An ayyana hanyoyin hotuna 112",incomplete:"Ba a kammala tantance lokuta da hotuna ba"}
};
const TYPES = {1:"daily",2:"medical",3:"station",4:"dua"};
const root=document.getElementById("munazil-app");
if(root){
 let lang=localStorage.getItem("astro-munazil-language");
 if(!["ar","en","ha"].includes(lang))lang="ar";
 let filter=0, selected=1, query="", preservedImages=null;
 const t=()=>I18N[lang], name=r=>lang==="ar"?r.name_ar:lang==="ha"?r.name_ha:r.name_en;
 const minutes=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s||"")?Number(s.slice(0,2))*60+Number(s.slice(3)):null;
 const allTimesValid=()=>MUNAZIL.every(r=>minutes(r.entry)!==null&&minutes(r.exit)!==null);
 function setLanguage(v){
  preservedImages=document.getElementById("mz-images");
  if(preservedImages)preservedImages.remove();
  lang=v;localStorage.setItem("astro-munazil-language",v);render();
 }
 function match(r){
  const q=query.trim().toLocaleLowerCase();
  if(!q)return true;
  const typeMatch=q==="الدعاء"||q==="dua"||q==="addu'a"||q==="4"?4:q==="التوقعات اليومية"||q==="daily"?1:q==="النصائح الطبية"||q==="medical"?2:q==="المنزلة القمرية"||q==="lunar station"?3:0;
  if(typeMatch)return filter===0||filter===typeMatch ? true : false;
  const pair=q.match(/^(\d{1,2})[-/](\d)$/);
  if(pair)return r.id===Number(pair[1])&&(filter===0||filter===Number(pair[2]));
  if(/^\d{1,2}$/.test(q))return r.id===Number(q);
  return [r.name_ar,r.name_en,r.name_ha].some(n=>n.toLocaleLowerCase().includes(q))||(r.id===10&&["al-jabha","al-jabhah"].includes(q));
 }
 function durationMinutes(a,b){return (b-a+1440)%1440;}
 function detect(){
  if(!allTimesValid())return null;
  const clock=new Date(),now=clock.getHours()*60+clock.getMinutes()+clock.getSeconds()/60;
  const windows=MUNAZIL.map(r=>{
   const entry=minutes(r.entry),exit=minutes(r.exit),duration=durationMinutes(entry,exit);
   const active=duration>0&&(entry<exit?(now>=entry&&now<exit):(now>=entry||now<exit));
   let delta=(entry-now+1440)%1440;
   if(delta<0.001)delta=1440;
   return {r,active,delta};
  });
  const current=windows.find(w=>w.active);
  const next=windows.slice().sort((a,b)=>a.delta-b.delta)[0];
  const prev=current?MUNAZIL[(current.r.id+26)%28]:null;
  return {current:current?.r||null,previous:prev,next:next?.r||null,remaining:next?next.delta*60000:null};
 }
 function fmt(ms){if(ms==null)return t().unavailable;const total=Math.max(0,Math.floor(ms/60000));const h=Math.floor(total/60),m=total%60;return [h,m].map(n=>String(n).padStart(2,"0")).join(":");}
 function safeText(v){return String(v).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
 function imagePath(r,k){return r.images[k];}\n function durationLabel(r){const a=minutes(r.entry),b=minutes(r.exit);if(a===null||b===null)return t().unavailable;const n=durationMinutes(a,b);return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");}
 function render(){
  const d=t();root.dir=lang==="ar"?"rtl":"ltr";root.lang=lang;
  const status=allTimesValid()?d.ready:d.incomplete;
  root.innerHTML=`
   <div class="munazil-toolbar"><label>${d.language}<select id="mz-lang"><option value="ar" ${lang==="ar"?"selected":""}>العربية</option><option value="en" ${lang==="en"?"selected":""}>English</option><option value="ha" ${lang==="ha"?"selected":""}>Hausa</option></select></label><input id="mz-search" type="search" value="${safeText(query)}" placeholder="${d.search}" aria-label="${d.search}"></div>
   <h2>${d.title}</h2><p class="munazil-subtitle">${d.subtitle}</p>
   <section class="munazil-current" aria-live="polite"><div><small>${d.current}</small><h3 id="mz-current-name">${d.unavailable}</h3><p>${d.previous}: <span id="mz-prev">—</span> · ${d.next}: <span id="mz-next">—</span></p></div><div class="munazil-times"><span>${d.entry}: <b id="mz-entry">—</b></span><span>${d.exit}: <b id="mz-exit">—</b></span><span>${d.remaining}: <b id="mz-countdown">${d.unavailable}</b></span></div><small>${d.missing}</small></section>
   <div class="munazil-filters">${[0,1,2,3,4].map(n=>`<button type="button" data-filter="${n}" class="${filter===n?"active":""}">${d[n===0?"all":TYPES[n]]}</button>`).join("")}</div>
   <p class="munazil-status" role="status">${status}</p>
   <div class="munazil-grid" id="mz-grid"></div>
   <section class="munazil-detail" id="mz-detail"><h3>${d.selected}: <span id="mz-selected"></span></h3><div class="munazil-detail-grid" id="mz-images"></div><div class="munazil-actions"><button type="button" id="mz-print-one">${d.printOne}</button><button type="button" id="mz-print-all">${d.printAll}</button></div></section>`;
  document.getElementById("mz-lang").addEventListener("change",e=>setLanguage(e.target.value));
  document.getElementById("mz-search").addEventListener("input",e=>{query=e.target.value;renderGrid();});
  root.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{filter=Number(b.dataset.filter);render();}));
  document.getElementById("mz-print-one").addEventListener("click",()=>printRecords([MUNAZIL.find(r=>r.id===selected)]));
  document.getElementById("mz-print-all").addEventListener("click",()=>printRecords(MUNAZIL));
  updateDetection();renderGrid();
  if(preservedImages){
   const target=document.getElementById("mz-images");
   if(target){target.replaceWith(preservedImages);preservedImages.querySelectorAll("article").forEach((card,i)=>{const h=card.querySelector("h4");if(h)h.textContent=(i+1)+". "+t()[TYPES[i+1]];});}
   preservedImages=null;
  }else renderDetail();
 }
 function updateDetection(){
  const d=detect(),el=id=>document.getElementById(id);if(!el("mz-current-name"))return;
  if(!d){el("mz-current-name").textContent=t().unavailable;el("mz-prev").textContent="—";el("mz-next").textContent="—";el("mz-entry").textContent="—";el("mz-exit").textContent="—";el("mz-countdown").textContent=t().missing;return;}
  el("mz-current-name").textContent=d.current?name(d.current):t().unavailable;
  el("mz-prev").textContent=d.previous?name(d.previous):"—";el("mz-next").textContent=d.next?name(d.next):"—";
  el("mz-entry").textContent=d.current?.entry||"—";el("mz-exit").textContent=d.current?.exit||"—";el("mz-countdown").textContent=fmt(d.remaining);
  if(d.current&&selected!==d.current.id){selected=d.current.id;renderGrid();renderDetail();}
 }
 function renderGrid(){
  const grid=document.getElementById("mz-grid");if(!grid)return;
  const list=MUNAZIL.filter(match);
  grid.innerHTML=list.length?list.map(r=>`<button type="button" class="munazil-card ${selected===r.id?"selected":""}" data-id="${r.id}"><b>${String(r.id).padStart(2,"0")}</b><span>${safeText(name(r))}</span><small>${t().entry}: ${r.entry||"—"} · ${t().exit}: ${r.exit||"—"} · ${t().duration}: ${durationLabel(r)}</small></button>`).join(""):`<p>${t().noResults}</p>`;
  grid.querySelectorAll("[data-id]").forEach(b=>b.addEventListener("click",()=>{selected=Number(b.dataset.id);renderGrid();renderDetail();}));
 }
 function renderDetail(){
  const r=MUNAZIL.find(x=>x.id===selected),d=t();if(!r)return;
  document.getElementById("mz-selected").textContent=String(r.id).padStart(2,"0")+" · "+name(r);
  const images=document.getElementById("mz-images");
  images.innerHTML=[1,2,3,4].map(k=>`<article><h4>${k}. ${d[TYPES[k]]}</h4><img loading="lazy" src="${imagePath(r,k)}" alt="${safeText(name(r))} — ${d[TYPES[k]]}"><small>${r.entry||"—"} – ${r.exit||"—"}</small></article>`).join("");
  images.querySelectorAll("img").forEach(img=>img.addEventListener("error",()=>{const note=document.createElement("p");note.textContent=t().missingImage+": "+img.getAttribute("src");img.replaceWith(note);},{once:true}));
 }
 function printRecords(rows){
  const d=t(),html=rows.flatMap(r=>[1,2,3,4].map(k=>`<article><h2>${String(r.id).padStart(2,"0")} · ${safeText(name(r))}</h2><h3>${k}. ${d[TYPES[k]]}</h3><img src="${imagePath(r,k)}"><p>${d.entry}: ${r.entry||"—"} · ${d.exit}: ${r.exit||"—"}</p></article>`)).join("");
  const w=window.open("","_blank");if(!w)return;w.document.write(`<!doctype html><html lang="${lang}" dir="${lang==="ar"?"rtl":"ltr"}"><head><meta charset="utf-8"><title>ASTRO Munazil</title><style>body{font:16px Arial;color:#111}article{break-after:page;page-break-after:always;padding:16px}img{display:block;max-width:100%;max-height:75vh;margin:auto}h2,h3{text-align:center}</style></head><body>${html}</body></html>`);w.document.close();w.focus();w.print();
 }
 render();updateDetection();setInterval(updateDetection,60000);
}
