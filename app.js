const stations=["Al-Sharatain","Al-Butain","Al-Thurayya","Al-Dabaran","Al-Haqa","Al-Hana","Al-Dhira","Al-Nathra","Al-Tarf","Al-Jabha","Al-Zubra","Al-Sarfa","Al-Awwa","Al-Simak","Al-Ghafr","Al-Zubana","Al-Iklil","Al-Qalb","Al-Shawla","Al-Naaim","Al-Balda","Saad Al-Dhabih","Saad Al-Bula","Saad Al-Suud","Saad Al-Akhbiya","Al-Fargh Al-Muqaddam","Al-Fargh Al-Muakhar","Al-Rasha"];
const months=["Muharram","Safar","Rabi al-Awwal","Rabi al-Thani","Jumada al-Awwal","Jumada al-Thani","Rajab","Sha'ban","Ramadan","Shawwal","Dhu al-Qi'dah","Dhu al-Hijjah"];
const letters=["ا","ب","ت","ث","ج","ح","خ","د","ذ","ر","ز","س","ش","ص","ض","ط","ظ","ع","غ","ف","ق","ك","ل","م","ن","ه","و","ي"];

const translations={
en:{language:"Language",mainNav:"Main navigation",languageNote:"Interface translations are being expanded; source references remain in their original language.",navClock:"World clock",navMoon:"Moon stations",navHuruf:"28 Huruf",navCalendar:"Islamic months",navReferences:"Quran & Hadith",navLearning:"Daily learning",navContact:"Contact",navFeedback:"Feedback",worldClockTitle:"🌍 World clock",worldClockIntro:"Live local times in selected cities, using the time-zone database available in your browser.",clockNote:"Times are calculated on your device; check official sources for critical scheduling.",aboutTitle:"Welcome to ASTRO",aboutLead:"ASTRO is being developed as a broad reference library. The sections below distinguish available educational information from features that are still being prepared.",accuracy:"Accuracy note:",accuracyText:"Astronomy and calendar explanations are educational references, not predictions about personal events or substitutes for qualified religious guidance. Religious texts and rulings will be published only with traceable sources and careful review.",moonTitle:"🌙 The 28 Moon Stations",moonLead:"The traditional manazil al-qamar divide the Moon's apparent path into 28 stations. This list is a reference, not a calculation of tonight's observed station.",hurufTitle:"ا 28 Huruf",hurufLead:"An introductory Arabic-letter reference. Pronunciation, writing forms and examples will be added with reviewed learning material.",calendarTitle:"📅 The 12 Islamic Months",calendarLead:"The Hijri calendar is lunar. Month beginnings depend on the calendar authority and local moon-sighting or calculation method.",referencesTitle:"📖 Quran and Hadith references",referencesLead:"This section is reserved for references with surah/ayah details, Hadith collection and numbering, and source notes. No unsourced quotation is presented as verified content.",learningTitle:"✨ Daily learning — 365 posts planned",learningLead:"A year-round learning collection is planned. Daily posts will be published only after their content and sources are reviewed.",contactTitle:"💬 Contact ASTRO on WhatsApp",contactLead:"Have a question about ASTRO, learning resources or your next steps? Contact the ASTRO project on WhatsApp.",contactButton:"Contact ASTRO on WhatsApp",feedbackTitle:"💬 Help improve ASTRO",feedbackLead:"Send a correction, suggestion or accessibility issue. Please do not include private or sensitive personal information.",sendFeedback:"Send feedback",footer:"Built for accessible learning. Features marked as planned are not yet available."},
ha:{language:"Harshe",mainNav:"Babban menu",languageNote:"Ana ci gaba da fassara manhajar; bayanan tushe za su kasance cikin harshensu na asali.",navClock:"Agogon duniya",navMoon:"Tashoshin wata",navHuruf:"Haruffa 28",navCalendar:"Watannin Musulunci",navReferences:"Alƙur'ani da Hadisi",navLearning:"Koyon yau da kullum",navContact:"Tuntuɓa",navFeedback:"Ra'ayi",worldClockTitle:"🌍 Agogon duniya",worldClockIntro:"Lokacin yanzu a wasu birane, ta amfani da bayanan yankunan lokaci na na'urarka.",clockNote:"Ana ƙididdige lokaci a na'urarka; tabbatar da muhimman lokuta daga tushe na hukuma.",aboutTitle:"Barka da zuwa ASTRO",aboutLead:"Ana gina ASTRO a matsayin babban ɗakin karatu na bayanai. An bambanta bayanan da ake da su da abubuwan da ake shiryawa.",accuracy:"Bayani kan inganci:",accuracyText:"Bayanan taurari da kalanda na ilimi ne; ba hasashen abubuwan da za su faru ba kuma ba madadin jagorancin ƙwararren malamin addini ba ne. Za a wallafa nassosin addini ne kawai tare da ingantattun tushe da dubawa.",moonTitle:"🌙 Tashoshin Wata 28",moonLead:"Manazil al-qamar na gargajiya sun raba tafarkin bayyanar wata zuwa tasha 28. Wannan jerin bayani ne, ba lissafin tashar watan da ake gani a daren yau ba.",hurufTitle:"ا Haruffa 28",hurufLead:"Gabatarwa kan haruffan Larabci. Za a ƙara furuci, siffofin rubutu da misalai bayan tantance kayan koyarwa.",calendarTitle:"📅 Watannin Musulunci 12",calendarLead:"Kalandar Hijira kalandar wata ce. Farkon wata ya danganta da hukuma da hanyar duban wata ko lissafi.",referencesTitle:"📖 Nassoshin Alƙur'ani da Hadisi",referencesLead:"An tanadi wannan sashe domin nassoshi masu bayanin sura/aya, littafin Hadisi, lamba da tushen bayani. Ba a gabatar da zance marar tushe a matsayin tabbatacce.",learningTitle:"✨ Koyon yau da kullum — an tsara rubuce-rubuce 365",learningLead:"Ana shirin tarin darussa na shekara. Za a wallafa darussa ne bayan an duba bayanansu da tushe.",contactTitle:"💬 Tuntuɓi ASTRO ta WhatsApp",contactLead:"Kana da tambaya game da ASTRO ko kayan koyo? Tuntuɓi aikin ASTRO ta WhatsApp.",contactButton:"Tuntuɓi ASTRO ta WhatsApp",feedbackTitle:"💬 Taimaka wajen inganta ASTRO",feedbackLead:"Aika gyara, shawara ko matsalar amfani. Kada ka saka bayanan sirri ko masu matuƙar muhimmanci.",sendFeedback:"Aika ra'ayi",footer:"An gina shi domin sauƙaƙa koyo. Abubuwan da aka ce ana shiryawa ba su samuwa tukuna."},
ar:{language:"اللغة",mainNav:"التنقل الرئيسي",languageNote:"نعمل على توسيع ترجمة الواجهة؛ وتبقى المراجع بلغاتها الأصلية.",navClock:"الساعة العالمية",navMoon:"منازل القمر",navHuruf:"الحروف الثمانية والعشرون",navCalendar:"الأشهر الهجرية",navReferences:"القرآن والحديث",navLearning:"التعلم اليومي",navContact:"اتصل بنا",navFeedback:"الملاحظات",worldClockTitle:"🌍 الساعة العالمية",worldClockIntro:"الأوقات المحلية الحالية في مدن مختارة باستخدام بيانات المناطق الزمنية في جهازك.",clockNote:"يُحسب الوقت على جهازك؛ تحقق من المصادر الرسمية للمواعيد المهمة.",aboutTitle:"مرحباً بك في ASTRO",aboutLead:"يجري تطوير ASTRO كمكتبة مرجعية واسعة، مع توضيح الفرق بين المعلومات المتاحة والميزات قيد الإعداد.",accuracy:"ملاحظة حول الدقة:",accuracyText:"المعلومات الفلكية والتقويمية تعليمية وليست تنبؤات بالأحداث الشخصية ولا بديلاً عن الإرشاد الديني المؤهل. لن تُنشر النصوص والأحكام الدينية إلا بمصادر قابلة للتتبع ومراجعة دقيقة.",moonTitle:"🌙 منازل القمر الثمانية والعشرون",moonLead:"تقسم المنازل التقليدية مسار القمر الظاهري إلى 28 منزلاً. هذه قائمة مرجعية وليست حساباً للمنزلة المرصودة الليلة.",hurufTitle:"ا الحروف الثمانية والعشرون",hurufLead:"مرجع تمهيدي للحروف العربية. ستضاف النطق وأشكال الكتابة والأمثلة بعد مراجعة المواد التعليمية.",calendarTitle:"📅 الأشهر الهجرية الاثنا عشر",calendarLead:"التقويم الهجري قمري. وتعتمد بدايات الأشهر على الجهة المختصة وطريقة رؤية الهلال أو الحساب.",referencesTitle:"📖 مراجع القرآن والحديث",referencesLead:"هذا القسم مخصص للمراجع مع تفاصيل السورة والآية ومجموعة الحديث ورقمه وملاحظات المصدر. لا يُعرض اقتباس بلا مصدر على أنه موثق.",learningTitle:"✨ التعلم اليومي — 365 منشوراً مخططاً",learningLead:"يجري إعداد مجموعة تعليمية على مدار العام. ولن تُنشر المواد اليومية إلا بعد مراجعة محتواها ومصادرها.",contactTitle:"💬 تواصل مع ASTRO عبر واتساب",contactLead:"هل لديك سؤال عن ASTRO أو مواد التعلم؟ تواصل مع مشروع ASTRO عبر واتساب.",contactButton:"تواصل مع ASTRO عبر واتساب",feedbackTitle:"💬 ساعد في تحسين ASTRO",feedbackLead:"أرسل تصحيحاً أو اقتراحاً أو ملاحظة حول سهولة الوصول. يرجى عدم إرسال معلومات شخصية أو حساسة.",sendFeedback:"إرسال الملاحظات",footer:"صُمم لدعم التعلم الميسر. الميزات الموضحة بأنها مخطط لها غير متاحة بعد."},
fr:{language:"Langue",mainNav:"Navigation principale",languageNote:"Les traductions de l’interface sont en cours; les références restent dans leur langue d’origine.",navClock:"Horloge mondiale",navMoon:"Stations lunaires",navHuruf:"28 lettres",navCalendar:"Mois islamiques",navReferences:"Coran et Hadith",navLearning:"Apprentissage quotidien",navContact:"Contact",navFeedback:"Avis",worldClockTitle:"🌍 Horloge mondiale",worldClockIntro:"Heures locales en direct dans plusieurs villes, selon la base de fuseaux horaires de votre navigateur.",clockNote:"Les heures sont calculées sur votre appareil; vérifiez les sources officielles pour les horaires importants.",aboutTitle:"Bienvenue sur ASTRO",aboutLead:"ASTRO est développé comme une vaste bibliothèque de référence. Les informations disponibles sont distinguées des fonctions encore en préparation.",accuracy:"Note sur l’exactitude :",accuracyText:"Les explications astronomiques et calendaires sont éducatives; elles ne prédisent pas les événements personnels et ne remplacent pas les conseils religieux qualifiés. Les textes et avis religieux ne seront publiés qu’avec des sources vérifiables et une révision attentive.",moonTitle:"🌙 Les 28 stations lunaires",moonLead:"Les manazil al-qamar traditionnels divisent le parcours apparent de la Lune en 28 stations. Cette liste est une référence, pas un calcul de la station observée ce soir.",hurufTitle:"ا Les 28 lettres",hurufLead:"Une introduction aux lettres arabes. La prononciation, les formes écrites et les exemples seront ajoutés après vérification des ressources pédagogiques.",calendarTitle:"📅 Les 12 mois islamiques",calendarLead:"Le calendrier hégirien est lunaire. Le début des mois dépend de l’autorité compétente et de la méthode d’observation ou de calcul.",referencesTitle:"📖 Références du Coran et des Hadiths",referencesLead:"Cette section accueillera des références avec sourate/verset, recueil et numéro du Hadith, ainsi que des notes de source. Aucune citation non sourcée ne sera présentée comme vérifiée.",learningTitle:"✨ Apprentissage quotidien — 365 publications prévues",learningLead:"Une collection annuelle est en préparation. Les publications ne seront mises en ligne qu’après vérification de leur contenu et de leurs sources.",contactTitle:"💬 Contacter ASTRO sur WhatsApp",contactLead:"Une question sur ASTRO ou les ressources d’apprentissage ? Contactez le projet ASTRO sur WhatsApp.",contactButton:"Contacter ASTRO sur WhatsApp",feedbackTitle:"💬 Aidez à améliorer ASTRO",feedbackLead:"Envoyez une correction, une suggestion ou un problème d’accessibilité. N’incluez aucune information privée ou sensible.",sendFeedback:"Envoyer un avis",footer:"Conçu pour faciliter l’apprentissage. Les fonctions indiquées comme prévues ne sont pas encore disponibles."}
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
  updateWorldClocks(locale);
}
const languageSelect=document.getElementById("languageSelect");
languageSelect?.addEventListener("change",()=>applyLanguage(languageSelect.value));

