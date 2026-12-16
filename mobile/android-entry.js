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
    '<h2>تنبيهات الصلاة</h2><p>مواقيت تقديرية لسبعة أيام من موقعك المحفوظ عبر خدمة الأذان. يتجدد الجدول عند فتح التطبيق. قد يؤخّر أندرويد التنبيه لتوفير الطاقة. أعد التحديث عند تغيير المكان أو ضبط المغرب.</p><button id="remindOn">تفعيل أو تحديث</button> <button id="remindOff">إيقاف</button><p role="status" id="remindStatus"></p>';
  element("settingsView").append(box);
  const on = element("remindOn"),
    off = element("remindOff"),
    status = element("remindStatus");
  const pref = "noor-notify";
  async function cancel() {
    const { notifications: pending } = await notifications.getPending();
    const owned = pending
      .filter((n) => n.id >= 7100 && n.id < 7135)
      .map(({ id }) => ({ id }));
    if (owned.length) await notifications.cancel({ notifications: owned });
  }
  async function setSchedule(enabled, manual) {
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
      const permission = manual
        ? await notifications.requestPermissions()
        : await notifications.checkPermissions();
      if (permission.display !== "granted") {
        status.textContent = "اسمح بالتنبيهات من إعدادات أندرويد";
        return;
      }
      status.textContent = "جارٍ تحديث المواقيت…";
      const schedule = [];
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
          if (time === null) throw Error();
          const offset =
            prayer === "Maghrib"
              ? Number(localStorage.getItem("myqibla-maghrib-adjustment") || 0)
              : 0;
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
          if (at > Date.now() + 5000)
            schedule.push({
              id,
              title: "نور القبلة",
              body: "موعد صلاة " + label + " التقريبي",
              smallIcon: "ic_prayer",
              schedule: { at, allowWhileIdle: true },
            });
        }
      }
      await cancel();
      await notifications.schedule({ notifications: schedule });
      localStorage.setItem(pref, now.toDateString());
      status.textContent =
        "تمت جدولة التنبيهات حتى " +
        schedule.at(-1).schedule.at.toLocaleDateString("ar");
    } catch {
      status.textContent =
        "تعذّر تحديث التنبيهات. تحقّق من الاتصال والأذونات وأعد المحاولة.";
    } finally {
      on.disabled = off.disabled = false;
    }
  }
  on.onclick = () => setSchedule(true, true);
  off.onclick = () => setSchedule(false, true);
  const refresh = () => {
    const last = localStorage.getItem(pref);
    if (last && last !== new Date().toDateString()) setSchedule(true, false);
  };
  status.textContent = localStorage.getItem(pref)
    ? "التنبيهات مفعّلة"
    : "التنبيهات متوقفة";
  refresh();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
}
