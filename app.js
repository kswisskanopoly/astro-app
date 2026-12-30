const stations=["Al-Sharatain","Al-Butain","Al-Thurayya","Al-Dabaran","Al-Haqa","Al-Hana","Al-Dhira","Al-Nathra","Al-Tarf","Al-Jabha","Al-Zubra","Al-Sarfa","Al-Awwa","Al-Simak","Al-Ghafr","Al-Zubana","Al-Iklil","Al-Qalb","Al-Shawla","Al-Naaim","Al-Balda","Saad Al-Dhabih","Saad Al-Bula","Saad Al-Suud","Saad Al-Akhbiya","Al-Fargh Al-Muqaddam","Al-Fargh Al-Muakhar","Al-Rasha"];
const months=["Muharram","Safar","Rabi al-Awwal","Rabi al-Thani","Jumada al-Awwal","Jumada al-Thani","Rajab","Sha'ban","Ramadan","Shawwal","Dhu al-Qi'dah","Dhu al-Hijjah"];
const letters=["ا","ب","ت","ث","ج","ح","خ","د","ذ","ر","ز","س","ش","ص","ض","ط","ظ","ع","غ","ف","ق","ك","ل","م","ن","ه","و","ي"];

const translations={
en:{language:"Language",mainNav:"Main navigation",languageNote:"Interface translations are being expanded; source references remain in their original language.",navMoon:"Moon stations",navHuruf:"28 Huruf",navCalendar:"Islamic months",navReferences:"Quran & Hadith",navLearning:"Daily learning",navContact:"Contact",navFeedback:"Feedback",aboutTitle:"Welcome to ASTRO",aboutLead:"ASTRO is being developed as a broad reference library. The sections below distinguish available educational information from features that are still being prepared.",accuracy:"Accuracy note:",accuracyText:"Astronomy and calendar explanations are educational references, not predictions about personal events or substitutes for qualified religious guidance. Religious texts and rulings will be published only with traceable sources and careful review.",moonTitle:"🌙 The 28 Moon Stations",moonLead:"The traditional manazil al-qamar divide the Moon's apparent path into 28 stations. This list is a reference, not a calculation of tonight's observed station.",hurufTitle:"ا 28 Huruf",hurufLead:"An introductory Arabic-letter reference. Pronunciation, writing forms and examples will be added with reviewed learning material.",calendarTitle:"📅 The 12 Islamic Months",calendarLead:"The Hijri calendar is lunar. Month beginnings depend on the calendar authority and local moon-sighting or calculation method.",referencesTitle:"📖 Quran and Hadith references",referencesLead:"This section is reserved for references with surah/ayah details, Hadith collection and numbering, and source notes. No unsourced quotation is presented as verified content.",learningTitle:"✨ Daily learning — 365 posts planned",learningLead:"A year-round learning collection is planned. Daily posts will be published only after their content and sources are reviewed.",contactTitle:"💬 Contact ASTRO on WhatsApp",contactLead:"Have a question about ASTRO, learning resources or your next steps? Contact the ASTRO project on WhatsApp.",contactButton:"Contact ASTRO on WhatsApp",feedbackTitle:"💬 Help improve ASTRO",feedbackLead:"Send a correction, suggestion or accessibility issue. Please do not include private or sensitive personal information.",sendFeedback:"Send feedback",footer:"Built for accessible learning. Features marked as planned are not yet available."},
ha:{language:"Harshe",mainNav:"Babban menu",languageNote:"Ana ci gaba da fassara manhajar; bayanan tushe za su kasance cikin harshensu na asali.",navMoon:"Tashoshin wata",navHuruf:"Haruffa 28",navCalendar:"Watannin Musulunci",navReferences:"Alƙur'ani da Hadisi",navLearning:"Koyon yau da kullum",navContact:"Tuntuɓa",navFeedback:"Ra'ayi",aboutTitle:"Barka da zuwa ASTRO",aboutLead:"Ana gina ASTRO a matsayin babban ɗakin karatu na bayanai. An bambanta bayanan da ake da su da abubuwan da ake shiryawa.",accuracy:"Bayani kan inganci:",accuracyText:"Bayanan taurari da kalanda na ilimi ne; ba hasashen abubuwan da za su faru ba kuma ba madadin jagorancin ƙwararren malamin addini ba ne. Za a wallafa nassosin addini ne kawai tare da ingantattun tushe da dubawa.",moonTitle:"🌙 Tashoshin Wata 28",moonLead:"Manazil al-qamar na gargajiya sun raba tafarkin bayyanar wata zuwa tasha 28. Wannan jerin bayani ne, ba lissafin tashar watan da ake gani a daren yau ba.",hurufTitle:"ا Haruffa 28",hurufLead:"Gabatarwa kan haruffan Larabci. Za a ƙara furuci, siffofin rubutu da misalai bayan tantance kayan koyarwa.",calendarTitle:"📅 Watannin Musulunci 12",calendarLead:"Kalandar Hijira kalandar wata ce. Farkon wata ya danganta da hukuma da hanyar duban wata ko lissafi.",referencesTitle:"📖 Nassoshin Alƙur'ani da Hadisi",referencesLead:"An tanadi wannan sashe domin nassoshi masu bayanin sura/aya, littafin Hadisi, lamba da tushen bayani. Ba a gabatar da zance marar tushe a matsayin tabbatacce.",learningTitle:"✨ Koyon yau da kullum — an tsara rubuce-rubuce 365",learningLead:"Ana shirin tarin darussa na shekara. Za a wallafa darussa ne bayan an duba bayanansu da tushe.",contactTitle:"💬 Tuntuɓi ASTRO ta WhatsApp",contactLead:"Kana da tambaya game da ASTRO ko kayan koyo? Tuntuɓi aikin ASTRO ta WhatsApp.",contactButton:"Tuntuɓi ASTRO ta WhatsApp",feedbackTitle:"💬 Taimaka wajen inganta ASTRO",feedbackLead:"Aika gyara, shawara ko matsalar amfani. Kada ka saka bayanan sirri ko masu matuƙar muhimmanci.",sendFeedback:"Aika ra'ayi",footer:"An gina shi domin sauƙaƙa koyo. Abubuwan da aka ce ana shiryawa ba su samuwa tukuna."},
ar:{language:"اللغة",mainNav:"التنقل الرئيسي",languageNote:"نعمل على توسيع ترجمة الواجهة؛ وتبقى المراجع بلغاتها الأصلية.",navMoon:"منازل القمر",navHuruf:"الحروف الثمانية والعشرون",navCalendar:"الأشهر الهجرية",navReferences:"القرآن والحديث",navLearning:"التعلم اليومي",navContact:"اتصل بنا",navFeedback:"الملاحظات",aboutTitle:"مرحباً بك في ASTRO",aboutLead:"يجري تطوير ASTRO كمكتبة مرجعية واسعة، مع توضيح الفرق بين المعلومات المتاحة والميزات قيد الإعداد.",accuracy:"ملاحظة حول الدقة:",accuracyText:"المعلومات الفلكية والتقويمية تعليمية وليست تنبؤات بالأحداث الشخصية ولا بديلاً عن الإرشاد الديني المؤهل. لن تُنشر النصوص والأحكام الدينية إلا بمصادر قابلة للتتبع ومراجعة دقيقة.",moonTitle:"🌙 منازل القمر الثمانية والعشرون",moonLead:"تقسم المنازل التقليدية مسار القمر الظاهري إلى 28 منزلاً. هذه قائمة مرجعية وليست حساباً للمنزلة المرصودة الليلة.",hurufTitle:"ا الحروف الثمانية والعشرون",hurufLead:"مرجع تمهيدي للحروف العربية. ستضاف النطق وأشكال الكتابة والأمثلة بعد مراجعة المواد التعليمية.",calendarTitle:"📅 الأشهر الهجرية الاثنا عشر",calendarLead:"التقويم الهجري قمري. وتعتمد بدايات الأشهر على الجهة المختصة وطريقة رؤية الهلال أو الحساب.",referencesTitle:"📖 مراجع القرآن والحديث",referencesLead:"هذا القسم مخصص للمراجع مع تفاصيل السورة والآية ومجموعة الحديث ورقمه وملاحظات المصدر. لا يُعرض اقتباس بلا مصدر على أنه موثق.",learningTitle:"✨ التعلم اليومي — 365 منشوراً مخططاً",learningLead:"يجري إعداد مجموعة تعليمية على مدار العام. ولن تُنشر المواد اليومية إلا بعد مراجعة محتواها ومصادرها.",contactTitle:"💬 تواصل مع ASTRO عبر واتساب",contactLead:"هل لديك سؤال عن ASTRO أو مواد التعلم؟ تواصل مع مشروع ASTRO عبر واتساب.",contactButton:"تواصل مع ASTRO عبر واتساب",feedbackTitle:"💬 ساعد في تحسين ASTRO",feedbackLead:"أرسل تصحيحاً أو اقتراحاً أو ملاحظة حول سهولة الوصول. يرجى عدم إرسال معلومات شخصية أو حساسة.",sendFeedback:"إرسال الملاحظات",footer:"صُمم لدعم التعلم الميسر. الميزات الموضحة بأنها مخطط لها غير متاحة بعد."},
fr:{language:"Langue",mainNav:"Navigation principale",languageNote:"Les traductions de l’interface sont en cours; les références restent dans leur langue d’origine.",navMoon:"Stations lunaires",navHuruf:"28 lettres",navCalendar:"Mois islamiques",navReferences:"Coran et Hadith",navLearning:"Apprentissage quotidien",navContact:"Contact",navFeedback:"Avis",aboutTitle:"Bienvenue sur ASTRO",aboutLead:"ASTRO est développé comme une vaste bibliothèque de référence. Les informations disponibles sont distinguées des fonctions encore en préparation.",accuracy:"Note sur l’exactitude :",accuracyText:"Les explications astronomiques et calendaires sont éducatives; elles ne prédisent pas les événements personnels et ne remplacent pas les conseils religieux qualifiés. Les textes et avis religieux ne seront publiés qu’avec des sources vérifiables et une révision attentive.",moonTitle:"🌙 Les 28 stations lunaires",moonLead:"Les manazil al-qamar traditionnels divisent le parcours apparent de la Lune en 28 stations. Cette liste est une référence, pas un calcul de la station observée ce soir.",hurufTitle:"ا Les 28 lettres",hurufLead:"Une introduction aux lettres arabes. La prononciation, les formes écrites et les exemples seront ajoutés après vérification des ressources pédagogiques.",calendarTitle:"📅 Les 12 mois islamiques",calendarLead:"Le calendrier hégirien est lunaire. Le début des mois dépend de l’autorité compétente et de la méthode d’observation ou de calcul.",referencesTitle:"📖 Références du Coran et des Hadiths",referencesLead:"Cette section accueillera des références avec sourate/verset, recueil et numéro du Hadith, ainsi que des notes de source. Aucune citation non sourcée ne sera présentée comme vérifiée.",learningTitle:"✨ Apprentissage quotidien — 365 publications prévues",learningLead:"Une collection annuelle est en préparation. Les publications ne seront mises en ligne qu’après vérification de leur contenu et de leurs sources.",contactTitle:"💬 Contacter ASTRO sur WhatsApp",contactLead:"Une question sur ASTRO ou les ressources d’apprentissage ? Contactez le projet ASTRO sur WhatsApp.",contactButton:"Contacter ASTRO sur WhatsApp",feedbackTitle:"💬 Aidez à améliorer ASTRO",feedbackLead:"Envoyez une correction, une suggestion ou un problème d’accessibilité. N’incluez aucune information privée ou sensible.",sendFeedback:"Envoyer un avis",footer:"Conçu pour faciliter l’apprentissage. Les fonctions indiquées comme prévues ne sont pas encore disponibles."}
};