function updateWorldClocks(locale=document.documentElement.lang||"en"){
  const now=new Date();
  document.querySelectorAll(".clock-card").forEach(card=>{
    const zone=card.dataset.zone;
    const time=card.querySelector("time");
    if(!time) return;
    try{
      const formatter=new Intl.DateTimeFormat(locale,{hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23",timeZone:zone});
      const dateFormatter=new Intl.DateTimeFormat(locale,{weekday:"short",day:"numeric",month:"short",timeZone:zone});
      time.dateTime=now.toISOString();
      time.textContent=formatter.format(now);
      time.setAttribute("aria-label",zone+" "+time.textContent);
      const date=dateFormatter.format(now);
      const dateNode=card.querySelector(".clock-date");
      if(dateNode) dateNode.textContent=date;
    }catch{
      time.textContent="—";
    }
  });
}
function startWorldClock(){
  document.querySelectorAll(".clock-card").forEach(card=>{
    const date=document.createElement("small");
    date.className="clock-date";
    date.setAttribute("aria-hidden","true");
    card.appendChild(date);
  });
  updateWorldClocks();
  window.setInterval(()=>updateWorldClocks(),1000);
}

const addItems=(id,items,render)=>{const root=document.getElementById(id);if(!root)return;items.forEach((item,i)=>{const el=document.createElement(id==="months"?"li":"span");el.textContent=render(item,i);root.appendChild(el);});};
addItems("stations",stations,(s,i)=>String(i+1).padStart(2,"0")+" · "+s);
addItems("months",months,s=>s);
addItems("letters",letters,s=>s+" ");

document.getElementById("feedbackForm")?.addEventListener("submit",async event=>{
  event.preventDefault();
  const form=event.currentTarget;
  const status=document.getElementById("feedbackStatus");
  const data=Object.fromEntries(new FormData(form).entries());
  status.textContent="Sending…";
  try{
    const response=await fetch("/api/feedback",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||"Feedback could not be sent.");
    status.textContent="Thank you. Your feedback has been received.";
    form.reset();
  }catch(error){
    status.textContent=error.message==="Failed to fetch"?"Feedback service is not connected yet. Please try again later.":error.message;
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
  card.append(art,heading,date,ruler,traits,meta);grid.appendChild(card);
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
startWorldClock();
applyLanguage(languageSelect?.value||"en");
