import { answerWithAstroAI } from "../../_lib/live-ai.js";

const json = (data, status = 200) => Response.json(data, {
  status,
  headers: {
    "Cache-Control": "no-store",
    "Pragma": "no-cache",
    "X-Content-Type-Options": "nosniff"
  }
});

const encoder = new TextEncoder();

function equalConstantTime(left, right) {
  if (typeof left !== "string" || typeof right !== "string" || left.length !== right.length) return false;
  let mismatch = 0;
  for (let i = 0; i < left.length; i += 1) mismatch |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return mismatch === 0;
}

async function verifySignature(rawBody, signatureHeader, appSecret) {
  if (!signatureHeader?.startsWith("sha256=") || !appSecret) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(appSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(rawBody)));
  const expected = "sha256=" + Array.from(digest, byte => byte.toString(16).padStart(2, "0")).join("");
  return equalConstantTime(expected, signatureHeader);
}


const zodiacBotSigns = [
  {name:"Aries",dates:"Mar 21–Apr 19",start:[3,21],end:[4,19],planet:"Mars",modern:"Mars",element:"Fire",quality:"Cardinal",meaning:"initiative, courage and direct action"},
  {name:"Taurus",dates:"Apr 20–May 20",start:[4,20],end:[5,20],planet:"Venus",modern:"Venus",element:"Earth",quality:"Fixed",meaning:"steadiness, patience, comfort and beauty"},
  {name:"Gemini",dates:"May 21–Jun 20",start:[5,21],end:[6,20],planet:"Mercury",modern:"Mercury",element:"Air",quality:"Mutable",meaning:"curiosity, communication and adaptability"},
  {name:"Cancer",dates:"Jun 21–Jul 22",start:[6,21],end:[7,22],planet:"Moon",modern:"Moon",element:"Water",quality:"Cardinal",meaning:"care, memory, home and emotional sensitivity"},
  {name:"Leo",dates:"Jul 23–Aug 22",start:[7,23],end:[8,22],planet:"Sun",modern:"Sun",element:"Fire",quality:"Fixed",meaning:"creative expression, warmth and confidence"},
  {name:"Virgo",dates:"Aug 23–Sep 22",start:[8,23],end:[9,22],planet:"Mercury",modern:"Mercury",element:"Earth",quality:"Mutable",meaning:"analysis, practical service and attention to detail"},
  {name:"Libra",dates:"Sep 23–Oct 22",start:[9,23],end:[10,22],planet:"Venus",modern:"Venus",element:"Air",quality:"Cardinal",meaning:"balance, partnership, fairness and harmony"},
  {name:"Scorpio",dates:"Oct 23–Nov 21",start:[10,23],end:[11,21],planet:"Mars (traditional)",modern:"Pluto (modern co-ruler)",element:"Water",quality:"Fixed",meaning:"intensity, determination, privacy and transformation"},
  {name:"Sagittarius",dates:"Nov 22–Dec 21",start:[11,22],end:[12,21],planet:"Jupiter",modern:"Jupiter",element:"Fire",quality:"Mutable",meaning:"exploration, learning, optimism and broad perspectives"},
  {name:"Capricorn",dates:"Dec 22–Jan 19",start:[12,22],end:[1,19],planet:"Saturn",modern:"Saturn",element:"Earth",quality:"Cardinal",meaning:"discipline, responsibility, patience and long-term goals"},
  {name:"Aquarius",dates:"Jan 20–Feb 18",start:[1,20],end:[2,18],planet:"Saturn (traditional)",modern:"Uranus (modern co-ruler)",element:"Air",quality:"Fixed",meaning:"originality, independence and community-minded ideas"},
  {name:"Pisces",dates:"Feb 19–Mar 20",start:[2,19],end:[3,20],planet:"Jupiter (traditional)",modern:"Neptune (modern co-ruler)",element:"Water",quality:"Mutable",meaning:"imagination, compassion and artistic sensitivity"}
];
function zodiacFromText(text) {
  const signName = zodiacBotSigns.find(sign => new RegExp("\\b" + sign.name + "\\b", "i").test(text));
  if (signName) return signName;
  let month = 0, day = 0;
  let match = text.match(/\b(?:19|20)\d{2}[-/.](0?[1-9]|1[0-2])[-/.](0?[1-9]|[12]\d|3[01])\b/);
  if (match) { month = Number(match[1]); day = Number(match[2]); }
  if (!month) {
    match = text.match(/\b(0?[1-9]|[12]\d|3[01])[-/.](0?[1-9]|1[0-2])[-/.](?:19|20)\d{2}\b/);
    if (match) { day = Number(match[1]); month = Number(match[2]); }
  }
  if (!month) return null;
  const check = new Date(Date.UTC(2024, month - 1, day));
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
  const key = month * 100 + day;
  return zodiacBotSigns.find(sign => {
    const start = sign.start[0] * 100 + sign.start[1], end = sign.end[0] * 100 + sign.end[1];
    return start <= end ? key >= start && key <= end : key >= start || key <= end;
  }) || null;
}
function zodiacReply(sign) {
  const ruler = sign.modern === sign.planet ? sign.planet : sign.planet + "; " + sign.modern;
  return [
    "ASTRO Zodiac Guide 🌟",
    "",
    "Your sign: " + sign.name,
    "Typical date range: " + sign.dates,
    "Ruling planet: " + ruler,
    "Element: " + sign.element,
    "Quality: " + sign.quality,
    "",
    "In common Western astrology, " + sign.name + " is traditionally associated with " + sign.meaning + ". These are cultural/astrological interpretations, not scientific personality assessments or guaranteed predictions. Exact sign boundaries can vary by year, birth time and time zone.",
    "",
    "You can ask another question or type MENU for support options."
  ].join("\n");
}

