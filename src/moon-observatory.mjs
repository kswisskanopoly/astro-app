import { SIGNS, MANAZIL_28 } from "./data/signs.mjs";
import { classifyLongitude } from "./lib/moon.mjs";

const $ = id => document.getElementById(id);
const zone = "Africa/Lagos";
const synodicMonth = 29.530588853;
let timer = null;
let transitionCacheKey = "";
let transitionCache = null;

function formatDateTime(date) {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: zone, weekday: "short", day: "numeric", month: "short",
    year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true
  }).format(date) + " WAT";
}

function formatDuration(days) {
  if (!Number.isFinite(days) || days < 0) return "—";
  const hours = Math.floor(days * 24);
  const d = Math.floor(hours / 24);
  const h = hours % 24;
  return d ? `${d}d ${h}h` : `${h}h`;
}

export function phaseDescription(angle) {
  const a = ((angle % 360) + 360) % 360;
  if (a < 22.5 || a >= 337.5) return { name: "New Moon", detail: "Near conjunction", icon: "🌑" };
  if (a < 67.5) return { name: "Waxing Crescent", detail: "Waxing", icon: "🌒" };
  if (a < 112.5) return { name: "First Quarter", detail: "Waxing", icon: "🌓" };
  if (a < 157.5) return { name: "Waxing Gibbous", detail: "Waxing", icon: "🌔" };
  if (a < 202.5) return { name: "Full Moon", detail: "Near opposition", icon: "🌕" };
  if (a < 247.5) return { name: "Waning Gibbous", detail: "Waning", icon: "🌖" };
  if (a < 292.5) return { name: "Last Quarter", detail: "Waning", icon: "🌗" };
  return { name: "Waning Crescent", detail: "Waning", icon: "🌘" };
}

function astroDate(value) {
  const date = value?.date;
  return date instanceof Date ? date : date ? new Date(date) : null;
}

export function findNextBoundary(astronomy, now, currentIndex, indexOf, maxDays = 40) {
  const stepMs = 4 * 60 * 60 * 1000;
  let left = new Date(now);
  let leftIndex = currentIndex;
  const end = now.getTime() + maxDays * 86400000;

  while (left.getTime() < end) {
    const right = new Date(Math.min(left.getTime() + stepMs, end));
    const position = astronomy.EclipticGeoMoon(right);
    const rightIndex = indexOf(position.lon);
    if (rightIndex !== leftIndex) {
      let lo = left.getTime();
      let hi = right.getTime();
      while (hi - lo > 30000) {
        const mid = Math.floor((lo + hi) / 2);
        const midIndex = indexOf(astronomy.EclipticGeoMoon(new Date(mid)).lon);
        if (midIndex === leftIndex) lo = mid;
        else hi = mid;
      }
      return new Date(hi);
    }
    left = right;
    leftIndex = rightIndex;
  }
  return null;
}

function calculateTransitions(astronomy, now, position) {
  const classified = classifyLongitude(position.lon);
  const key = `${classified.signIndex}:${classified.manzilaIndex}`;
  if (transitionCacheKey === key && transitionCache &&
      transitionCache.sign.date > now && transitionCache.manzila.date > now) {
    return transitionCache;
  }

  const signDate = findNextBoundary(
    astronomy, now, classified.signIndex,
    longitude => Math.floor((((longitude % 360) + 360) % 360) / 30), 35
  );
  const manzilaDate = findNextBoundary(
    astronomy, now, classified.manzilaIndex,
    longitude => classifyLongitude(longitude).manzilaIndex, 35
  );

  const signIndex = (classified.signIndex + 1) % 12;
  const manzilaIndex = (classified.manzilaIndex + 1) % 28;
  transitionCacheKey = key;
  transitionCache = {
    sign: { date: signDate, name: SIGNS[signIndex]?.name ?? "—" },
    manzila: { date: manzilaDate, name: MANAZIL_28[manzilaIndex] ?? "—" }
  };
  return transitionCache;
}

