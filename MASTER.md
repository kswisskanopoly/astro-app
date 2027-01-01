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


---

## Owner-issued ASTRO ALL IN ONE requirements — 2027-01-02

This section records the owner's complete all-in-one requirements. It supplements the existing implementation specification; it does not authorize importing or changing source knowledge.

### 1. Authority, evidence and isolation
- ASTRO calculates all astronomical data independently.
- StellarAlmanac, AstroMansion and Pleroma (and any other reference platforms) are comparison and research sources only.
- Their interpretations, horoscopes, meanings, medical claims, spiritual practices and devotional material must never automatically become ASTRO authoritative religious, cultural or educational content.
- ASTRO authority consists only of the owner's original content and the 112 original images.
- Never generate replacement images. Never import interpretations or other knowledge content without explicit owner approval.
- Work target: ASTRO repository, PR #24. Preview verification must not touch production.
- Resolve every outstanding verification issue before marking a preview ready.
- Do not claim tested, verified or ready unless the relevant operation was actually run and evidence is available. Report PASS, FAIL, BLOCKED and NOT RUN separately.

### 2. Canonical Manazil and 112-image register
The exact owner-specified order is:
1. الشرطين
2. البطين
3. الثريا
4. الدبران
5. الهقعة
6. الهنعة
7. الذراع
8. النثرة
9. الطرف
10. الجبهة
11. الزبرة
12. الصرفة
13. العواء
14. السماك
15. الغفر
16. الزبانا
17. الإكليل
18. القلب
19. الشولة
20. النعائم
21. البلدة
22. سعد الذابح
23. سعد بلع
24. سعد السعود
25. سعد الأخبية
26. الفرغ المقدم
27. الفرغ المؤخر
28. الرشا

Each Manzila has exactly four original-image categories:
- (1/4) التوقعات
- (2/4) النصائح الطبية
- (3/4) المنزلة
- (4/4) الدعاء والذكر

Total: 28 × 4 = 112 original images.

Image intake and extraction requirements:
- Automatically identify the Manzila, category and all contents present in every supplied image.
- Extract the FULL text verbatim. Never replace the text with a statement that it was extracted; never summarize or omit text.
- Ignore dates and months when extracting the reusable content.
- Convert entry and exit times supplied in GMT/UTC to West Africa Time: WAT = UTC + 1 hour.
- Explicitly mark duplicates and missing images/records. Do not silently discard duplicates.
- Do not fabricate missing content, devotional wording, Names of Allah, counts, medical claims, or historical/cultural material.

Owner-reported extraction state (not an independent verification of unseen source images):
- (1/28) الشرطين: entry 06:52 WAT; exit 05:46 WAT; Moon in Aries. (1/4) full; (3/4) full; (4/4) full. Supplied dhikr: يا الله 66، يا أول 37، يا آخر 801. Missing: (2/4) النصائح الطبية.
- (2/28) البطين: entry 05:46 WAT; exit 03:55 WAT; Moon in Aries. All four categories complete. Supplied dhikr: يا بر يا بديع 288.
- (3/28) الثريا: (2/4) النصائح الطبية is fully extracted as: energy in stomach, small and large intestine, gas, bloating, digestion. Waiting for (1/4), (3/4) and (4/4).
- Current comparison position reported by owner: (17/28) الإكليل (Al-Iklil), Moon in Scorpio, followed by (18/28) القلب.
- These extracted entry/exit values are source-record values. They must not be silently substituted for independently calculated astronomical transitions.

### 3. Feature 1 — Independent astronomical engine
- Refresh astronomical values hourly.
- Calculate and display all eight lunar phases: New, Waxing Crescent, First Quarter, Waxing Gibbous, Full, Waning Gibbous, Last Quarter and Waning Crescent.
- Calculate the illumination percentage of the visible lunar disc.
- Render the illuminated lunar disc from calculated phase, illumination and orientation; do not use a generic phase icon as a substitute for the requested orientation-aware disc.
- Calculate and display tropical zodiac sign, degree and ecliptic longitude for both Moon and Sun.
- Determine Mercury Direct/Retrograde from the direction of change in geocentric ecliptic longitude, not from a fixed date table.
- Calculate planetary positions and direct/retrograde motion from geocentric positions over time.
- Planetary-hour timings must identify the calculation location, sunrise/sunset model, WAT timezone and formula.
- Calculate upcoming events: next lunar phase, next Manzila transition, next Moon zodiac ingress and next Mercury station.
- Provide a 30-day calendar containing phase, illumination, tropical sign, Manzila and Mercury status for each date.

### 4. Feature 2 — Lunar mansion identification
- Display the current Manzila number (1/28 through 28/28), current entry time, exit time and next Manzila transition in WAT.
- The active model is explicitly the equal-sector model from 0° Aries tropical: 360° / 28 = 12°51′25.714… per sector (approximately 12°51′). This is a computational indexing convention, not an observation that the Moon is inside a star-marked asterism.
- If a star-marked traditional-boundary model is ever added, identify it as a separate model with its own documented boundary data and validation. Never silently mix equal sectors and star-marked boundaries.
- Verify all 28 transitions in canonical order, including 28 الرشا → 1 الشرطين. Transition tests must use the same longitude engine and transition-finding method as the live calculation.
- Show the model, longitude, timestamp/time scale, WAT conversion and accuracy limitations alongside calculated results.

### Verification status rules
- Passing a synthetic upload/ZIP test does not establish that the 112 original owner images exist or are complete.
- The 112/112 original-image release gate remains mandatory. Missing files must be listed exactly.
- The 28 source entry times remain unverified until all source records are supplied and checked.
- A passing test of the 28 calculated sector transitions does not verify source-image extraction or star-boundary astronomy.
- Browser preview verification, security analysis, all requested planetary ephemeris features, orientation-aware lunar-disc rendering and the 30-day combined calendar remain separate acceptance items until individually implemented and evidenced.
