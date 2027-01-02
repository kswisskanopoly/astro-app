# Independent Solar Observation Engine

ASTRO's solar observation module runs locally in the browser or Node.js. It accepts observer latitude/longitude in decimal degrees and UTC timestamps. It has no network dependency and does not modify the Manazil source register, original images, or religious/cultural content.

## Calculations

- Solar altitude and azimuth for a supplied UTC instant and observer location.
- Solar declination, equation of time, and true solar time.
- Sunrise/sunset using the conventional 90.833-degree zenith.
- Civil, nautical, and astronomical dawn/dusk using solar-center zeniths of 96, 102, and 108 degrees.
- Explicit polar-day/polar-night status when the selected threshold is not crossed; no synthetic event time is returned.

## Method and limitations

The implementation uses the NOAA fractional-year approximation. It is intended for general-purpose observation and planning, not precision navigation, surveying, or safety-critical decisions. Atmospheric refraction beyond the conventional sunrise threshold, local horizon obstruction, terrain, elevation, weather, and observer-specific horizon profiles are not modeled. Event timestamps are returned in UTC; presentation layers should convert them to the observer's selected time zone.

The result includes a method label so downstream screens and exports can preserve its provenance. Do not describe these calculations as observed measurements or as a high-precision ephemeris.

## Validation

Run `node --test tests/observatory-engine.test.mjs`. Tests cover coordinate/date validation, finite horizontal coordinates, event ordering at a mid-latitude observer, twilight definitions, and explicit polar conditions.


### Independent reference comparison

A regression case compares the implementation with the archived NOAA/GML calculator example for 17 December 2021 at 12:10 Central Standard Time, observer 29.955752° N, 96.081318° W. The archived example reports equation of time 3.65 minutes, solar declination −23.38°, azimuth 176.95°, elevation 36.63°, sunrise 07:14 and sunset 17:27 local time. The test allows small rounding/approximation tolerances and checks both position and daily event times.

Reference material:
- NOAA/GML archived calculator example (reference values): https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=pdf&FileName=08+Monaville+HP+Attach+E+-+NOAA+Solar+Calculator-Rel.pdf&ID=14781312
- NOAA solar calculation details and stated accuracy limitations: https://gml.noaa.gov/grad/solcalc/calcdetails.html
- NOAA solar equations and fractional-year method: https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF

This is a regression comparison against a published calculator output, not a claim that the archived calculator is an independent precision ephemeris. NOAA notes that the calculator is no longer actively maintained; ASTRO retains its own documented approximation and limitations.
