import {MANAZIL_NAMES,MANAZIL_NOTE} from "./data/manazil.mjs";
import {QURANIC_DUA} from "./data/dua.mjs";
import {WELLNESS} from "./data/wellness.mjs";
import {calculateMoon} from "./lib/moon.mjs";
import {formatArabicDate} from "./lib/dateAr.mjs";
const $=id=>document.getElementById(id);
const TYPES=[["cover","الغلاف"],["facts","بيانات القمر الفلكية"],["wellness","إرشادات عافية عامة"],["manazil","منازل القمر في التراث الفلكي"],["dua","دعاء قرآني"]];
let current=null;
const esc=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function posterMarkup(type,d){
 const date=esc(formatArabicDate(d.iso));let body="";
 if(type==="cover")body=`<div class="poster-moon-art"><span>☾</span><i>✦　✧　✦</i></div><h2>رصد القمر ومعرفة السماء</h2><p class="poster-kicker">معلومات فلكية محسوبة وليست تنبؤات</p><div class="poster-highlight"><b>خط الطول الكسوفي</b><strong>${d.longitude.toFixed(4)}°</strong></div><div class="poster-highlight"><b>خط العرض الكسوفي</b><strong>${d.latitude.toFixed(4)}°</strong></div>`;
 if(type==="facts")body=`<h2>بيانات القمر الفلكية</h2><div class="poster-fact-grid"><article><b>خط الطول الكسوفي</b><strong>${d.longitude.toFixed(4)}°</strong></article><article><b>خط العرض الكسوفي</b><strong>${d.latitude.toFixed(4)}°</strong></article><article><b>وقت الحساب</b><strong>12:00 ظهراً</strong></article><article><b>المنطقة الزمنية</b><strong>Africa/Lagos · WAT</strong></article></div><p class="poster-note">إحداثيات فلكية لموضع القمر كما يحسبها Astronomy Engine. لا تستنتج منها صفات الأشخاص أو الحظ أو الأحداث المستقبلية.</p><small>المرجع: إحداثيات جيو-مركزية على مسار الشمس.</small>`;
 if(type==="wellness")body=`<h2>إرشادات عافية عامة</h2><p class="poster-subtitle">نصائح عامة لا ترتبط بالأبراج أو مواقع الأجرام السماوية</p><div class="poster-wellness-list">${WELLNESS.map((v,i)=>`<article><b>${i+1}</b><span>${esc(v)}</span></article>`).join("")}</div><p class="poster-note">هذه تذكيرات عامة وليست تشخيصاً أو خطة علاج. استشر مختصاً صحياً بشأن حالتك.</p>`;
 if(type==="manazil")body=`<h2>منازل القمر في التراث الفلكي</h2><p class="poster-subtitle">أسماء تاريخية للتعريف والدراسة</p><div class="poster-manazil-grid">${MANAZIL_NAMES.map((n,i)=>`<span><b>${i+1}</b>${esc(n)}</span>`).join("")}</div><p class="poster-note">${esc(MANAZIL_NOTE)} لا يُعيّن هذا الملصق منزلة يومية؛ فذلك يتطلب مرجعاً نجمياً موثقاً ورصداً أو حساباً مناسباً.</p>`;
 if(type==="dua")body=`<h2>دعاء من القرآن الكريم</h2><div class="poster-dua"><p>${esc(QURANIC_DUA.text)}</p><strong>${esc(QURANIC_DUA.source)}</strong></div><p class="poster-note">${esc(QURANIC_DUA.note)}</p>`;
 return `<div class="astro-poster" lang="ar" dir="rtl"><div class="poster-border"><div class="poster-top"><span>ASTRO · رصد فلكي</span><span>✦ ☾ ✦</span></div><div class="poster-date">${date}</div>${body}<div class="poster-footer">عالم الفلك يحيى عبدالله</div></div></div>`;
}
function drawPreviews(d){$("posterGrid").innerHTML=TYPES.map(([type,label])=>`<article class="poster-card"><h3>${label}</h3><div class="poster-preview">${posterMarkup(type,d)}</div><button class="btn poster-download" data-poster="${type}" type="button">تنزيل PNG</button></article>`).join("");$("posterAll").disabled=false;}
function rounded(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function wrap(ctx,text,x,y,max,lineHeight,maxLines=12){let row="",n=0;for(const word of String(text).split(/\s+/)){const trial=row?row+" "+word:word;if(ctx.measureText(trial).width>max&&row){ctx.fillText(row,x,y);y+=lineHeight;row=word;if(++n>=maxLines)return y;}else row=trial;}if(row)ctx.fillText(row,x,y);return y+lineHeight;}
function renderCanvas(type,d){
 const c=document.createElement("canvas");c.width=1600;c.height=1600;const ctx=c.getContext("2d");
 const bg=ctx.createLinearGradient(0,0,1600,1600);bg.addColorStop(0,"#07152c");bg.addColorStop(1,"#153957");ctx.fillStyle=bg;ctx.fillRect(0,0,1600,1600);
 for(let i=0;i<150;i++){ctx.globalAlpha=.25+(i%4)*.12;ctx.fillStyle=i%6?"#dce9f4":"#e7c76c";ctx.beginPath();ctx.arc((i*197)%1550+25,(i*317)%1550+25,i%8===0?3:1.4,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
 ctx.strokeStyle="#dfc16d";ctx.lineWidth=8;ctx.strokeRect(38,38,1524,1524);ctx.lineWidth=2;ctx.strokeRect(55,55,1490,1490);
 ctx.direction="rtl";ctx.textAlign="center";ctx.fillStyle="#f1d27a";ctx.font="bold 32px Tahoma,Arial";ctx.fillText("ASTRO · رصد فلكي",800,105);
 ctx.fillStyle="#94283b";rounded(ctx,120,140,1360,75,18);ctx.fillStyle="#fff";ctx.font="bold 32px Tahoma,Arial";ctx.fillText(formatArabicDate(d.iso),800,190);
 const gold="#f1d27a",white="#f5f5f0";const title=TYPES.find(x=>x[0]===type)[1];ctx.fillStyle=gold;ctx.font="bold 58px Tahoma,Arial";ctx.fillText(title,800,295);let y=385;
 const line=(t,size=34,color=white,max=1320)=>{ctx.fillStyle=color;ctx.font=` ${size}px Tahoma,Arial`;y=wrap(ctx,t,800,y,max,54,14);};
 if(type==="cover"){ctx.fillStyle=gold;ctx.font="260px Arial";ctx.fillText("☾",800,650);line("رصد القمر ومعرفة السماء",48,gold);line("خط الطول الكسوفي: "+d.longitude.toFixed(4)+"°",40);line("خط العرض الكسوفي: "+d.latitude.toFixed(4)+"°",40);line("الحساب عند 12:00 ظهراً · Africa/Lagos (WAT)",30);}
 if(type==="facts"){line("بيانات القمر الفلكية",42,gold);line("خط الطول الكسوفي: "+d.longitude.toFixed(4)+"°",40);line("خط العرض الكسوفي: "+d.latitude.toFixed(4)+"°",40);line("وقت الحساب: 12:00 ظهراً بتوقيت نيجيريا (WAT)",34);line("إحداثيات جيو-مركزية على مسار الشمس.",30);line("لا تستنتج منها صفات الأشخاص أو الحظ أو الأحداث المستقبلية.",30,gold);}
 if(type==="wellness"){line("إرشادات عافية عامة لا ترتبط بالأبراج أو مواقع الأجرام.",28,gold);WELLNESS.forEach((v,i)=>line((i+1)+". "+v,31));line("ليست تشخيصاً أو خطة علاج. استشر مختصاً صحياً بشأن حالتك.",27,gold);}
 if(type==="manazil"){line("أسماء تاريخية للتعريف والدراسة فقط",28,gold);ctx.textAlign="right";ctx.font="26px Tahoma,Arial";MANAZIL_NAMES.forEach((v,i)=>{const col=i%4,row=Math.floor(i/4);ctx.fillStyle=white;ctx.fillText((i+1)+". "+v,1480-col*340,470+row*100,300);});ctx.textAlign="center";y=1240;line("لا تدل هذه الأسماء على سعد أو نحس ولا تحدد نتائج الأعمال.",25,gold);}
 if(type==="dua"){line(QURANIC_DUA.text,54,gold,1260);line(QURANIC_DUA.source,34);line("دعاء قرآني · لا يرتبط بتاريخ أو منزلة قمرية أو أثر فلكي.",28,white);}
 ctx.fillStyle="#e7c76c";rounded(ctx,145,1450,1310,75,12);ctx.fillStyle="#07152c";ctx.font="bold 36px Tahoma,Arial";ctx.fillText("عالم الفلك يحيى عبدالله",800,1500);return c;
}
async function download(type){const blob=await new Promise(resolve=>renderCanvas(type,current).toBlob(resolve,"image/png"));if(!blob)throw new Error("تعذر إنشاء PNG.");const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`ASTRO-${type}-${current.iso}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function generate(){try{const iso=$("posterDate").value;const moon=calculateMoon(iso);current={...moon,iso};$("posterStatus").textContent=`حساب فلكي عند 12:00 ظهراً بتوقيت نيجيريا (WAT). خط الطول: ${moon.longitude.toFixed(4)}°، خط العرض: ${moon.latitude.toFixed(4)}°. لا توجد توقعات أو دلالات للحظ.`;drawPreviews(current);}catch(error){current=null;$("posterAll").disabled=true;$("posterStatus").textContent=error.message;$("posterGrid").innerHTML="";}}
$("posterGenerate").addEventListener("click",generate);
$("posterGrid").addEventListener("click",event=>{const button=event.target.closest("[data-poster]");if(button)download(button.dataset.poster).catch(error=>$("posterStatus").textContent=error.message);});
$("posterAll").addEventListener("click",async()=>{if(!current)return;for(const [type] of TYPES){await download(type);await new Promise(resolve=>setTimeout(resolve,500));}});
const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Lagos",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());$("posterDate").value=today;generate();