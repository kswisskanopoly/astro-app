# ASTRO Topocentric Lunar Observation Engine

## Purpose

This module adds observer-centred lunar calculations to ASTRO using the locally vendored Astronomy Engine. It does not call a remote service and does not alter the canonical Manazil data or any owner-supplied material.

## Calculations

- Topocentric right ascension and declination for the selected observer and UTC instant.
- Apparent azimuth and altitude, with standard atmospheric refraction enabled by default and an explicit airless option.
- Observer-to-Moon distance in astronomical units and kilometres.
- Next moonrise and moonset searches, each independently searched within a bounded window.
- Explicit missing-event status when the engine finds no rise or set in that window; no times are fabricated.

## Coordinate and event conventions

The observer is supplied as geodetic latitude/longitude in degrees and elevation in metres. Longitude is positive east of Greenwich. The topocentric equatorial calculation uses equator-of-date coordinates with aberration correction, then converts them to the local horizon. This includes the Moon's significant observer-dependent parallax.

Moonrise and moonset use Astronomy Engine's SearchRiseSet convention, which accounts for the apparent upper limb of the Moon and a standard atmospheric refraction correction. Actual refraction varies with atmospheric conditions; local terrain, buildings, and the observer's true horizon can also change visibility.

## Scope and limitations

- The search window defaults to three days and is limited to ten days.
- A missing event means only that no event was found in the requested search window.
- Results are astronomical predictions, not a guarantee of naked-eye visibility.
- This engine does not determine religious calendar starts, horoscope interpretations, or owner-defined Manazil boundaries.
- ASTRO's equal-arc Manazil classifier remains a distinct mathematical convention and is not presented as observed stellar boundary data.

## Local verification

Run `node --test tests/lunar-observation-engine.test.mjs`.

The tests use a deterministic Astronomy Engine interface stub to verify input validation, observer-aware coordinates, event handling, refraction selection, and explicit no-event behavior. Date inputs are validated after conversion, including native `Date` objects, wrapped date values, and Julian-date-style `ut` values, so invalid or out-of-range timestamps fail before reaching the astronomy engine. Production calculations continue to use the repository's locally vendored Astronomy Engine.

## Independent lunar phase regression reference

The separate test `tests/usno-lunar-phase-reference.test.mjs` runs the locally vendored Astronomy Engine through ASTRO's lunar calendar calculation and compares the four January 2027 phase events with the US Naval Observatory's published UTC timetable:

| Phase | USNO UTC reference |
|---|---|
| New Moon | 2027-01-07 20:24 |
| First Quarter | 2027-01-15 20:34 |
| Full Moon | 2027-01-22 12:17 |
| Last Quarter | 2027-01-29 10:55 |

The regression tolerance is five minutes because the published timetable is rounded to the nearest minute and the local engine is a separate ephemeris implementation. The annual event-count assertion also guards against missing or duplicated quarter-phase events.

Reference: https://aa.usno.navy.mil/calculated/moon/phases?date=2027-01-01&format=t&nump=12

This fixture is a fixed comparison baseline, not a runtime dependency or authority for ASTRO's owner-supplied Manazil content. The browser application continues to calculate locally without calling USNO.
