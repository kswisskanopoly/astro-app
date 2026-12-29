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
        await sendWhatsAppText(env, message.from, replyFor(message));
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
