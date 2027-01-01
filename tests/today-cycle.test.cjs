const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const E = require("../today-engine.js");

const cases = [
  ["2027-01-01", 17, "الإكليل"],
  ["2027-01-02", 18, "القلب"],
  ["2027-01-03", 19, "الشولة"],
  ["2027-01-12", 28, "الرشا"],
  ["2027-01-13", 1, "الشرطان"]
];

for (const [date, id, name] of cases) {
  test(date + " maps to " + id + "/28 " + name, () => {
    assert.deepEqual(E.manzilForDate(date), {
      id, total: 28, name, days: E.dayDifference(date)
    });
  });
}

test("the cycle is deterministic for every day of 2027 and wraps every 28 days", () => {
  const counts = Array(28).fill(0);
  for (let day = 0; day < 365; day += 1) {
    const date = new Date(Date.UTC(2027, 0, 1 + day)).toISOString().slice(0, 10);
    const result = E.manzilForDate(date);
    assert.equal(result.id, ((16 + day) % 28) + 1);
    counts[result.id - 1] += 1;
  }
  assert.equal(counts.reduce((sum, count) => sum + count, 0), 365);
  assert.ok(counts.every(count => count === 13 || count === 14));
  assert.deepEqual(E.manzilForDate("2027-12-31"), { id: 17, total: 28, name: "الإكليل", days: 364 });
});

test("Africa/Lagos date detection crosses midnight at WAT (UTC+1)", () => {
  assert.equal(E.dateInLagos(new Date("2026-12-31T23:30:00.000Z")), "2027-01-01");
  assert.equal(E.dateInLagos(new Date("2027-01-01T23:30:00.000Z")), "2027-01-02");
});

test("rejects dates outside the 2027 picker range and invalid calendar dates", () => {
  for (const value of ["2026-12-31", "2028-01-01", "2027-02-29", "2027-13-01", "not-a-date"]) {
    assert.equal(E.validDateString(value), false, value);
    assert.throws(() => E.manzilForDate(value), RangeError);
  }
});

test("the 28 Arabic names and 12 zodiac names are preserved in order", () => {
  assert.equal(E.MANZIL_NAMES.length, 28);
  assert.equal(E.MANZIL_NAMES[0], "الشرطان");
  assert.equal(E.MANZIL_NAMES[16], "الإكليل");
  assert.equal(E.MANZIL_NAMES[27], "الرشا");
  assert.deepEqual(E.ZODIAC_NAMES, [
    "الحمل", "الثور", "الجوزاء", "السرطان", "الأسد", "العذراء",
    "الميزان", "العقرب", "القوس", "الجدي", "الدلو", "الحوت"
  ]);
});

test("all 112 expected source image filenames are enumerated without regeneration", () => {
  const names = E.allImageFilenames();
  assert.equal(names.length, 112);
  assert.equal(names[0], "01-1.jpg");
  assert.equal(names[67], "17-4.jpg");
  assert.equal(names[111], "28-4.jpg");
});

test("all 112 original JPG assets exist in munazil/ (required release gate)", () => {
  const folder = path.join(__dirname, "..", "munazil");
  const missing = E.allImageFilenames().filter(name => !fs.existsSync(path.join(folder, name)));
  assert.deepEqual(missing, [], "Missing original image files only: " + missing.join(", "));
});
