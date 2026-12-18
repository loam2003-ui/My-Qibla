// Local owner console and CI share this report. Never include private records.
import {readFileSync} from "node:fs";
import {events,months} from "../data/events.js";
import {schedule,sources} from "../schedule.js";
const records=JSON.parse(readFileSync("admin/audit14.json"));
const missing=["المناجيات الخمس عشرة","دعاء السمات","زيارة وارث","زيارة أمين الله","دعاء الفرج","نصوص التعقيب كاملة"];
const coverage=months.map((name,i)=>{
  const month=i+1, rules=new Set();
  for(let day=1;day<=30;day++) for(let weekday=0;weekday<7;weekday++)
    for(const phase of ["day","dawn","evening"]){
      const d={month,day};
      for(const [id,reasons] of schedule(weekday,d,d,phase)){
        if(!reasons.every(x=>x.reason && Object.hasOwn(sources,x.ref)))throw Error(id);
        rules.add(id);
      }
    }
  return {name,events:events.filter(r=>+r.key.split("-")[0]===month).length, rules:[...rules].sort()};
});
const checks=JSON.parse(readFileSync("admin/source-checks.json"));
const report={records,coverage,missing,checked:checks[0].date,broken:checks.filter(x=>x.http!==200),checkedScope:"روابط المراجعة الأساسية فقط · لا يشمل كل الروابط الخارجية"};
process.stdout.write(JSON.stringify(report));
