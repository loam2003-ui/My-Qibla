import assert from "node:assert/strict";
import { schedule, period, sources } from "../schedule.js";
import { readFileSync } from "node:fs";
const selections = new Set(
  JSON.parse(readFileSync("data/selections.json")).map((x) => x[0]),
);
const t = { Fajr: 302, Maghrib: 1087 };
for (const [minute, expected] of [
  [0, "dawn"],
  [301, "dawn"],
  [302, "day"],
  [1086, "day"],
  [1087, "evening"],
  [1439, "evening"],
])
  assert.equal(period(t, minute), expected);
for (const bad of [null, {}, { Fajr: 700, Maghrib: 600 }])
  assert.equal(period(bad, 800), "unknown");
for (let month = 1; month <= 12; month++)
  for (let day = 1; day <= 30; day++)
    for (let w = 0; w < 7; w++) {
      const date = { month, day };
      const rows = schedule(w, date, date, "day");
      assert(rows.has("dua") && selections.has("weekday-" + w));
      const visits = [...rows.keys()].filter((k) => k.startsWith("visit-"));
      assert.equal(visits.length, w < 2 ? 2 : 1);
      for (const v of visits) assert(selections.has(v));
      assert.equal(rows.has("arafa"), month === 12 && day === 9);
      assert.equal(rows.has("adha"), w === 5 || (month === 12 && day === 10));
      assert.equal(
        rows.has("fast-guide"),
        [7, 8].includes(month) ||
          (month!==9 && !(month===10 && day===1 || month===12 && day===10) && (w===4 || w===5 || w===3 && day>=11 && day<=17)) ||
          (month === 12 && [9, 18, 24].includes(day)) ||
          (month === 1 && [1, 3, 7].includes(day)) ||
          (month === 11 && day === 25),
      );
      const night = schedule((w + 6) % 7, {}, date, "evening");
      const dawn=schedule(w,date,{},"dawn");for(const id of ["ram-hamza","ram-baha"]){assert.equal(dawn.has(id),month===9);dawn.delete(id)}assert.deepEqual(night,dawn);
      const qadr = month === 9 && [19, 21, 23].includes(day);
      assert.equal(night.has("nightly"), month === 9);
      assert.equal(night.has("kumayl"), w === 5 || qadr);
      assert.equal(night.has("surah-56"), qadr);
      assert.equal(night.has("surah-29"), month === 9 && day === 23);
      if (qadr && w === 5) assert.equal(night.get("kumayl").length, 2);
      if (month === 12 && day === 10 && w === 5)
        assert.equal(rows.get("adha").length, 2);
      for (const refs of [...rows.values(), ...night.values()])
        for (const x of refs) assert(sources[x.ref]?.startsWith("https://"));
    }
console.log(
  "PASS 2520 weekday/date combinations, night boundaries, references and overlaps",
);