function applyLanguage(language){
  const locale=translations[language]?language:"en";
  const dictionary=translations[locale];
  document.documentElement.lang=locale;
  document.documentElement.dir=locale==="ar"?"rtl":"ltr";
  document.querySelectorAll("[data-i18n]").forEach(element=>{
    const key=element.dataset.i18n;
    if(dictionary[key]) element.textContent=dictionary[key];
  });
  const label=document.getElementById("languageLabel");
  const note=document.getElementById("languageNote");
  if(label) label.textContent=dictionary.language;
  if(note) note.textContent=dictionary.languageNote;
  document.querySelectorAll(".nav").forEach(nav=>nav.setAttribute("aria-label",dictionary.mainNav));
}
const languageSelect=document.getElementById("languageSelect");
languageSelect?.addEventListener("change",()=>applyLanguage(languageSelect.value));

const addItems=(id,items,render)=>{const root=document.getElementById(id);if(!root)return;items.forEach((item,i)=>{const el=document.createElement(id==="months"?"li":"span");el.textContent=render(item,i);root.appendChild(el);});};
addItems("stations",stations,(s,i)=>String(i+1).padStart(2,"0")+" · "+s);
addItems("months",months,s=>s);
addItems("letters",letters,s=>s+" ");

document.getElementById("feedbackForm")?.addEventListener("submit",async event=>{
  event.preventDefault();
  const form=event.currentTarget;
  if(form.dataset.submitting==="true")return;
  const status=document.getElementById("feedbackStatus");
  const submitButton=form.querySelector('button[type="submit"]');
  const data=Object.fromEntries(new FormData(form).entries());
  form.dataset.submitting="true";
  if(submitButton)submitButton.disabled=true;
  form.setAttribute("aria-busy","true");
  status.textContent="Sending…";
  try{
    const response=await fetch("/api/feedback",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||"Feedback could not be sent.");
    status.textContent="Thank you. Your feedback has been received.";
    form.reset();
  }catch(error){
    status.textContent=error.message==="Failed to fetch"?"Feedback service is not connected yet. Please try again later.":error.message;
  }finally{
    delete form.dataset.submitting;
    form.removeAttribute("aria-busy");
    if(submitButton)submitButton.disabled=false;
  }
});


