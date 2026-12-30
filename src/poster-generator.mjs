import {SIGNS} from "./data/signs.mjs";
import {horoscopeForMoon} from "./data/horoscope.mjs";
import {MEDICAL,medicalBodyTemplate,MEDICAL_NOTE} from "./data/medical.mjs";
import {MANAZIL} from "./data/manazil.mjs";
import {DUA} from "./data/dua.mjs";
import {calculateMoon} from "./lib/moon.mjs";
import {formatArabicDate, todayIsoInLagos} from "./lib/dateAr.mjs";
const $=id=>document.getElementById(id);
const TYPES=["cover","horoscope","medical","manzila","dua"];
const TITLES=["المنزلة القمرية","التوقعات اليومية حسب موقع القمر في الأبراج","ارتباطات العافية التراثية","المنزلة الحسابية","دعاء المنزلة"];
let current=null, canvases=[];
const GOLD="#D4AF37",WHITE="#fffdf5",RED="#8e2434",GREEN="#4d9a73";
function roundRect(ctx,x,y,w,h,r,fill,stroke=GOLD){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=3;ctx.stroke();}
function text(ctx,value,x,y,size=34,color=WHITE,align="center",weight="normal"){
 ctx.save();ctx.direction="rtl";ctx.textAlign=align;ctx.textBaseline="middle";ctx.fillStyle=color;ctx.font=`${weight} ${size}px Amiri, Cairo, "Noto Naskh Arabic", serif`;ctx.fillText(String(value),x,y,1400);ctx.restore();
}
function wrapped(ctx,value,x,y,maxWidth,size=30,lineHeight=42,color=WHITE,maxLines=3){
 ctx.save();ctx.direction="rtl";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=color;ctx.font=`bold ${size}px Amiri, Cairo, "Noto Naskh Arabic", serif`;
 const words=String(value).split(/\s+/);let line="",lines=[];
 for(const word of words){const trial=line?line+" "+word:word;if(ctx.measureText(trial).width>maxWidth&&line){lines.push(line);line=word;}else line=trial;}
 if(line)lines.push(line);lines.slice(0,maxLines).forEach((v,i)=>ctx.fillText(v,x,y+i*lineHeight,maxWidth));ctx.restore();return y+Math.min(lines.length,maxLines)*lineHeight;
}
function baseCanvas(type,d){
 const c=document.createElement("canvas");c.width=1600;c.height=1600;const x=c.getContext("2d");
 const g=x.createLinearGradient(0,0,1600,1600);g.addColorStop(0,"#071633");g.addColorStop(1,"#0B2A5B");x.fillStyle=g;x.fillRect(0,0,1600,1600);
 for(let i=0;i<210;i++){x.globalAlpha=.25+(i%5)*.12;x.fillStyle=i%7===0?GOLD:"#e9f0ff";x.beginPath();x.arc((i*193)%1550+25,(i*317)%1540+20,i%9===0?3:1.5,0,Math.PI*2);x.fill();}x.globalAlpha=1;
 x.strokeStyle=GOLD;x.lineWidth=8;x.strokeRect(35,35,1530,1530);x.lineWidth=2;x.strokeRect(52,52,1496,1496);
 x.save();x.strokeStyle="rgba(212,175,55,.48)";x.lineWidth=5;x.beginPath();x.arc(800,420,330,0,Math.PI*2);x.stroke();x.lineWidth=2;x.beginPath();x.arc(800,420,300,0,Math.PI*2);x.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6-Math.PI/2;x.beginPath();x.moveTo(800+Math.cos(a)*300,420+Math.sin(a)*300);x.lineTo(800+Math.cos(a)*330,420+Math.sin(a)*330);x.stroke();}x.restore();
 // Crescent in upper corner.
 x.save();x.fillStyle=GOLD;x.beginPath();x.arc(1370,180,72,0,Math.PI*2);x.fill();x.globalCompositeOperation="destination-out";x.beginPath();x.arc(1405,150,68,0,Math.PI*2);x.fill();x.restore();
 roundRect(x,140,1425,1320,100,GOLD,GOLD);
 text(x,"عالم الفلك يحيى عبدالله",800,1475,42,"#071633","center","bold");
 roundRect(x,140,150,1320,86,RED,RED);text(x,formatArabicDate(d.iso),800,194,38,WHITE,"center","bold");
 text(x,TITLES[TYPES.indexOf(type)],800,300,54,GOLD,"center","bold");
 return {canvas:c,ctx:x};
}
function cover(d){
 const {canvas:c,ctx:x}=baseCanvas("cover",d),s=d.moon.sign;
 text(x,"المنزلة القمرية",800,390,54,GOLD,"center","bold");
 text(x,`منزلة ${d.moon.manzilaNumber} · ${d.moon.manzila}`,800,520,48,WHITE,"center","bold");
 text(x,`القمر في برج ${s.name}`,800,600,44,GOLD);
 text(x,s.symbol,800,870,250,GOLD,"center","bold");
 text(x,`رمز البرج: ${s.art}`,800,1030,32,WHITE);
 text(x,"البرج الاستوائي · تقسيم زاوي متساوي",800,1100,27,WHITE);
 text(x,"حساب مركز الأرض عند 12:00 بتوقيت Africa/Lagos",800,1150,26,WHITE);
 text(x,`خط الطول الكسوفي: ${d.moon.longitude.toFixed(4)}°`,800,1200,30,GOLD);
 return c;
}
function horoscope(d){
 const {canvas:c,ctx:x}=baseCanvas("horoscope",d);
 text(x,`القمر في برج ${d.moon.sign.name}`,800,380,38,GOLD);
 const rows=horoscopeForMoon(d.moon.signIndex,SIGNS);
 rows.forEach((r,i)=>{const y=445+i*77;roundRect(x,105,y-30,1390,68,"rgba(9,34,75,.88)");text(x,`${r.symbol}  ${r.name} · البيت ${r.house}: ${r.text}`,800,y+3,26,WHITE);});
 text(x,"الأبراج الاستوائية · محتوى تراثي/ترفيهي لا يثبت التنبؤ بالأحداث",800,1390,21,GOLD);
 return c;
}
function medical(d){
 const {canvas:c,ctx:x}=baseCanvas("medical",d),m=MEDICAL[d.moon.signIndex];
 text(x,`القمر في برج ${d.moon.sign.name}`,800,380,38,GOLD);
 text(x,"ارتباطات فلكية تاريخية لا تحدد سلامة العلاج",800,420,24,GOLD);
 const cards=[["الحالة الجسدية",medicalBodyTemplate(m.body)],["الغذاء",m.food],["الطب والعلاج والتجميل",m.treatment],["النشاط البدني",m.activity],["نقطة الضغط",m.point]];
 cards.forEach(([title,body],i)=>{const y=455+i*174;roundRect(x,130,y,1340,148,"rgba(9,34,75,.9)");text(x,title,800,y+35,32,GOLD,"center","bold");wrapped(x,body,800,y+91,1250,27,38,WHITE,2);});
 wrapped(x,MEDICAL_NOTE,800,1350,1380,19,25,GOLD,2);
 return c;
}
function manzila(d){
 const {canvas:c,ctx:x}=baseCanvas("manzila",d),m=MANAZIL[d.moon.manzilaIndex];
 text(x,`المنزلة الحسابية ${m.number} · ${m.name}`,800,385,43,GOLD);
 text(x,`القمر في برج ${d.moon.sign.name}`,800,435,32,WHITE);
 roundRect(x,90,500,690,790,"rgba(9,34,75,.92)",GREEN);roundRect(x,820,500,690,790,"rgba(9,34,75,.92)",RED);
 text(x,"مناسب · في الموروث",435,550,34,GREEN,"center","bold");text(x,"غير موفقة · في الموروث",1165,550,34,"#f28a8a","center","bold");
 m.suitable.forEach((v,i)=>{wrapped(x,"✓  "+v,435,635+i*98,570,25,32,WHITE,2);});
 m.unsuitable.forEach((v,i)=>{wrapped(x,"✕  "+v,1165,635+i*98,570,25,32,WHITE,2);});
 wrapped(x,"تقسيم زاوي متساوٍ لطول القمر الكسوفي؛ أسماء المنازل تراثية ولا تمثل حدود النجوم المرصودة.",800,1350,1380,22,30,GOLD,2);
 return c;
}
function dua(d){
 const {canvas:c,ctx:x}=baseCanvas("dua",d),item=DUA[d.moon.manzilaIndex];
 x.save();x.strokeStyle=GOLD;x.lineWidth=8;x.beginPath();x.moveTo(310,1350);x.lineTo(310,640);x.quadraticCurveTo(310,460,800,460);x.quadraticCurveTo(1290,460,1290,640);x.lineTo(1290,1350);x.stroke();x.restore();
 text(x,`دعاء منزلة ${item.manzila}`,800,390,44,GOLD);
 text(x,`القمر في برج ${d.moon.sign.name}`,800,475,30,WHITE);
 text(x,"بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",800,625,36,GOLD);
 text(x,"يا "+item.namesOfAllah.join("، يا "),800,735,34,WHITE);
 const supplication=item.dua.split("\n")[2].replace(/\s*آمين يا رب العالمين\.?$/u,"");
 wrapped(x,supplication,800,840,1040,37,66,WHITE,6);
 text(x,"آمين يا رب العالمين",800,1260,38,GOLD);
 text(x,"دعاء إنشائي للمراجعة؛ ليس آية أو حديثاً منقولاً",800,1360,22,GOLD);
 return c;
}
function renderAll(d){return [cover(d),horoscope(d),medical(d),manzila(d),dua(d)];}
function drawPreviews(d){
 canvases=renderAll(d);const grid=$("posterGrid");grid.replaceChildren();
 const labels=["الغلاف","التوقعات اليومية","العافية التراثية","المنزلة الحسابية","الدعاء"];
 canvases.forEach((canvas,i)=>{const card=document.createElement("article");card.className="poster-card";const h=document.createElement("h3");h.textContent=`${i} · ${labels[i]}`;const preview=document.createElement("div");preview.className="poster-preview";canvas.className="poster-rendered";canvas.setAttribute("role","img");canvas.setAttribute("aria-label",labels[i]+" · "+d.iso);preview.append(canvas);const button=document.createElement("button");button.className="btn poster-download";button.type="button";button.dataset.poster=String(i);button.textContent="تنزيل PNG 1600×1600";card.append(h,preview,button);grid.append(card);});
 $("posterAll").disabled=false;
}
async function canvasBlob(canvas){const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));if(!blob)throw new Error("تعذر إنشاء صورة PNG.");return blob;}
function saveBlob(blob,filename){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);}
async function download(index){saveBlob(await canvasBlob(canvases[index]),"ASTRO-lunar-poster-"+(index+1)+"-"+current.iso+".png");}
function crc32(bytes){let crc=0xffffffff;for(const byte of bytes){crc^=byte;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
function zipPngs(entries){
 const encoder=new TextEncoder(),local=[],central=[];let offset=0;
 for(const entry of entries){const name=encoder.encode(entry.name),data=entry.bytes,crc=crc32(data);
  const header=new Uint8Array(30+name.length),v=new DataView(header.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x0800,true);v.setUint16(8,0,true);v.setUint16(10,0,true);v.setUint16(12,0x21,true);v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,name.length,true);v.setUint16(28,0,true);header.set(name,30);local.push(header,data);
  const dir=new Uint8Array(46+name.length),d=new DataView(dir.buffer);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x0800,true);d.setUint16(10,0,true);d.setUint16(12,0,true);d.setUint16(14,0x21,true);d.setUint32(16,crc,true);d.setUint32(20,data.length,true);d.setUint32(24,data.length,true);d.setUint16(28,name.length,true);d.setUint16(30,0,true);d.setUint16(32,0,true);d.setUint16(34,0,true);d.setUint16(36,0,true);d.setUint32(38,0,true);d.setUint32(42,offset,true);dir.set(name,46);central.push(dir);offset+=header.length+data.length;
 }
 const size=central.reduce((sum,item)=>sum+item.length,0),end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(4,0,true);e.setUint16(6,0,true);e.setUint16(8,entries.length,true);e.setUint16(10,entries.length,true);e.setUint32(12,size,true);e.setUint32(16,offset,true);e.setUint16(20,0,true);return new Blob([...local,...central,end],{type:"application/zip"});
}
async function downloadAll(){const entries=[];for(let i=0;i<canvases.length;i++){const blob=await canvasBlob(canvases[i]);entries.push({name:"ASTRO-lunar-poster-"+(i+1)+"-"+current.iso+".png",bytes:new Uint8Array(await blob.arrayBuffer())});}saveBlob(zipPngs(entries),"ASTRO-five-lunar-posters-"+current.iso+".zip");}
function generate(){try{const iso=$("posterDate").value;const moon=calculateMoon(iso);current={iso,moon};$("posterStatus").textContent=`خط الطول الكسوفي المحسوب: ${moon.longitude.toFixed(4)}° · البرج: ${moon.sign.name} · المنزلة: ${moon.manzilaNumber} ${moon.manzila}. الساعة 12:00 Africa/Lagos (WAT).`;drawPreviews(current);}catch(error){current=null;canvases=[];$("posterAll").disabled=true;$("posterStatus").textContent=error.message;$("posterGrid").replaceChildren();}}
$("posterGenerate").addEventListener("click",generate);
$("posterGrid").addEventListener("click",event=>{const b=event.target.closest("[data-poster]");if(b)download(Number(b.dataset.poster)).catch(e=>$("posterStatus").textContent=e.message);});
$("posterAll").addEventListener("click",()=>{if(current)downloadAll().catch(e=>$("posterStatus").textContent=e.message);});
function initializePosterStudio(){$("posterDate").value=todayIsoInLagos();generate();}
if(document.readyState==="complete")initializePosterStudio();else window.addEventListener("load",initializePosterStudio,{once:true});
