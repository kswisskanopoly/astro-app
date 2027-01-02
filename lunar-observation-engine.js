/* ASTRO Topocentric Lunar Observation Engine
 * Observer-centred Moon coordinates and rise/set searches.
 * Uses the repository's locally vendored Astronomy Engine; no network calls.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ASTRO_LUNAR_OBSERVATION = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const AU_KM = 149597870.7;

  function validateObserver(latitude, longitude, elevationMeters = 0) {
    const lat = Number(latitude), lon = Number(longitude), elevation = Number(elevationMeters);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      throw new RangeError("Latitude must be between -90 and 90 degrees.");
    }
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
      throw new RangeError("Longitude must be between -180 and 180 degrees.");
    }
    if (!Number.isFinite(elevation) || elevation < -500 || elevation > 100000) {
      throw new RangeError("Elevation must be between -500 and 100000 metres.");
    }
    return { latitude: lat, longitude: lon, elevationMeters: elevation };
  }

  function toDate(value) {
    let date;
    if (value instanceof Date) {
      date = new Date(value.getTime());
    } else if (value && value.date instanceof Date) {
      date = new Date(value.date.getTime());
    } else if (value && typeof value.toDate === "function") {
      const converted = value.toDate();
      if (converted === value) throw new TypeError("A valid observation date is required.");
      return toDate(converted);
    } else if (value && Number.isFinite(value.ut)) {
      date = new Date((value.ut - 2440587.5) * 86400000);
    } else {
      date = new Date(value);
    }
    if (!Number.isFinite(date.getTime())) {
      throw new TypeError("A valid observation date is required.");
    }
    return date;
  }

  function requireApi(astronomy) {
    const required = ["Observer", "Equator", "Horizon", "SearchRiseSet"];
    if (!astronomy || required.some(name => typeof astronomy[name] !== "function") ||
        !astronomy.Body || !astronomy.Direction || !astronomy.Refraction) {
      throw new Error("The required local Astronomy Engine observer functions are unavailable.");
    }
  }

  function eventResult(value) {
    if (!value) return { date: null, status: "not-found-within-search-window" };
    const date = toDate(value);
    if (!Number.isFinite(date.getTime())) return { date: null, status: "invalid-engine-result" };
    return { date, status: "found" };
  }

  function observeMoon(dateValue, latitude, longitude, astronomy, options = {}) {
    requireApi(astronomy);
    const date = toDate(dateValue);
    const location = validateObserver(latitude, longitude, options.elevationMeters ?? 0);
    const searchDays = Number(options.searchDays ?? 3);
    if (!Number.isFinite(searchDays) || searchDays <= 0 || searchDays > 10) {
      throw new RangeError("Rise/set search window must be greater than 0 and no more than 10 days.");
    }
    const metersAboveGround = Number(options.metersAboveGround ?? 0);
    if (!Number.isFinite(metersAboveGround) || metersAboveGround < 0 || metersAboveGround > 100000) {
      throw new RangeError("Height above ground must be between 0 and 100000 metres.");
    }
    const observer = new astronomy.Observer(location.latitude, location.longitude, location.elevationMeters);
    const body = astronomy.Body.Moon;
    const equatorial = astronomy.Equator(body, date, observer, true, true);
    if (!equatorial || !Number.isFinite(equatorial.ra) ||
        !Number.isFinite(equatorial.dec) || !Number.isFinite(equatorial.dist) || equatorial.dist <= 0) {
      throw new Error("Topocentric lunar equatorial coordinates are unavailable.");
    }
    const refraction = options.refraction === "none"
      ? astronomy.Refraction.None
      : astronomy.Refraction.Normal;
    const horizontal = astronomy.Horizon(date, observer, equatorial.ra, equatorial.dec, refraction);
    if (!horizontal || !Number.isFinite(horizontal.azimuth) || !Number.isFinite(horizontal.altitude)) {
      throw new Error("Topocentric lunar horizontal coordinates are unavailable.");
    }
    const rise = astronomy.SearchRiseSet(
      body, observer, astronomy.Direction.Rise, date, searchDays, metersAboveGround
    );
    const set = astronomy.SearchRiseSet(
      body, observer, astronomy.Direction.Set, date, searchDays, metersAboveGround
    );
    return {
      date,
      observer: location,
      rightAscensionHours: equatorial.ra,
      declinationDegrees: equatorial.dec,
      azimuthDegrees: ((horizontal.azimuth % 360) + 360) % 360,
      altitudeDegrees: horizontal.altitude,
      distanceAU: equatorial.dist,
      distanceKm: equatorial.dist * AU_KM,
      refraction: options.refraction === "none" ? "none" : "normal",
      rise: eventResult(rise),
      set: eventResult(set),
      method: "Astronomy Engine topocentric equatorial and horizontal coordinates",
      notes: [
        "Moon position includes observer-dependent parallax and light-travel-time correction.",
        "Rise/set uses the engine's apparent upper-limb and standard refraction convention.",
        "Actual atmospheric refraction and local terrain/horizon conditions can differ."
      ]
    };
  }

  function toObservationJSON(result) {
    if (!result || !(result.date instanceof Date) || !Number.isFinite(result.date.getTime()) ||
        !result.observer || !Number.isFinite(result.observer.latitude) || !Number.isFinite(result.observer.longitude)) {
      throw new TypeError("A valid lunar observation result is required.");
    }
    const finite = value => Number.isFinite(value) ? value : null;
    const event = value => ({
      status: value && typeof value.status === "string" ? value.status : "unavailable",
      timeUTC: value && value.date instanceof Date && Number.isFinite(value.date.getTime()) ? value.date.toISOString() : null
    });
    const record = {
      schema: "org.astro.lunar-observation", schemaVersion: 1,
      source: { application: "ASTRO", engine: "Locally vendored Astronomy Engine", calculation: "Observer-centred topocentric lunar observation" },
      observationTimeUTC: result.date.toISOString(),
      observer: { latitudeDegrees: result.observer.latitude, longitudeDegrees: result.observer.longitude, elevationMeters: finite(result.observer.elevationMeters) },
      coordinates: { frame: "topocentric", rightAscensionHours: finite(result.rightAscensionHours), declinationDegrees: finite(result.declinationDegrees), azimuthDegrees: finite(result.azimuthDegrees), altitudeDegrees: finite(result.altitudeDegrees), distanceAU: finite(result.distanceAU), distanceKm: finite(result.distanceKm) },
      convention: { horizontalRefraction: result.refraction || "normal", riseSet: "Astronomy Engine standard apparent upper-limb and refraction convention", timezone: "UTC timestamps; display timezone is not embedded" },
      events: { moonrise: event(result.rise), moonset: event(result.set) },
      method: typeof result.method === "string" ? result.method : null,
      notes: Array.isArray(result.notes) ? result.notes.filter(note => typeof note === "string") : []
    };
    return JSON.stringify(record, null, 2) + "\n";
  }

  return Object.freeze({ AU_KM, validateObserver, toDate, observeMoon, toObservationJSON });
});
