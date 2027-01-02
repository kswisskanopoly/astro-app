/* ASTRO Independent Solar Observation Engine
 * NOAA fractional-year solar position and event approximation.
 * Inputs are geographic latitude/longitude in degrees; timestamps are UTC.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ASTRO_SOLAR_OBSERVATION = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const RAD = Math.PI / 180, DEG = 180 / Math.PI;
  const ZENITH = Object.freeze({ sunriseSunset: 90.833, civilTwilight: 96, nauticalTwilight: 102, astronomicalTwilight: 108 });
  const mod = (n, m) => ((n % m) + m) % m;
  function validateObserver(latitude, longitude) {
    const lat = Number(latitude), lon = Number(longitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) throw new RangeError("Latitude must be between -90 and 90 degrees.");
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) throw new RangeError("Longitude must be between -180 and 180 degrees.");
    return { latitude: lat, longitude: lon };
  }
  function dateValue(value) {
    const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
    if (!Number.isFinite(date.getTime())) throw new TypeError("A valid date or UTC timestamp is required.");
    return date;
  }
  function solarTerms(date) {
    const d = dateValue(date), start = Date.UTC(d.getUTCFullYear(), 0, 1), end = Date.UTC(d.getUTCFullYear() + 1, 0, 1);
    const gamma = 2 * Math.PI * (d.getTime() - start) / (end - start);
    const equationOfTime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
    const declination = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma) - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
    return { equationOfTime, declination, gamma };
  }
  function solarPosition(date, latitude, longitude) {
    const observer = validateObserver(latitude, longitude), d = dateValue(date), terms = solarTerms(d);
    const utcMinutes = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60 + d.getUTCMilliseconds() / 60000;
    const trueSolarMinutes = mod(utcMinutes + terms.equationOfTime + 4 * observer.longitude, 1440);
    const hourAngle = (trueSolarMinutes / 4 - 180) * RAD, lat = observer.latitude * RAD;
    const cosZenith = Math.sin(lat) * Math.sin(terms.declination) + Math.cos(lat) * Math.cos(terms.declination) * Math.cos(hourAngle);
    const altitude = 90 - Math.acos(Math.max(-1, Math.min(1, cosZenith))) * DEG;
    const azimuth = mod(Math.atan2(Math.sin(hourAngle), Math.cos(hourAngle) * Math.sin(lat) - Math.tan(terms.declination) * Math.cos(lat)) * DEG + 180, 360);
    return { altitudeDegrees: altitude, azimuthDegrees: azimuth, declinationDegrees: terms.declination * DEG, equationOfTimeMinutes: terms.equationOfTime, hourAngleDegrees: hourAngle * DEG, trueSolarTimeMinutes: trueSolarMinutes, method: "NOAA fractional-year approximation" };
  }
  function solarEventUtc(date, latitude, longitude, zenithDegrees = ZENITH.sunriseSunset, rising = true) {
    const observer = validateObserver(latitude, longitude), d = dateValue(date), zenith = Number(zenithDegrees);
    if (!Number.isFinite(zenith) || zenith <= 0 || zenith >= 180) throw new RangeError("Zenith must be between 0 and 180 degrees.");
    const noon = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12)), terms = solarTerms(noon), lat = observer.latitude * RAD;
    const cosHourAngle = (Math.cos(zenith * RAD) - Math.sin(lat) * Math.sin(terms.declination)) / (Math.cos(lat) * Math.cos(terms.declination));
    if (cosHourAngle > 1) return { date: null, status: "sun-below-threshold-all-day" };
    if (cosHourAngle < -1) return { date: null, status: "sun-above-threshold-all-day" };
    const hourAngleDegrees = Math.acos(Math.max(-1, Math.min(1, cosHourAngle))) * DEG;
    const solarNoonMinutes = 720 - 4 * observer.longitude - terms.equationOfTime;
    const eventMinutes = solarNoonMinutes + (rising ? -4 : 4) * hourAngleDegrees;
    return { date: new Date(Date.UTC(noon.getUTCFullYear(), noon.getUTCMonth(), noon.getUTCDate()) + eventMinutes * 60000), status: "ok", zenithDegrees: zenith, hourAngleDegrees, method: "NOAA fractional-year approximation" };
  }
  function dailyEvents(date, latitude, longitude) {
    const definitions = [["sunrise", ZENITH.sunriseSunset], ["civilTwilight", ZENITH.civilTwilight], ["nauticalTwilight", ZENITH.nauticalTwilight], ["astronomicalTwilight", ZENITH.astronomicalTwilight]], result = {};
    for (const [name, zenith] of definitions) {
      const dawnName = name === "sunrise" ? name : name + "Dawn";
      const duskName = name === "sunrise" ? "sunset" : name + "Dusk";
      result[dawnName] = solarEventUtc(date, latitude, longitude, zenith, true);
      result[duskName] = solarEventUtc(date, latitude, longitude, zenith, false);
    }
    const d = dateValue(date), terms = solarTerms(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12)));
    result.solarNoon = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) + (720 - 4 * Number(longitude) - terms.equationOfTime) * 60000);
    return result;
  }
  return Object.freeze({ ZENITH, validateObserver, solarTerms, solarPosition, solarEventUtc, dailyEvents });
});
