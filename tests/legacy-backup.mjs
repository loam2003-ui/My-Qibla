// Run from the repository root with Node 22+ and the previous release in git history.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const prefs = '{"theme":"dark"}';
const seed = {"mq-quran-last":"2:255","mq-debts":'{"الآيات":3}',"myqibla-personal-v12":prefs};
function codec(source) {
  const code=source.slice(source.indexOf("const encoder"),source.indexOf("function apply("));
  return new Function("localStorage",code+"\nreturn {snapshot,encode,decode}")({getItem:k=>seed[k]??null});
}
const old=codec(execFileSync("git",["show","fa1a399:backup.js"],{encoding:"utf8"}));
const current=codec(readFileSync("backup.js","utf8"));
const data=old.snapshot();
assert(!("myqibla-personal-v12" in data));
const file=await old.encode(data,"fixture-password");
assert.deepEqual(await current.decode(file,"fixture-password"),{...data,"mq-amaal14":null,"mq-shelf":null,"mq-listen":null,"myqibla-personal-v12":prefs});
console.log("PASS previous production encrypted file and retained device personalization");
for (const dailyTime of [["09:00"], "24:00", "12:60", null]) {
  seed["myqibla-personal-v12"] = JSON.stringify({dailyTime});
  await assert.rejects(current.encode(current.snapshot(), "fixture-password"));
}
for (const dailyTime of ["00:00", "23:59"]) {
  seed["myqibla-personal-v12"] = JSON.stringify({dailyTime});
  const snapshot = current.snapshot();
  const encrypted = await current.encode(snapshot, "fixture-password");
  assert.deepEqual(await current.decode(encrypted, "fixture-password"), snapshot);
}
console.log("PASS daily time type and midnight boundaries");
