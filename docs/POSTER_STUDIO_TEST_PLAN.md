# Poster studio regression checklist

## Automated verification

The GitHub Actions quality workflow runs JavaScript syntax checks, strict CSP checks, Node regression tests, API tests, and disposable SQLite migration checks. Poster regression tests cover:

- All 12 tropical 30-degree sign boundaries.
- All 28 equal-arc mansion boundaries, including floating-point edge cases.
- Lagos noon conversion (12:00 Africa/Lagos = 11:00 UTC), leap dates, invalid dates, and timezone-safe default date.
- Ephemeris result validation and 12-sign horoscope-house rotation.
- Completeness and structure of all 12 sign records, 12 wellness records, 28 mansion records, and 28 original dua records.

## Manual browser verification

1. Open the Daily Lunar Mansion Poster Studio.
2. Select 2027-01-01 and generate.
3. Confirm the calculation uses Astronomy Engine's geocentric ecliptic coordinates at 12:00 Africa/Lagos (11:00 UTC).
4. Compare the displayed result with an independent ephemeris. Expect a value near 210.4° at 11:00 UTC, Scorpio (العقرب), and equal-arc sector 17 (الإكليل); never hard-code the illustrative 218.6° sample.
5. Confirm the sign follows 30-degree tropical sectors and the mansion label follows the exact equal-arc formula `floor(L / (360 / 28))`. The named 28 traditional manazil are star-associated historical stations; these equal-arc sectors are not measured stellar boundaries.
6. Confirm exactly five square previews render in the requested order and Arabic text is shaped and readable on desktop and mobile.
7. Download each poster individually and confirm every PNG is 1600 × 1600 pixels.
8. Use Download all, open the ZIP archive, and confirm it contains exactly five valid PNG files with the expected names and dimensions.
9. Repeat with Moon positions in each of the twelve zodiac signs to verify horoscope-house rotation.
10. Confirm the wellness and mansion posters retain their historical/editorial disclaimers and that no content suggests delaying necessary medical care.

A real-browser screenshot and production Pages deployment confirmation remain manual release checks.
