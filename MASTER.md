# ASTRO MASTER — Permanent project specification

**Project owner-approved operating specification.** This file is the durable source of truth for the ASTRO Today / lunar clock feature. Preserve this file and update it only by adding verified implementation notes; do not silently rewrite owner-supplied knowledge.

## Permanent operating rules
- Never merge a pull request or deploy to production without explicit owner approval.
- Do not regenerate, redraw, replace, recompress, crop, or otherwise modify the 112 owner-supplied Munazil images. Reference only the exact files listed in `munazil-index.json`.
- Never invent religious text, Salat instructions, Quranic verses, Names of Allah, counts, supplications, medical advice, or historical/cultural facts. Use only supplied source material.
- Display calculated values with method, timestamp, and accuracy/limitations. Do not label approximate solar calculations as observations.
- Keep the experience mobile-first, RTL-ready, and accessible. Store user-selected language and location locally on the device.
- The permanent default location is Lagos, Nigeria: latitude 6.5244, longitude 3.3792, timezone Africa/Lagos (WAT, UTC+1). Allow user location selection or manual coordinate entry.
- When asked “Send today”, reply with local date, Manzil (n/28), Moon sign (n/12), current Lunar Hour, then share records 1/4, 2/4, 3/4, and 4/4 individually in order.

## Lunar clock
- Update the civil clock and countdown display every second.
- Calculate sunrise and sunset locally without an API key using the NOAA solar equation-of-time / solar-declination approximation and standard apparent sunrise zenith (90.833°).
- Day length = sunset − sunrise; each of the 12 daytime planetary hours = day length / 12.
- Night length = next sunrise − sunset; each of the 12 nighttime planetary hours = night length / 12.
- Chaldean sequence: Saturn زحل, Jupiter المشتري, Mars المريخ, Sun الشمس, Venus الزهرة, Mercury عطارد, Moon القمر.
- First planetary hour is the weekday ruler: Sunday Sun, Monday Moon, Tuesday Mars, Wednesday Mercury, Thursday Jupiter, Friday Venus, Saturday Saturn. Continue through the Chaldean sequence across all 24 hours.
- Show all 12 day hours and 12 night hours, current hour highlight, start/end, remaining countdown, and next hour. Explicitly identify ساعة القمر when the current planetary ruler is the Moon.
- If sunrise/sunset cannot be computed (e.g. polar day/night), show an unavailable state rather than fabricated times.

## Continuous lunar Manzil
- Calculate geocentric ecliptic longitude using Meeus, *Astronomical Algorithms*, Chapter 47, Table 47.A periodic longitude terms (60 terms plus additive corrections), with the date converted to Julian Day / TT approximation documented in code.
- Manzil sector width is 360° / 28 = 12°51′25.714″. Manzil index is floor(normalized longitude / sector width) + 1. Wrap 28 → 1.
- Zodiac sign index is floor(normalized longitude / 30°) + 1.
- Show longitude, sign, entry/exit timestamps, previous/next Manzil and countdown to next entry. Find transitions by numerical root refinement of the same longitude function; do not assign a Manzil merely from a civil-midnight table.
- The requested 2027-01-01 daytime anchor sequence (17 الإكليل, then 18 القلب, 19 الشولة by actual transition) is a release test, not permission to override the computed ephemeris. If a trusted ephemeris contradicts the anchor, mark FAIL and report the discrepancy; never hard-code a midnight cycle to force a pass.
- Record time-scale approximation (UTC used as UT with ΔT not applied unless implemented) and do not imply observatory-grade precision.

