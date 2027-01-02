import test from "node:test";
import assert from "node:assert/strict";
import { calculateSnapshot, phaseDescription } from "../src/moon-observatory.mjs";
import { MANAZIL_28 } from "../src/data/signs.mjs";

test("Moon phase labels cover the eight conventional phases", () => {
  assert.equal(phaseDescription(0).name, "New Moon");
  assert.equal(phaseDescription(45).name, "Waxing Crescent");
  assert.equal(phaseDescription(90).name, "First Quarter");
  assert.equal(phaseDescription(135).name, "Waxing Gibbous");
  assert.equal(phaseDescription(180).name, "Full Moon");
  assert.equal(phaseDescription(225).name, "Waning Gibbous");
  assert.equal(phaseDescription(270).name, "Last Quarter");
  assert.equal(phaseDescription(315).name, "Waning Crescent");
});

test("native snapshot calculates illumination, lunar age, next phase and transitions", () => {
  const now = new Date("2027-01-01T00:00:00.000Z");
  const astronomy = {
    Body: { Moon: "Moon" },
    EclipticGeoMoon(date) {
      const days = (date.getTime() - now.getTime()) / 86400000;
      return { lon: (10 + days * 15) % 360, lat: 0 };
    },
    MoonPhase() { return 135; },
    Illumination() { return { phase_fraction: 0.75 }; },
    SearchMoonPhase() { return { date: new Date(now.getTime() - 5.25 * 86400000) }; },
    SearchMoonQuarter() {
      return { quarter: 2, time: { date: new Date(now.getTime() + 8 * 86400000) } };
    }
  };

  const result = calculateSnapshot(astronomy, now);
  assert.equal(result.phase.name, "Waxing Gibbous");
  assert.equal(result.illuminated, 75);
  assert.equal(result.ageDays, 5.25);
  assert.equal(result.lunarDay, 6);
  assert.equal(result.nextPhase.name, "Full Moon");
  assert.equal(result.sign, "الحمل");
  assert.equal(result.manzila, "الشرطين");
  assert.equal(result.transitions.sign.name, "الثور");
  assert.equal(result.transitions.manzila.name, "البطين");
  assert.ok(result.transitions.sign.date > now);
  assert.ok(result.transitions.manzila.date > now);
});

test("browser initialization targets the actual Moon Observatory section id", async () => {
  const { readFileSync } = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  const source = readFileSync(fileURLToPath(new URL("../src/moon-observatory.mjs", import.meta.url)), "utf8");
  assert.match(source, /\$\("moon-observatory"\)/);
});

test("calculated Manazil labels follow the canonical ASTRO 28-station sequence", () => {
  assert.deepEqual(MANAZIL_28, [
    "الشرطين", "البطين", "الثريا", "الدبران", "الهقعة", "الهنعة", "الذراع",
    "النثرة", "الطرف", "الجبهة", "الزبرة", "الصرفة", "العواء", "السماك",
    "الغفر", "الزبانا", "الإكليل", "القلب", "الشولة", "النعائم", "البلدة",
    "سعد الذابح", "سعد بلع", "سعد السعود", "سعد الأخبية", "الفرغ المقدم",
    "الفرغ المؤخر", "الرشا"
  ]);
});
