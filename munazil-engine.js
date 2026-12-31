/* ASTRO Munazil clock-only engine. No calendar date/month/year operations. */
(function(root){
 const parse=s=>/^([01]\\d|2[0-3]):[0-5]\\d$/.test(s||"")?Number(s.slice(0,2))*60+Number(s.slice(3)):null;
 const format=n=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
 function derive(records,nowMinutes){
  if(!Array.isArray(records)||records.length!==28||records.some((r,i)=>r.id!==i+1||parse(r.entry)===null))return null;
  const now=((nowMinutes%1440)+1440)%1440;
  const rows=records.map((r,i)=>{
   const next=records[(i+1)%28],start=parse(r.entry),end=parse(next.entry);
   const duration=(end-start+1440)%1440,elapsed=(now-start+1440)%1440;
   return {record:r,nextRecord:next,entry:r.entry,exit:next.entry,duration,elapsed,active:duration>0&&elapsed<duration,untilEntry:(start-now+1440)%1440};
  });
  const current=rows.find(x=>x.active)||null;
  const next=rows.filter(x=>x.untilEntry>0).sort((a,b)=>a.untilEntry-b.untilEntry)[0]||rows.find(x=>x.untilEntry===0)||null;
  const previous=current?records[(current.record.id+26)%28]:null;
  return {current:current?{...current.record,exit:current.exit,duration:current.duration}:null,previous,next:next?{...next.record,exit:next.exit}:null,countdownMinutes:next?next.untilEntry:null};
 }
 const api={parse,format,derive};
 root.ASTRO_MUNAZIL_ENGINE=api;
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
