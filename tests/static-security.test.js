import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("public pages keep scripts and styles external under the strict CSP", async () => {
  for (const page of ["index.html", "privacy.html", "admin.html", "covers.html", "numerology.html"]) {
    const html = await read(page);
    assert.doesNotMatch(html, /<style\b/i, page + " must not contain inline style blocks");
    assert.doesNotMatch(html, /\sstyle\s*=/i, page + " must not contain inline style attributes");
    assert.doesNotMatch(html, /<script\b[^>]*>[^<]+/i, page + " must not contain inline scripts");
  }
  const headers = await read("_headers");
  assert.match(headers, /script-src 'self'/);
  assert.match(headers, /style-src 'self'/);
  assert.match(headers, /frame-ancestors 'none'/);
  assert.match(headers, /font-src 'self' data: https:\/\/fonts\.gstatic\.com/);
  const covers = await read("covers.html");
  assert.match(covers, /href="covers\.css"/);
  assert.doesNotMatch(covers, /<style\b/i);
  const coversCss = await read("covers.css");
  assert.doesNotMatch(coversCss, /\\n@media/, "stylesheet must contain real line breaks");
});

test("admin dashboard avoids unsafe HTML sinks and persistent browser token storage", async () => {
  const admin = await read("admin.js");
  const app = await read("app.js");
  assert.doesNotMatch(app, /\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML|document\.write/);
  assert.doesNotMatch(admin, /\.innerHTML\b/);
  assert.doesNotMatch(admin, /(?:localStorage|sessionStorage)\s*\./);
  assert.match(admin, /textContent/);
  assert.match(admin, /cache:\s*"no-store"/);
});

test("Arabic letter reference declares its language and direction", async () => {
  const html = await read("index.html");
  assert.match(html, /id="letters"[^>]*lang="ar"[^>]*dir="rtl"/);
});

test("location-aware planetary-hours calculator uses explicit location permission", async () => {
  const html = await read("index.html");
  const app = await read("app.js");
  assert.match(html, /id="planetary-clock"/);
  assert.match(html, /id="planetaryLocationStatus"/);
  assert.match(app, /navigator\.geolocation/);
  assert.match(app, /permission\.state==="granted"\)requestPlanetaryLocation\(\)/);
  assert.doesNotMatch(app, /permission\.state==="prompt"\)requestPlanetaryLocation\(\)/);
  assert.match(app, /Intl\.DateTimeFormat/);
  assert.match(app, /timeZone:zone/);
  assert.doesNotMatch(html, /id="worldClockGrid"/);
  assert.match(app, /ha:\{/);
  assert.match(app, /ar:\{/);
  assert.match(app, /fr:\{/);
});

test("Choghadiya is intentionally excluded from the current ASTRO release", async () => {
  const html = await read("index.html");
  const app = await read("app.js");
  const styles = await read("styles.css");
  const readme = await read("README.md");
  assert.doesNotMatch(html, /id="choghadiya"|href="#choghadiya"/);
  assert.doesNotMatch(app, /renderChoghadiya|CHOGHADIYA_DAY|CHOGHADIYA_NIGHT/);
  assert.doesNotMatch(styles, /choghadiya-/i);
  assert.doesNotMatch(readme, /^## Choghadiya method$/m);
  assert.match(readme, /a separate Choghadiya timetable is not part of this release/i);
});
test("lead capture endpoint remains documented as requiring abuse controls", async () => {
  const readme = await read("README.md");
  assert.match(readme, /edge-level rate limiting/i);
});

test("zodiac guide includes all twelve signs, ruling planets and a local date classifier", async () => {
  const html = await read("index.html");
  const app = await read("app.js");
  const artwork = await read("zodiac-art.svg");
  assert.match(html, /id="zodiacGrid"/);
  assert.match(html, /id="zodiacAskForm"/);
  assert.match(app, /const zodiacSigns=/);
  for (const sign of ["aries","taurus","gemini","cancer","leo","virgo","libra","scorpio","sagittarius","capricorn","aquarius","pisces"]) {
    assert.match(artwork, new RegExp('<symbol id="' + sign + '"'));
  }
  assert.match(app, /function identifyZodiac/);
  assert.match(app, /Ruling planet:/);
  assert.ok(app.includes('use.setAttribute("href","zodiac-art.svg#'));
  assert.ok(app.includes('coverLink.href="covers.html#'));
  assert.ok(!/(?:href|src)=?["`]\/(?:zodiac-art\.svg|covers\.html)/.test(app));
  assert.match(app, /wa\.me\/2349033030292/);
  assert.match(html, /WhatsApp zodiac helper uses predefined reference explanations/);
});

test("customer support is described accurately as WhatsApp support, not an active bot", async () => {
  const html = await read("index.html");
  assert.match(html, /Customer service and support/);
  assert.match(html, /Automated WhatsApp replies require the Cloud API webhook to be configured/);
});

test("GitHub Pages feedback accurately directs visitors to WhatsApp", async () => {
  const html = await read("index.html");
  assert.match(html, /The feedback form is temporarily unavailable on this GitHub Pages version of ASTRO/);
  assert.match(html, /Send feedback to ASTRO support/);
  assert.match(html, /WhatsApp opens a direct support conversation/);
  assert.doesNotMatch(html, /<form[^>]*id="feedbackForm"/);
});


test("Personal Insights uses external assets compatible with the strict CSP", async () => {
  const html = await read("numerology.html");
  assert.ok(html.includes('href="personal-insights.css"'));
  assert.ok(html.includes('src="js/personal-insights-page.mjs"'));
  assert.doesNotMatch(html, /<style\b|\sstyle\s*=/i);
  assert.doesNotMatch(html, /<script\b[^>]*>[^<]+/i);
  const pageScript = await read("js/personal-insights-page.mjs");
  assert.match(pageScript, /No vowel letters/);
  assert.match(pageScript, /No consonant letters/);
});
