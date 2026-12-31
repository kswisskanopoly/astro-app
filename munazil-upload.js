/* Local-only image organizer for the ASTRO 28 Munazil collection. */
(()=> {
 "use strict";
 const TOTAL=112, slots=new Map(), pending=[];
 const $=id=>document.getElementById(id);
 const pad=n=>String(n).padStart(2,"0");
 const filename=(station,type)=>pad(station)+"-"+type+".jpg";
 const stationNames=["الشرطان","البطين","الثريا","الدبران","الهقعة","الهنعة","الذراع","النثرة","الطرف","الجبهة","الزبرة","الصرفة","العواء","السماك","الغفر","الزبانى","الإكليل","القلب","الشولة","النعائم","البلدة","سعد الذابح","سعد بلع","سعد السعود","سعد الأخبية","الفرغ المقدم","الفرغ المؤخر","الرشا"];
 let currentBatch=[];
 function imageUrl(file){return URL.createObjectURL(file);}
 function renderBatch(){
  const host=$("batch-list");host.replaceChildren();
  if(!currentBatch.length){host.textContent="No unassigned images in the current selection.";return;}
  currentBatch.forEach((item,index)=>{
   const card=document.createElement("article");card.className="batch-item";
   const img=document.createElement("img");img.src=item.url;img.alt="Preview of "+item.file.name;
   const meta=document.createElement("div");meta.className="batch-meta";
   const name=document.createElement("strong");name.textContent=item.file.name;
   const size=document.createElement("small");size.textContent=(item.file.size/1024).toFixed(1)+" KB · "+item.file.type;
   const controls=document.createElement("div");controls.className="assignment";
   const stationLabel=document.createElement("label");stationLabel.textContent="Munzila";
   const station=document.createElement("select");station.setAttribute("aria-label","Munzila for "+item.file.name);
   stationNames.forEach((n,i)=>{const o=document.createElement("option");o.value=String(i+1);o.textContent=pad(i+1)+" · "+n;station.append(o);});
   const typeLabel=document.createElement("label");typeLabel.textContent="Image type";
   const type=document.createElement("select");type.setAttribute("aria-label","Image type for "+item.file.name);
   [["1","1 · Daily predictions"],["2","2 · Medical advice"],["3","3 · Lunar station"],["4","4 · Supplication"]].forEach(([v,l])=>{const o=document.createElement("option");o.value=v;o.textContent=l;type.append(o);});
   const assign=document.createElement("button");assign.type="button";assign.className="assign-btn";assign.textContent="Assign exact filename";
   assign.addEventListener("click",()=>assignItem(item,Number(station.value),Number(type.value)));
   stationLabel.append(station);typeLabel.append(type);controls.append(stationLabel,typeLabel,assign);meta.append(name,size,controls);card.append(img,meta);host.append(card);
  });
 }
 async function toJpegBlob(file){
  let source,width,height,release=()=>{};
  if("createImageBitmap" in window){
   source=await createImageBitmap(file);width=source.width;height=source.height;release=()=>source.close?.();
  }else{
   source=new Image();const url=URL.createObjectURL(file);release=()=>URL.revokeObjectURL(url);source.src=url;
   await new Promise((resolve,reject)=>{source.onload=resolve;source.onerror=()=>reject(new Error("Image preview could not be decoded"));});
   width=source.naturalWidth;height=source.naturalHeight;
  }
  const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
  const context=canvas.getContext("2d");if(!context){release();throw new Error("Canvas is unavailable");}
  context.drawImage(source,0,0);release();
  return await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("JPEG conversion failed")),"image/jpeg",0.94));
 }
 async function assignItem(item,station,type){
  if(!item.file.type.startsWith("image/")){alert("This file is not recognized as an image.");return;}
  try{item.jpegBlob=await toJpegBlob(item.file);}catch(error){alert("Could not convert "+item.file.name+" to JPEG: "+error.message);return;}
  const target=filename(station,type),existing=slots.get(target);
  if(existing){
   $("duplicate-message").textContent=target+" already has an image ("+existing.file.name+"). Replace it with "+item.file.name+"?";
   $("duplicate-dialog").hidden=false;
   $("replace-file").onclick=()=>{slots.set(target,item);finishAssignment(item);$("duplicate-dialog").hidden=true;refresh();};
   $("cancel-replace").onclick=()=>{$("duplicate-dialog").hidden=true;};
   return;
  }
  slots.set(target,item);finishAssignment(item);refresh();
 }
 function finishAssignment(item){
  const index=currentBatch.indexOf(item);if(index>=0){currentBatch.splice(index,1);URL.revokeObjectURL(item.url);}renderBatch();
 }
 function allNames(){const names=[];for(let s=1;s<=28;s++)for(let t=1;t<=4;t++)names.push(filename(s,t));return names;}
 function refresh(){
  const names=allNames(),count=slots.size,missing=names.filter(n=>!slots.has(n));
  $("progress-count").textContent=count+"/"+TOTAL;$("progress-label").textContent=count+"/"+TOTAL+" files assigned";
  $("progress-bar").style.width=(count/TOTAL*100)+"%";
  $("export-zip").disabled=count!==TOTAL;
  $("checklist").replaceChildren();
  names.forEach(n=>{const el=document.createElement("div");el.className="slot"+(slots.has(n)?" done":"");el.textContent=(slots.has(n)?"✓ ":"○ ")+n;$("checklist").append(el);});
  $("missing-list").textContent=missing.length?"Missing ("+missing.length+"):\n"+missing.join("\n"):"All 112 required filenames are present.";
  $("missing-list").dataset.missing=missing.join(",");
 }
 $("batch-files").addEventListener("change",event=>{
  const files=Array.from(event.target.files||[]);
  files.forEach(file=>{if(!file.type.startsWith("image/"))return;currentBatch.push({file,url:imageUrl(file)});});
  renderBatch();event.target.value="";
 });
 $("show-missing").addEventListener("click",()=>{const missing=$("missing-list").dataset.missing||"";$("missing-list").textContent=missing?"Missing ("+missing.split(",").length+"):\n"+missing.split(",").join("\n"):"All 112 required filenames are present.";});
 $("show-all").addEventListener("click",()=>{$("missing-list").textContent=allNames().map(n=>(slots.has(n)?"✓ ":"○ ")+n).join("\n");});
 $("export-zip").addEventListener("click",async()=>{
  if(slots.size!==TOTAL)return;
  if(!window.JSZip){$("export-status").textContent="ZIP library did not load. Check your internet connection and reload this helper.";return;}
  const button=$("export-zip");button.disabled=true;$("export-status").textContent="Building ZIP locally…";
  try{
   const zip=new JSZip(),folder=zip.folder("munazil");
   for(const name of allNames()){const item=slots.get(name);folder.file(name,item.jpegBlob,{binary:true});}
   const blob=await zip.generateAsync({type:"blob",compression:"DEFLATE",compressionOptions:{level:6}});
   const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="ASTRO-28-Munazil-112-images.zip";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
   $("export-status").textContent="ZIP created with all 112 exact filenames inside munazil/. Extract the ZIP contents into the repository's munazil/ folder.";
  }catch(error){$("export-status").textContent="ZIP export failed: "+error.message;}
  finally{button.disabled=slots.size!==TOTAL;}
 });
 refresh();renderBatch();
})();