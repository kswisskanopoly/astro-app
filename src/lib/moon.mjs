import {SIGNS,MANAZIL_28} from "../data/signs.mjs";
export function normalizeLongitude(value){const n=Number(value);if(!Number.isFinite(n))throw new TypeError("Longitude must be finite.");return ((n%360)+360)%360;}
export function classifyLongitude(longitude){const L=normalizeLongitude(longitude);const signIndex=Math.floor(L/30);const manzilaIndex=Math.min(27,Math.floor(L/(360/28)));return {longitude:L,signIndex,sign:SIGNS[signIndex],manzilaIndex,manzilaNumber:manzilaIndex+1,manzila:MANAZIL_28[manzilaIndex]};}
export function calculateMoon(isoDate,astronomy=globalThis.Astronomy){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(isoDate||""))throw new Error("اختر تاريخاً صحيحاً.");
 if(!astronomy?.EclipticGeoMoon)throw new Error("تعذر تحميل مكتبة Astronomy Engine.");
 const date=new Date(isoDate+"T12:00:00+01:00");
 if(Number.isNaN(date.getTime())||date.toISOString().slice(0,10)!==isoDate)throw new Error("التاريخ غير صالح.");
 const geo=astronomy.EclipticGeoMoon(date);
 if(!Number.isFinite(geo.lon)||!Number.isFinite(geo.lat))throw new Error("لم تتوفر إحداثيات القمر.");
 return {...classifyLongitude(geo.lon),latitude:geo.lat,date,ephemeris:"Astronomy Engine · geocentric ecliptic of date"};
}