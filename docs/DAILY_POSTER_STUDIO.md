# Daily Lunar Mansion Poster Studio

## Current method

- Date input is an ISO calendar date.
- Observation instant is 12:00 Africa/Lagos (WAT, UTC+1), represented as 11:00 UTC.
- The vendored Astronomy Engine function `EclipticGeoMoon` supplies the Moon's geocentric ecliptic longitude and latitude of date.
- Zodiac sign index is `floor(longitude / 30)`, using the tropical/equinox-of-date convention.
- The Studio's mansion index is `floor(longitude * 28 / 360)`. This is an explicit equal-arc sector convention. The 28 Arabic labels are traditional manazil names, but these equal sectors are not measured stellar-asterism boundaries and should not be presented as a direct sidereal-star observation.

## Posters and exports

The page creates five square 1600 × 1600 PNG canvases: cover, daily horoscope, traditional wellness notes, equal-arc mansion reference, and original dua. Individual posters download as PNG; Download all creates one ZIP archive containing all five PNG files. The default date is derived using the Africa/Lagos timezone.

## Content boundaries

- Horoscope and mansion suitability material is historical/editorial/entertainment content, not scientifically validated prediction or guaranteed outcomes.
- Traditional body/sign associations are cultural history, not anatomy, diagnosis, medical advice, or a basis for delaying care. Never postpone or change a prescribed treatment or procedure based on a sign or mansion.
- Dua entries are original personal supplications. They are not Qur'an verses or Hadith quotations. The Names of Allah are invocations; owner review is required before publication.
- Editorial activity lists are not quotations from classical sources. Keep provenance and editorial status visible.

## Astronomy cross-check

For 2027-01-01 at 12:00 WAT (11:00 UTC), independent ephemeris tables place the Moon near 210.4° geocentric tropical ecliptic longitude. Under the project's explicit equal-arc formula this is Scorpio (العقرب), equal-arc sector 17 (الإكليل), not 218.6° / sector 18 (القلب). The app must always show its computed ephemeris result rather than hard-code the illustrative number.

## Verification

Run the repository quality workflow. Poster regression tests cover longitude normalization and boundaries, all twelve tropical sign boundaries, strict calendar dates and Lagos-noon conversion, sample ephemeris injection, horoscope rotation, all 28 data records, and dua structure. Manual visual QA should confirm Arabic glyph shaping, all five previews, each PNG's dimensions, and the generated ZIP archive in a real mobile browser.
