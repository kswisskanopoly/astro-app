/* ASTRO Lunar Calendar
 * Uses the repository's vendored Astronomy Engine and canonical ASTRO_MASTER
 * Munazil classifier. All calculations run locally; no external API/key required.
 */
(function(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ASTRO_LUNAR_CALENDAR = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function() {
  "use strict";
  const PHASES = [
    { angle: 0, key: "newMoon", icon: "●" },
    { angle: 90, key: "firstQuarter", icon: "◐" },
    { angle: 180, key: "fullMoon", icon: "○" },
    { angle: 270, key: "lastQuarter", icon: "◑" }
  ];
  const SYNODIC_MONTH = 29.530588853;
  const TEXT = {
    en: {
      title: "ASTRO Lunar Calendar", intro: "Live lunar phase, illumination, lunar age and the calculated 28 Munazil position.",
      currentPhase: "Current lunar phase", ageUnit: "days", exportCalendar: "Export calendar (.ics)",
      newMoon: "New Moon", waxingCrescent: "Waxing crescent", firstQuarter: "First quarter",
      waxingGibbous: "Waxing gibbous", fullMoon: "Full Moon", waningGibbous: "Waning gibbous",
      lastQuarter: "Last quarter", waningCrescent: "Waning crescent", illumination: "Illumination",
      age: "Lunar age", moonSign: "Tropical Moon sign", manzil: "Calculated Munazil",
      next: "Next lunar phase", calendar: "Monthly phase calendar", month: "Month",
      previous: "Previous month", following: "Next month", eventTime: "Local event time",
      source: "Local Astronomy Engine calculation · geocentric phase · device time zone",
      method: "The 28 stations use ASTRO's documented equal-arc tropical-longitude convention. They are not observed star-boundary measurements.",
      loading: "Calculating lunar data…", unavailable: "Astronomy data is unavailable. Reload the page and try again.",
      noEvents: "No phase events found for this month.", observerTitle: "Observer-centred Moon position",
      observerIntro: "Calculate the Moon’s local altitude, azimuth, distance, moonrise and moonset for a chosen observing location. Coordinates stay in this browser.",
      observerLatitude: "Latitude (°)",
      observerLongitude: "Longitude (°)",
      observerElevation: "Elevation above sea level (m)",
      observerDateTime: "Local date and time",
      observerCalculate: "Calculate Moon position",
      observerExport: "Export observation (.json)",
      observerLocation: "Use device location",
      observerNow: "Use current time",
      observerPrompt: "Enter coordinates or choose device location to calculate the local Moon position.",
      observerAltitude: "Altitude",
      observerAzimuth: "Azimuth",
      observerDistance: "Distance",
      observerRA: "Right ascension",
      observerDeclination: "Declination",
      observerCoordinates: "Observer",
      observerRise: "Next moonrise",
      observerSet: "Next moonset",
      observerMethod: "Topocentric calculation using the locally vendored Astronomy Engine, including lunar parallax. Rise/set uses a standard apparent upper-limb and refraction convention. Actual refraction and local terrain can change observed times.",
      observerNotFound: "Not found within the search window",
      observerCalculated: "Calculated locally",
      observerLocationUnavailable: "Device location is not available in this browser. Enter coordinates manually.",
      observerWaiting: "Waiting for your device’s location permission…",
      observerDenied: "Location permission was denied. You can enter coordinates manually.",
      observerLocationFailed: "Unable to obtain device location. Enter coordinates manually.",
      observerDateInvalid: "Choose a valid local date and time.",
      observerCalculationFailed: "Unable to calculate the Moon’s local position.",
      percent: "%"
    },
    ar: {
      title: "التقويم القمري ASTRO", intro: "طور القمر والإضاءة وعمر القمر والمنزلة الحسابية الحالية.",
      currentPhase: "طور القمر الحالي", ageUnit: "يوم", exportCalendar: "تصدير التقويم (.ics)",
      newMoon: "المحاق", waxingCrescent: "هلال متزايد", firstQuarter: "التربيع الأول",
      waxingGibbous: "أحدب متزايد", fullMoon: "البدر", waningGibbous: "أحدب متناقص",
      lastQuarter: "التربيع الأخير", waningCrescent: "هلال متناقص", illumination: "الإضاءة",
      age: "عمر القمر", moonSign: "برج القمر الاستوائي", manzil: "المنزلة الحسابية",
      next: "الطور القمري التالي", calendar: "تقويم أطوار القمر الشهري", month: "الشهر",
      previous: "الشهر السابق", following: "الشهر التالي", eventTime: "التوقيت المحلي للحدث",
      source: "حساب محلي بواسطة Astronomy Engine · طور قمري مركزي · المنطقة الزمنية للجهاز",
      method: "المنازل الـ28 تعتمد تقسيم ASTRO الزاوي المتساوي للطول الاستوائي، ولا تمثل قياس حدود النجوم المرصودة.",
      loading: "جارٍ حساب البيانات القمرية…", unavailable: "بيانات الفلك غير متاحة. أعد تحميل الصفحة وحاول مجدداً.",
      noEvents: "لا توجد أطوار في هذا الشهر.", observerTitle: "موضع القمر بالنسبة إلى الراصد",
      observerIntro: "احسب ارتفاع القمر وسمته ومسافته وموعدي طلوعه وغروبه للموقع المحدد. تبقى الإحداثيات داخل هذا المتصفح.",
      observerLatitude: "خط العرض (°)",
      observerLongitude: "خط الطول (°)",
      observerElevation: "الارتفاع عن سطح البحر (م)",
      observerDateTime: "التاريخ والوقت المحليان",
      observerCalculate: "احسب موضع القمر",
      observerExport: "تصدير الرصد (.json)",
      observerLocation: "استخدم موقع الجهاز",
      observerNow: "استخدم الوقت الحالي",
      observerPrompt: "أدخل الإحداثيات أو اختر موقع الجهاز لحساب موضع القمر المحلي.",
      observerAltitude: "الارتفاع",
      observerAzimuth: "السمت",
      observerDistance: "المسافة",
      observerRA: "المطلع المستقيم",
      observerDeclination: "الميل",
      observerCoordinates: "موقع الراصد",
      observerRise: "طلوع القمر التالي",
      observerSet: "غروب القمر التالي",
      observerMethod: "حساب موضعي باستخدام Astronomy Engine المحلي مع مراعاة اختلاف المنظر القمري. يعتمد الطلوع والغروب اصطلاحاً معيارياً للحافة الظاهرة والانكسار. وقد يغيّر الانكسار الفعلي والتضاريس المحلية الأوقات المرصودة.",
      observerNotFound: "لم يُعثر عليه ضمن فترة البحث",
      observerCalculated: "حُسب محلياً",
      observerLocationUnavailable: "موقع الجهاز غير متاح في هذا المتصفح. أدخل الإحداثيات يدوياً.",
      observerWaiting: "بانتظار إذن الوصول إلى موقع الجهاز…",
      observerDenied: "تم رفض إذن الموقع. يمكنك إدخال الإحداثيات يدوياً.",
      observerLocationFailed: "تعذر الحصول على موقع الجهاز. أدخل الإحداثيات يدوياً.",
      observerDateInvalid: "اختر تاريخاً ووقتاً محليين صالحين.",
      observerCalculationFailed: "تعذر حساب موضع القمر المحلي.",
      percent: "%"
    },
    ha: {
      title: "Kalanda Wata ta ASTRO", intro: "Matakin wata, haskensa, shekarun watan da gidan wata na lissafi.",
      currentPhase: "Matakin wata na yanzu", ageUnit: "kwanaki", exportCalendar: "Fitar da kalanda (.ics)",
      newMoon: "Sabon wata", waxingCrescent: "Jinjirin wata mai ƙaruwa", firstQuarter: "Rabin farko",
      waxingGibbous: "Wata mai ƙaruwa", fullMoon: "Cikakken wata", waningGibbous: "Wata mai raguwa",
      lastQuarter: "Rabin ƙarshe", waningCrescent: "Jinjirin wata mai raguwa", illumination: "Hasken wata",
      age: "Shekarun wata", moonSign: "Alamar watan tropical", manzil: "Gidan wata na lissafi",
      next: "Matakin wata na gaba", calendar: "Kalanda na matakan wata", month: "Wata",
      previous: "Watan baya", following: "Watan gaba", eventTime: "Lokacin taron a yankinka",
      source: "Lissafi a na'ura ta Astronomy Engine · lokacin wata na tsakiya · agogon na'ura",
      method: "Gidaje 28 suna amfani da rabe-raben kusurwar ASTRO; ba ma'aunin iyakokin taurari da ido ba ne.",
      loading: "Ana lissafin bayanan wata…", unavailable: "Ba a samu bayanan falaki ba. Sake buɗe shafin.",
      noEvents: "Ba a sami wani matakin wata a wannan watan ba.", observerTitle: "Matsayin Wata daga wurin mai kallo",
      observerIntro: "Lissafa tsayin Wata, azimuth, nisa, fitowarta da faduwarta daga wurin da aka zaɓa. Bayanai na wurin suna nan a wannan burauzar.",
      observerLatitude: "Latitude (°)",
      observerLongitude: "Longitude (°)",
      observerElevation: "Tsawo daga matakin teku (m)",
      observerDateTime: "Kwanan wata da lokacin yankinka",
      observerCalculate: "Lissafa matsayin Wata",
      observerExport: "Fitar da bayanan lura (.json)",
      observerLocation: "Yi amfani da wurin na'ura",
      observerNow: "Yi amfani da lokacin yanzu",
      observerPrompt: "Shigar da coordinates ko zaɓi wurin na'ura domin lissafa matsayin Wata.",
      observerAltitude: "Tsawo",
      observerAzimuth: "Azimuth",
      observerDistance: "Nisa",
      observerRA: "Right ascension",
      observerDeclination: "Declination",
      observerCoordinates: "Wurin mai kallo",
      observerRise: "Fitowar Wata ta gaba",
      observerSet: "Faduwar Wata ta gaba",
      observerMethod: "Lissafin topocentric ta amfani da Astronomy Engine da ke cikin na'ura, tare da la'akari da lunar parallax. Lissafin fitowa da faduwa yana amfani da ƙa'idar apparent upper-limb da refraction. Yanayin iska da tsaunukan wurin na iya sauya lokacin gani.",
      observerNotFound: "Ba a same shi cikin lokacin bincike ba",
      observerCalculated: "An lissafa a cikin na'ura",
      observerLocationUnavailable: "Ba a samun wurin na'ura a wannan burauzar. Shigar da coordinates da hannu.",
      observerWaiting: "Ana jiran izinin wurin na'ura…",
      observerDenied: "An ƙi izinin wurin. Za ka iya shigar da coordinates da hannu.",
      observerLocationFailed: "An kasa samun wurin na'ura. Shigar da coordinates da hannu.",
      observerDateInvalid: "Zaɓi ingantaccen kwanan wata da lokaci.",
      observerCalculationFailed: "An kasa lissafa matsayin Wata.",
      percent: "%"
    },
    fr: {
      title: "Calendrier lunaire ASTRO", intro: "Phase lunaire, illumination, âge de la Lune et position calculée parmi les 28 manazil.",
      currentPhase: "Phase lunaire actuelle", ageUnit: "jours", exportCalendar: "Exporter le calendrier (.ics)",
      newMoon: "Nouvelle Lune", waxingCrescent: "Premier croissant", firstQuarter: "Premier quartier",
      waxingGibbous: "Gibbeuse croissante", fullMoon: "Pleine Lune", waningGibbous: "Gibbeuse décroissante",
      lastQuarter: "Dernier quartier", waningCrescent: "Dernier croissant", illumination: "Illumination",
      age: "Âge lunaire", moonSign: "Signe lunaire tropical", manzil: "Manzil calculée",
      next: "Prochaine phase lunaire", calendar: "Calendrier mensuel des phases", month: "Mois",
      previous: "Mois précédent", following: "Mois suivant", eventTime: "Heure locale de l'événement",
      source: "Calcul local Astronomy Engine · phase géocentrique · fuseau de l'appareil",
      method: "Les 28 stations utilisent la division angulaire égale tropicale d'ASTRO, et non des limites stellaires observées.",
      loading: "Calcul des données lunaires…", unavailable: "Données astronomiques indisponibles. Rechargez la page.",
      noEvents: "Aucune phase trouvée pour ce mois.", observerTitle: "Position de la Lune pour l’observateur",
      observerIntro: "Calculez l’altitude, l’azimut, la distance, le lever et le coucher de la Lune pour le lieu choisi. Les coordonnées restent dans ce navigateur.",
      observerLatitude: "Latitude (°)",
      observerLongitude: "Longitude (°)",
      observerElevation: "Altitude au-dessus du niveau de la mer (m)",
      observerDateTime: "Date et heure locales",
      observerCalculate: "Calculer la position de la Lune",
      observerExport: "Exporter l’observation (.json)",
      observerLocation: "Utiliser la position de l’appareil",
      observerNow: "Utiliser l’heure actuelle",
      observerPrompt: "Saisissez les coordonnées ou choisissez la position de l’appareil pour calculer la position locale de la Lune.",
      observerAltitude: "Altitude",
      observerAzimuth: "Azimut",
      observerDistance: "Distance",
      observerRA: "Ascension droite",
      observerDeclination: "Déclinaison",
      observerCoordinates: "Observateur",
      observerRise: "Prochain lever de Lune",
      observerSet: "Prochain coucher de Lune",
      observerMethod: "Calcul topocentrique avec Astronomy Engine intégré localement, incluant la parallaxe lunaire. Le lever et le coucher suivent une convention standard de limbe supérieur apparent et de réfraction. La réfraction réelle et le relief local peuvent modifier les heures observées.",
      observerNotFound: "Non trouvé dans la fenêtre de recherche",
      observerCalculated: "Calculé localement",
      observerLocationUnavailable: "La position de l’appareil n’est pas disponible dans ce navigateur. Saisissez les coordonnées manuellement.",
      observerWaiting: "En attente de l’autorisation de localisation…",
      observerDenied: "L’autorisation de localisation a été refusée. Vous pouvez saisir les coordonnées manuellement.",
      observerLocationFailed: "Impossible d’obtenir la position de l’appareil. Saisissez les coordonnées manuellement.",
      observerDateInvalid: "Choisissez une date et une heure locales valides.",
      observerCalculationFailed: "Impossible de calculer la position locale de la Lune.",
      percent: "%"
    }
  };
  const SIGNS = {
    en: ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"],
    ar: ["الحمل","الثور","الجوزاء","السرطان","الأسد","العذراء","الميزان","العقرب","القوس","الجدي","الدلو","الحوت"],
    ha: ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"],
    fr: ["Bélier","Taureau","Gémeaux","Cancer","Lion","Vierge","Balance","Scorpion","Sagittaire","Capricorne","Verseau","Poissons"]
  };
  const mod = (n, m) => ((n % m) + m) % m;
  function phaseKey(angle) {
    const a = mod(Number(angle), 360);
    if (a < 22.5 || a >= 337.5) return "newMoon";
    if (a < 67.5) return "waxingCrescent";
    if (a < 112.5) return "firstQuarter";
    if (a < 157.5) return "waxingGibbous";
    if (a < 202.5) return "fullMoon";
    if (a < 247.5) return "waningGibbous";
    if (a < 292.5) return "lastQuarter";
    return "waningCrescent";
  }
  function moonIlluminationPath(phaseAngle, radius = 48, cx = 60, cy = 60) {
    const angle = mod(Number(phaseAngle), 360) * Math.PI / 180;
    const waxing = angle < Math.PI;
    const direction = waxing ? 1 : -1;
    const offset = Math.max(-radius, Math.min(radius, Math.cos(angle) * direction * radius));
    const sweep = waxing ? 1 : 0;
    const control = (4 * offset) / 3;
    const n = value => Number(value.toFixed(4));
    return `M ${n(cx)} ${n(cy-radius)} A ${n(radius)} ${n(radius)} 0 0 ${sweep} ${n(cx)} ${n(cy+radius)} C ${n(cx+control)} ${n(cy+radius/3)} ${n(cx+control)} ${n(cy-radius/3)} ${n(cx)} ${n(cy-radius)} Z`;
  }
  function asDate(value) {
    if (value instanceof Date) return value;
    if (value && value.date instanceof Date) return value.date;
    if (value && typeof value.toDate === "function") return value.toDate();
    if (value && Number.isFinite(value.ut)) return new Date((value.ut - 2440587.5) * 86400000);
    return new Date(value);
  }
  function getSnapshot(date, astronomy, astroMaster) {
    if (!astronomy || typeof astronomy.MoonPhase !== "function" ||
        typeof astronomy.Illumination !== "function" ||
        typeof astronomy.SearchMoonPhase !== "function") {
      throw new Error("Astronomy Engine lunar functions are unavailable.");
    }
    const phaseAngle = mod(astronomy.MoonPhase(date), 360);
    const illumination = astronomy.Illumination("Moon", date);
    if (!illumination || !Number.isFinite(illumination.phase_fraction)) {
      throw new Error("Moon illumination could not be calculated.");
    }
    const previousNew = astronomy.SearchMoonPhase(0, date, -35);
    const nextNew = astronomy.SearchMoonPhase(0, date, 35);
    const previousDate = previousNew ? asDate(previousNew) : null;
    const nextDate = nextNew ? asDate(nextNew) : null;
    const ageDays = previousDate ? (date.getTime() - previousDate.getTime()) / 86400000 : null;
    if (!astroMaster || typeof astroMaster.moonLongitude !== "function" ||
        typeof astroMaster.manzilForLongitude !== "function") {
      throw new Error("ASTRO's canonical Meeus lunar engine is unavailable.");
    }
    const jd = date.getTime() / 86400000 + 2440587.5;
    const moonLongitude = astroMaster.moonLongitude(jd);
    const geo = typeof astronomy.EclipticGeoMoon === "function" ? astronomy.EclipticGeoMoon(date) : null;
    const station = astroMaster.manzilForLongitude(moonLongitude);
    return {
      date: new Date(date.getTime()), phaseAngle, phaseKey: phaseKey(phaseAngle),
      illumination: Math.max(0, Math.min(1, illumination.phase_fraction)),
      ageDays, previousNewMoon: previousDate, nextNewMoon: nextDate,
      moonLongitude,
      moonLatitude: geo && Number.isFinite(geo.lat) ? geo.lat : null,
      station
    };
  }
  function getYearEvents(year, astronomy) {
    const y = Number(year);
    if (!Number.isInteger(y) || y < 1800 || y > 2400) throw new RangeError("Year must be between 1800 and 2400.");
    if (!astronomy || typeof astronomy.SearchMoonPhase !== "function") throw new Error("Astronomy Engine phase search is unavailable.");
    const start = new Date(Date.UTC(y, 0, 1) - 2 * 86400000);
    const end = new Date(Date.UTC(y + 1, 0, 1));
    const events = [];
    for (const phase of PHASES) {
      let cursor = start;
      for (let guard = 0; guard < 16; guard++) {
        const found = astronomy.SearchMoonPhase(phase.angle, cursor, 35);
        if (!found) break;
        const date = asDate(found);
        if (!Number.isFinite(date.getTime()) || date >= end) break;
        if (date >= start && date.getUTCFullYear() === y) {
          events.push({ date, angle: phase.angle, key: phase.key });
        }
        cursor = new Date(date.getTime() + 6 * 3600000);
      }
    }
    return events.sort((a, b) => a.date - b.date);
  }
  function formatDate(date, locale, timeZone, includeTime) {
    return new Intl.DateTimeFormat(locale, {
      timeZone, year: "numeric", month: "short", day: "numeric",
      ...(includeTime ? { hour: "2-digit", minute: "2-digit", hour12: false } : {})
    }).format(date);
  }
  function monthKey(date, timeZone) {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit" }).formatToParts(date);
    const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
    return map.year + "-" + map.month;
  }
  function toICalendar(events, labelFor, stamp) {
    const utc = date => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const escapeText = value => String(value).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    const created = utc(stamp || new Date());
    const lines = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//ASTRO//Lunar Calendar//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH"];
    for (const event of events) {
      const start = utc(event.date);
      const finish = utc(new Date(event.date.getTime() + 30 * 60000));
      const title = escapeText(labelFor(event.key));
      const uid = "astro-lunar-" + event.date.getTime() + "-" + event.angle + "@astro-app";
      lines.push("BEGIN:VEVENT","UID:" + uid,"DTSTAMP:" + created,"DTSTART:" + start,"DTEND:" + finish,"SUMMARY:" + title,"DESCRIPTION:" + escapeText("ASTRO calculated geocentric lunar phase event."),"END:VEVENT");
    }
    lines.push("END:VCALENDAR");
    return lines.join("\r\n") + "\r\n";
  }
  function mount(options) {
    const doc = options.document || document;
    const astronomy = options.astronomy || root.Astronomy;
    const astroMaster = options.astroMaster || root.ASTRO_MASTER;
    const ids = ["lunar-language","lunar-month","lunar-current-phase","lunar-illumination",
      "lunar-age","lunar-sign","lunar-manzil","lunar-next-phase","lunar-events","lunar-status","lunar-export","lunar-moon-lit","lunar-visual-phase","lunar-visual-caption","lunar-moon-svg"];
    const el = id => doc.getElementById(id);
    if (ids.some(id => !el(id))) return false;
    let language = "en";
    let selectedMonth = monthKey(new Date(), Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Lagos");
    let eventCacheYear = null;
    let eventCache = [];
    let displayedEvents = [];
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Lagos";
    const localeFor = lang => ({en:"en-GB",ar:"ar",ha:"ha-Latn-NG",fr:"fr-FR"}[lang] || "en-GB");
    const t = key => (TEXT[language] || TEXT.en)[key] || TEXT.en[key] || key;
    const currentDate = () => new Date();
    function updateLanguage() {
      const rtl = language === "ar";
      const section = el("lunar-calendar");
      section.lang = language;
      section.dir = rtl ? "rtl" : "ltr";
      doc.querySelectorAll("[data-lunar-i18n]").forEach(node => {
        const key = node.getAttribute("data-lunar-i18n");
        if (key) node.textContent = t(key);
      });
      el("lunar-language").value = language;
      render();
    }
    function renderEvents(events) {
      const [year, month] = selectedMonth.split("-").map(Number);
      const monthEvents = events.filter(event => {
        const p = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit" }).formatToParts(event.date);
        const map = Object.fromEntries(p.map(x => [x.type, x.value]));
        return Number(map.year) === year && Number(map.month) === month;
      });
      displayedEvents = monthEvents;
      const list = el("lunar-events");
      list.replaceChildren();
      if (!monthEvents.length) {
        const p = doc.createElement("p"); p.className = "lunar-empty"; p.textContent = t("noEvents"); list.appendChild(p); return;
      }
      for (const event of monthEvents) {
        const item = doc.createElement("article"); item.className = "lunar-event";
        const icon = doc.createElement("span"); icon.className = "lunar-event-icon"; icon.setAttribute("aria-hidden","true"); icon.textContent = PHASES.find(p => p.angle === event.angle).icon;
        const name = doc.createElement("strong"); name.textContent = t(event.key);
        const time = doc.createElement("time"); time.dateTime = event.date.toISOString(); time.textContent = formatDate(event.date, localeFor(language), zone, true);
        item.append(icon, name, time); list.appendChild(item);
      }
    }
    function render() {
      try {
        const now = currentDate();
        const snapshot = getSnapshot(now, astronomy, astroMaster);
        const selectedYear = Number(selectedMonth.slice(0,4));
        if (eventCacheYear !== selectedYear) {
          eventCache = getYearEvents(selectedYear, astronomy);
          eventCacheYear = selectedYear;
        }
        const events = eventCache;
        el("lunar-current-phase").textContent = t(snapshot.phaseKey);
        el("lunar-moon-lit").setAttribute("d", moonIlluminationPath(snapshot.phaseAngle));
        el("lunar-moon-svg").setAttribute("aria-label", t(snapshot.phaseKey) + ", " + (snapshot.illumination * 100).toFixed(1) + t("percent") + " illuminated");
        el("lunar-visual-phase").textContent = t(snapshot.phaseKey);
        el("lunar-visual-caption").textContent = (snapshot.illumination * 100).toFixed(1) + t("percent") + " · " + snapshot.ageDays.toFixed(2) + " " + t("ageUnit");
        el("lunar-illumination").textContent = (snapshot.illumination * 100).toFixed(1) + t("percent");
        el("lunar-age").textContent = snapshot.ageDays === null ? "—" : snapshot.ageDays.toFixed(2) + " " + t("ageUnit");
        const signIndex = snapshot.moonLongitude === null ? -1 : Math.floor(mod(snapshot.moonLongitude,360) / 30);
        el("lunar-sign").textContent = signIndex < 0 ? "—" : SIGNS[language][signIndex];
        el("lunar-manzil").textContent = snapshot.station
          ? "(" + snapshot.station.id + "/28) " + snapshot.station.name : "—";
        const upcoming = PHASES.map(phase => {
          const found = astronomy.SearchMoonPhase(phase.angle, now, 35);
          return found ? {date: asDate(found), key: phase.key} : null;
        }).filter(Boolean).sort((a,b) => a.date - b.date)[0];
        el("lunar-next-phase").textContent = upcoming
          ? t(upcoming.key) + " · " + formatDate(upcoming.date, localeFor(language), zone, true) : "—";
        renderEvents(events);
        el("lunar-status").textContent = t("source") + " · " + zone;
        el("lunar-status").className = "lunar-status";
      } catch (error) {
        el("lunar-status").textContent = t("unavailable");
        el("lunar-status").className = "lunar-status is-error";
      }
    }
    function changeMonth(delta) {
      const [year, month] = selectedMonth.split("-").map(Number);
      const date = new Date(Date.UTC(year, month - 1 + delta, 1));
      selectedMonth = date.getUTCFullYear() + "-" + String(date.getUTCMonth()+1).padStart(2,"0");
      el("lunar-month").value = selectedMonth;
      render();
    }
    el("lunar-language").addEventListener("change", event => { language = event.target.value; updateLanguage(); });
    el("lunar-month").addEventListener("change", event => {
      if (/^\d{4}-\d{2}$/.test(event.target.value)) { selectedMonth = event.target.value; render(); }
    });
    el("lunar-prev").addEventListener("click", () => changeMonth(-1));
    el("lunar-next").addEventListener("click", () => changeMonth(1));
    el("lunar-export").addEventListener("click", () => {
      if (!displayedEvents.length) return;
      const content = toICalendar(displayedEvents, key => t(key));
      const blob = new Blob([content], {type:"text/calendar;charset=utf-8"});
      const url = root.URL.createObjectURL(blob);
      const link = doc.createElement("a");
      link.href = url;
      link.download = "astro-lunar-calendar-" + selectedMonth + ".ics";
      doc.body.appendChild(link);
      link.click();
      link.remove();
      root.setTimeout(() => root.URL.revokeObjectURL(url), 1000);
    });

    const observerForm = el("lunar-observer-form");
    if (observerForm && root.ASTRO_LUNAR_OBSERVATION && astronomy) {
      const observerEngine = root.ASTRO_LUNAR_OBSERVATION;
      let lastObservation = null;
      const localInputValue = date => {
        const pad = n => String(n).padStart(2, "0");
        return date.getFullYear() + "-" + pad(date.getMonth()+1) + "-" + pad(date.getDate()) + "T" + pad(date.getHours()) + ":" + pad(date.getMinutes());
      };
      const observerStatus = (message, error = false) => {
        el("lunar-observer-status").textContent = message;
        el("lunar-observer-status").className = error ? "lunar-status is-error" : "lunar-status";
      };
      const eventLabel = event => !event || !event.date ? t("observerNotFound") :
        new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(event.date);
      function calculateObserver(event) {
        if (event) event.preventDefault();
        try {
          const latitude = Number(el("lunar-observer-latitude").value);
          const longitude = Number(el("lunar-observer-longitude").value);
          const elevationMeters = Number(el("lunar-observer-elevation").value || 0);
          const date = new Date(el("lunar-observer-datetime").value);
          if (!Number.isFinite(date.getTime())) throw new TypeError(t("observerDateInvalid"));
          const result = observerEngine.observeMoon(date, latitude, longitude, astronomy, { elevationMeters });
          lastObservation = result;
          el("lunar-observer-altitude").textContent = result.altitudeDegrees.toFixed(3) + "°";
          el("lunar-observer-azimuth").textContent = result.azimuthDegrees.toFixed(3) + "°";
          el("lunar-observer-distance").textContent = Math.round(result.distanceKm).toLocaleString() + " km";
          el("lunar-observer-ra").textContent = result.rightAscensionHours.toFixed(4) + " h";
          el("lunar-observer-dec").textContent = result.declinationDegrees.toFixed(4) + "°";
          el("lunar-observer-coordinates").textContent = latitude.toFixed(4) + "°, " + longitude.toFixed(4) + "° · " + elevationMeters.toFixed(0) + " m";
          el("lunar-observer-rise").textContent = eventLabel(result.rise);
          el("lunar-observer-set").textContent = eventLabel(result.set);
          el("lunar-observer-results").hidden = false;
          observerStatus(t("observerCalculated") + " · " + (Intl.DateTimeFormat().resolvedOptions().timeZone || "device time zone") + " · " + result.method);
        } catch (error) {
          observerStatus(error && error.message ? error.message : t("observerCalculationFailed"), true);
        }
      }
      observerForm.addEventListener("submit", calculateObserver);
      el("lunar-observer-export").addEventListener("click", () => {
        if (!lastObservation) return;
        const content = observerEngine.toObservationJSON(lastObservation);
        const blob = new Blob([content], { type: "application/json;charset=utf-8" });
        const url = root.URL.createObjectURL(blob);
        const link = doc.createElement("a");
        link.href = url;
        link.download = "astro-lunar-observation-" + lastObservation.date.toISOString().replace(/[:.]/g, "-") + ".json";
        doc.body.appendChild(link);
        link.click();
        link.remove();
        root.setTimeout(() => root.URL.revokeObjectURL(url), 1000);
      });
      el("lunar-observer-now").addEventListener("click", () => {
        el("lunar-observer-datetime").value = localInputValue(new Date());
        calculateObserver();
      });
      el("lunar-observer-location").addEventListener("click", () => {
        if (!root.navigator || !root.navigator.geolocation) {
          observerStatus(t("observerLocationUnavailable"), true); return;
        }
        observerStatus(t("observerWaiting"));
        root.navigator.geolocation.getCurrentPosition(position => {
          el("lunar-observer-latitude").value = position.coords.latitude.toFixed(6);
          el("lunar-observer-longitude").value = position.coords.longitude.toFixed(6);
          calculateObserver();
        }, error => {
          observerStatus(error.code === 1 ? t("observerDenied") : t("observerLocationFailed"), true);
        }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
      });
      el("lunar-observer-datetime").value = localInputValue(new Date());
    }
    el("lunar-month").value = selectedMonth;
    updateLanguage();
    const timer = root.setInterval ? root.setInterval(render, 60000) : null;
    return { render, destroy() { if (timer !== null && root.clearInterval) root.clearInterval(timer); } };
  }
  return Object.freeze({ PHASES, SYNODIC_MONTH, phaseKey, moonIlluminationPath, asDate, getSnapshot, getYearEvents, formatDate, monthKey, toICalendar, mount });
});
(function(root) {
  if (!root || !root.document) return;
  const start = () => {
    if (root.ASTRO_LUNAR_CALENDAR) {
      root.ASTRO_LUNAR_CALENDAR.mount({
        document: root.document,
        astronomy: root.Astronomy,
        astroMaster: root.ASTRO_MASTER
      });
    }
  };
  if (root.document.readyState === "loading") root.document.addEventListener("DOMContentLoaded", start, {once:true});
  else start();
})(typeof globalThis !== "undefined" ? globalThis : this);
