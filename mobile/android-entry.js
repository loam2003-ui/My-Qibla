import { registerPlugin, Capacitor } from "@capacitor/core";
import { LocalNotifications as notifications } from "@capacitor/local-notifications";
const device = registerPlugin("NoorDevice");
export async function saveEncrypted(blob, filename) {
  const payload = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.readAsDataURL(blob);
  });
  await device.exportBackup({ filename, payload });
}
const element = (id) => document.getElementById(id);
if (Capacitor.isNativePlatform()) {
  device.addListener("heading", (sample) => {
    window.androidHeading = true;
    orientation({
      nativeHeading: true,
      absolute: true,
      alpha: 360 - sample.degrees + (screen.orientation?.angle || 0),
    });
    element("sensorDetail").textContent =
      "اتجاه مغناطيسي تقريبي · " +
      Math.round(sample.degrees) +
      "°" +
      (sample.accuracy < 2 ? " · عاير البوصلة" : "");
  });
  for (const id of ["sensor", "startCamera"])
    element(id).addEventListener("click", () =>
      device.startHeading().catch(() => {
        window.androidHeading = false;
      }),
    );
  setupReminders();
}
const prayerLabels = {
  Fajr: "الفجر",
  Dhuhr: "الظهر",
  Asr: "العصر",
  Maghrib: "المغرب",
  Isha: "العشاء",
};
function setupReminders() {
  const box = document.createElement("section");
  box.className = "panel";
  box.dir = "rtl";
  box.innerHTML =
    '<h2>تنبيهات الصلاة</h2><p>مواقيت تقديرية لسبعة أيام من موقعك المحفوظ عبر خدمة الأذان. يتجدد الجدول عند فتح التطبيق. قد يؤخّر أندرويد التنبيه لتوفير الطاقة. اختر تنبيه كل صلاة أعلاه ثم فعّل الجدول. يتبع ظهور المحتوى على القفل إعدادات الهاتف. الأذان الشخصي أثناء الفتح فقط ويُستبدل بتنبيه قصير في الخلفية.</p><button id="remindOn">تفعيل أو تحديث</button> <button id="remindOff">إيقاف</button><p role="status" id="remindStatus"></p>';
  element("settingsView").append(box);
  const on = element("remindOn"),
    off = element("remindOff"),
    status = element("remindStatus");
  const pref = "noor-notify";
  async function cancel() {
    const { notifications: pending } = await notifications.getPending();
    const owned = pending
      .filter((n) => n.id >= 7100 && n.id < 7149)
      .map(({ id }) => ({ id }));
    if (owned.length) await notifications.cancel({ notifications: owned });
  }
  let pending = false;
  async function setSchedule(enabled, manual, widgetOnly = false) {
    if (on.disabled) {
      pending = true;
      return;
    }
    if (on.disabled) return;
    on.disabled = off.disabled = true;
    try {
      if (!enabled) {
        await cancel();
        localStorage.removeItem(pref);
        status.textContent = "التنبيهات متوقفة";
        return;
      }
      const point = JSON.parse(
        localStorage.getItem("myqibla-position") || "null",
      );
      if (!point) {
        status.textContent = "حدّد موقعك أولاً";
        return;
      }
      const permission = widgetOnly
        ? { display: "granted" }
        : manual
          ? await notifications.requestPermissions()
          : await notifications.checkPermissions();
      if (permission.display !== "granted") {
        status.textContent = "اسمح بالتنبيهات من إعدادات أندرويد";
        return;
      }
      status.textContent = "جارٍ تحديث المواقيت…";
      const schedule = [],
        times = [];
      const prefs = noorPrefs();
      const now = new Date();
      for (let d = 0; d < 7; d++) {
        const date = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() + d,
          12,
        );
        const stamp = [
          date.getDate(),
          date.getMonth() + 1,
          date.getFullYear(),
        ].join("-");
        const response = await fetch(
          "https://api.aladhan.com/v1/timings/" +
            stamp +
            "?" +
            new URLSearchParams({
              latitude: point.lat,
              longitude: point.lon,
              method: 0,
              school: 0,
            }),
          { signal: AbortSignal.timeout(14000) },
        );
        const { data, code } = await response.json();
        if (code !== 200 || !data.timings) throw Error();
        let index = 0;
        for (const [prayer, label] of Object.entries(prayerLabels)) {
          const time = clockValue(data.timings[prayer]);
          if (time === null || Math.abs(point.lat) >= 48) {
            index++;
            continue;
          }
          const offset =
            prayer === "Maghrib"
              ? Number(localStorage.getItem("myqibla-maghrib-adjustment") || 0)
              : noorOffset(prayer);
          const at = new Date(date);
          at.setHours(0, time + offset, 0, 0);
          // Do not schedule a remote city's times in the phone's local zone.
          if (data.meta?.timezone) {
            const parts = new Intl.DateTimeFormat("en-GB", {
              timeZone: data.meta.timezone,
              hour: "2-digit",
              minute: "2-digit",
              hourCycle: "h23",
            }).formatToParts(at);
            if (
              Number(parts.find((p) => p.type === "hour").value) !==
                at.getHours() ||
              Number(parts.find((p) => p.type === "minute").value) !==
                at.getMinutes()
            ) {
              status.textContent =
                "تختلف المنطقة الزمنية للموقع عن هاتفك. راجع الموقع.";
              return;
            }
          }
          const id = 7100 + d * 5 + index++;
          const mode = element("alert" + prayer).value;
          if (at > Date.now())
            times.push({
              at: +at,
              title:
                label +
                " · " +
                at.toLocaleTimeString("ar", {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
            });
          if (mode !== "off" && at > Date.now() + 5000)
            schedule.push({
              id,
              title: "نور القبلة",
              channelId: "noor_" + (mode === "full" ? "short" : mode),
              body: "موعد صلاة " + label + " التقريبي",
              smallIcon: "ic_prayer",
              schedule: { at, allowWhileIdle: true },
            });
        }

        const [hour, min] = (prefs.dailyTime || "09:00").split(":").map(Number);
        const at = new Date(date);
        at.setHours(hour, min, 0, 0);
        const add = (id, body) => {
          if (body && at > Date.now() + 5000)
            schedule.push({
              id,
              title: "نور القبلة",
              body,
              smallIcon: "ic_prayer",
              channelId: "noor_short",
              schedule: { at, allowWhileIdle: true },
            });
        };
        if (prefs.daily) add(7135 + d, window.noorMessage());
        if (prefs.occasion) add(7142 + d, window.noorOccasion(date));
      }
      times.sort((a, b) => a.at - b.at);
      await device.updateWidget({ times });
      if (widgetOnly) {
        status.textContent = "تم تحديث أداة الشاشة الرئيسية. التنبيهات متوقفة";
        return;
      }
      await cancel();
      if (schedule.length)
        await notifications.schedule({ notifications: schedule });
      localStorage.setItem(pref, now.toDateString());
      status.textContent = schedule.length
        ? "تمت جدولة " + schedule.length + " تنبيهات للأسبوع القادم"
        : "لا تنبيهات محددة. اختر نوع التنبيه لكل صلاة.";
      if (Math.abs(point.lat) >= 48) status.textContent += " · مواقيت العروض العليا تقديرية. عُلّقت تنبيهات الصلوات والأداة لحين التحقق المحلي."; 
    } catch {
      status.textContent =
        "تعذّر تحديث التنبيهات. تحقّق من الاتصال والأذونات وأعد المحاولة.";
    } finally {
      on.disabled = off.disabled = false;
      if (pending) {
        pending = false;
        queueMicrotask(update);
      }
    }
  }
  const update = () => setSchedule(true, false, !localStorage.getItem(pref));
  let timer;
  function changed() {
    clearTimeout(timer);
    timer = setTimeout(update, 1000);
  }
  for (const ev of ["noor-location", "noor-settings"])
    window.addEventListener(ev, changed);
  for (const id of ["hijriOffset", "maghribAdjustment"])
    element(id).addEventListener("change", changed);
  element("noorTestNotice").onclick = async () => {
    try {
      if ((await notifications.requestPermissions()).display !== "granted")
        throw Error();
      await notifications.schedule({
        notifications: [
          {
            id: 7099,
            title: "نور القبلة",
            body: "تجربة التنبيه",
            channelId: "noor_short",
            smallIcon: "ic_prayer",
          },
        ],
      });
    } catch {
      element("noorNoticeStatus").textContent = "تحقق من إذن التنبيهات";
    }
  };
  element("noorNoticeStatus").textContent =
    "اضبط خياراتك ثم فعّل جدول أندرويد أسفل الصفحة.";
  on.onclick = () => setSchedule(true, true);
  off.onclick = () => setSchedule(false, true);
  const refresh = () => {
    const last = localStorage.getItem(pref);
    if (last && last !== new Date().toDateString()) setSchedule(true, false);
  };
  status.textContent = localStorage.getItem(pref)
    ? "التنبيهات مفعّلة"
    : "التنبيهات متوقفة";
  if (localStorage.getItem("myqibla-position")) update();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
}
