import { SIGNS, MANAZIL_28 } from "../data/signs.mjs";
import { dateAtLagosNoon } from "./dateAr.mjs";

export function normalizeLongitude(value) {
  const longitude = Number(value);
  if (!Number.isFinite(longitude)) throw new TypeError("Longitude must be a finite number.");
  const remainder = longitude % 360;
  return remainder < 0 ? remainder + 360 : remainder;
}

/**
 * ASTRO's requested equal-arc indexing convention.
 * This divides tropical ecliptic longitude into twelve 30-degree signs and
 * twenty-eight equal 360/28-degree sectors. The latter are named after the
 * traditional manazil, but are NOT star/asterism boundary measurements.
 */
export function classifyLongitude(longitude) {
  const L = normalizeLongitude(longitude);
  const signIndex = Math.floor(L / 30);
  const boundaryTolerance = Number.EPSILON * Math.max(1, L) * 2;
  const manzilaIndex = Math.min(27, Math.floor((L + boundaryTolerance) / (360 / 28)));
  return {
    longitude: L,
    signIndex,
    sign: SIGNS[signIndex],
    manzilaIndex,
    manzilaNumber: manzilaIndex + 1,
    manzila: MANAZIL_28[manzilaIndex],
    divisionMethod: "equal-arc tropical ecliptic longitude"
  };
}

export function calculateMoon(isoDate, astronomy = globalThis.Astronomy) {
  const date = dateAtLagosNoon(isoDate);
  if (!astronomy || typeof astronomy.EclipticGeoMoon !== "function") {
    throw new Error("تعذر تحميل مكتبة Astronomy Engine.");
  }
  const geo = astronomy.EclipticGeoMoon(date);
  if (!geo || !Number.isFinite(geo.lon) || !Number.isFinite(geo.lat)) {
    throw new Error("لم تتوفر إحداثيات القمر الصحيحة.");
  }
  return {
    ...classifyLongitude(geo.lon),
    latitude: geo.lat,
    date,
    ephemeris: "Astronomy Engine · geocentric ecliptic of date",
    observationTime: "12:00 Africa/Lagos (WAT)"
  };
}