export function calculateSnapshot(astronomy, now) {
  const position = astronomy.EclipticGeoMoon(now);
  if (!position || !Number.isFinite(position.lon)) throw new Error("Moon position is unavailable.");

  const phaseAngle = astronomy.MoonPhase(now);
  const phase = phaseDescription(phaseAngle);
  const illumination = astronomy.Illumination(astronomy.Body.Moon, now);
  const illuminated = Math.max(0, Math.min(100, illumination.phase_fraction * 100));

  const previousNewMoon = astronomy.SearchMoonPhase(0, now, -35);
  const newMoonDate = astroDate(previousNewMoon);
  const ageDays = newMoonDate ? Math.max(0, (now - newMoonDate) / 86400000) :
    (((phaseAngle % 360) + 360) % 360) / 360 * synodicMonth;
  const lunarDay = Math.min(30, Math.floor(ageDays) + 1);

  const nextQuarter = astronomy.SearchMoonQuarter(now);
  const quarterDate = astroDate(nextQuarter?.time);
  const quarterNames = ["New Moon", "First Quarter", "Full Moon", "Last Quarter"];
  const nextPhaseName = quarterNames[nextQuarter?.quarter] ?? "Next lunar phase";

  const classified = classifyLongitude(position.lon);
  const transitions = calculateTransitions(astronomy, now, position);

  return {
    phase, phaseAngle, illuminated, ageDays, lunarDay,
    nextPhase: { name: nextPhaseName, date: quarterDate },
    sign: classified.sign.name,
    manzila: classified.manzila,
    longitude: classified.longitude,
    transitions
  };
}

function setText(id, value) {
  const element = $(id);
  if (element) element.textContent = value;
}

function render() {
  const astronomy = globalThis.Astronomy;
  if (!astronomy || typeof astronomy.MoonPhase !== "function" ||
      typeof astronomy.SearchMoonQuarter !== "function" ||
      typeof astronomy.Illumination !== "function") {
    setText("moonObservatoryStatus", "The local Astronomy Engine could not be loaded. Please refresh ASTRO.");
    return;
  }

  try {
    const now = new Date();
    const data = calculateSnapshot(astronomy, now);
    setText("moonObservatoryStatus", "Calculated locally by ASTRO · Astronomy Engine · Geocentric values");
    setText("moonPhaseIcon", data.phase.icon);
    setText("moonPhaseName", data.phase.name);
    setText("moonIllumination", data.illuminated.toFixed(1) + "% illuminated");
    const bar = $("moonIlluminationBar");
    if (bar) bar.style.width = data.illuminated.toFixed(2) + "%";
    setText("moonAge", data.ageDays.toFixed(2) + " days");
    setText("moonLunarDay", "Day " + data.lunarDay + " of the lunar cycle");
    setText("moonNextPhase", data.nextPhase.name);
    setText("moonNextPhaseTime", data.nextPhase.date ? formatDateTime(data.nextPhase.date) : "Not available");
    setText("moonSign", data.sign);
    setText("moonManzila", data.manzila);
    setText("moonLongitude", data.longitude.toFixed(3) + "° ecliptic longitude");
    setText("moonNextSign", data.transitions.sign.name);
    setText("moonNextSignTime", data.transitions.sign.date ? formatDateTime(data.transitions.sign.date) : "Not available");
    setText("moonNextManzila", data.transitions.manzila.name);
    setText("moonNextManzilaTime", data.transitions.manzila.date ? formatDateTime(data.transitions.manzila.date) : "Not available");
    setText("moonObservatoryUpdated", "Updated " + formatDateTime(now));
  } catch (error) {
    setText("moonObservatoryStatus", "Calculation error: " + (error?.message || "Unable to calculate lunar data."));
  }
}

function initialize() {
  if (!$("moon-observatory")) return;
  render();
  if (timer) window.clearInterval(timer);
  timer = window.setInterval(render, 60000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) render();
  });
}

if (typeof document !== "undefined" && document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialize, { once: true });
} else if (typeof document !== "undefined") {
  initialize();
}
