// Regression coverage for local lunar calculations and iCalendar export.
import test from "node:test";
import assert from "node:assert/strict";
import Lunar from "../lunar-calendar.js";

function fakeAstronomy() {
  const epoch = Date.UTC(2027,0,1);
  return {
    MoonPhase: () => 45,
    Illumination: () => ({phase_fraction:0.25}),
    EclipticGeoMoon: () => ({lon:226.4,lat:1.2}),
    SearchMoonPhase(angle, start, limit) {
      const base = Date.UTC(2026,11,31);
      const phaseOffset = angle / 360 * Lunar.SYNODIC_MONTH * 86400000;
      const cycle = Lunar.SYNODIC_MONTH * 86400000;
      const t = start.getTime();
      const offset = (t - base - phaseOffset) / cycle;
      const n = limit < 0 ? Math.floor(offset) : Math.ceil(offset);
      const found = base + phaseOffset + n * cycle;
      if (Math.abs((found - t) / 86400000) > Math.abs(limit)) return null;
      if (limit >= 0 && found < t) return null;
      if (limit < 0 && found > t) return null;
      return {date:new Date(found)};
    }
  };
}
test("phase labels cover the eight standard lunar phases", () => {
  assert.equal(Lunar.phaseKey(0),"newMoon");
  assert.equal(Lunar.phaseKey(45),"waxingCrescent");
  assert.equal(Lunar.phaseKey(90),"firstQuarter");
  assert.equal(Lunar.phaseKey(135),"waxingGibbous");
  assert.equal(Lunar.phaseKey(180),"fullMoon");
  assert.equal(Lunar.phaseKey(225),"waningGibbous");
  assert.equal(Lunar.phaseKey(270),"lastQuarter");
  assert.equal(Lunar.phaseKey(315),"waningCrescent");
});
test("snapshot returns illumination, age, tropical longitude and ASTRO station", () => {
  const astronomy = fakeAstronomy();
  const master = {
    moonLongitude: () => 226.4,
    manzilForLongitude: lon => ({id:17,name:"الإكليل",longitude:lon})
  };
  const result = Lunar.getSnapshot(new Date(epochDate()), astronomy, master);
  assert.equal(result.phaseKey,"waxingCrescent");
  assert.equal(result.illumination,0.25);
  assert.equal(result.moonLongitude,226.4);
  assert.equal(result.station.id,17);
  assert.ok(result.ageDays >= 0 && result.ageDays < 35);
});
function epochDate(){return Date.UTC(2027,0,1,12);}
test("annual phase events are sorted and restricted to requested UTC year", () => {
  const events = Lunar.getYearEvents(2027,fakeAstronomy());
  assert.ok(events.length >= 45 && events.length <= 55);
  assert.ok(events.every(event => event.date.getUTCFullYear() === 2027));
  assert.deepEqual(events.map(event=>event.date.getTime()),events.map(event=>event.date.getTime()).slice().sort((a,b)=>a-b));
  assert.deepEqual(new Set(events.map(event=>event.angle)),new Set([0,90,180,270]));
});
test("year validation rejects out-of-range values", () => {
  assert.throws(() => Lunar.getYearEvents(1799,fakeAstronomy()),RangeError);
  assert.throws(() => Lunar.getYearEvents(2401,fakeAstronomy()),RangeError);
});
test("phase search conversion supports Astronomy Engine AstroTime date property", () => {
  const d = new Date("2027-01-01T00:00:00Z");
  assert.equal(Lunar.asDate({date:d}),d);
});

test("calendar export emits RFC 5545 UTC events with escaped summaries", () => {
  const event = {date:new Date("2027-01-01T12:00:00.000Z"),angle:0,key:"newMoon"};
  const output = Lunar.toICalendar([event], () => "New Moon, test", new Date("2027-01-01T00:00:00.000Z"));
  assert.match(output,/BEGIN:VCALENDAR\r\n/);
  assert.match(output,/DTSTART:20270101T120000Z/);
  assert.match(output,/SUMMARY:New Moon\\, test/);
  assert.match(output,/END:VCALENDAR\r\n$/);
});

test("Moon visual path models new, quarter and full phases without invalid geometry", () => {
  const fresh = Lunar.moonIlluminationPath(0);
  const quarter = Lunar.moonIlluminationPath(90);
  const full = Lunar.moonIlluminationPath(180);
  const waningQuarter = Lunar.moonIlluminationPath(270);
  assert.match(fresh,/A 48 48 0 0 1/);
  assert.match(quarter,/C 60 76 60 44 60 12/);
  assert.match(full,/A 48 48 0 0 0/);
  assert.match(waningQuarter,/A 48 48 0 0 0/);
  for (const path of [fresh,quarter,full,waningQuarter]) {
    assert.ok(!/NaN|Infinity/.test(path));
    assert.ok(path.endsWith("Z"));
  }
});
