import test from "node:test";
import assert from "node:assert/strict";
import Astronomy from "../vendor/astronomy.browser.min.js";
import Lunar from "../lunar-calendar.js";

// US Naval Observatory, Dates of Primary Phases of the Moon.
// Published UTC minute values for 2027-01 (retrieved 2027-01-02).
// These are comparison fixtures only; ASTRO calculations remain local.
const USNO_2027_JANUARY = [
  { angle: 0, name: "New Moon", utc: "2027-01-07T20:24:00Z" },
  { angle: 90, name: "First Quarter", utc: "2027-01-15T20:34:00Z" },
  { angle: 180, name: "Full Moon", utc: "2027-01-22T12:17:00Z" },
  { angle: 270, name: "Last Quarter", utc: "2027-01-29T10:55:00Z" }
];

test("locally calculated 2027 lunar phases agree with USNO published UTC references", () => {
  const calculated = Lunar.getYearEvents(2027, Astronomy);
  assert.equal(calculated.length, 50, "2027 should contain 50 primary quarter-phase events");

  for (const reference of USNO_2027_JANUARY) {
    const expected = Date.parse(reference.utc);
    const event = calculated.find(candidate =>
      candidate.angle === reference.angle &&
      Math.abs(candidate.date.getTime() - expected) < 2 * 86400000
    );
    assert.ok(event, `ASTRO did not find the expected ${reference.name} event`);

    const differenceMinutes = Math.abs(event.date.getTime() - expected) / 60000;
    assert.ok(
      differenceMinutes <= 5,
      `${reference.name} differs from the USNO reference by ${differenceMinutes.toFixed(2)} minutes`
    );
  }
});
