/* ASTRO Personal Insights — deterministic, local-only numerology calculations.
 * Method: digit-sum reduction; preserve 11, 22 and 33; Pythagorean A-Z name mapping.
 * Numerology is a cultural belief system, not a scientifically validated assessment.
 */
export const MASTER_NUMBERS = Object.freeze([11, 22, 33]);
export const KARMIC_DEBT_NUMBERS = Object.freeze([13, 14, 16, 19]);
export const DAILY_AFFIRMATIONS = Object.freeze({
  1:"I can take thoughtful initiative and choose my next step.",
  2:"I make room for patience, listening and cooperation.",
  3:"I express ideas with clarity, curiosity and creativity.",
  4:"I build steadily through practical and consistent effort.",
  5:"I can meet change with flexibility and thoughtful choices.",
  6:"I contribute care while respecting my own boundaries.",
  7:"I make time to reflect, learn and ask better questions.",
  8:"I use responsibility and resources with care.",
  9:"I approach others with compassion and a broad perspective.",
  11:"I welcome inspiration while testing ideas thoughtfully.",
  22:"I turn meaningful plans into practical, measured steps.",
  33:"I share what I learn with generosity and humility."
});
export const CRYSTAL_ASSOCIATIONS = Object.freeze({
  1:"Garnet", 2:"Moonstone", 3:"Citrine", 4:"Smoky quartz",
  5:"Aquamarine", 6:"Rose quartz", 7:"Amethyst", 8:"Tiger’s eye",
  9:"Clear quartz", 11:"Labradorite", 22:"Hematite", 33:"Selenite"
});
export function findKarmicDebtNumbers(entries) {
  if (!Array.isArray(entries)) throw new TypeError("Expected an array of number entries.");
  return entries.filter(entry => entry && KARMIC_DEBT_NUMBERS.includes(entry.value))
    .map(entry => Object.freeze({ label: String(entry.label), number: entry.value }));
}
export const NUMBER_THEMES = Object.freeze({
  1:"Initiative, independence and self-direction",
  2:"Cooperation, patience and partnership",
  3:"Communication, creativity and expression",
  4:"Structure, reliability and practical effort",
  5:"Change, curiosity and adaptability",
  6:"Care, responsibility and community",
  7:"Reflection, study and inquiry",
  8:"Organisation, ambition and stewardship",
  9:"Compassion, completion and broad perspective",
  11:"Inspiration and intuition (master number)",
  22:"Practical vision and building (master number)",
  33:"Service and compassionate teaching (master number)"
});

export function reduceNumber(input, preserveMaster = true) {
  let value = typeof input === "number"
    ? input
    : (typeof input === "string" && /^\d+$/.test(input) ? Number(input) : NaN);
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new TypeError("Expected a non-negative safe integer.");
  }
  while (value > 9 && !(preserveMaster && MASTER_NUMBERS.includes(value))) {
    value = String(value).split("").reduce((sum, digit) => sum + Number(digit), 0);
  }
  return value;
}

export function sumDigits(input) {
  const digits = String(input);
  if (!/^\d+$/.test(digits)) throw new TypeError("Expected digits only.");
  return [...digits].reduce((sum, digit) => sum + Number(digit), 0);
}

export function parseISODate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1) return null;
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return Object.freeze({ year, month, day, iso: value });
}

