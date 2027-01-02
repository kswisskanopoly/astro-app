(function (root) {
  "use strict";
  if (!root || !root.document) return;
  const start = () => {
    const engine = root.ASTRO_SOLAR_OBSERVATION;
    const doc = root.document;
    const byId = id => doc.getElementById(id);
    const form = byId("solar-form");
    if (!engine || !form) return;
    const localDateTime = date => {
      const pad = n => String(n).padStart(2, "0");
      return date.getFullYear() + "-" + pad(date.getMonth()+1) + "-" + pad(date.getDate()) + "T" + pad(date.getHours()) + ":" + pad(date.getMinutes());
    };
    const selectedDate = () => new Date(byId("solar-datetime").value);
    const showStatus = (message, error = false) => {
      const node = byId("solar-status");
      node.textContent = message;
      node.className = error ? "solar-status is-error" : "solar-status";
    };
    const formatTime = value => {
      if (!value || !(value.date instanceof Date)) return value && value.status === "sun-above-threshold-all-day" ? "Sun remains above threshold" : value && value.status === "sun-below-threshold-all-day" ? "Sun remains below threshold" : "Unavailable";
      return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(value.date);
    };
    const setText = (id, value) => { byId(id).textContent = value; };
    function calculate(event) {
      if (event) event.preventDefault();
      try {
        const latitude = Number(byId("solar-latitude").value);
        const longitude = Number(byId("solar-longitude").value);
        const date = selectedDate();
        engine.validateObserver(latitude, longitude);
        if (!Number.isFinite(date.getTime())) throw new TypeError("Choose a valid local date and time.");
        const position = engine.solarPosition(date, latitude, longitude);
        const events = engine.dailyEvents(date, latitude, longitude);
        setText("solar-altitude", position.altitudeDegrees.toFixed(3) + "°");
        setText("solar-azimuth", position.azimuthDegrees.toFixed(3) + "°");
        setText("solar-declination", position.declinationDegrees.toFixed(3) + "°");
        setText("solar-equation", position.equationOfTimeMinutes.toFixed(2) + " min");
        const minutes = Math.round(position.trueSolarTimeMinutes);
        setText("solar-true-time", String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0"));
        setText("solar-observer", latitude.toFixed(4) + "°, " + longitude.toFixed(4) + "°");
        const labels = [["Astronomical dawn", "astronomicalTwilightDawn"], ["Nautical dawn", "nauticalTwilightDawn"], ["Civil dawn", "civilTwilightDawn"], ["Sunrise", "sunrise"], ["Solar noon", "solarNoon"], ["Sunset", "sunset"], ["Civil dusk", "civilTwilightDusk"], ["Nautical dusk", "nauticalTwilightDusk"], ["Astronomical dusk", "astronomicalTwilightDusk"]];
        const list = byId("solar-events");
        list.replaceChildren();
        for (const [label, key] of labels) {
          const row = doc.createElement("div");
          row.className = "solar-event";
          const name = doc.createElement("span");
          const value = doc.createElement("strong");
          name.textContent = label;
          value.textContent = key === "solarNoon" ? formatTime({date: events.solarNoon}) : formatTime(events[key]);
          row.append(name, value);
          list.appendChild(row);
        }
        byId("solar-results").hidden = false;
        showStatus("Calculated locally · " + (Intl.DateTimeFormat().resolvedOptions().timeZone || "device time zone") + " · " + position.method);
      } catch (error) {
        showStatus(error && error.message ? error.message : "Unable to calculate solar position.", true);
      }
    }
    form.addEventListener("submit", calculate);
    byId("solar-now").addEventListener("click", () => { byId("solar-datetime").value = localDateTime(new Date()); calculate(); });
    byId("solar-location").addEventListener("click", () => {
      if (!root.navigator || !root.navigator.geolocation) { showStatus("Device location is not available in this browser.", true); return; }
      showStatus("Waiting for your device's location permission…");
      root.navigator.geolocation.getCurrentPosition(position => {
        byId("solar-latitude").value = position.coords.latitude.toFixed(6);
        byId("solar-longitude").value = position.coords.longitude.toFixed(6);
        calculate();
      }, error => {
        const message = error.code === 1 ? "Location permission was denied. You can enter coordinates manually." : "Unable to obtain device location. Enter coordinates manually.";
        showStatus(message, true);
      }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
    });
    byId("solar-datetime").value = localDateTime(new Date());
  };
  if (root.document.readyState === "loading") root.document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})(typeof globalThis !== "undefined" ? globalThis : this);
