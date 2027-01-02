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
