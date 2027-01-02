const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const A = require("../today-engine.js");

test("Meeus Chapter 47 reference: 1992-04-12 00:00 TD", () => {
  assert.ok(Math.abs(A.moonLongitude(2448724.5) - 133.162655) < 0.002,
    "expected 133.162655°, got " + A.moonLongitude(2448724.5));
});

test("2027-01-01 daytime anchor resolves from calculated longitude", () => {
  const instant = new Date("2027-01-01T11:00:00.000Z");
  const state = A.manzilState(instant);
  assert.equal(state.id, 17, "expected 17/28 الإكليل; calculated " + state.id + "/28 " + state.name);
  assert.equal(state.name, "الإكليل");
  assert.ok(state.entry instanceof Date && state.exit instanceof Date);
  assert.ok(state.entry < instant && state.exit > instant);
});

test("Manzil transitions progress through القلب and الشولة by calculated entry time", () => {
  const start = new Date("2027-01-01T11:00:00.000Z");
  const first = A.manzilState(start);
  assert.equal(first.id, 17);
  assert.equal(first.next, "القلب");
  const second = A.manzilState(new Date(first.nextEntry.getTime() + 60000));
  assert.equal(second.id, 18);
  assert.equal(second.name, "القلب");
  assert.equal(second.next, "الشولة");
  const third = A.manzilState(new Date(second.nextEntry.getTime() + 60000));
  assert.equal(third.id, 19);
  assert.equal(third.name, "الشولة");
});

test("28 equal ecliptic sectors wrap from Manzil 28 to 1", () => {
  assert.equal(A.manzilForLongitude(359.999).id, 28);
  assert.equal(A.manzilForLongitude(0).id, 1);
  assert.equal(A.manzilForLongitude(360 / 28).id, 2);
});

test("Moon zodiac is 12 equal 30-degree sectors", () => {
  for (let sign = 1; sign <= 12; sign++) {
    assert.equal(A.manzilForLongitude((sign - 1) * 30 + 0.1).sign, sign);
  }
});

test("Lagos sunrise and sunset are computed locally", () => {
  const day = new Date("2027-01-01T12:00:00.000Z");
  const events = A.getSunEvents(day, 6.5244, 3.3792, "Africa/Lagos");
  assert.ok(events.sunrise instanceof Date && events.sunset instanceof Date && events.nextSunrise instanceof Date);
  assert.ok(events.sunrise < events.sunset && events.sunset < events.nextSunrise);
  assert.ok(events.sunrise.getUTCHours() >= 5 && events.sunrise.getUTCHours() <= 8);
  assert.ok(events.sunset.getUTCHours() >= 16 && events.sunset.getUTCHours() <= 19);
});

test("Chaldean weekday rulers follow the documented seven-day sequence", () => {
  const expected = [3, 6, 2, 5, 1, 4, 0];
  for (let day = 0; day < 7; day++) {
    const date = new Date(Date.UTC(2027, 0, 3 + day, 12));
    assert.equal(A.DAY_RULER[A.weekdayIndex(date)], expected[day]);
  }
  assert.deepEqual(A.PLANETS.map(item => item[0]), ["زحل", "المشتري", "المريخ", "الشمس", "الزهرة", "عطارد", "القمر"]);
});

test("the expected 112 source filenames are enumerated without reading image files", () => {
  const files = A.allImageFiles();
  assert.equal(files.length, 112);
  assert.equal(new Set(files).size, 112);
  assert.equal(files[0], "01-1.jpg");
  assert.equal(files[111], "28-4.jpg");
});

test("canonical register is valid while all owner source assets remain unverified", () => {
  const root = path.join(__dirname, "..");
  const index = JSON.parse(fs.readFileSync(path.join(root, "munazil-index.json"), "utf8"));
  assert.equal(index.cycle.manazil_count, 28);
  assert.equal(index.cycle.primary_pages_expected, 112);
  assert.equal(index.cycle.primary_collection_status, "UNVERIFIED");
  assert.equal(index.records.length, 28);
  index.records.forEach((record, i) => {
    assert.equal(record.number, i + 1);
    assert.equal(record.canonical_name, A.MANZIL[i]);
    assert.equal(record.primary.collection_status, "UNVERIFIED");
    assert.equal(record.primary.image_categories.length, 4);
    for (const category of record.primary.image_categories) {
      assert.equal(category.status, "UNVERIFIED");
      assert.equal(category.source_image_file, null);
      assert.equal(category.verbatim_transcription_file, null);
    }
  });
  // Metadata only: deliberately do not stat, open, load, or inspect source images.
});

test("calculated transitions traverse all 28 Manazil in canonical order, including 28 to 1", () => {
  let instant = new Date("2027-01-01T11:00:00.000Z");
  let state = A.manzilState(instant);
  assert.equal(state.id, 17);
  const visited = [state.id];
  let previousExit = state.exit;
  for (let step = 1; step < 28; step++) {
    assert.ok(previousExit instanceof Date);
    instant = new Date(previousExit.getTime() + 1000);
    state = A.manzilState(instant);
    const expected = (visited[visited.length - 1] % 28) + 1;
    assert.equal(state.id, expected);
    assert.ok(state.entry instanceof Date && state.exit instanceof Date);
    assert.ok(state.entry <= instant && state.exit > instant);
    visited.push(state.id);
    previousExit = state.exit;
  }
  assert.deepEqual(visited, Array.from({ length: 28 }, (_, i) => ((16 + i) % 28) + 1));
});
