# Daily lunar mansion poster studio

The poster studio is part of the existing static ASTRO Pages application.

## Operation
- Select any ISO date in the date picker.
- Lunar coordinates are calculated at 12:00 Africa/Lagos (WAT) with the repository's vendored Astronomy Engine.
- The page previews five square posters in order: cover, daily horoscope, wellness/medical-reference notes, lunar mansion, and dua.
- Each preview can be downloaded as a 1600 × 1600 PNG. “Download all” triggers five individual PNG downloads.

## Data and interpretation
- Zodiac order, the 12 supplied horoscope descriptions, and the 12 sign wellness descriptions are stored in src/data/.
- Mansion activity lists are historical/editorial summaries, not verified predictions. Their expanded generic entries are editorial prompts, not quotations from classical texts.
- The dua collection contains original personal supplications. They are not Qur'an verses or Hadith quotations. Names of Allah are used as invocations; the collection should receive owner review before publication.
- Medical-reference content is traditional and informational only. It is not diagnosis, treatment, or a substitute for qualified medical care.

## Astronomy reference check
For 2027-01-01 at 12:00 WAT (11:00 UTC), independent ephemeris tables place the Moon near 0° Scorpio (about 210.4° ecliptic longitude). This means the equal-arc calculation in this app gives sign index 7 (العقرب) and mansion index 16 (المنزلة 17، الإكليل), not the requested example of 218.6° / القلب. The app must show the value computed by Astronomy Engine rather than force the example result.

Astronomy Engine's EclipticGeoMoon returns geocentric ecliptic coordinates of date. See the API description at https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md and the January 2027 Swiss Ephemeris table at https://swissephemeris.com/ephemeris/2027/january.
