import test from "node:test";
import assert from "node:assert/strict";
import Lunar from "../lunar-observation-engine.js";

function fakeAstronomy() {
  const calls = [];
  class Observer {
    constructor(latitude, longitude, height) {
      this.latitude = latitude; this.longitude = longitude; this.height = height;
    }
  }
  return {
    calls,
    Observer,
    Body: { Moon: "Moon" },
    Direction: { Rise: 1, Set: -1 },
    Refraction: { None: 0, Normal: 1 },
    Equator(body, date, observer, ofDate, aberration) {
      calls.push(["Equator", body, observer, ofDate, aberration]);
      return { ra: 4.25, dec: -12.5, dist: 0.00257 };
    },
    Horizon(date, observer, ra, dec, refraction) {
      calls.push(["Horizon", ra, dec, refraction]);
      return { azimuth: 125.5, altitude: 34.25 };
    },
    SearchRiseSet(body, observer, direction, date, days, height) {
      calls.push(["SearchRiseSet", direction, days, height]);
      return { date: new Date(date.getTime() + (direction > 0 ? 6 : 18) * 3600000) };
    }
  };
}

test("observer coordinates and elevation are validated", () => {
  assert.deepEqual(Lunar.validateObserver(12, 8.5, 400), {
    latitude: 12, longitude: 8.5, elevationMeters: 400
  });
  assert.throws(() => Lunar.validateObserver(91, 0), RangeError);
  assert.throws(() => Lunar.validateObserver(0, -181), RangeError);
  assert.throws(() => Lunar.validateObserver(0, 0, Infinity), RangeError);
});

test("topocentric lunar snapshot returns horizontal coordinates, distance and rise/set", () => {
  const astronomy = fakeAstronomy();
  const date = new Date("2027-01-02T12:00:00Z");
  const result = Lunar.observeMoon(date, 12, 8.5, astronomy, { elevationMeters: 400 });
  assert.equal(result.azimuthDegrees, 125.5);
  assert.equal(result.altitudeDegrees, 34.25);
  assert.equal(result.rightAscensionHours, 4.25);
  assert.equal(result.declinationDegrees, -12.5);
  assert.ok(Math.abs(result.distanceKm - 384466.5277) < 1);
  assert.equal(result.rise.status, "found");
  assert.equal(result.set.status, "found");
  assert.equal(astronomy.calls.find(call => call[0] === "SearchRiseSet")[3], 0);
  assert.equal(result.rise.date.toISOString(), "2027-01-02T18:00:00.000Z");
  assert.equal(result.set.date.toISOString(), "2027-01-03T06:00:00.000Z");
  assert.equal(astronomy.calls.filter(call => call[0] === "SearchRiseSet").length, 2);
});

test("missing rise or set is reported without inventing a timestamp", () => {
  const astronomy = fakeAstronomy();
  astronomy.SearchRiseSet = () => null;
  const result = Lunar.observeMoon("2027-01-02T12:00:00Z", 0, 0, astronomy);
  assert.deepEqual(result.rise, { date: null, status: "not-found-within-search-window" });
  assert.deepEqual(result.set, { date: null, status: "not-found-within-search-window" });
});

test("refraction can be explicitly disabled", () => {
  const astronomy = fakeAstronomy();
  Lunar.observeMoon(new Date(), 0, 0, astronomy, { refraction: "none" });
  assert.equal(astronomy.calls.find(call => call[0] === "Horizon")[3], astronomy.Refraction.None);
});

test("invalid dates, search windows and incomplete astronomy APIs fail clearly", () => {
  const astronomy = fakeAstronomy();
  assert.throws(() => Lunar.observeMoon("not-a-date", 0, 0, astronomy), TypeError);
  assert.throws(() => Lunar.observeMoon(new Date(NaN), 0, 0, astronomy), TypeError);
  assert.throws(() => Lunar.observeMoon({ date: new Date(NaN) }, 0, 0, astronomy), TypeError);
  assert.throws(() => Lunar.observeMoon({ ut: 1e100 }, 0, 0, astronomy), TypeError);
  assert.throws(() => Lunar.observeMoon(new Date(), 0, 0, astronomy, { searchDays: 11 }), RangeError);
  assert.throws(() => Lunar.observeMoon(new Date(), 0, 0, astronomy, { metersAboveGround: -1 }), RangeError);
  assert.throws(() => Lunar.observeMoon(new Date(), 0, 0, {}), /required local Astronomy Engine/);
});

test("observation JSON export preserves provenance, topocentric convention and UTC event timestamps", () => {
  const result = Lunar.observeMoon("2027-01-02T12:00:00Z", 12, 8.5, fakeAstronomy(), { elevationMeters: 400 });
  const record = JSON.parse(Lunar.toObservationJSON(result));
  assert.equal(record.schema, "org.astro.lunar-observation");
  assert.equal(record.schemaVersion, 1);
  assert.equal(record.source.application, "ASTRO");
  assert.equal(record.coordinates.frame, "topocentric");
  assert.equal(record.observationTimeUTC, "2027-01-02T12:00:00.000Z");
  assert.equal(record.events.moonrise.timeUTC, "2027-01-02T18:00:00.000Z");
  assert.equal(record.events.moonset.timeUTC, "2027-01-03T06:00:00.000Z");
  assert.equal(record.observer.elevationMeters, 400);
  assert.throws(() => Lunar.toObservationJSON({}), TypeError);
});

test("observation JSON export preserves unavailable events without fabricated timestamps", () => {
  const astronomy = fakeAstronomy();
  astronomy.SearchRiseSet = () => null;
  const record = JSON.parse(Lunar.toObservationJSON(Lunar.observeMoon("2027-01-02T12:00:00Z", 0, 0, astronomy)));
  assert.equal(record.events.moonrise.status, "not-found-within-search-window");
  assert.equal(record.events.moonrise.timeUTC, null);
  assert.equal(record.events.moonset.timeUTC, null);
});