const zodiacSigns=[
{ id:"aries",name:"Aries",symbol:"♈",dates:"Mar 21 – Apr 19",start:[3,21],end:[4,19],planet:"Mars",modern:"Mars",element:"Fire",quality:"Cardinal",about:"Often associated in astrology with initiative, courage and direct action."},
{ id:"taurus",name:"Taurus",symbol:"♉",dates:"Apr 20 – May 20",start:[4,20],end:[5,20],planet:"Venus",modern:"Venus",element:"Earth",quality:"Fixed",about:"Often associated with steadiness, patience, comfort and appreciation of beauty."},
{ id:"gemini",name:"Gemini",symbol:"♊",dates:"May 21 – Jun 20",start:[5,21],end:[6,20],planet:"Mercury",modern:"Mercury",element:"Air",quality:"Mutable",about:"Often associated with curiosity, communication and adaptability."},
{ id:"cancer",name:"Cancer",symbol:"♋",dates:"Jun 21 – Jul 22",start:[6,21],end:[7,22],planet:"Moon",modern:"Moon",element:"Water",quality:"Cardinal",about:"Often associated with care, memory, home and emotional sensitivity."},
{ id:"leo",name:"Leo",symbol:"♌",dates:"Jul 23 – Aug 22",start:[7,23],end:[8,22],planet:"Sun",modern:"Sun",element:"Fire",quality:"Fixed",about:"Often associated with creative expression, warmth and confidence."},
{ id:"virgo",name:"Virgo",symbol:"♍",dates:"Aug 23 – Sep 22",start:[8,23],end:[9,22],planet:"Mercury",modern:"Mercury",element:"Earth",quality:"Mutable",about:"Often associated with analysis, practical service and attention to detail."},
{ id:"libra",name:"Libra",symbol:"♎",dates:"Sep 23 – Oct 22",start:[9,23],end:[10,22],planet:"Venus",modern:"Venus",element:"Air",quality:"Cardinal",about:"Often associated with balance, partnership, fairness and harmony."},
{ id:"scorpio",name:"Scorpio",symbol:"♏",dates:"Oct 23 – Nov 21",start:[10,23],end:[11,21],planet:"Mars (traditional)",modern:"Pluto (modern co-ruler)",element:"Water",quality:"Fixed",about:"Often associated with intensity, determination, privacy and transformation."},
{ id:"sagittarius",name:"Sagittarius",symbol:"♐",dates:"Nov 22 – Dec 21",start:[11,22],end:[12,21],planet:"Jupiter",modern:"Jupiter",element:"Fire",quality:"Mutable",about:"Often associated with exploration, learning, optimism and broad perspectives."},
{ id:"capricorn",name:"Capricorn",symbol:"♑",dates:"Dec 22 – Jan 19",start:[12,22],end:[1,19],planet:"Saturn",modern:"Saturn",element:"Earth",quality:"Cardinal",about:"Often associated with discipline, responsibility, patience and long-term goals."},
{ id:"aquarius",name:"Aquarius",symbol:"♒",dates:"Jan 20 – Feb 18",start:[1,20],end:[2,18],planet:"Saturn (traditional)",modern:"Uranus (modern co-ruler)",element:"Air",quality:"Fixed",about:"Often associated with originality, independence and community-minded ideas."},
{ id:"pisces",name:"Pisces",symbol:"♓",dates:"Feb 19 – Mar 20",start:[2,19],end:[3,20],planet:"Jupiter (traditional)",modern:"Neptune (modern co-ruler)",element:"Water",quality:"Mutable",about:"Often associated with imagination, compassion and artistic sensitivity."}
];
function renderZodiacGuide(){
 const grid=document.getElementById("zodiacGrid");
 const select=document.getElementById("zodiacSign");
 if(!grid||!select)return;
 zodiacSigns.forEach(sign=>{
  const card=document.createElement("article");card.className="card zodiac-card";
  const art=document.createElement("div");art.className="zodiac-art";
  const graphic=document.createElementNS("http://www.w3.org/2000/svg","svg");graphic.setAttribute("viewBox","0 0 120 120");graphic.setAttribute("role","img");graphic.setAttribute("aria-label",sign.name+" zodiac symbol");
  const use=document.createElementNS("http://www.w3.org/2000/svg","use");use.setAttribute("href","/zodiac-art.svg#"+sign.id);graphic.appendChild(use);art.appendChild(graphic);
  const heading=document.createElement("h3");heading.textContent=sign.symbol+" "+sign.name;
  const date=document.createElement("p");date.textContent=sign.dates;
  const ruler=document.createElement("p");ruler.className="zodiac-ruler";ruler.textContent="Ruling planet: "+sign.planet+(sign.modern!==sign.planet?" · "+sign.modern:"");
  const traits=document.createElement("p");traits.textContent=sign.about;
  const meta=document.createElement("small");meta.textContent=sign.element+" · "+sign.quality;
  const coverLink=document.createElement("a");coverLink.className="zodiac-cover-link";coverLink.href="/covers.html#"+sign.id;coverLink.textContent="View matching zodiac cover ↗";coverLink.setAttribute("aria-label","View the "+sign.name+" zodiac cover");
  card.append(art,heading,date,ruler,traits,meta,coverLink);grid.appendChild(card);
  const option=document.createElement("option");option.value=sign.id;option.textContent=sign.name+" ("+sign.symbol+")";select.appendChild(option);
 });
}
function identifyZodiac(dateValue){
 if(!dateValue)return null;
 const parsed=new Date(dateValue+"T12:00:00");
 if(Number.isNaN(parsed.getTime()))return null;
 const month=parsed.getMonth()+1,day=parsed.getDate(),key=month*100+day;
 return zodiacSigns.find(sign=>{
  const start=sign.start[0]*100+sign.start[1],end=sign.end[0]*100+sign.end[1];
  return start<=end?key>=start&&key<=end:key>=start||key<=end;
 })||null;
}
const zodiacDate=document.getElementById("zodiacBirthDate");
const zodiacSelect=document.getElementById("zodiacSign");
zodiacDate?.addEventListener("change",()=>{
 const sign=identifyZodiac(zodiacDate.value);
 if(sign&&zodiacSelect)zodiacSelect.value=sign.id;
 const status=document.getElementById("zodiacStatus");
 if(status)status.textContent=sign?"Your tropical sun-sign date range corresponds to "+sign.name+". Please note that exact boundary dates can vary by year and time zone.":"";
});
zodiacSelect?.addEventListener("change",()=>{
 const status=document.getElementById("zodiacStatus");
 if(status)status.textContent="";
});
document.getElementById("zodiacAskForm")?.addEventListener("submit",event=>{
 event.preventDefault();
 const sign=zodiacSigns.find(item=>item.id===zodiacSelect?.value)||identifyZodiac(zodiacDate?.value);
 const question=document.getElementById("zodiacQuestion")?.value.trim();
 const status=document.getElementById("zodiacStatus");
 if(!sign){if(status)status.textContent="Please choose a zodiac sign or enter your birth date.";return;}
 if(!question||question.length<5){if(status)status.textContent="Please enter a question of at least five characters.";return;}
 const message="Hello ASTRO Customer Support. Please help me understand this zodiac sign.\nSign: "+sign.name+" "+sign.symbol+"\nDate range: "+sign.dates+"\nTraditional ruling planet: "+sign.planet+"\nQuestion: "+question+"\nPlease explain this as an astrological/cultural tradition, not a guaranteed prediction.";
 if(status)status.textContent="Opening WhatsApp with your question. Review the message and send it to contact ASTRO.";
 window.open("https://wa.me/2349033030292?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
});

renderZodiacGuide();
applyLanguage(languageSelect?.value||"en");


// Location-aware planetary hours: all calculations run locally in the customer's browser.
const CHALDEAN_PLANETS=["Saturn","Jupiter","Mars","Sun","Venus","Mercury","Moon"];
const PLANET_DETAILS={
 Saturn:{name:"Zohal",english:"Saturn",rating:"Unfavourable",key:"unfavourable",influence:"Traditionally classified as unfavourable."},
 Jupiter:{name:"Mushtari",english:"Jupiter",rating:"Excellent",key:"excellent",influence:"Traditionally classified as excellent."},
 Mars:{name:"Mirrikh",english:"Mars",rating:"Unfavourable",key:"unfavourable",influence:"Traditionally classified as unfavourable."},
 Sun:{name:"Shams",english:"Sun",rating:"Good",key:"good",influence:"Traditionally classified as good."},
 Venus:{name:"Zohra",english:"Venus",rating:"Excellent",key:"excellent",influence:"Traditionally classified as excellent."},
 Mercury:{name:"Otarid",english:"Mercury",rating:"Normal",key:"normal",influence:"Traditionally classified as normal."},
 Moon:{name:"Qamar",english:"Moon",rating:"Good",key:"good",influence:"Traditionally classified as good."}
};
const WEEKDAY_RULERS=["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn"];
let planetaryPosition=null;
let planetaryPeriod="day";
let planetaryWatchId=null;
let planetaryTimer=null;
let planetaryLastCalculation=null;
let planetaryLastLocalDate=null;
const planetaryById=id=>document.getElementById(id);
function localDateForZone(date,zone){
 try{return new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit"}).format(date);}
 catch{return date.toISOString().slice(0,10);}
}
function parseDateParts(value){const [year,month,day]=value.split("-").map(Number);return {year,month,day};}
function dayOfYear(year,month,day){return Math.floor((Date.UTC(year,month-1,day)-Date.UTC(year,0,1))/86400000)+1;}
function solarEvents(dateValue,latitude,longitude){
 const {year,month,day}=parseDateParts(dateValue);
 const n=dayOfYear(year,month,day);
 const gamma=2*Math.PI/365*(n-1);
 const equation=229.18*(0.000075+0.001868*Math.cos(gamma)-0.032077*Math.sin(gamma)-0.014615*Math.cos(2*gamma)-0.040849*Math.sin(2*gamma));
 const declination=0.006918-0.399912*Math.cos(gamma)+0.070257*Math.sin(gamma)-0.006758*Math.cos(2*gamma)+0.000907*Math.sin(2*gamma)-0.002697*Math.cos(3*gamma)+0.00148*Math.sin(3*gamma);
 const lat=latitude*Math.PI/180;
 const cosine=(Math.cos(90.833*Math.PI/180)/(Math.cos(lat)*Math.cos(declination)))-Math.tan(lat)*Math.tan(declination);
 if(!Number.isFinite(cosine)||cosine>1||cosine< -1)return null;
 const hourAngle=Math.acos(cosine)*180/Math.PI;
 const sunriseMinutes=720-4*(longitude+hourAngle)-equation;
 const sunsetMinutes=720-4*(longitude-hourAngle)-equation;
 const midnight=Date.UTC(year,month-1,day);
 return {sunrise:new Date(midnight+sunriseMinutes*60000),sunset:new Date(midnight+sunsetMinutes*60000),solarNoon:new Date(midnight+(720-4*longitude-equation)*60000)};
}
function formatLocalTime(date,zone,withSeconds=false){
 return new Intl.DateTimeFormat(document.documentElement.lang||"en",{timeZone:zone,hour:"2-digit",minute:"2-digit",...(withSeconds?{second:"2-digit"}:{}),hourCycle:"h23"}).format(date);
}
function planetaryHourRows(dateValue,period,position){
 const {year,month,day}=parseDateParts(dateValue);
 const today=solarEvents(dateValue,position.latitude,position.longitude);
 const tomorrowDate=new Date(Date.UTC(year,month-1,day+1)).toISOString().slice(0,10);
 const tomorrowParts=parseDateParts(tomorrowDate);
 const tomorrow=solarEvents(tomorrowDate,position.latitude,position.longitude);
 if(!today||!tomorrow)return {error:"Sunrise or sunset is unavailable for this date and location (for example, during polar day or night)."};
 const start=period==="day"?today.sunrise:today.sunset;
 const end=period==="day"?today.sunset:tomorrow.sunrise;
 if(end<=start)return {error:"Solar interval could not be calculated for this date."};
 const weekday=new Date(Date.UTC(year,month-1,day)).getUTCDay();
 const firstPlanet=WEEKDAY_RULERS[weekday];
 const firstIndex=CHALDEAN_PLANETS.indexOf(firstPlanet);
 const duration=(end-start)/12;
 const now=Date.now();
 const rows=Array.from({length:12},(_,i)=>{
  const rowStart=new Date(start.getTime()+duration*i);
  const rowEnd=new Date(start.getTime()+duration*(i+1));
  const planet=CHALDEAN_PLANETS[(firstIndex+(period==="day"?i:12+i))%7];
  const details=PLANET_DETAILS[planet];
  return {number:i+1,planet,details,start:rowStart,end:rowEnd,active:now>=rowStart.getTime()&&now<rowEnd.getTime()};
 });
 return {rows,sunrise:today.sunrise,sunset:today.sunset,solarNoon:today.solarNoon,start,end};
}
function renderPlanetaryHours(){
 const list=planetaryById("planetaryHoursList");
 if(!list||!planetaryPosition)return;
 const dateInput=planetaryById("planetaryDate");
 const dateValue=dateInput?.value;
 if(!dateValue)return;
 const result=planetaryHourRows(dateValue,planetaryPeriod,planetaryPosition);
 const zone=planetaryPosition.timeZone;
 planetaryById("planetaryDateLabel").textContent=new Intl.DateTimeFormat(document.documentElement.lang||"en",{dateStyle:"full",timeZone:"UTC"}).format(new Date(dateValue+"T12:00:00Z"));
 planetaryById("planetaryListTitle").textContent=planetaryPeriod==="day"?"Day planetary hours":"Night planetary hours";
 if(result.error){list.replaceChildren();const p=document.createElement("p");p.className="planetary-empty";p.textContent=result.error;list.appendChild(p);planetaryById("planetaryCurrentName").textContent="No solar calculation";planetaryById("planetaryCurrentDetails").textContent=result.error;planetaryById("planetaryCountdown").textContent="";return;}
 planetaryById("planetarySunrise").textContent=formatLocalTime(result.sunrise,zone);
 planetaryById("planetarySunset").textContent=formatLocalTime(result.sunset,zone);
 planetaryById("planetarySolarNoon").textContent="Solar noon: "+formatLocalTime(result.solarNoon,zone);
 list.replaceChildren();
 result.rows.forEach(row=>{
  const item=document.createElement("article");item.className="planetary-hour rating-"+row.details.key+(row.active?" is-current":"");item.setAttribute("role","listitem");
  const number=document.createElement("span");number.className="planetary-hour-number";number.textContent=String(row.number).padStart(2,"0");
  const planet=document.createElement("div");planet.className="planetary-hour-planet";
  const name=document.createElement("strong");name.textContent=row.details.name+" · "+row.details.english;
  const rating=document.createElement("span");rating.className="planetary-rating";rating.textContent=row.details.rating;
  planet.append(name,rating);
  const range=document.createElement("time");range.className="planetary-hour-range";range.dateTime=row.start.toISOString();range.textContent=formatLocalTime(row.start,zone)+" – "+formatLocalTime(row.end,zone);
  item.append(number,planet,range);
  if(row.active){const active=document.createElement("span");active.className="planetary-active-label";active.textContent="NOW";item.appendChild(active);}
  list.appendChild(item);
 });
 const current=result.rows.find(row=>row.active);
 if(current){
  planetaryById("planetaryCurrentName").textContent=current.details.name+" · "+current.details.english;
  planetaryById("planetaryCurrentDetails").textContent=current.details.rating+" · "+formatLocalTime(current.start,zone)+" – "+formatLocalTime(current.end,zone)+". "+current.details.influence;
  const remaining=Math.max(0,Math.ceil((current.end-Date.now())/1000));
  planetaryById("planetaryCountdown").textContent="Time remaining: "+String(Math.floor(remaining/3600)).padStart(2,"0")+":"+String(Math.floor(remaining%3600/60)).padStart(2,"0")+":"+String(remaining%60).padStart(2,"0");
 }else{
  planetaryById("planetaryCurrentName").textContent="Between calculated periods";
  planetaryById("planetaryCurrentDetails").textContent="The current time is outside this selected date's "+planetaryPeriod+" interval. Select the other tab or today's local date.";
  planetaryById("planetaryCountdown").textContent="";
 }
}

const CHOGHADIYA_DAY=[
 ["Udveg","Char","Labh","Amrit","Kaal","Shubh","Rog","Udveg"],
 ["Amrit","Kaal","Shubh","Rog","Udveg","Char","Labh","Amrit"],
 ["Rog","Udveg","Char","Labh","Amrit","Kaal","Shubh","Rog"],
 ["Labh","Amrit","Kaal","Shubh","Rog","Udveg","Char","Labh"],
 ["Shubh","Rog","Udveg","Char","Labh","Amrit","Kaal","Shubh"],
 ["Char","Labh","Amrit","Kaal","Shubh","Rog","Udveg","Char"],
 ["Kaal","Shubh","Rog","Udveg","Char","Labh","Amrit","Kaal"]
];
const CHOGHADIYA_NIGHT=[
 ["Shubh","Amrit","Char","Rog","Kaal","Labh","Udveg","Shubh"],
 ["Char","Rog","Kaal","Labh","Udveg","Shubh","Amrit","Char"],
 ["Kaal","Labh","Udveg","Shubh","Amrit","Char","Rog","Kaal"],
 ["Udveg","Shubh","Amrit","Char","Rog","Kaal","Labh","Udveg"],
 ["Amrit","Char","Rog","Kaal","Labh","Udveg","Shubh","Amrit"],
 ["Rog","Kaal","Labh","Udveg","Shubh","Amrit","Char","Rog"],
 ["Labh","Udveg","Shubh","Amrit","Char","Rog","Kaal","Labh"]
];
const CHOGHADIYA_INFO={
 Amrit:{meaning:"Nectar",className:"auspicious",label:"Auspicious",planet:"Moon"},
 Shubh:{meaning:"Auspicious",className:"auspicious",label:"Auspicious",planet:"Jupiter"},
 Labh:{meaning:"Gain",className:"auspicious",label:"Auspicious",planet:"Mercury"},
 Char:{meaning:"Movement (also called Chal)",className:"neutral",label:"Neutral",planet:"Venus"},
 Rog:{meaning:"Illness",className:"avoid",label:"Traditionally avoided",planet:"Mars"},
 Kaal:{meaning:"Time",className:"avoid",label:"Traditionally avoided",planet:"Saturn"},
 Udveg:{meaning:"Disturbance",className:"avoid",label:"Traditionally avoided",planet:"Sun"}
};
let choghadiyaPeriod="day";
function choghadiyaRows(dateValue,period,position){
 const {year,month,day}=parseDateParts(dateValue);
 const today=solarEvents(dateValue,position.latitude,position.longitude);
 const tomorrowDate=new Date(Date.UTC(year,month-1,day+1)).toISOString().slice(0,10);
 const tomorrow=solarEvents(tomorrowDate,position.latitude,position.longitude);
 if(!today||!tomorrow)return {error:"Sunrise or sunset is unavailable for this date and location."};
 const start=period==="day"?today.sunrise:today.sunset;
 const end=period==="day"?today.sunset:tomorrow.sunrise;
 if(end<=start)return {error:"The local solar interval could not be calculated."};
 const weekday=new Date(Date.UTC(year,month-1,day)).getUTCDay();
 const sequence=(period==="day"?CHOGHADIYA_DAY:CHOGHADIYA_NIGHT)[weekday];
 const duration=(end-start)/8,now=Date.now();
 return {start,end,rows:sequence.map((name,i)=>({
  number:i+1,name,info:CHOGHADIYA_INFO[name],
  start:new Date(start.getTime()+duration*i),
  end:new Date(start.getTime()+duration*(i+1)),
  active:now>=start.getTime()+duration*i&&now<start.getTime()+duration*(i+1)
 }))};
}
function renderChoghadiya(){
 const list=planetaryById("choghadiyaList");
 if(!list||!planetaryPosition)return;
 const dateValue=planetaryById("choghadiyaDate")?.value;
 if(!dateValue)return;
 const zone=planetaryPosition.timeZone;
 const result=choghadiyaRows(dateValue,choghadiyaPeriod,planetaryPosition);
 planetaryById("choghadiyaDateLabel").textContent=new Intl.DateTimeFormat(document.documentElement.lang||"en",{dateStyle:"full",timeZone:"UTC"}).format(new Date(dateValue+"T12:00:00Z"));
 planetaryById("choghadiyaListTitle").textContent=choghadiyaPeriod==="day"?"Day Choghadiya":"Night Choghadiya";
 planetaryById("choghadiyaMethodNote").textContent=choghadiyaPeriod==="day"?"Eight equal parts from local sunrise to sunset.":"Eight equal parts from local sunset to the following sunrise.";
 if(result.error){list.replaceChildren();const p=document.createElement("p");p.className="planetary-empty";p.textContent=result.error;list.appendChild(p);planetaryById("choghadiyaCurrentName").textContent="No solar calculation";planetaryById("choghadiyaCurrentDetails").textContent=result.error;planetaryById("choghadiyaCountdown").textContent="";return;}
 list.replaceChildren();
 result.rows.forEach(row=>{
  const item=document.createElement("article");item.className="planetary-hour choghadiya-hour choghadiya-"+row.info.className+(row.active?" is-current":"");item.setAttribute("role","listitem");
  const number=document.createElement("span");number.className="planetary-hour-number";number.textContent=String(row.number).padStart(2,"0");
  const details=document.createElement("div");details.className="planetary-hour-planet";
  const name=document.createElement("strong");name.textContent=row.name+(row.name==="Char"?" (Chal)":"");
  const classification=document.createElement("span");classification.className="planetary-rating";classification.textContent=row.info.label+" · "+row.info.meaning+" · "+row.info.planet;
  details.append(name,classification);
  const range=document.createElement("time");range.className="planetary-hour-range";range.dateTime=row.start.toISOString();range.textContent=formatLocalTime(row.start,zone)+" – "+formatLocalTime(row.end,zone);
  item.append(number,details,range);
  if(row.active){const active=document.createElement("span");active.className="planetary-active-label";active.textContent="NOW";item.appendChild(active);}
  list.appendChild(item);
 });
 const current=result.rows.find(row=>row.active);
 if(current){
  planetaryById("choghadiyaCurrentName").textContent=current.name+(current.name==="Char"?" (Chal)":"");
  planetaryById("choghadiyaCurrentDetails").textContent=current.info.label+" · "+current.info.meaning+". Traditional ruler: "+current.info.planet+". "+formatLocalTime(current.start,zone)+" – "+formatLocalTime(current.end,zone)+".";
  const remaining=Math.max(0,Math.ceil((current.end-Date.now())/1000));
  planetaryById("choghadiyaCountdown").textContent="Time remaining: "+String(Math.floor(remaining/3600)).padStart(2,"0")+":"+String(Math.floor(remaining%3600/60)).padStart(2,"0")+":"+String(remaining%60).padStart(2,"0");
 }else{
  planetaryById("choghadiyaCurrentName").textContent="Not within this selected period";
  planetaryById("choghadiyaCurrentDetails").textContent="Select the date and day/night period that contains the current local time.";
  planetaryById("choghadiyaCountdown").textContent="";
 }
}
function initializeChoghadiya(){
 const date=planetaryById("choghadiyaDate");
 if(!date)return;
 date.addEventListener("change",renderChoghadiya);
 const day=planetaryById("choghadiyaDayTab"),night=planetaryById("choghadiyaNightTab");
 day?.addEventListener("click",()=>{choghadiyaPeriod="day";day.classList.add("is-active");night?.classList.remove("is-active");day.setAttribute("aria-selected","true");night?.setAttribute("aria-selected","false");renderChoghadiya();});
 night?.addEventListener("click",()=>{choghadiyaPeriod="night";night.classList.add("is-active");day?.classList.remove("is-active");night.setAttribute("aria-selected","true");day?.setAttribute("aria-selected","false");renderChoghadiya();});
}

function refreshPlanetaryLocation(position){
 const coords=position.coords;
 planetaryPosition={latitude:coords.latitude,longitude:coords.longitude,accuracy:coords.accuracy,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC"};
 planetaryById("planetaryLocationTitle").textContent="Your detected location";
 planetaryById("planetaryLocationStatus").textContent="Location acquired. ASTRO will refresh the calculation when your device reports a position change.";
 planetaryById("planetaryCoordinates").textContent="Latitude "+coords.latitude.toFixed(6)+" · Longitude "+coords.longitude.toFixed(6)+" · GPS accuracy ±"+Math.round(coords.accuracy)+" m. Stored only in this page session.";
 planetaryById("planetaryTimezone").textContent=planetaryPosition.timeZone;
 const dateInput=planetaryById("planetaryDate");
 if(dateInput&&!dateInput.value)dateInput.value=localDateForZone(new Date(),planetaryPosition.timeZone);
 const chDate=planetaryById("choghadiyaDate");if(chDate&&!chDate.value)chDate.value=localDateForZone(new Date(),planetaryPosition.timeZone);
 planetaryById("planetaryLocalDate").textContent=new Intl.DateTimeFormat(document.documentElement.lang||"en",{dateStyle:"full",timeZone:planetaryPosition.timeZone}).format(new Date());
 planetaryById("planetaryLocalTime").textContent=formatLocalTime(new Date(),planetaryPosition.timeZone,true);
 planetaryLastCalculation=Date.now();
 renderPlanetaryHours();
 renderChoghadiya();
}
function planetaryLocationError(error){
 const status=planetaryById("planetaryLocationStatus");
 if(!status)return;
 const messages={1:"Location permission was denied. Enable location access for this site in your browser settings, then try again.",2:"Your device could not determine its location. Check GPS/location services and try again.",3:"The location request timed out. Please try again."};
 status.textContent=messages[error?.code]||"Location is unavailable. You can try again or use your device's browser location settings.";
}
function requestPlanetaryLocation(){
 const button=planetaryById("planetaryLocateButton");
 if(!navigator.geolocation){planetaryLocationError({code:2});return;}
 button.disabled=true;button.textContent="Detecting location…";
 navigator.geolocation.getCurrentPosition(position=>{
  refreshPlanetaryLocation(position);button.disabled=false;button.textContent="Refresh my location";
  if(planetaryWatchId===null&&navigator.geolocation.watchPosition){
   planetaryWatchId=navigator.geolocation.watchPosition(refreshPlanetaryLocation,()=>{}, {enableHighAccuracy:true,maximumAge:60000,timeout:20000});
  }
 },error=>{planetaryLocationError(error);button.disabled=false;button.textContent="Try location again";},{enableHighAccuracy:true,maximumAge:30000,timeout:20000});
}
function initializePlanetaryClock(){
 const locate=planetaryById("planetaryLocateButton");
 if(!locate)return;
 locate.addEventListener("click",requestPlanetaryLocation);
 planetaryById("planetaryDate")?.addEventListener("change",renderPlanetaryHours);
 const day=planetaryById("planetaryDayTab"),night=planetaryById("planetaryNightTab");
 day?.addEventListener("click",()=>{planetaryPeriod="day";day.classList.add("is-active");night?.classList.remove("is-active");day.setAttribute("aria-selected","true");night?.setAttribute("aria-selected","false");renderPlanetaryHours();});
 night?.addEventListener("click",()=>{planetaryPeriod="night";night.classList.add("is-active");day?.classList.remove("is-active");night.setAttribute("aria-selected","true");day?.setAttribute("aria-selected","false");renderPlanetaryHours();});
 if(planetaryTimer)clearInterval(planetaryTimer);
 planetaryTimer=window.setInterval(()=>{
  if(!planetaryPosition)return;
  const now=new Date();
  planetaryById("planetaryLocalTime").textContent=formatLocalTime(now,planetaryPosition.timeZone,true);
  const localDate=localDateForZone(now,planetaryPosition.timeZone);
  if(planetaryById("planetaryDate").value===planetaryLastLocalDate||!planetaryById("planetaryDate").value){
   if(planetaryById("planetaryDate").value!==localDate)planetaryById("planetaryDate").value=localDate;
  }
  if(planetaryById("choghadiyaDate").value===planetaryLastLocalDate||!planetaryById("choghadiyaDate").value){
   if(planetaryById("choghadiyaDate").value!==localDate)planetaryById("choghadiyaDate").value=localDate;
  }
  planetaryLastLocalDate=localDate;
  renderPlanetaryHours();
  renderChoghadiya();
 },1000);
 // Use an existing permission only. Never trigger a first-time location prompt automatically.
 const locationStatus=planetaryById("planetaryLocationStatus");
 if(navigator.permissions?.query){
  navigator.permissions.query({name:"geolocation"}).then(permission=>{
   if(permission.state==="granted")requestPlanetaryLocation();
   else if(permission.state==="denied")planetaryLocationError({code:1});
   else if(locationStatus)locationStatus.textContent="Your location has not been requested. Select “Detect my location” when you are ready; your coordinates stay on this device.";
  }).catch(()=>{
   if(locationStatus)locationStatus.textContent="Select “Detect my location” to grant location access. Your coordinates stay on this device.";
  });
 }else if(locationStatus){
  locationStatus.textContent="Select “Detect my location” to grant location access. Your coordinates stay on this device.";
 }
}

initializeChoghadiya();
initializePlanetaryClock();
