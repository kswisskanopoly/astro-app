import test from "node:test";
import assert from "node:assert/strict";
import {
  reduceNumber, parseISODate, pythagoreanNameNumbers,
  calculateBirthProfile, calculatePersonalCycles,
  buildPersonalCalendar, compareBirthProfiles, findKarmicDebtNumbers
} from "../js/personal-insights.mjs";

// Independent test oracle: iterative arithmetic digit summing, intentionally
// implemented separately from the production string-based reducer.
function oracleReduce(value) {
  let n = Math.abs(value);
  while (n > 9 && ![11, 22, 33].includes(n)) {
    let next = 0;
    while (n > 0) { next += n % 10; n = Math.floor(n / 10); }
    n = next;
  }
  return n;
}
function oracleLifePath(iso) {
  return oracleReduce([...iso.replaceAll("-", "")].reduce((s, d) => s + Number(d), 0));
}

test("master-number and ordinary reductions", () => {
  for (const n of [11, 22, 33]) assert.equal(reduceNumber(n), n);
  assert.equal(reduceNumber(29), 11);
  assert.equal(reduceNumber(38), 11);
  assert.equal(reduceNumber(49), 4);
  assert.equal(reduceNumber(29, false), 2);
});

test("number reduction rejects negative and malformed inputs", () => {
  for (const value of [-1, -29, 1.5, NaN, Infinity, "", " ", "-5", "1.5", null, undefined]) {
    assert.throws(() => reduceNumber(value), TypeError);
  }
  assert.equal(reduceNumber("00029"), 11);
});

test("strict ISO birth-date validation", () => {
  assert.equal(parseISODate("2000-02-29").day, 29);
  assert.equal(parseISODate("1900-02-29"), null);
  assert.equal(parseISODate("2025-13-01"), null);
  assert.equal(parseISODate("2025-2-01"), null);
});

test("independent Life Path cross-check fixtures", () => {
  const fixtures = [
    ["1990-01-01", 3],
    ["1984-03-17", 33],
    ["2000-12-31", 9],
    ["1995-07-24", 1],
    ["1988-11-29", 3]
  ];
  for (const [date, expected] of fixtures) {
    assert.equal(calculateBirthProfile(date).lifePath, expected);
    assert.equal(calculateBirthProfile(date).lifePath, oracleLifePath(date));
    assert.equal(oracleLifePath(date), oracleReduce([...date.replaceAll("-", "")].reduce((s,d)=>s+Number(d),0)));
  }
});

test("Pythagorean name calculation fixture", () => {
  const result = pythagoreanNameNumbers("John Lennon");
  assert.equal(result.totals.expression, 49);
  assert.equal(result.totals.soulUrge, 17);
  assert.equal(result.totals.personality, 32);
  assert.equal(result.expression, 4);
  assert.equal(result.soulUrge, 8);
  assert.equal(result.personality, 5);
  assert.equal(pythagoreanNameNumbers("BCDF").soulUrge, 0);
  assert.equal(pythagoreanNameNumbers("AEIOU").personality, 0);
});

test("birth profile includes date and name numbers", () => {
  const result = calculateBirthProfile("1984-03-17", "John Lennon");
  assert.equal(result.birthDay, 8);
  assert.equal(result.attitude, 2);
  assert.equal(result.nameNumbers.expression, 4);
  assert.equal(result.maturity, 1);
});

test("personal year, month and day cycle fixture", () => {
  const result = calculatePersonalCycles("1990-01-01", "2026-01-01");
  assert.equal(result.personalYear, 3);
  assert.equal(result.personalMonth, 4);
  assert.equal(result.personalDay, 5);
});

test("calendar returns correct month length and weekday offset", () => {
  const result = buildPersonalCalendar("1990-01-01", 2024, 2);
  assert.equal(result.daysInMonth, 29);
  assert.equal(result.offset, 4); // 1 February 2024 was Thursday (UTC weekday 4).
  assert.equal(result.days.length, 29);
  assert.equal(result.days[0].day, 1);
  assert.ok(result.days.every(day => day.personalDay >= 1 && day.personalDay <= 9 || [11,22,33].includes(day.personalDay)));
});

test("compatibility output avoids scores and deterministic verdicts", () => {
  const result = compareBirthProfiles("1990-01-01", "2000-12-31");
  assert.equal(result.sameLifePath, false);
  assert.equal(result.sharedTheme, null);
  assert.match(result.note, /cannot measure relationship quality/);
  assert.equal("score" in result, false);
});

test("karmic debt labels are limited to the documented compound numbers", () => {
  const found = findKarmicDebtNumbers([
    { label: "a", value: 13 }, { label: "b", value: 14 },
    { label: "c", value: 16 }, { label: "d", value: 19 },
    { label: "ordinary", value: 20 }
  ]);
  assert.deepEqual(found.map(item => item.number), [13, 14, 16, 19]);
  assert.equal(findKarmicDebtNumbers([]).length, 0);
  assert.throws(() => findKarmicDebtNumbers("13"), TypeError);
});
test("birth profile reports traditional karmic compound values separately", () => {
  const profile = calculateBirthProfile("1984-03-17", "John Lennon");
  assert.ok(Array.isArray(profile.karmicDebt));
  assert.ok(profile.karmicDebt.every(item => [13,14,16,19].includes(item.number)));
});
