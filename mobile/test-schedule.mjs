// Exercise the production scheduler with fixed device time, mocked network and native bridge.
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import assert from "node:assert/strict";
process.env.TZ = "UTC";
const src = readFileSync("android-entry.js", "utf8");
const elements = {},
  element = (id) => (elements[id] ??= { addEventListener() {} });
for (const [key, value] of Object.entries({
  Fajr: "silent",
  Dhuhr: "short",
  Asr: "off",
  Maghrib: "vibrate",
  Isha: "full",
}))
  element("alert" + key).value = value;
let permission = "granted",
  alarms = [],
  times = [],
  cancelled = [];
const storage = new Map();
const context = {
  element,
  URLSearchParams,
  AbortSignal,
  setTimeout,
  clearTimeout,
  Date: class extends Date {
    constructor(...args) {
      super(...(args.length ? args : ["2026-05-01T00:01:00Z"]));
    }
    static now() {
      return +new this();
    }
  },
  window: {
    addEventListener() {},
    noorMessage: () => "daily",
    noorOccasion: (d) => (d.getDate() === 2 ? "event" : ""),
  },
  document: { createElement: () => ({}), addEventListener() {} },
  localStorage: {
    getItem: (k) => storage.get(k),
    setItem: (k, v) => storage.set(k, v),
    removeItem: (k) => storage.delete(k),
  },
  noorPrefs: () => ({ daily: true, occasion: true, dailyTime: "08:35" }),
  noorOffset: (k) => (k === "Fajr" ? 60 : 0),
  clockValue: (s) => parseInt(s) * 60,
  fetch: async () => ({
    json: async () => ({
      code: 200,
      data: {
        timings: {
          Fajr: "05:00",
          Dhuhr: "12:00",
          Asr: "15:00",
          Maghrib: "18:00",
          Isha: "20:00",
        },
      },
    }),
  }),
  notifications: {
    requestPermissions: async () => ({ display: permission }),
    getPending: async () => ({ notifications: [{ id: 7101 }, { id: 999 }] }),
    cancel: async (x) => (cancelled = x.notifications),
    schedule: async (x) => (alarms = x.notifications),
  },
  device: { updateWidget: async (x) => (times = x.times) },
};
element("settingsView").append=()=>{};
runInNewContext(
  src.slice(src.indexOf("const prayerLabels")) + "\nsetupReminders()",
  context,
);
storage.set("myqibla-position", '{"lat":30,"lon":20}');
await element("remindOn").onclick();
assert.equal(alarms.length, 36);
assert.equal(times.length, 35);
assert.equal(new Date(times[0].at).getUTCHours(), 6);
assert.equal(alarms[0].channelId, "noor_silent");
assert.equal(alarms.find((x) => x.id === 7103).channelId, "noor_vibrate");
assert.equal(alarms.find((x) => x.id === 7104).channelId, "noor_short");
assert.equal(alarms.find((x) => x.id === 7135).schedule.at.getMinutes(), 35);
assert.equal(cancelled.length, 1);
assert.equal(cancelled[0].id, 7101);
await element("remindOff").onclick();
permission = "denied";
alarms = [];
await element("remindOn").onclick();
assert.equal(alarms.length, 0);
assert(!storage.has("noor-notify"));
console.log(
  "PASS seven days, adjustments, per-prayer modes, daily and occasion, widget, cancellation, denial",
);
