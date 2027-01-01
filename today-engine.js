/* ASTRO MASTER astronomical engine.
 * Moon longitude: Meeus Astronomical Algorithms, Chapter 47, Table 47.A (60 terms).
 * Solar events: NOAA fractional-year/equation-of-time approximation.
 * Times are calculated locally; no network API or generated images.
 */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;if(root)root.ASTRO_MASTER=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const TAU=Math.PI*2, RAD=Math.PI/180, DAY=86400000;
const MANZIL=["الشرطان","البطين","الثريا","الدبران","الهقعة","الهنعة","الذراع","النثرة","الطرف","الجبهة","الزبرة","الصرفة","العواء","السماك","الغفر","الزبانا","الإكليل","القلب","الشولة","النعائم","البلدة","سعد الذابح","سعد البلع","سعد السعود","سعد الأخبية","الفرغ المقدم","الفرغ المؤخر","الرشا"];
const ZODIAC=["الحمل","الثور","الجوزاء","السرطان","الأسد","العذراء","الميزان","العقرب","القوس","الجدي","الدلو","الحوت"];
const PLANETS=[["زحل","Saturn"],["المشتري","Jupiter"],["المريخ","Mars"],["الشمس","Sun"],["الزهرة","Venus"],["عطارد","Mercury"],["القمر","Moon"]];
const DAY_RULER=[3,6,2,5,1,4,0]; // Sunday..Saturday; indices into Chaldean sequence
const LR=[
    [0,  0,  1,  0, 6288774.0, -20905355.0],
    [2,  0, -1,  0, 1274027.0,  -3699111.0],
    [2,  0,  0,  0,  658314.0,  -2955968.0],
    [0,  0,  2,  0,  213618.0,   -569925.0],
    [0,  1,  0,  0, -185116.0,     48888.0],
    [0,  0,  0,  2, -114332.0,     -3149.0],
    [2,  0, -2,  0,   58793.0,    246158.0],
    [2, -1, -1,  0,   57066.0,   -152138.0],
    [2,  0,  1,  0,   53322.0,   -170733.0],
    [2, -1,  0,  0,   45758.0,   -204586.0],
    [0,  1, -1,  0,  -40923.0,   -129620.0],
    [1,  0,  0,  0,  -34720.0,    108743.0],
    [0,  1,  1,  0,  -30383.0,    104755.0],
    [2,  0,  0, -2,   15327.0,     10321.0],
    [0,  0,  1,  2,  -12528.0,         0.0],
    [0,  0,  1, -2,   10980.0,     79661.0],
    [4,  0, -1,  0,   10675.0,    -34782.0],
    [0,  0,  3,  0,   10034.0,    -23210.0],
    [4,  0, -2,  0,    8548.0,    -21636.0],
    [2,  1, -1,  0,   -7888.0,     24208.0],
    [2,  1,  0,  0,   -6766.0,     30824.0],
    [1,  0, -1,  0,   -5163.0,     -8379.0],
    [1,  1,  0,  0,    4987.0,    -16675.0],
    [2, -1,  1,  0,    4036.0,    -12831.0],
    [2,  0,  2,  0,    3994.0,    -10445.0],
    [4,  0,  0,  0,    3861.0,    -11650.0],
    [2,  0, -3,  0,    3665.0,     14403.0],
    [0,  1, -2,  0,   -2689.0,     -7003.0],
    [2,  0, -1,  2,   -2602.0,         0.0],
    [2, -1, -2,  0,    2390.0,     10056.0],
    [1,  0,  1,  0,   -2348.0,      6322.0],
    [2, -2,  0,  0,    2236.0,     -9884.0],
    [0,  1,  2,  0,   -2120.0,      5751.0],
    [0,  2,  0,  0,   -2069.0,         0.0],
    [2, -2, -1,  0,    2048.0,     -4950.0],
    [2,  0,  1, -2,   -1773.0,      4130.0],
    [2,  0,  0,  2,   -1595.0,         0.0],
    [4, -1, -1,  0,    1215.0,     -3958.0],
    [0,  0,  2,  2,   -1110.0,         0.0],
    [3,  0, -1,  0,    -892.0,      3258.0],
    [2,  1,  1,  0,    -810.0,      2616.0],
    [4, -1, -2,  0,     759.0,     -1897.0],
    [0,  2, -1,  0,    -713.0,     -2117.0],
    [2,  2, -1,  0,    -700.0,      2354.0],
    [2,  1, -2,  0,     691.0,         0.0],
    [2, -1,  0, -2,     596.0,         0.0],
    [4,  0,  1,  0,     549.0,     -1423.0],
    [0,  0,  4,  0,     537.0,     -1117.0],
    [4, -1,  0,  0,     520.0,     -1571.0],
    [1,  0, -2,  0,    -487.0,     -1739.0],
    [2,  1,  0, -2,    -399.0,         0.0],
    [0,  0,  2, -2,    -381.0,     -4421.0],
    [1,  1,  1,  0,     351.0,         0.0],
    [3,  0, -2,  0,    -340.0,         0.0],
    [4,  0, -3,  0,     330.0,         0.0],
    [2, -1,  2,  0,     327.0,         0.0],
    [0,  2,  1,  0,    -323.0,      1165.0],
    [1,  1, -1,  0,     299.0,         0.0],
    [2,  0,  3,  0,     294.0,         0.0],
    [2,  0, -1, -2,       0.0,      8752.0]
];
const mod=(x,n)=>((x%n)+n)%n;
const norm=x=>mod(x,360);
const jdFromDate=d=>d.getTime()/DAY+2440587.5;
const dateFromJd=j=>new Date((j-2440587.5)*DAY);
function moonLongitude(jd){
 const T=(jd-2451545)/36525,T2=T*T,T3=T2*T,T4=T3*T;
 const Lp=218.3164477+481267.88123421*T-0.0015786*T2+T3/538841-T4/65194000;
 const D=norm(297.8501921+445267.1114034*T-0.0018819*T2+T3/545868-T4/113065000);
 const M=norm(357.5291092+35999.0502909*T-0.0001536*T2+T3/24490000);
 const Mp=norm(134.9633964+477198.8675055*T+0.0087414*T2+T3/69699-T4/14712000);
 const F=norm(93.2720950+483202.0175233*T-0.0036539*T2-T3/3526000+T4/863310000);
 const E=1-0.002516*T-0.0000074*T2,E2=E*E;
 const args=[D*RAD,M*RAD,Mp*RAD,F*RAD];let sum=0;
 for(const row of LR){const [d,m,mp,f,c]=row;const ecc=Math.abs(m)===1?E:Math.abs(m)===2?E2:1;sum+=c*ecc*Math.sin(d*args[0]+m*args[1]+mp*args[2]+f*args[3]);}
 const A1=(119.75+131.849*T)*RAD,A2=(53.09+479264.290*T)*RAD;
 sum+=3958*Math.sin(A1)+1962*Math.sin(norm(Lp)*RAD-args[3])+318*Math.sin(A2);
 return norm(Lp+sum/1e6);
}
function solarCoordinates(date){
 const start=Date.UTC(date.getUTCFullYear(),0,1),end=Date.UTC(date.getUTCFullYear()+1,0,1);
 const gamma=TAU/((end-start)/DAY)*(date.getTime()-start)/DAY;
 const eq=229.18*(0.000075+0.001868*Math.cos(gamma)-0.032077*Math.sin(gamma)-0.014615*Math.cos(2*gamma)-0.040849*Math.sin(2*gamma));
 const decl=0.006918-0.399912*Math.cos(gamma)+0.070257*Math.sin(gamma)-0.006758*Math.cos(2*gamma)+0.000907*Math.sin(2*gamma)-0.002697*Math.cos(3*gamma)+0.00148*Math.sin(3*gamma);
 return {eq,decl};
}
function solarEventUtc(date,lat,lon,isSunrise){
 const noon=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate(),12));
 const {eq,decl}=solarCoordinates(noon);
 const phi=lat*RAD,zenith=90.833*RAD;
 const cosH=(Math.cos(zenith)-Math.sin(phi)*Math.sin(decl))/(Math.cos(phi)*Math.cos(decl));
 if(cosH>1||cosH< -1)return null;
 const hourAngle=Math.acos(cosH)/RAD;
 const minutes=720-4*lon-eq+(isSunrise?-4*hourAngle:4*hourAngle);
 return new Date(Date.UTC(noon.getUTCFullYear(),noon.getUTCMonth(),noon.getUTCDate())+minutes*60000);
}
function localDateParts(date,timeZone){
 const p=new Intl.DateTimeFormat("en-CA",{timeZone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
 const o=Object.fromEntries(p.map(x=>[x.type,x.value]));return {year:+o.year,month:+o.month,day:+o.day,iso:o.year+"-"+o.month+"-"+o.day};
}
function zonedNoon(parts){return new Date(Date.UTC(parts.year,parts.month-1,parts.day,12));}
function getSunEvents(date,lat,lon){
 const p=localDateParts(date,"Africa/Lagos"),d=zonedNoon(p);
 const sunrise=solarEventUtc(d,lat,lon,true),sunset=solarEventUtc(d,lat,lon,false);
 const tomorrow=zonedNoon({...p,day:p.day+1});
 const nextSunrise=solarEventUtc(new Date(Date.UTC(p.year,p.month-1,p.day+1,12)),lat,lon,true);
 return {sunrise,sunset,nextSunrise};
}
function weekdayIndex(date){const key=new Intl.DateTimeFormat("en-US",{timeZone:"Africa/Lagos",weekday:"short"}).format(date);return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(key);}\nfunction chaldeanHour(date,sunrise,sunset,nextSunrise){
 if(!sunrise||!sunset||!nextSunrise)return null;
 const dayIndex=weekdayIndex(date);
 const ruler=DAY_RULER[dayIndex];
 const now=date.getTime(),rise=sunrise.getTime(),set=sunset.getTime(),next=nextSunrise.getTime();
 const isDay=now>=rise&&now<set;
 const start=isDay?rise:set,end=isDay?set:next;
 const length=(end-start)/12;
 if(now<rise){return {index:null,isDay:false,start:sunset,end:nextSunrise,remaining:rise-now,untilSunrise:true};}
 const index=Math.min(11,Math.max(0,Math.floor((now-start)/length)));
 const planetIndex=mod(ruler+(isDay?index:12+index),7);
 const hourStart=new Date(start+index*length),hourEnd=new Date(start+(index+1)*length);
 return {index:index+1,isDay,planet:PLANETS[planetIndex][0],planetEn:PLANETS[planetIndex][1],isLunar:planetIndex===6,start:hourStart,end:hourEnd,remaining:hourEnd-now,nextPlanet:PLANETS[mod(planetIndex+1,7)][0],ruler};
}
function manzilForLongitude(longitude){
 const sector=360/28,id=Math.floor(norm(longitude)/sector)+1;
 return {id,name:MANZIL[id-1],longitude:norm(longitude),sign:Math.floor(norm(longitude)/30)+1,signName:ZODIAC[Math.floor(norm(longitude)/30)]};
}
function crossingForBoundary(jdStart,longitudeBoundary,direction){
 const step=1/96;let previousJd=jdStart,previous=moonLongitude(previousJd);
 for(let i=1;i<=288;i++){
  const jd=jdStart+i*step,current=moonLongitude(jd);
  let crossed=direction>0?(previous<longitudeBoundary&&current>=longitudeBoundary):(previous>longitudeBoundary&&current<=longitudeBoundary);
  if(crossed){let lo=previousJd,hi=jd;for(let k=0;k<32;k++){const mid=(lo+hi)/2,v=moonLongitude(mid);if(direction>0?(v>=longitudeBoundary):(v<=longitudeBoundary))hi=mid;else lo=mid;}return (lo+hi)/2;}
  previousJd=jd;previous=current;
 }
 return null;
}
function manzilState(date){
 const jd=jdFromDate(date),longitude=moonLongitude(jd),state=manzilForLongitude(longitude),sector=360/28;
 const entryBoundary=state.id===1?0:(state.id-1)*sector;
 let previousBoundary=mod(entryBoundary-sector,360);
 let nextBoundary=mod(entryBoundary+sector,360);
 // Search backwards/forwards around the current epoch, unwrapping at 0 degrees.
 const entry=findBoundaryNear(jd,entryBoundary,-1);
 const exit=findBoundaryNear(jd,nextBoundary,1);
 const prev=findBoundaryNear(jd,previousBoundary,-1);
 const next=findBoundaryNear(jd,nextBoundary,1);
 return {...state,entry:entry?dateFromJd(entry):null,exit:exit?dateFromJd(exit):null,previous:MANZIL[mod(state.id-2,28)],next:MANZIL[mod(state.id,28)],nextEntry:next?dateFromJd(next):null,previousEntry:prev?dateFromJd(prev):null};
}
function signedAngleDelta(value,origin){return mod(value-origin+180,360)-180;}
function findBoundaryNear(jd,boundary,direction){
 const step=1/48,start=moonLongitude(jd),target=signedAngleDelta(boundary,start);
 let previousJd=jd,previousDelta=0;
 for(let i=1;i<=240;i++){
  const currentJd=jd+direction*i*step;
  const currentDelta=signedAngleDelta(moonLongitude(currentJd),start);
  const crossed=direction>0?(previousDelta<target&&currentDelta>=target):(previousDelta>target&&currentDelta<=target);
  if(crossed){
   let lo=Math.min(previousJd,currentJd),hi=Math.max(previousJd,currentJd);
   for(let k=0;k<40;k++){
    const mid=(lo+hi)/2,delta=signedAngleDelta(moonLongitude(mid),start);
    if(direction>0?(delta>=target):(delta<=target))hi=mid;else lo=mid;
   }
   return (lo+hi)/2;
  }
  previousJd=currentJd;previousDelta=currentDelta;
 }
 return null;
}
function formatInZone(date,timeZone="Africa/Lagos"){
 if(!date)return "—";return new Intl.DateTimeFormat("en-GB",{timeZone,dateStyle:"medium",timeStyle:"medium",hour12:false}).format(date);
}
function allImageFiles(){return Array.from({length:28},(_,i)=>i+1).flatMap(n=>[1,2,3,4].map(k=>String(n).padStart(2,"0")+"-"+k+".jpg"));}
return Object.freeze({MANZIL,ZODIAC,PLANETS,DAY_RULER,moonLongitude,manzilForLongitude,manzilState,solarEventUtc,getSunEvents,chaldeanHour,localDateParts,formatInZone,allImageFiles,mod,weekdayIndex});
});
