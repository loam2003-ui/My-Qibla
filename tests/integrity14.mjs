import {strict as assert} from "node:assert"
import {createHash} from "node:crypto"
import {readFileSync} from "node:fs"
import {events} from "../data/events.js"
import {editions} from "../data/editions.js"
import {readings} from "../data/readings.js"
const json=file=>JSON.parse(readFileSync(file))
const hash=s=>createHash('sha256').update(s).digest('hex')
const q=readFileSync('data/quran.txt')
assert.equal(hash(q),'bf4f57b968d03f4131c070b1e285da9be0e0a108a21c910e872801ca273312c8')
const audit=json("admin/audit14.json")
const bodies=new Map([...json("data/selections.json"),...readings].map(r=>[r[0],r[3]]))
for(const [id,,,,,,chapters] of editions)chapters.forEach((c,i)=>bodies.set(id+':'+(i+1),c[1]))
const verses=new Map(q.toString().split('\n').filter(s=>/^\d+\|/.test(s)).map(s=>{const [a,b,c]=s.split('|');return [a+':'+b,c]}))
assert.equal(new Set(audit.map(r=>r.id)).size,audit.length)
for(const x of audit){
 let text=bodies.get(x.id)
 if(x.source==='https://tanzil.net/')text=x.id==='musa'?[25,26,27,28].map(n=>verses.get('20:'+n)).join('\n'):verses.get(x.reference)
 if(!text){assert.equal(x.status,'pending verification');continue}
 assert.equal(hash(text),x.sha256,x.id)
}
assert.equal(bodies.get('weekday-5').length,1373)
for(let i=0;i<7;i++)assert(bodies.get('weekday-'+i).startsWith('بِسْمِ'))
assert.equal(new Set(events.map(x=>x.key.split('-')[0])).size,12)
for(const x of events){
 for(const id of x.readings)assert(bodies.has(id))
 for(const key of x.alternatives)assert(events.some(y=>y.key===key&&y.title===x.title&&y.alternatives.includes(x.key)))
}
console.log('PASS Tanzil, per-text SHA256, weekday openings, 12 months and reciprocal variants')
const names=new Set(audit.map(r=>r.id))
for(const r of audit){
 assert(r.title && r.reviewed && r.reference && r.method && r.license,r.id)
 if(r.status!=="pending verification")assert(r.source?.startsWith("https://")&&r.sha256,r.id)
}
for(const [id] of json("data/selections.json"))assert(names.has(id),id)
for(const r of events)assert(r.reference&&r.verified&&r.source.startsWith("https://")&&r.description,r.id)
assert.equal(events.length,88)
assert.equal(new Set(events.map(r=>r.id)).size,88)
assert.equal(bodies.get("ashura-body").split("مائة مرّة").length,3)
for(let i=0;i<5;i++)assert(bodies.has("post-"+i))
console.log("PASS metadata, event IDs, Ashura cues, post-prayer links")
const metadata=JSON.parse(readFileSync("data/provenance.js","utf8").split("const records = ")[1].split(";\nexport function")[0])
for(const r of audit)assert.deepEqual(metadata[r.id],[r.reference,r.reviewed,r.status,r.source])
console.log("PASS source display data matches audit")
