import { el, day } from "./ui.js";
const encoder = new TextEncoder();
const format = "noor-backup-v1";
const maxBytes = 12 * 1024 * 1024;
const keys = [
  "mq-amaal14",
  "mq-shelf",
  "mq-listen",
  "myqibla-personal-v12",
  "mq-reader",
  "mq-quran-last",
  "mq-lib-last",
  "mq-lib-fav",
  "mq-debts",
  "mq-parts-solo",
  "mq-parts-group",
  "mq-time",
  "mq-liked",
  "mq-seconds",
  "myqibla-language",
  "myqibla-vibration",
  "myqibla-hijri-offset",
  "myqibla-maghrib-adjustment",
  "myqibla-dhikr-mode",
  "myqibla-dhikr-counts",
];
function snapshot() {
  return Object.fromEntries(keys.map((k) => [k, localStorage.getItem(k)]));
}
function check(ok) {
  if (!ok) throw Error("Invalid backup");
}
const object = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const integer = (n, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(n) && n >= min && n <= max;
const ids = (v) =>
  Array.isArray(v) && v.every((x) => typeof x === "string" && x.length <= 100);
const modes = ["fatima", "prayer", "free", "daily"];
function validate(data) {
  check(object(data));
  if (!Object.prototype.hasOwnProperty.call(data, "mq-amaal14"))
    data["mq-amaal14"] = localStorage.getItem("mq-amaal14");
  if (
    !Object.prototype.hasOwnProperty.call(data, "mq-shelf") &&
    !Object.prototype.hasOwnProperty.call(data, "mq-listen")
  ) {
    for (const k of ["mq-shelf", "mq-listen"])
      data[k] = localStorage.getItem(k);
  }
  const pref = "myqibla-personal-v12";
  if (
    !Object.prototype.hasOwnProperty.call(data, pref) &&
    Object.keys(data).length === keys.length - 1
  )
    data[pref] = localStorage.getItem(pref);
  check(
    Object.keys(data).length === keys.length &&
      keys.every((k) => Object.prototype.hasOwnProperty.call(data, k)),
  );
  for (const k of keys) {
    const raw = data[k];
    if (raw === null) continue;
    check(typeof raw === "string");
    if (k === "myqibla-language") {
      check(["ar", "fr", "en"].includes(raw));
      continue;
    }
    if (k === "myqibla-vibration") {
      check(["on", "off"].includes(raw));
      continue;
    }
    if (k === "myqibla-dhikr-mode") {
      check(modes.includes(raw));
      continue;
    }
    if (k === "myqibla-hijri-offset") {
      check(integer(Number(raw), -2, 2));
      continue;
    }
    if (k === "myqibla-maghrib-adjustment") {
      check(integer(Number(raw), -60, 60));
      continue;
    }
    if (k === "mq-quran-last" || k === "mq-lib-last") {
      check(/^[a-z0-9:-]{1,100}$/.test(raw));
      continue;
    }
    const v = JSON.parse(raw);
    switch (k) {
      case "myqibla-personal-v12": {
        const prayers = [
          "Imsak",
          "Fajr",
          "Sunrise",
          "Dhuhr",
          "Asr",
          "Maghrib",
          "Isha",
        ];
        check(
          object(v) &&
            Object.keys(v).every((k) =>
              [
                "theme",
                "hero",
                "scale",
                "visible",
                "offsets",
                "cards",
                "daily",
                "dailyTime",
                "dailyContent",
                "order",
                "alerts",
                "occasion",
                "message",
              ].includes(k),
            ),
        );
        check(
          v.theme === undefined || ["auto", "light", "dark"].includes(v.theme),
        );
        check(v.hero === undefined || ["green", "light"].includes(v.hero));
        check(v.scale === undefined || ["100", "110", "120"].includes(v.scale));
        for (const [k, allowed, test] of [
          ["visible", prayers, (x) => typeof x === "boolean"],
          ["offsets", prayers, (x) => integer(x, -60, 60)],
          [
            "cards",
            ["resume", "today", "hero", "times", "info"],
            (x) => typeof x === "boolean",
          ],
        ])
          check(
            v[k] === undefined ||
              (object(v[k]) &&
                Object.entries(v[k]).every(
                  ([a, b]) => allowed.includes(a) && test(b),
                )),
          );
        check(
          v.order === undefined ||
            (Array.isArray(v.order) &&
              v.order.length === 3 &&
              new Set(v.order).size === 3 &&
              v.order.every((k) => ["hero", "times", "info"].includes(k))),
        );
        check(
          v.alerts === undefined ||
            (object(v.alerts) &&
              Object.entries(v.alerts).every(
                ([k, m]) =>
                  prayers.includes(k) &&
                  ["off", "silent", "vibrate", "short", "full"].includes(m),
              )),
        );
        check(v.occasion === undefined || typeof v.occasion === "boolean");
        check(
          v.message === undefined ||
            (typeof v.message === "string" && v.message.length <= 160),
        );
        check(v.daily === undefined || typeof v.daily === "boolean");
        check(
          v.dailyTime === undefined ||
            (typeof v.dailyTime === "string" &&
              /^([01]\d|2[0-3]):[0-5]\d$/.test(v.dailyTime)),
        );
        check(
          v.dailyContent === undefined ||
            ["verse", "salawat", "custom"].includes(v.dailyContent),
        );
        break;
      }
      case "mq-shelf":
        check(
          object(v) &&
            ids(v.recent) &&
            ids(v.marks) &&
            integer(v.size, 16, 42) &&
            ["auto", "cream", "dark"].includes(v.theme) &&
            object(v.notes) &&
            Object.entries(v.notes).every(
              ([id, n]) =>
                /^[a-z0-9-]+:[0-9]+$/.test(id) &&
                typeof n === "string" &&
                n.length <= 3000,
            ),
        );
        break;
      case "mq-listen":
        check(
          object(v) &&
            ids(v.history) &&
            ids(v.follow) &&
            Array.isArray(v.lists) &&
            v.lists.every(
              (l) =>
                object(l) &&
                typeof l.name === "string" &&
                l.name.length <= 70 &&
                ids(l.ids),
            ) &&
            object(v.positions) &&
            Object.values(v.positions).every(
              (n) => Number.isFinite(n) && n >= 0,
            ) &&
            [0.5, 0.75, 1, 1.25, 1.5, 2].includes(v.speed),
        );
        break;
      case "mq-amaal14": {
        const date = (x) =>
          typeof x === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(x) &&
          Number.isFinite(Date.parse(x));
        const entry = (x) =>
          (!x?.refs ||
            (Array.isArray(x.refs) &&
              x.refs.every(
                (r) => object(r) && typeof r.reason === "string",
              ))) &&
          object(x) &&
          typeof x.title === "string" &&
          x.title.length < 250 &&
          /^[a-z0-9-]+$/.test(x.id) &&
          /^[a-z0-9-]+$/.test(x.type) &&
          integer(x.goal, 1, 9999) &&
          integer(x.week, -1, 6) &&
          (!x.on || date(x.on)) &&
          (!x.time || /^([01]\d|2[0-3]):[0-5]\d$/.test(x.time));
        check(
          object(v) &&
            typeof v.home === "boolean" &&
            (!v.disabled ||
              (Array.isArray(v.disabled) &&
                v.disabled.every(
                  (k) => typeof k === "string" && /^[a-z0-9-]+$/.test(k),
                ))) &&
            (!v.dates || object(v.dates)) &&
            Array.isArray(v.plans) &&
            v.plans.every(entry) &&
            object(v.days) &&
            Object.entries(v.days).every(
              ([k, l]) =>
                date(k) &&
                Array.isArray(l) &&
                new Set(l.map((x) => x.id)).size === l.length &&
                l.every((x) => entry(x) && integer(x.count, 0, x.goal)),
            ) &&
            Array.isArray(v.events) &&
            v.events.every(
              (x) =>
                date(x.date) &&
                typeof x.title === "string" &&
                x.title.length <= 100,
            ) &&
            Array.isArray(v.starts) &&
            v.starts.every(
              (x) =>
                date(x.start) &&
                integer(x.month, 1, 12) &&
                integer(x.length, 29, 30) &&
                integer(x.year, 1300, 1600),
            ),
        );
        break;
      }
      case "mq-reader":
        check(
          object(v) &&
            ids(v.marks) &&
            ids(v.history) &&
            integer(v.size, 16, 48) &&
            integer(v.goal, 1, 999) &&
            object(v.days) &&
            Object.entries(v.days).every(
              ([d, a]) => /^\d{4}-\d\d-\d\d$/.test(d) && ids(a),
            ) &&
            (v.dark === undefined || typeof v.dark === "boolean"),
        );
        break;
      case "mq-lib-fav":
      case "mq-liked":
        check(ids(v));
        break;
      case "mq-seconds":
        check(Number.isFinite(v) && v >= 0);
        break;
      case "mq-time":
        check(
          typeof v === "string" && /^(?:([01]\d|2[0-3]):[0-5]\d)?$/.test(v),
        );
        break;
      case "mq-debts":
      case "myqibla-dhikr-counts":
        check(
          object(v) &&
            Object.entries(v).every(
              ([name, n]) =>
                (k === "mq-debts"
                  ? [
                      "الفجر",
                      "الظهر",
                      "العصر",
                      "المغرب",
                      "العشاء",
                      "الآيات",
                      "أيام الصيام",
                    ]
                  : modes
                ).includes(name) && integer(n),
            ),
        );
        break;
      case "mq-parts-solo":
      case "mq-parts-group":
        check(
          object(v) &&
            Object.entries(v).every(
              ([i, x]) =>
                integer(+i, 1, 30) &&
                object(x) &&
                typeof x.done === "boolean" &&
                typeof x.name === "string" &&
                x.name.length <= 64,
            ),
        );
        break;
      default:
        throw Error();
    }
  }
}
async function key(password, salt) {
  const secret = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", iterations: 600000, salt },
    secret,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
const header = encoder.encode(format);
async function encode(data, password) {
  validate(data);
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: header },
    await key(password, salt),
    encoder.encode(JSON.stringify(data)),
  );
  return new Blob([header, salt, iv, encrypted], {
    type: "application/octet-stream",
  });
}
async function decode(file, password) {
  check(file && file.size <= maxBytes);
  const bytes = new Uint8Array(await file.arrayBuffer()),
    n = header.length;
  check(header.every((b, i) => b === bytes[i]));
  const plain = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: bytes.slice(n + 16, n + 28),
      additionalData: header,
    },
    await key(password, bytes.slice(n, n + 16)),
    bytes.slice(n + 28),
  );
  const data = JSON.parse(new TextDecoder().decode(plain));
  validate(data);
  return data;
}
function apply(data) {
  for (const k of keys) localStorage.removeItem(k);
  for (const k of keys) if (data[k] !== null) localStorage.setItem(k, data[k]);
}
const box = document.createElement("details");
box.innerHTML = `<summary>النسخ الاحتياطي والاستعادة</summary>
<p>ملف مشفّر لعلاماتك وآخر آية وسجلّك ومفضّلتك والقضاء والختمات والتسبيح والتفضيلات. يشمل الملاحظات وقوائم التشغيل. لا يشمل ملفات الكتب المستوردة أو موقعك أو التسجيلات الصوتية أو مسودة الوصية. احتفظ بكلمة السر فلا يمكن استرجاعها.</p>
<label>كلمة سر النسخة (١٠ أحرف على الأقل)<input id="secret" type="password" autocomplete="new-password"></label>
<button id="exportData">حفظ نسخة مشفّرة</button>
<hr><label>اختر نسخة سابقة<input id="backupFile" type="file"></label>
<button id="restoreData">استعادة النسخة</button><p id="backupStatus" role="status"></p>`;
el("extras").append(box);
async function run(restore) {
  const password = el("secret").value,
    status = el("backupStatus");
  if (password.length < 10) {
    status.textContent = "أدخل كلمة سر من عشرة أحرف على الأقل.";
    return;
  }
  const file = el("backupFile").files[0];
  if (restore && !file) {
    status.textContent = "اختر ملف النسخة أولاً.";
    return;
  }
  el("exportData").disabled = el("restoreData").disabled = true;
  status.textContent = "جارٍ التحقق…";
  try {
    if (!restore) {
      const file = await encode(snapshot(), password);
      check(file.size <= maxBytes);
      const url = URL.createObjectURL(file),
        a = document.createElement("a");
      a.href = url;
      a.download = "noor-" + day() + ".noor";
      box.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      status.textContent = "تأكّد من حفظ الملف في التنزيلات أو تطبيق الملفات.";
    } else {
      const data = await decode(file, password);
      if (
        !confirm(
          "ستُستبدل السجلات والتفضيلات الحالية بالنسخة وتُعاد الصفحة، وستفقد أي مسودة وصية مفتوحة. هل تريد المتابعة؟",
        )
      ) {
        status.textContent = "أُلغيت الاستعادة.";
        return;
      }
      const old = snapshot();
      try {
        apply(data);
      } catch {
        apply(old);
        status.textContent = "تعذّرت الاستعادة. تحقّق من المساحة.";
        return;
      }
      location.reload();
    }
  } catch {
    status.textContent = restore
      ? "تعذّر فتح النسخة. تحقّق من الملف وكلمة السر."
      : "تعذّر إنشاء النسخة. تحقّق من السجلات والمساحة.";
  } finally {
    el("secret").value = "";
    el("exportData").disabled = el("restoreData").disabled = false;
  }
}
el("exportData").onclick = () => run(false);
el("restoreData").onclick = () => run(true);
