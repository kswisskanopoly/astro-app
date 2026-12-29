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

startWorldClock();
applyLanguage(languageSelect?.value||"en");
