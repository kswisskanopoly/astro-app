import test from "node:test";
import assert from "node:assert/strict";
import Solar from "../observatory-engine.js";

test("observer coordinates are range-checked", () => {
  assert.deepEqual(Solar.validateObserver(12, 8.5), { latitude: 12, longitude: 8.5 });
  assert.throws(() => Solar.validateObserver(91, 0), RangeError);
  assert.throws(() => Solar.validateObserver(0, -181), RangeError);
  assert.throws(() => Solar.validateObserver("north", 0), RangeError);
});

test("solar position returns finite horizontal coordinates", () => {
  const result = Solar.solarPosition(new Date("2027-01-02T11:00:00Z"), 12, 8.5);
  for (const key of ["altitudeDegrees", "azimuthDegrees", "declinationDegrees", "equationOfTimeMinutes"]) assert.ok(Number.isFinite(result[key]), key);
  assert.ok(result.altitudeDegrees >= -90 && result.altitudeDegrees <= 90);
  assert.ok(result.azimuthDegrees >= 0 && result.azimuthDegrees < 360);
});

test("sunrise, solar noon, sunset and twilight are ordered", () => {
  const e = Solar.dailyEvents(new Date("2027-01-02T00:00:00Z"), 12, 8.5);
  assert.equal(e.sunrise.status, "ok");
  assert.equal(e.sunset.status, "ok");
  assert.ok(e.astronomicalTwilightDawn.date < e.nauticalTwilightDawn.date);
  assert.ok(e.nauticalTwilightDawn.date < e.civilTwilightDawn.date);
  assert.ok(e.civilTwilightDawn.date < e.sunrise.date);
  assert.ok(e.sunrise.date < e.solarNoon && e.solarNoon < e.sunset.date);
  assert.ok(e.sunset.date < e.civilTwilightDusk.date);
});

test("polar conditions return explicit status and no fabricated time", () => {
  const summer = Solar.solarEventUtc(new Date("2027-06-21T12:00:00Z"), 89, 0);
  const winter = Solar.solarEventUtc(new Date("2027-12-21T12:00:00Z"), 89, 0);
  assert.equal(summer.status, "sun-above-threshold-all-day");
  assert.equal(summer.date, null);
  assert.equal(winter.status, "sun-below-threshold-all-day");
  assert.equal(winter.date, null);
});

test("invalid dates and zenith values are rejected", () => {
  assert.throws(() => Solar.solarPosition("not-a-date", 0, 0), TypeError);
  assert.throws(() => Solar.solarEventUtc(new Date(), 0, 0, 0), RangeError);
});

test("twilight zeniths are explicit", () => {
  assert.deepEqual(Solar.ZENITH, { sunriseSunset: 90.833, civilTwilight: 96, nauticalTwilight: 102, astronomicalTwilight: 108 });
});
