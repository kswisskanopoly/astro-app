/* ASTRO Today — deterministic 2027 Manzil cycle.
 * Calendar anchor and names are fixed by the project owner.
 * No astronomy API, network date service, or image generation is used.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ASTRO_TODAY_ENGINE = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const TIME_ZONE = "Africa/Lagos";
  const START_DATE = "2027-01-01";
  const END_DATE = "2027-12-31";
  const MANZIL_NAMES = [
    "الشرطان", "البطين", "الثريا", "الدبران", "الهقعة", "الهنعة",
    "الذراع", "النثرة", "الطرف", "الجبهة", "الزبرة", "الصرفة",
    "العواء", "السماك", "الغفر", "الزبانا", "الإكليل", "القلب",
    "الشولة", "النعائم", "البلدة", "سعد الذابح", "سعد بلع", "سعد السعود",
    "سعد الأخبية", "الفرغ المقدم", "الفرغ المؤخر", "الرشا"
  ];
  const ZODIAC_NAMES = [
    "الحمل", "الثور", "الجوزاء", "السرطان", "الأسد", "العذراء",
    "الميزان", "العقرب", "القوس", "الجدي", "الدلو", "الحوت"
  ];

  function validDateString(value) {
    if (typeof value !== "string" || !/^2027-\\d{2}-\\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00.000Z");
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  function dayDifference(value) {
    if (!validDateString(value)) throw new RangeError("Date must be within 2027.");
    const start = Date.parse(START_DATE + "T00:00:00.000Z");
    const selected = Date.parse(value + "T00:00:00.000Z");
    return Math.round((selected - start) / 86400000);
  }

  function manzilForDate(value) {
    const days = dayDifference(value);
    const id = ((17 - 1 + days) % 28) + 1;
    return { id, total: 28, name: MANZIL_NAMES[id - 1], days };
  }

  function dateInLagos(now) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(now || new Date());
    const part = Object.fromEntries(parts.map(item => [item.type, item.value]));
    return part.year + "-" + part.month + "-" + part.day;
  }

  function imageFilename(manzil, type) {
    if (!Number.isInteger(manzil) || manzil < 1 || manzil > 28 ||
        !Number.isInteger(type) || type < 1 || type > 4) {
      throw new RangeError("Manzil must be 1–28 and image type must be 1–4.");
    }
    return String(manzil).padStart(2, "0") + "-" + type + ".jpg";
  }

  function allImageFilenames() {
    return Array.from({ length: 28 }, (_, index) => index + 1)
      .flatMap(id => [1, 2, 3, 4].map(type => imageFilename(id, type)));
  }

  return Object.freeze({
    TIME_ZONE, START_DATE, END_DATE, MANZIL_NAMES, ZODIAC_NAMES,
    validDateString, dayDifference, manzilForDate, dateInLagos,
    imageFilename, allImageFilenames
  });
});
