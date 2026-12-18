"use strict";
const token=location.hash.slice(1), $=id=>document.getElementById(id);
history.replaceState(null,"","/");
let version, current={}, data;
const fields={id:"المعرّف ext-",title:"العنوان",source:"رابط المصدر",attribution:"نسبة العمل",verified:"تاريخ التحقق",evidence:"مرجع علني للإذن",category:"التصنيف",author:"المؤلف",scope:"نطاق الكتاب",artist:"الرادود",artistId:"معرّف الرادود",channel:"رابط القناة",country:"الدولة",album:"الإصدار",occasion:"المناسبة",release:"السنة",url:"رابط صوت مرخّص",bio:"نبذة"};
for(const [key,name] of Object.entries(fields)){
  const label=document.createElement("label"), input=document.createElement("input");
  label.textContent=name;
  input.id=key;
  if(key==="verified") input.type="date";
  label.append(input);
  $("fields").append(label);
}
for(const [key,label] of Object.entries({book:"كتاب",author:"مؤلف",reciter:"رادود",album:"ألبوم",audio:"تسجيل",category:"تصنيف",occasion:"مناسبة",latest:"إصدار جديد",featured:"مختارات"}))
 $("type").add(new Option(label,key));
async function api(action,body={}){
 const r=await fetch("/api",{method:"POST",headers:{"X-Owner":token,"Content-Type":"application/json"},body:JSON.stringify({action,version,...body})});
 if(!r.ok)throw Error();
 const reply=await r.json();
 if(action==="list")version=reply.version;
 return reply.result;
}
function show(row={}){
 current=row;
 $("heading").textContent=row.title||"إضافة سجل";
 for(const k of Object.keys(fields))$(k).value=row[k]||"";
 $("id").disabled=!!row.id;
 $("license").value=row.license||"link only";
 $("type").value=row.type||"book";
 $("embed").value=row.embed||"";
 $("download").checked=!!row.download;
 $("chapters").value=row.chapters?JSON.stringify(row.chapters):"";
 $("approve").disabled=$("discard").disabled=row.status!=="review";
 $("remove").disabled=row.status!=="published";
}
function draw(){
 $("rows").replaceChildren();
 for(const r of data.rows.filter(r=>(!$("state").value||r.status===$("state").value)&&[r.title,r.attribution,r.id].join(" ").includes($("query").value))){
   const button=document.createElement("button");
   button.textContent=(r.status==="published"?"✓ ":"◷ ")+r.title;
   button.onclick=()=>show(r);
   $("rows").append(button);
 }
}
async function refresh(id){
 data=await api("list");
 if(!$("provider").options.length)for(const p of Object.keys(data.providers))$("provider").add(new Option(p));
 $("sync").disabled=!data.feeds.includes($("provider").value);
 draw();show(data.rows.find(r=>r.id===id));
 $("status").textContent="عدد السجلات "+data.rows.length+" · للمراجعة "+data.rows.filter(r=>r.status==="review").length;
}
function run(fn){
 return async()=>{try{await fn()}catch{$("status").textContent="تعذّرت العملية. تحقّق من البيانات والاتصال وصلاحية الجلسة وتطابق النسخة."}};
}
$("query").oninput=$("state").onchange=draw;
$("create").onclick=()=>show();
$("save").onclick=run(async()=>{
 const row={...current};
 for(const k of [...Object.keys(fields),"type","license","embed"]){
   if($(k).value.trim())row[k]=$(k).value.trim();else delete row[k];
 }
 if(!row.id||!row.title||!row.source)throw Error();
 if($("chapters").value)row.chapters=JSON.parse($("chapters").value);else delete row.chapters;
 row.download=$("download").checked;
 await api("save",{row,id:row.id});await refresh(row.id);
});
for(const [button,action] of [["approve","publish"],["remove","remove"],["discard","discard"]]){
 $(button).onclick=run(async()=>{
  const id=current.id;
  if(!id||!confirm($(button).textContent+" · "+current.title+" · "+id+"؟"))return;
  await api(action,{id,confirm:id});await refresh(id);
 });
}
$("provider").onchange=()=>{$("auto").checked=false;$("sync").disabled=!data.feeds.includes($("provider").value)};
for(const id of ["probe","check"])$(id).onclick=run(async()=>{
 const source=id==="probe"?data.providers[$("provider").value]:$("source").value;
 $("status").textContent=source+" · "+await api("probe",{source});
});
$("sync").onclick=run(async()=>{
 await api("sync",{provider:$("provider").value});await refresh();
});
setInterval(run(async()=>{
 if(!$("auto").checked)return;
 const provider=$("provider").value;
 if(data.feeds.includes(provider)) {await api("sync",{provider});data=await api("list");draw();}
 $("status").textContent=provider+" · "+await api("probe",{source:data.providers[provider]})+"";
}),1800000);
run(()=>refresh())();

$("integrity").ontoggle=async()=>{
 if(!$("integrity").open)return;
 const box=$("auditSummary");
 try{
  const {records,coverage,missing,checked,broken,checkedScope}=await api("integrity");
  const line=(parent,text)=>{
   const node=document.createElement("p");
   node.textContent=text;
   parent.append(node);
  };
  box.replaceChildren();
  const states={"complete":"متن النسخة","excerpt":"مقطع","pending verification":"قيد المراجعة"};
  for(const [state,title] of Object.entries(states))
   line(box,title+" · "+records.filter(x=>x.status===state).length);
  line(box,"تطابق نصي · "+records.filter(x=>x.method.startsWith("Exact")).length);
  line(box,"نواقص · "+missing.join("، "));
  line(box,checked+" · "+checkedScope+" · روابط متعذرة "+broken.length);
  for(const r of broken)line(box,r.url+" · HTTP "+r.http);
  for(const c of coverage)line(box,c.name+" · مناسبات "+c.events+" · أنواع قواعد تشمل الأسبوع "+c.rules.length);
  const drawAudit=()=>{
   const area=$("auditRows");
   area.replaceChildren();
   for(const r of records){
    const text=[r.title,states[r.status],r.id,r.reviewed,r.method,r.details,r.license,r.source||"مصدر غير محدد",r.sha256].join(" · ");
    if(text.toLowerCase().includes($("auditQuery").value.toLowerCase()))line(area,text);
   }
  };
  $("auditRows").style.overflowWrap="anywhere";
  $("auditQuery").oninput=drawAudit;
  drawAudit();
 }catch{box.textContent="تعذر تحميل سجل المراجعة";}
};
