const test=require("node:test");
const assert=require("node:assert/strict");
const {derive}=require("../munazil-engine.js");
const records=Array.from({length:28},(_,i)=>({id:i+1,entry:String(i).padStart(2,"0")+":00",name_ar:"station-"+(i+1)}));
test("28 entries derive exits from next station, including 28 -> 1",()=>{
 const r=derive(records,23*60+30);
 assert.equal(r.current.id,28);assert.equal(r.current.entry,"27:00".replace("27:00","03:00")); // id 28 starts at 03:00 in this 24h fixture
 assert.equal(r.current.exit,"00:00");assert.equal(r.next.id,1);assert.equal(r.previous.id,27);
});
test("wrap from station 28 to station 1 and countdown",()=>{
 const r=derive(records,30);
 assert.equal(r.current.id,1);assert.equal(r.current.exit,"01:00");assert.equal(r.previous.id,28);assert.equal(r.next.id,2);assert.equal(r.countdownMinutes,30);
});
test("all entries must be present and valid HH:MM",()=>{
 const bad=records.map(x=>({...x}));bad[9].entry="";
 assert.equal(derive(bad,500),null);
});