function replyFor(message) {
  const text = message?.type === "text" ? message.text?.body?.trim() || "" : "";
  const choice = text.toLowerCase();
  const zodiac = zodiacFromText(text);
  if (zodiac) return zodiacReply(zodiac);
  if (/\b(zodiac|horoscope|star sign|sun sign|my sign|birth date|birthday)\b/i.test(text)) return "I can identify a Western tropical sun sign. Please send your sign name (for example, Leo) or your birth date in YYYY-MM-DD or DD/MM/YYYY format. I will reply with its traditional ruling planet and a short explanation. This is cultural astrology information, not a prediction.";
  if (/^(hi|hello|hey|start|menu|0)$/i.test(choice)) {
    return "Welcome to ASTRO 🌙\nExplore Islamic calendar knowledge, Arabic letters, astronomy and learning resources.\n\nReply with a number:\n1 — About ASTRO\n2 — Moon stations and Hijri calendar\n3 — Arabic 28 Huruf\n4 — Quran and Hadith references\n5 — Daily learning and the Names collection\n6 — Contact the ASTRO team\n7 — Zodiac sign classification and explanations\n\nSend a sign name (e.g. Taurus) or birth date (YYYY-MM-DD) to get a zodiac explanation. Type MENU at any time.";
  }
  if (choice === "1" || choice.includes("about")) {
    return "ASTRO is a learning and reference project by Yahaya Abdullahi, bringing together Islamic calendar knowledge, Arabic letters, astronomy and carefully sourced learning materials. Website: https://kswisskanopoly.github.io/astro-app/\n\nReply MENU to see all topics.";
  }
  if (choice === "2" || choice.includes("moon") || choice.includes("calendar")) {
    return "ASTRO's Moon Stations section introduces the traditional 28 manazil al-qamar, alongside the 12 Hijri months. Local month beginnings can differ by moon-sighting or calendar authority. ASTRO does not predict personal events.\n\nReply MENU to see all topics.";
  }
  if (choice === "3" || choice.includes("huruf") || choice.includes("arabic")) {
    return "ASTRO includes an introductory reference to the 28 Arabic letters. Pronunciation, writing forms and examples are learning topics being developed for the library.\n\nReply MENU to see all topics.";
  }
  if (choice === "4" || choice.includes("quran") || choice.includes("hadith")) {
    return "ASTRO's Quran and Hadith reference area is intended to use traceable surah/ayah details, Hadith collection and numbering, and source notes. For religious rulings, please consult a qualified scholar.\n\nReply MENU to see all topics.";
  }
  if (choice === "5" || choice.includes("daily") || choice.includes("names")) {
    return "ASTRO is planning a 365-day learning collection and a 5000 Names reference. Content will be added with review and source checks. Supplied Names of Allah are preserved as provided.\n\nReply MENU to see all topics.";
  }
  if (choice === "7") return ["Send your zodiac sign name (for example, Aries) or your birth date in YYYY-MM-DD or DD/MM/YYYY format. ASTRO will identify the tropical sun sign and explain its traditional ruling planet, element and common astrological associations.","","This is cultural astrology information, not scientific assessment or guaranteed prediction."].join("\n");
  if (choice === "6" || choice.includes("support") || choice.includes("human")) {
    return "Thank you for contacting ASTRO. Your message has reached this WhatsApp bot. Please describe the help you need; a human support inbox and staff notification are not yet connected. Please use the contact information on the ASTRO website.\n\nWebsite: https://kswisskanopoly.github.io/astro-app/";
  }
  return "Thank you for messaging ASTRO. I can help you find information about our project and learning sections. Reply MENU to see the topics, or visit the ASTRO website. A live human-support inbox is not yet connected.";
}


