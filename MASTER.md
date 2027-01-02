# ASTRO — MASTER PROJECT SPECIFICATION

**Owner authority:** Yahaya Abdullahi  
**Project:** ASTRO  
**Repository:** https://github.com/kswisskanopoly/astro-app  
**Production site:** https://kswisskanopoly.github.io/astro-app/

## 1. Purpose and authority

ASTRO is an integrated astronomy, calendar, research, learning and source-reference platform. Its astronomical engine must calculate independently. External platforms may be used for comparison and research, but must never silently become authorities for ASTRO's religious, cultural, educational, spiritual, horoscope or interpretive content.

For the 28 Manazil collection, the sole content authority is the owner's original image collection and the owner's verbatim source text. Never invent, paraphrase, modernize, replace, or import substitute interpretations and present them as originals.

## 2. Canonical 28-Manazil sequence

Preserve this exact order:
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

Each primary Manzila has exactly four source categories, in this order:
1. (1/4) التوقعات
2. (2/4) النصائح الطبية
3. (3/4) المنزلة
4. (4/4) الدعاء والذكر

The target primary collection is 28 Manazil and 112 images (four categories per station). The recorded upload workflow confirms a 10-image test batch only; no explicit `WE ARE FINISHED` or `UPLOAD COMPLETE` signal has been received. Therefore, collection status remains UNVERIFIED. Collection-only mode remains active: do not inspect, extract, classify, sort, or process uploaded images until the user explicitly signals completion. Repository source ingestion remains NOT_IMPORTED until the original files and verbatim transcriptions are subsequently imported and verified.

## 3. Primary and variant separation

- Primary source material and variants are separate records and separate assets.
- Never overwrite a primary image or transcription with a variant.
- Keep source spelling, wording, punctuation, dates and stated Moon signs exactly as supplied.
- Record disagreements as evidence; do not silently reconcile them.
- Duplicates must be marked as duplicates with their source relationship.
- The two known incomplete variants are separate from the primary 112-image count: النثرة variant is missing (4/4) الدعاء والذكر; الشرطين variant is missing (4/4) الدعاء والذكر.

## 4. Verbatim text and approved attribution

Preserve all original Arabic text exactly. The owner approved this exact attribution replacement across the four draft categories:
- Replace: عالم الفلك عبدالله الحلبي
- With: عِلْمُ الْفَلَكِي يَحْيَى عَبْدُالله

This replacement changes only the attribution string. Do not alter any other text, including Quranic text, hadith, supplications, dhikr, medical text, predictions or source notes. Never modify the owner's supplied Names of Allah text without explicit approval.

## 5. Dates, times and timezones

- Store source/original timezone values separately from converted WAT values.
- WAT is Africa/Lagos (UTC+01:00).
- Convert a verified GMT/UTC time to WAT by adding one hour, preserving date rollover.
- Display dates as DD/MM/YYYY and times with AM/PM.
- Do not invent a year when a source only gives DD/MM.
- Entry and exit are independent events. Exit may occur on another day; never copy entry date into exit date.
- Calculate weekday from the actual verified date rather than copying an old weekday label.
- Retain the original source value and the converted value side by side, with provenance.

## 6. Perpetual astronomical calendar and live operation

The Manazil cycle is perpetual and must recur automatically year after year, not be constrained to one year or a fixed 365-post calendar. Calculate each year's events from the selected astronomical method and current ephemeris inputs. Handle leap years, month/year boundaries and midnight rollovers.

Required live features:
- Live WAT clock and date.
- Current Moon phase and illumination.
- Independently calculated lunar longitude and current Manzila.
- Moon sign and Manzila entry/exit times.
- Automatic advance at verified exit and countdown to the next transition.
- 30-day calendar with each date, lunar phase, illumination, Moon sign, Manzila, Mercury direct/retrograde status and planetary hours.
- Planetary-hours rotation calculated from local sunrise/sunset, with day/night hours divided appropriately.
- User-editable location, coordinates and timezone.

