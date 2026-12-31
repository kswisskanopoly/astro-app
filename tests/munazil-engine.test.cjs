const test=require("node:test");
const assert=require("node:assert/strict");
const {derive,search}=require("../munazil-engine.js");
const records=Array.from({length:28},(_,i)=>({id:i+1,entry:String(Math.floor((i*50)/60)).padStart(2,"0")+":"+String((i*50)%60).padStart(2,"0"),name_ar:i===9?"الجبهة":"station-"+(i+1),name_en:i===9?"Al-Jabhah":"station-"+(i+1),name_ha:i===9?"Al-Jabhah":"station-"+(i+1)}));
test("28 entry times derive each exit from the next entry, including 28 -> 1",()=>{
 const r=derive(records,23*60);
 assert.equal(r.current.id,28);
 assert.equal(r.current.entry,"22:30");
 assert.equal(r.current.exit,"00:00");
 assert.equal(r.next.id,1);
 assert.equal(r.previous.id,27);
});
test("wrap from station 28 to station 1 and countdown",()=>{
 const r=derive(records,30);
 assert.equal(r.current.id,1);
 assert.equal(r.current.exit,"00:50");
 assert.equal(r.previous.id,28);
 assert.equal(r.next.id,2);
 assert.equal(r.countdownMinutes,20);
});
test("all 28 entries must be present and valid HH:MM",()=>{
 const bad=records.map(x=>({...x}));bad[9].entry="";
 assert.equal(derive(bad,500),null);
 const invalid=records.map(x=>({...x}));invalid[9].entry="25:61";
 assert.equal(derive(invalid,500),null);
});

test("requested station and image-type search examples",()=>{
 assert.deepEqual(search(records,"10").ids,[10]);
 assert.deepEqual(search(records,"الجبهة").ids,[10]);
 assert.deepEqual(search(records,"Al-Jabha").ids,[10]);
 assert.deepEqual(search(records,"10-2").ids,[10]);assert.equal(search(records,"10-2").focusType,2);
 assert.deepEqual(search(records,"10/4").ids,[10]);assert.equal(search(records,"10/4").focusType,4);
 assert.equal(search(records,"الدعاء").focusType,4);assert.equal(search(records,"الدعاء").ids.length,28);
 assert.deepEqual(search(records,"4").ids,[4]);
});
test("category filters retain the matching record type",()=>{
 assert.deepEqual(search(records,"10-2",2).ids,[10]);
 assert.deepEqual(search(records,"10-2",4).ids,[]);
 assert.equal(search(records,"الدعاء",4).ids.length,28);
});

// Regression coverage includes the requested Arabic and romanized search aliases.