const LANGUAGE_LABELS = {en:"English",ha:"Hausa",ar:"العربية",fr:"Français"};
function languagePrompt() {
  return "Welcome to ASTRO. Please choose your preferred language:\n1 — English\n2 — Hausa\n3 — العربية\n4 — Français\n\nReply LANGUAGE any time to change it.";
}
function parseLanguage(text) {
  const t=(text||"").trim().toLowerCase();
  if (/^(1|english|en)$/.test(t)) return "en";
  if (/^(2|hausa|ha)$/.test(t)) return "ha";
  if (/^(3|arabic|العربية|ar)$/.test(t)) return "ar";
  if (/^(4|french|français|francais|fr)$/.test(t)) return "fr";
  return null;
}
const localizedMenus = {
 en:"Welcome to ASTRO 🌙\n1 — About ASTRO\n2 — Moon stations and Hijri calendar\n3 — Arabic letters\n4 — Quran and Hadith references\n5 — Learning and Names collection\n6 — Customer support\n7 — Zodiac guide\n\nType LANGUAGE to change language.",
 ha:"Barka da zuwa ASTRO 🌙\n1 — Game da ASTRO\n2 — Tashoshin wata da kalandar Hijira\n3 — Haruffan Larabci\n4 — Nassoshi daga Alƙur'ani da Hadisi\n5 — Koyo da tarin Sunaye\n6 — Taimakon kwastomomi\n7 — Jagorar taurari\n\nRubuta LANGUAGE don canza harshe.",
 ar:"مرحباً بكم في ASTRO 🌙\n1 — عن ASTRO\n2 — منازل القمر والتقويم الهجري\n3 — الحروف العربية\n4 — مراجع القرآن والحديث\n5 — التعلم ومجموعة الأسماء\n6 — دعم العملاء\n7 — دليل الأبراج\n\nاكتب LANGUAGE لتغيير اللغة.",
 fr:"Bienvenue sur ASTRO 🌙\n1 — À propos d’ASTRO\n2 — Stations lunaires et calendrier hégirien\n3 — Lettres arabes\n4 — Références du Coran et des hadiths\n5 — Apprentissage et collection de noms\n6 — Service client\n7 — Guide du zodiaque\n\nÉcrivez LANGUAGE pour changer de langue."
};
const localizedContent = {
 ha:{
  about:"ASTRO aikin ilmantarwa da bincike ne game da kalandar Musulunci, haruffan Larabci, ilimin sararin samaniya da kayan koyo. Yanar gizo: https://kswisskanopoly.github.io/astro-app/",
  moon:"Sashen tashoshin wata na ASTRO ya gabatar da manazil al-qamar 28 da watannin Hijira 12. Farkon wata na iya bambanta bisa ganin wata ko hukuma.",
  letters:"ASTRO na da bayanin koyon haruffan Larabci 28.",
  quran:"Sashen Alƙur'ani da Hadisi yana nufin amfani da nassoshi masu tushe. Don fatawa, a tuntubi malami mai cancanta.",
  support:"Na gode da tuntuɓar ASTRO. Bayyana taimakon da kake buƙata. Ba a haɗa akwatin saƙon ma'aikacin tallafi ba tukuna.",
  zodiac:"Aiko da sunan alamar taurari ko ranar haihuwa (YYYY-MM-DD ko DD/MM/YYYY) domin samun bayani.",
  change:"An canza harshenku zuwa Hausa."
 },
 ar:{
  about:"ASTRO مشروع تعليمي ومرجعي يجمع المعرفة بالتقويم الإسلامي والحروف العربية وعلم الفلك ومواد التعلم. الموقع: https://kswisskanopoly.github.io/astro-app/",
  moon:"يقدم قسم منازل القمر في ASTRO المنازل الثمانية والعشرين وأشهر التقويم الهجري الاثني عشر. قد يختلف بدء الشهر حسب رؤية الهلال والجهة المعتمدة.",
  letters:"يتضمن ASTRO مرجعاً تمهيدياً للحروف العربية الثمانية والعشرين.",
  quran:"يهدف قسم القرآن والحديث إلى استخدام مراجع قابلة للتحقق. يُرجى الرجوع إلى عالم مؤهل في المسائل الشرعية.",
  support:"شكراً لتواصلك مع ASTRO. يرجى وصف المساعدة المطلوبة. لم يتم ربط صندوق دعم بشري بعد.",
  zodiac:"أرسل اسم برجك أو تاريخ ميلادك (YYYY-MM-DD أو DD/MM/YYYY) للحصول على شرح.",
  change:"تم تغيير لغتك إلى العربية."
 },
 fr:{
  about:"ASTRO est un projet éducatif et documentaire consacré au calendrier islamique, aux lettres arabes, à l’astronomie et aux ressources d’apprentissage. Site : https://kswisskanopoly.github.io/astro-app/",
  moon:"La section des stations lunaires présente les 28 manazil al-qamar et les 12 mois hégiriens. Le début du mois peut varier selon l’observation lunaire ou l’autorité suivie.",
  letters:"ASTRO propose une introduction aux 28 lettres arabes.",
  quran:"La section Coran et hadith vise à fournir des références vérifiables. Consultez un érudit qualifié pour les avis religieux.",
  support:"Merci d’avoir contacté ASTRO. Décrivez votre besoin. Une boîte de réception humaine n’est pas encore connectée.",
  zodiac:"Envoyez votre signe astrologique ou votre date de naissance (AAAA-MM-JJ ou JJ/MM/AAAA) pour obtenir une explication.",
  change:"Votre langue est maintenant le français."
 }
};
function localizedZodiac(sign, language) {
 if (language==="en") return zodiacReply(sign);
 const ruler=sign.planet+(sign.modern!==sign.planet?"; "+sign.modern:"");
 if(language==="ha") return ["Jagorar Taurari ta ASTRO 🌟","Alamar ku: "+sign.name,"Ranar da aka saba dangantawa: "+sign.dates,"Duniyar jagora: "+ruler,"Sinadari: "+sign.element,"A al'adar taurari ta Yamma, ana danganta "+sign.name+" da "+sign.meaning+". Wannan fassarar al'ada ce, ba kimiyyar tantance hali ko tabbacin abin da zai faru ba."].join("\n");
 if(language==="ar") return ["دليل الأبراج من ASTRO 🌟","برجك: "+sign.name,"الفترة المعتادة: "+sign.dates,"الكوكب الحاكم: "+ruler,"العنصر: "+sign.element,"في التقاليد الفلكية الغربية، يرتبط "+sign.name+" عادةً بـ "+sign.meaning+". هذه تفسيرات ثقافية وليست تقييماً علمياً للشخصية أو تنبؤات مؤكدة."].join("\n");
 return ["Guide du zodiaque ASTRO 🌟","Votre signe : "+sign.name,"Période habituelle : "+sign.dates,"Planète maîtresse : "+ruler,"Élément : "+sign.element,"Dans l'astrologie occidentale, "+sign.name+" est souvent associé à "+sign.meaning+". Il s'agit d'interprétations culturelles, et non d'une évaluation scientifique ou de prédictions garanties."].join("\n");
}
function localizedReply(message, language) {
 const text=message?.type==="text"?message.text?.body?.trim()||"":"";
 const choice=text.toLowerCase();
 const sign=zodiacFromText(text);
 if(sign) return localizedZodiac(sign,language);
 if (/^(language|lang|change language|change langue|canza harshe|تغيير اللغة)$/i.test(choice)) return languagePrompt();
 if (/^(hi|hello|hey|start|menu|0)$/i.test(choice)) return localizedMenus[language]||localizedMenus.en;
 if(language==="en") return replyFor(message);
 const content=localizedContent[language]||localizedContent.fr;
 if (/^(1|about)$/.test(choice)||choice.includes("about")) return content.about;
 if (/^(2|moon|calendar)$/.test(choice)||choice.includes("moon")) return content.moon;
 if (/^(3|letters|huruf)$/.test(choice)) return content.letters;
 if (/^(4|quran|hadith)$/.test(choice)) return content.quran;
 if (/^(5|daily|names)$/.test(choice)) return content.about;
 if (/^(6|support|human)$/.test(choice)||choice.includes("support")) return content.support;
 if (/^(7|zodiac)$/.test(choice)||/\b(zodiac|horoscope|star sign|sun sign|birthday|birth date)\b/i.test(text)) return content.zodiac;
 return localizedMenus[language];
}
async function customerLanguageKey(phone) {
 const digest=await crypto.subtle.digest("SHA-256",encoder.encode(phone));
 return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
}
async function readCustomerLanguage(DB,phone) {
 const key=await customerLanguageKey(phone);
 const row=await DB.prepare("SELECT language FROM astro_whatsapp_preferences WHERE customer_key = ?").bind(key).first();
 return LANGUAGE_LABELS[row?.language]?row.language:null;
}
async function writeCustomerLanguage(DB,phone,language) {
 const key=await customerLanguageKey(phone);
 await DB.prepare("INSERT INTO astro_whatsapp_preferences (customer_key, language, updated_at) VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now')) ON CONFLICT(customer_key) DO UPDATE SET language=excluded.language, updated_at=excluded.updated_at").bind(key,language).run();
}