Default reference location: Lagos, Nigeria; latitude 6.5244, longitude 3.3792, timezone Africa/Lagos. Do not force this default when the user selects another location.

## 7. Calculation methods and validation

Use the previously specified Meeus Chapter 47 method for lunar longitude and NOAA solar calculations for local solar events. Document the precise formulas, time scales, coordinate conventions, accuracy limits and source/version of constants. Do not claim astronomical precision beyond the implemented algorithm.

Test against independently sourced reference fixtures and boundary cases, including all 28 station boundaries, leap years, timezones, DST where applicable, date rollovers, polar/high-latitude behavior and invalid coordinates. External reference platforms are comparison evidence, not content authority.

Existing repository notes include a regression fixture at 210.4° tropical lunar longitude where the station is الإكليل (17), before the 218.5714° start of القلب (18). Preserve the underlying boundary precision; do not alter a result merely to match a desired label.

## 8. Interface and publication

- Preserve the approved HD navy/gold visual direction and mobile-first layout.
- The four category tabs must retain the exact category names and order above.
- Each Manzila card must show its name and number, Moon sign, Entry date/time, Exit date/time, and an explicit status.
- Use COMPLETE, MISSING and UNVERIFIED status labels; do not use percentages as status indicators.
- Clearly distinguish verified source content from derived astronomical calculations, historical references, hypotheses and unverified material.
- Never publish generic template text as if it were one of the owner's original 112 pages.
- Where source material is absent, show MISSING/NOT_IMPORTED rather than invented content.

## 9. Health, medical and religious safety

Medical material from the owner's images must be preserved as historical source content, not presented as modern medical advice or treatment instructions. Add clear context and independent evidence-based safety guidance as a separate layer; never silently rewrite the source. Do not encourage stopping treatment or delaying urgent care.

Quran and Hadith references must be traceable and accurately quoted. Distinguish source text, translation, commentary and scholarly disagreement. ASTRO must not claim religious authority or issue fabricated rulings.

## 10. Data model and provenance

The canonical machine-readable register is `munazil-index.json` at the repository root. Each record must preserve:
- canonical sequence number and name;
- four category records with source asset and transcription references;
- original date/time/timezone and converted WAT date/time separately;
- source Moon sign, dhikr text/count and source notes;
- independent variant records and discrepancy evidence;
- collection status separately from repository ingestion status.

Do not populate unknown fields with guessed values. Keep unknown values null and explain the reason in notes. Retain immutable originals and version extracted transcriptions.

## 11. Security, privacy and operations

- Keep secrets, API keys, tokens and provider credentials out of source code and public artifacts.
- Do not alter production secrets, provider or environment configuration unless explicitly requested.
- Minimize personal data; request geolocation permission and calculate locally where feasible.
- Run frontend syntax, CSP, API, astronomy and migration regression checks before release.
- Apply D1 migrations only through the explicitly gated workflow and only after verifying the exact migration plan and production impact.
- Do not claim a deployment is live until the deployment workflow and production site have been verified.

## 12. Release acceptance checklist

- [ ] All 28 primary Manazil are in canonical order.
- [ ] Four source categories exist for every primary Manzila.
- [ ] Original 112 images are present and individually verified.
- [ ] Full verbatim transcription matches each original image.
- [ ] Approved attribution replacement is exact and limited to the attribution.
- [ ] Variants remain separate; duplicates and discrepancies are traceable.
- [ ] Original and WAT timestamps are independently stored and validated.
- [ ] Perpetual year-by-year astronomical calculation passes regression tests.
- [ ] Live clock, current Manzila, countdown and calendar are verified.
- [ ] Mobile, accessibility, CSP, API and data integrity checks pass.
- [ ] Release workflow succeeds and the public site is checked after deployment.

---
**Non-negotiable:** No fabricated source content, no silent alteration of owner material, no false claim of completion or deployment.