export function pythagoreanNameNumbers(fullName) {
  const normalized = String(fullName ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  const letters = normalized.match(/[A-Z]/g) ?? [];
  if (!letters.length) return null;
  const vowels = new Set(["A", "E", "I", "O", "U"]);
  let expressionTotal = 0, soulUrgeTotal = 0, personalityTotal = 0;
  for (const letter of letters) {
    const value = ((letter.charCodeAt(0) - 65) % 9) + 1;
    expressionTotal += value;
    if (vowels.has(letter)) soulUrgeTotal += value;
    else personalityTotal += value;
  }
  return Object.freeze({
    expression: reduceNumber(expressionTotal),
    soulUrge: reduceNumber(soulUrgeTotal),
    personality: reduceNumber(personalityTotal),
    totals: Object.freeze({ expression: expressionTotal, soulUrge: soulUrgeTotal, personality: personalityTotal })
  });
}

export function calculateBirthProfile(isoDate, fullName = "") {
  const birth = parseISODate(isoDate);
  if (!birth) throw new RangeError("Enter a valid birth date.");
  const lifePath = reduceNumber(sumDigits(isoDate.replaceAll("-", "")));
  const birthDay = reduceNumber(birth.day);
  const attitude = reduceNumber(birth.month + birth.day);
  const nameNumbers = String(fullName).trim() ? pythagoreanNameNumbers(fullName) : null;
  if (String(fullName).trim() && !nameNumbers) throw new RangeError("Enter a name containing Latin letters A–Z, or leave the name blank.");
  const maturity = nameNumbers ? reduceNumber(lifePath + nameNumbers.expression) : null;
  const karmicDebt = findKarmicDebtNumbers([
    { label: "Life Path compound total", value: sumDigits(isoDate.replaceAll("-", "")) },
    { label: "Birth Day", value: birth.day },
    { label: "Attitude compound total", value: birth.month + birth.day },
    ...(nameNumbers ? [
      { label: "Expression name total", value: nameNumbers.totals.expression },
      { label: "Soul Urge name total", value: nameNumbers.totals.soulUrge },
      { label: "Personality name total", value: nameNumbers.totals.personality }
    ] : [])
  ]);
  return Object.freeze({
    birthDate: birth.iso, lifePath, birthDay, attitude,
    nameNumbers, maturity, karmicDebt,
    themes: Object.freeze({
      lifePath: NUMBER_THEMES[lifePath],
      birthDay: NUMBER_THEMES[birthDay],
      attitude: NUMBER_THEMES[attitude]
    })
  });
}

export function calculatePersonalCycles(birthISO, targetISO) {
  const birth = parseISODate(birthISO);
  const target = parseISODate(targetISO);
  if (!birth || !target) throw new RangeError("Enter valid birth and target dates.");
  const universalYear = sumDigits(String(target.year));
  const personalYear = reduceNumber(birth.month + birth.day + universalYear);
  const personalMonth = reduceNumber(personalYear + target.month);
  const personalDay = reduceNumber(personalMonth + target.day);
  return Object.freeze({
    personalYear, personalMonth, personalDay,
    universalYear: reduceNumber(universalYear),
    themes: Object.freeze({
      year: NUMBER_THEMES[personalYear],
      month: NUMBER_THEMES[personalMonth],
      day: NUMBER_THEMES[personalDay]
    })
  });
}

function utcDate(year, monthIndex, day) {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, monthIndex, day);
  return date;
}

export function buildPersonalCalendar(birthISO, year, month) {
  const birth = parseISODate(birthISO);
  if (!birth) throw new RangeError("Enter a valid birth date first.");
  if (!Number.isInteger(year) || year < 1 || year > 9999 || !Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError("Choose a valid calendar month.");
  }
  const first = utcDate(year, month - 1, 1);
  const daysInMonth = utcDate(year, month, 0).getUTCDate();
  const personalYear = reduceNumber(birth.month + birth.day + sumDigits(String(year)));
  const days = Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1;
    const personalMonth = reduceNumber(personalYear + month);
    const personalDay = reduceNumber(personalMonth + day);
    return Object.freeze({ day, weekday: utcDate(year, month - 1, day).getUTCDay(), personalDay, theme: NUMBER_THEMES[personalDay] });
  });
  return Object.freeze({ year, month, offset: first.getUTCDay(), daysInMonth, personalYear, personalMonth: reduceNumber(personalYear + month), days });
}

export function compareBirthProfiles(firstISO, secondISO) {
  const first = calculateBirthProfile(firstISO);
  const second = calculateBirthProfile(secondISO);
  return Object.freeze({
    first, second,
    sameLifePath: first.lifePath === second.lifePath,
    sharedTheme: first.lifePath === second.lifePath ? NUMBER_THEMES[first.lifePath] : null,
    note: "This is a comparison of traditional number labels only. It cannot measure relationship quality, predict compatibility or replace communication and mutual respect."
  });
}