async function sendWhatsAppText(env, recipient, body) {
  const version = env.WHATSAPP_GRAPH_API_VERSION;
  const phoneNumberId = env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = env.WHATSAPP_ACCESS_TOKEN;
  if (!version || !/^v\d+\.\d+$/.test(version) || !phoneNumberId || !accessToken) {
    throw new Error("WhatsApp Cloud API settings are incomplete.");
  }

  const response = await fetch(
    "https://graph.facebook.com/" + version + "/" + encodeURIComponent(phoneNumberId) + "/messages",
    {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + accessToken,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: recipient,
        type: "text",
        text: { preview_url: true, body }
      })
    }
  );
  if (!response.ok) {
    // Do not log provider response bodies, which can contain operational details.
    throw new Error("WhatsApp message delivery failed with status " + response.status + ".");
  }
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  if (!env.WHATSAPP_VERIFY_TOKEN) return new Response("WhatsApp webhook is not configured.", { status: 503 });
  if (mode !== "subscribe" || !equalConstantTime(token || "", env.WHATSAPP_VERIFY_TOKEN) || !challenge) {
    return new Response("Webhook verification failed.", { status: 403 });
  }
  return new Response(challenge, {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
  });
}

export async function onRequestPost({ request, env }) {
  if (!env.WHATSAPP_APP_SECRET || !env.DB) {
    return json({ error: "WhatsApp webhook is not fully configured." }, 503);
  }

  let rawBody;
  try {
    rawBody = await request.text();
  } catch {
    return json({ error: "Invalid webhook request." }, 400);
  }
  if (new TextEncoder().encode(rawBody).byteLength > 1024 * 1024) {
    return json({ error: "Webhook payload is too large." }, 413);
  }

  let validSignature = false;
  try {
    validSignature = await verifySignature(
      rawBody,
      request.headers.get("x-hub-signature-256"),
      env.WHATSAPP_APP_SECRET
    );
  } catch {
    return json({ error: "Webhook signature could not be verified." }, 401);
  }
  if (!validSignature) return json({ error: "Invalid webhook signature." }, 401);

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return json({ error: "Invalid webhook JSON." }, 400);
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return json({ error: "Invalid webhook payload." }, 400);
  }
  if (payload.object !== "whatsapp_business_account") return json({ ok: true, ignored: true });

  const messages = [];
  for (const entry of Array.isArray(payload.entry) ? payload.entry : []) {
    for (const change of Array.isArray(entry?.changes) ? entry.changes : []) {
      for (const message of Array.isArray(change?.value?.messages) ? change.value.messages : []) {
        if (
          typeof message?.id === "string" &&
          message.id.length > 0 &&
          message.id.length <= 256 &&
          typeof message?.from === "string" &&
          /^\d{7,20}$/.test(message.from)
        ) messages.push(message);
      }
    }
  }

  let handled = 0;
  for (const message of messages) {
    try {
      const inserted = await env.DB.prepare(
        "INSERT OR IGNORE INTO astro_whatsapp_events (message_id) VALUES (?)"
      ).bind(message.id).run();
      if (!inserted.meta?.changes) continue;

      try {
        const inboundText = message?.type === "text" ? message.text?.body?.trim() || "" : "";
        const languageChoice = parseLanguage(inboundText);
        if (languageChoice) await writeCustomerLanguage(env.DB, message.from, languageChoice);
        const currentLanguage = languageChoice || await readCustomerLanguage(env.DB, message.from);
        let answer;
        if (languageChoice) {
          answer = (localizedContent[languageChoice]?.change || "Your language is now English.") + "\n\n" + localizedMenus[languageChoice];
        } else if (!currentLanguage) {
          answer = languagePrompt();
        } else {
          const simpleText = inboundText.toLowerCase();
          const menuIntent = Boolean(zodiacFromText(inboundText)) || /^(hi|hello|hey|start|menu|0|1|2|3|4|5|6|7|about|moon|calendar|letters|huruf|quran|hadith|daily|names|support|human|zodiac|horoscope|star sign|sun sign|birthday|birth date|language|lang|change language|change langue|canza harshe|تغيير اللغة)$/.test(simpleText);
          if (menuIntent) {
            answer = localizedReply(message, currentLanguage);
          } else {
            const ai = await answerWithAstroAI(env, inboundText, currentLanguage);
            answer = ai.answer;
          }
        }
        await sendWhatsAppText(env, message.from, answer);
      } catch (error) {
        await env.DB.prepare("DELETE FROM astro_whatsapp_events WHERE message_id = ?").bind(message.id).run();
        throw error;
      }
      handled += 1;
    } catch {
      return json({ error: "A WhatsApp message could not be processed. The provider may retry the webhook." }, 500);
    }
  }

  return json({ ok: true, handled });
}
