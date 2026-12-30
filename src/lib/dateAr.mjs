const LAGOS_TIME_ZONE = "Africa/Lagos";
const WAT_UTC_OFFSET_HOURS = 1;

function parseIsoDate(isoDate) {
  if (typeof isoDate !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(isoDate)) {
    throw new Error("Invalid date");
  }
  const [year, month, day] = isoDate.split("-").map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() + 1 !== month ||
    check.getUTCDate() !== day
  ) throw new Error("Invalid date");
  return { year, month, day };
}

export function dateAtLagosNoon(isoDate) {
  const { year, month, day } = parseIsoDate(isoDate);
  // Nigeria observes WAT (UTC+1); noon Lagos time is 11:00 UTC.
  return new Date(Date.UTC(year, month - 1, day, 12 - WAT_UTC_OFFSET_HOURS));
}

export function todayIsoInLagos(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: LAGOS_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(now);
  const part = type => parts.find(item => item.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function formatArabicDate(isoDate) {
  return new Intl.DateTimeFormat("ar", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: LAGOS_TIME_ZONE
  }).format(dateAtLagosNoon(isoDate));
}
