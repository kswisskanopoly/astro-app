
export function dateAtLagosNoon(isoDate){if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(isoDate))throw new Error("Invalid date");return new Date(isoDate+"T12:00:00+01:00");}
export function formatArabicDate(isoDate){return new Intl.DateTimeFormat("ar",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"Africa/Lagos"}).format(dateAtLagosNoon(isoDate));}
