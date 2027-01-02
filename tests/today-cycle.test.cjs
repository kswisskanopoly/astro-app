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
  const instant = new Date("2027-01-01T11:00:00.000Z"); // noon Africa/Lagos
  const state = A.manzilState(instant);
  assert.equal(state.id, 17, "expected 17/28 الإكليل; calculated " + state.id + "/28 " + state.name +
    " at longitude " + state.longitude.toFixed(6) + "°");
  assert.equal(state.name, "الإكليل");
  assert.ok(state.entry instanceof Date && state.exit instanceof Date);
  assert.ok(state.entry < instant && state.exit > instant);
  assert.equal(A.manzilForLongitude(A.moonLongitude(instant.getTime()/86400000+2440587.5)).id,17);
});

test("Manzil transitions progress through 18 القلب and 19 الشولة by calculated entry time", () => {
  const start = new Date("2027-01-01T11:00:00.000Z");
  const first = A.manzilState(start);
  assert.equal(first.id,17);
  assert.equal(first.next,"القلب");
  assert.ok(first.nextEntry instanceof Date);
  const second = A.manzilState(new Date(first.nextEntry.getTime()+60000));
  assert.equal(second.id,18);
  assert.equal(second.name,"القلب");
  assert.equal(second.next,"الشولة");
  assert.ok(second.nextEntry instanceof Date && second.nextEntry > first.nextEntry);
  const third = A.manzilState(new Date(second.nextEntry.getTime()+60000));
  assert.equal(third.id,19);
  assert.equal(third.name,"الشولة");
});

test("28 equal ecliptic sectors wrap from Manzil 28 to 1", () => {
  assert.equal(A.manzilForLongitude(359.999).id,28);
  assert.equal(A.manzilForLongitude(0).id,1);
  assert.equal(A.manzilForLongitude(360/28).id,2);
  assert.ok(Math.abs(360/28 - 12.8571428571) < 1e-9);
});

test("Moon zodiac is 12 equal 30-degree sectors", () => {
  for(let sign=1;sign<=12;sign++) assert.equal(A.manzilForLongitude((sign-1)*30+0.1).sign,sign);
});

test("Lagos sunrise and sunset are computed locally for 2027-01-01", () => {
  const day = new Date("2027-01-01T12:00:00.000Z");
  const e = A.getSunEvents(day,6.5244,3.3792);
  assert.ok(e.sunrise instanceof Date && e.sunset instanceof Date && e.nextSunrise instanceof Date);
  assert.ok(e.sunrise < e.sunset && e.sunset < e.nextSunrise);
  assert.ok(e.sunrise.getUTCHours() >= 5 && e.sunrise.getUTCHours() <= 8);
  assert.ok(e.sunset.getUTCHours() >= 16 && e.sunset.getUTCHours() <= 19);
});

test("Chaldean weekday rulers are correct in Africa/Lagos", () => {
  const expected=[3,6,2,5,1,4,0];
  for(let d=0;d<7;d++){
    const date=new Date(Date.UTC(2027,0,3+d,12));
    assert.equal(A.DAY_RULER[A.weekdayIndex(date)],expected[d]);
  }
  assert.deepEqual(A.PLANETS.map(x=>x[0]),["زحل","المشتري","المريخ","الشمس","الزهرة","عطارد","القمر"]);
});

test("all 112 original image filenames are enumerated exactly once", () => {
  const files=A.allImageFiles();
  assert.equal(files.length,112);
  assert.equal(new Set(files).size,112);
  assert.equal(files[0],"01-1.jpg");
  assert.equal(files[111],"28-4.jpg");
});

test("original image ingestion remains gated until owner upload completion", () => {
  const root=path.join(__dirname,"..");
  const index=JSON.parse(fs.readFileSync(path.join(root,"munazil-index.json"),"utf8"));
  assert.equal(index.images.length,112);
  assert.ok(index.images.every(image => image.status === "required-original-not-verified"));
  // Validate catalog metadata only. Do not require or inspect source images before
  // the owner explicitly completes the upload and authorizes image processing.
});
test("MASTER specification and image manifest are committed", () => {
  const root=path.join(__dirname,"..");
  const master=fs.readFileSync(path.join(root,"MASTER.md"),"utf8");
  const index=JSON.parse(fs.readFileSync(path.join(root,"munazil-index.json"),"utf8"));
  assert.match(master,/Meeus/);
  assert.equal(index.images.length,112);
  assert.equal(index.expectedCount,112);
});

test("canonical 28 Manazil names match the owner-specified sequence exactly", () => {
  assert.deepEqual(A.MANZIL, [
    "الشرطان","البطين","الثريا","الدبران","الهقعة","الهنعة","الذراع","النثرة",
    "الطرف","الجبهة","الزبرة","الصرفة","العواء","السماك","الغفر","الزبانا",
    "الإكليل","القلب","الشولة","النعائم","البلدة","سعد الذابح","سعد بلع",
    "سعد السعود","سعد الأخبية","الفرغ المقدم","الفرغ المؤخر","الرشا"
  ]);
});

test("calculated transitions traverse all 28 Manazil in order, including 28 → 1", () => {
  let instant = new Date("2027-01-01T11:00:00.000Z");
  let state = A.manzilState(instant);
  assert.equal(state.id, 17);
  const visited = [state.id];
  let previousExit = state.exit;
  for (let step = 1; step < 28; step++) {
    assert.ok(previousExit instanceof Date, "missing exit for station " + state.id);
    instant = new Date(previousExit.getTime() + 1000);
    state = A.manzilState(instant);
    const expected = ((visited[visited.length - 1]) % 28) + 1;
    assert.equal(state.id, expected,
      "transition after " + visited[visited.length - 1] + " should be " + expected + ", got " + state.id);
    assert.ok(state.entry instanceof Date && state.exit instanceof Date);
    assert.ok(state.entry <= instant && state.exit > instant);
    assert.ok(state.entry > previousExit || Math.abs(state.entry - previousExit) < 2000);
    visited.push(state.id);
    previousExit = state.exit;
  }
  assert.equal(visited.length, 28);
  assert.deepEqual(visited, Array.from({length:28}, (_,i) => ((16+i)%28)+1));
});
