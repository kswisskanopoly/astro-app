const test = require("node:test");
const assert = require("node:assert/strict");

test("longitude normalization and 28 equal-arc boundaries", async () => {
  const { classifyLongitude, normalizeLongitude } = await import("../src/lib/moon.mjs");
  assert.equal(normalizeLongitude(360), 0);
  assert.equal(normalizeLongitude(-1), 359);
  assert.equal(normalizeLongitude(360 / 28), 360 / 28);
  assert.equal(classifyLongitude(0).manzila, "الشرطين");
  assert.equal(classifyLongitude(359.999999).manzila, "بطن الحوت");
  for (let i = 0; i < 28; i++) assert.equal(classifyLongitude(i * (360 / 28)).manzilaIndex, i, `boundary ${i}`);
  assert.equal(classifyLongitude(360 / 28).manzila, "البطين");
  assert.equal(classifyLongitude(218.6).manzila, "القلب");
  assert.throws(() => normalizeLongitude(Number.NaN), TypeError);
  assert.throws(() => normalizeLongitude(Infinity), TypeError);
});

test("twelve 30-degree tropical sign boundaries", async () => {
  const { classifyLongitude } = await import("../src/lib/moon.mjs");
  const { SIGNS } = await import("../src/data/signs.mjs");
  for (let i = 0; i < 12; i++) {
    assert.equal(classifyLongitude(i * 30).sign.name, SIGNS[i].name);
    assert.equal(classifyLongitude(i * 30 + 29.999).sign.name, SIGNS[i].name);
  }
  assert.equal(classifyLongitude(360).sign.name, "الحمل");
});

test("Lagos noon conversion and invalid calendar dates", async () => {
  const { dateAtLagosNoon, todayIsoInLagos } = await import("../src/lib/dateAr.mjs");
  assert.equal(dateAtLagosNoon("2027-01-01").toISOString(), "2027-01-01T11:00:00.000Z");
  assert.equal(dateAtLagosNoon("2024-02-29").toISOString(), "2024-02-29T11:00:00.000Z");
  assert.throws(() => dateAtLagosNoon("2027-02-29"), /Invalid date/);
  assert.throws(() => dateAtLagosNoon("2027-13-01"), /Invalid date/);
  assert.throws(() => dateAtLagosNoon("not-a-date"), /Invalid date/);
  assert.match(todayIsoInLagos(new Date("2026-12-31T23:30:00.000Z")), /^2027-01-01$/);
});

test("Moon calculation uses 12:00 WAT and rejects invalid ephemeris results", async () => {
  const { calculateMoon } = await import("../src/lib/moon.mjs");
  let seen;
  const result = calculateMoon("2027-01-01", {
    EclipticGeoMoon(date) { seen = date; return { lon: 210.4, lat: 0.1 }; }
  });
  assert.equal(seen.toISOString(), "2027-01-01T11:00:00.000Z");
  assert.equal(result.sign.name, "العقرب");
  assert.equal(result.manzilaNumber, 17);
  assert.equal(result.manzila, "الإكليل");
  // The next equal-arc sector starts at 218.5714°, where station 18 is القلب.
  assert.equal(calculateMoon("2027-01-01", { EclipticGeoMoon: () => ({ lon: 218.6, lat: 0 }) }).manzila, "القلب");
  assert.equal(result.divisionMethod, "equal-arc tropical ecliptic longitude");
  assert.throws(() => calculateMoon("2027-01-01", { EclipticGeoMoon: () => ({ lon: NaN, lat: 0 }) }));
  assert.throws(() => calculateMoon("2027-01-01", {}));
});

test("horoscope rotation assigns twelve unique houses for every Moon sign", async () => {
  const { SIGNS } = await import("../src/data/signs.mjs");
  const { horoscopeForMoon } = await import("../src/data/horoscope.mjs");
  for (let moon = 0; moon < 12; moon++) {
    const rows = horoscopeForMoon(moon, SIGNS);
    assert.equal(new Set(rows.map(row => row.house)).size, 12);
    for (let i = 0; i < 12; i++) assert.equal(rows[i].house, ((i - moon + 12) % 12) + 1);
  }
});

test("all 12 signs and 28 mansion data records are complete and well-formed", async () => {
  const { SIGNS, MANAZIL_28 } = await import("../src/data/signs.mjs");
  const { MEDICAL } = await import("../src/data/medical.mjs");
  const { MANAZIL } = await import("../src/data/manazil.mjs");
  const { DUA } = await import("../src/data/dua.mjs");
  assert.equal(SIGNS.length, 12);
  assert.equal(MEDICAL.length, 12);
  assert.equal(MANAZIL.length, 28);
  assert.equal(DUA.length, 28);
  assert.equal(MANAZIL_28.length, 28);
  for (const row of MEDICAL) for (const key of ["body", "food", "treatment", "activity", "point"]) assert.ok(row[key]?.trim());
  for (const row of MANAZIL) {
    assert.ok(MANAZIL_28.includes(row.name));
    assert.ok(["سعد", "نحس", "ممتزج"].includes(row.nature));
    assert.equal(row.suitable.length, 6);
    assert.equal(row.unsuitable.length, 6);
    assert.ok([...row.suitable, ...row.unsuitable].every(value => value.trim()));
  }
  for (const row of DUA) {
    assert.equal(row.namesOfAllah.length, 3);
    assert.equal(new Set(row.namesOfAllah).size, 3);
    assert.ok(row.dua.startsWith("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"));
    for (const name of row.namesOfAllah) assert.ok(row.dua.includes(name));
    assert.ok(row.dua.includes("آمين يا رب العالمين"));
  }
});
