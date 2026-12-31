/* ASTRO Munazil clock-only engine. No calendar date/month/year operations. */
(function(root){
 const parse=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s||"")?Number(s.slice(0,2))*60+Number(s.slice(3)):null;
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
 function search(records,query,filter=0){
  const q=String(query||"").trim().toLowerCase();
  let focusType=0,ids=records.map(r=>r.id);
  const pair=q.match(/^(\\d{1,2})[-/](\\d)$/);
  if(pair){const id=Number(pair[1]),type=Number(pair[2]);focusType=type;ids=type>=1&&type<=4&&id>=1&&id<=28&&(filter===0||filter===type)?[id]:[];}
  else if(/^\\d{1,2}$/.test(q)){const id=Number(q);ids=id>=1&&id<=28?[id]:[];}
  else if(["الدعاء","dua","addu'a","4 الدعاء"].includes(q)){focusType=4;ids=filter===0||filter===4?records.map(r=>r.id):[];}
  else if(["التوقعات اليومية","daily","1 التوقعات"].includes(q)){focusType=1;ids=filter===0||filter===1?records.map(r=>r.id):[];}
  else if(["النصائح الطبية","medical","2 الطبية"].includes(q)){focusType=2;ids=filter===0||filter===2?records.map(r=>r.id):[];}
  else if(["المنزلة القمرية","lunar station","3 المنزلة"].includes(q)){focusType=3;ids=filter===0||filter===3?records.map(r=>r.id):[];}
  else if(q){const found=records.find(r=>[r.name_ar,r.name_en,r.name_ha].some(n=>String(n||"").toLowerCase()===q)||(r.id===10&&["al-jabha","al-jabhah"].includes(q)));ids=found?[found.id]:[];}
  return {ids,focusType};
 }
 const api={parse,format,derive,search};
 root.ASTRO_MUNAZIL_ENGINE=api;
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