## Lunar phase calendar
- Use the vendored Astronomy Engine locally for geocentric lunar phase angle, illuminated fraction, and exact searches for new Moon (0°), first quarter (90°), full Moon (180°), and last quarter (270°).
- Build the monthly calendar from annual phase-event searches; display event timestamps in the visitor's device IANA timezone. Recompute the current snapshot on a short refresh interval and cache the annual event list by year.
- Calculate lunar age from the previous new-Moon event. Label illumination as a percentage of the geocentrically illuminated lunar disc.
- For the tropical Moon sign and 28 Munazil display, use the canonical Meeus Chapter 47 longitude from `today-engine.js` and the shared `ASTRO_MASTER.manzilForLongitude` classifier. Do not mix an Astronomy Engine longitude with the Meeus sector classifier.
- Languages for this panel: English, Arabic, Hausa and French. Keep the existing main-site language and owner-supplied content unchanged.
- Export the selected month's phase events as a standards-based iCalendar (.ics) file with UTC event timestamps; importing the file into a calendar app is optional and user-initiated.
- All calculations run client-side without a paid API, API key, or external data request. AstroMansion, StellarAlmanac and Pleroma are comparison/research references only; do not import their interpretive, medical, religious or devotional content.
- Moon phase and illumination are astronomical quantities. A calculated equal-arc Munazil sector is not a claim that the Moon is inside an observed stellar asterism boundary. Do not describe astrology or traditional attributions as scientifically established predictions.

## Images and knowledge content
- Exactly 28 stations × 4 image types = 112 original JPGs.
- Type 1: التوقعات اليومية and the 12 zodiac names, in owner-approved order.
- Type 2: النصائح الطبية. This is not a substitute for professional medical care.
- Type 3: المنزلة القمرية.
- Type 4: الدعاء. Required content areas: الصلاة، الآية، الذكر بعد الصلاة (owner-supplied Names of Allah + count), الدعاء. Example explicitly supplied by owner: 11 الزبرة — يا كافي 111 مرة. Do not infer other counts or devotional text.
- Missing-image output must contain exact filenames only. Image completeness passes only when 112/112 original files load successfully.
- `munazil-index.json` is the canonical image manifest. Keep filenames `01-1.jpg` through `28-4.jpg` exactly.

## Language, search, export, testing
- Languages: Arabic (default RTL), English, Hausa. Persist language selection.
- Search by Arabic name, English name/translation, or station number.
- Date picker accepts any valid date/year; calculations remain continuous.
- PDF print: selected daily record types 1–4 or all 112 images. PDF is generated by the browser print-to-PDF workflow; clearly state if a source image is missing.
- ZIP export: package only existing original image files and a manifest; never synthesize missing images. Report missing files.
- Duplicate warning: report duplicate asset references / duplicate file content where verifiable; do not automatically delete anything.
- Self-test page must expose named PASS/FAIL tests and never conceal a failed requirement.
- Footer attribution: عالم الفلك عبدالله الحلبي / يحيى عبدالله, matching supplied source artwork where available.

## Release gates
1. Syntax and unit tests pass.
2. Meeus reference-position test passes.
3. Manzil transition and 2027 anchor tests pass against actual calculated longitude.
4. Solar sunrise/sunset and planetary-hour tests pass.
5. Location/timezone and language persistence tests pass.
6. 112/112 original images load, exact missing-file list is empty.
7. PDF and ZIP export tests pass.
8. Security analysis passes.
9. Cloudflare preview is verified. No production deploy or merge without owner approval.

## Astronomical implementation provenance
- Meeus Chapter 47 Table 47.A coefficients cross-checked against the published PyMeeus implementation: https://github.com/architest/pymeeus/blob/master/pymeeus/Moon.py. ASTRO uses the 60 longitude periodic terms and additive corrections; the code documents that UTC is used as a TT approximation unless ΔT support is later added.
- Solar sunrise/sunset use the NOAA fractional-year equation-of-time and solar-declination approximation; values are calculated for the selected coordinates and IANA timezone without a network service.

## Current asset status
The Git branch previously inspected contained no JPG assets in `munazil/`; only a README and placeholder were present. Do not claim image completeness until the actual originals are committed and all 112 are loaded successfully.
