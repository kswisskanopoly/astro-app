export function normalizeLongitude(longitude){const n=Number(longitude);if(!Number.isFinite(n))throw new TypeError("Longitude must be a finite number.");return ((n%360)+360)%360;}
export function calculateMoon(isoDate,astronomy=globalThis.Astronomy){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(isoDate||""))throw new Error("اختر تاريخاً صحيحاً.");
 if(!astronomy?.EclipticGeoMoon)throw new Error("تعذر تحميل مكتبة Astronomy Engine.");
 const date=new Date(isoDate+"T12:00:00+01:00");
 if(Number.isNaN(date.getTime())||date.toISOString().slice(0,10)!==isoDate)throw new Error("التاريخ غير صالح.");
 const geo=astronomy.EclipticGeoMoon(date);
 if(!Number.isFinite(geo.lon)||!Number.isFinite(geo.lat))throw new Error("لم تتوفر إحداثيات القمر لهذا التاريخ.");
 return {longitude:normalizeLongitude(geo.lon),latitude:geo.lat,date,ephemeris:"Astronomy Engine · geocentric ecliptic coordinates"};
}