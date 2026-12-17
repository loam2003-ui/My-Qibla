import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {references} from "../data/references.js";
import {editions} from "../data/editions.js";
const rights = JSON.parse(readFileSync("admin/v131-rights.json"));
for(const r of rights){
  assert.equal(createHash("sha256").update(readFileSync(r.file)).digest("hex"),r.sha256);
  assert(["CC0","CC BY-SA 4.0"].includes(r.license));
}
assert.equal(7+3+rights.filter(r=>r.license==="CC0").length,20);
assert.deepEqual(editions.map(e=>e[6].length),[54,1,1]);
for(const [id,,,,revision,,chapters] of editions){
  assert(rights.find(r=>r.id===id).source.endsWith("oldid="+revision));
  assert.equal(new Set(chapters.map(c=>c[1])).size,chapters.length);
  assert(chapters.every(c=>c[1].length>400));
}
assert.equal(new Set(references.map(r=>r.source)).size,references.length);
const audio=references.filter(r=>r.type==="audio");
assert.equal(audio.length,53);
assert.equal(new Set(audio.map(r=>r.artist)).size,19);
assert.equal(references.filter(r=>r.type==="book").length,24);
for(const r of references){
  assert(r.source.startsWith("https://"));
  if(!r.embed){assert.equal(r.license,"link only");continue}
  assert.equal(r.embed,"shiavoice");
  assert.match(r.source,/^https:\/\/shiavoice\.com\/play-[A-Za-z0-9]+$/);
  assert.equal(r.download,false);
  assert(!r.url);
  assert(r.evidence.endsWith(r.source.replace("/play-","/embed-")));
}
assert.deepEqual(["لطميات","أناشيد","دعاء","زيارة"].map(g=>audio.filter(r=>r.embed&&r.genre===g).length),[30,2,12,2]);
console.log("PASS 46 provider players, 7 listening links, 24 book links, licensed text and file hashes");
