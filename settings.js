(function () {
  const root = $("personalSettings");
  if (!root) return;
  const home = $("prayerView"),
    parts = [...home.children],
    groups = { hero: [parts[0]], times: parts.slice(1, 3), info: [parts[3]] };
  let p = noorPrefs();
  const media = matchMedia("(prefers-color-scheme: dark)");
  function save() {
    localStorage.setItem("myqibla-personal-v12", JSON.stringify(p));
    apply();
    window.dispatchEvent(new Event("noor-settings"));
  }
  function apply() {
    renderHome();
    const d = document.documentElement.dataset;
    d.noorDark = String(
      p.theme === "dark" || ((p.theme || "auto") === "auto" && media.matches),
    );
    d.noorHero = p.hero || "green";
    d.noorScale = p.scale || "100";
    for (const k of ["resume", "today"]) {
      const e = $(k);
      if (e) e.style.display = p.cards?.[k] === false ? "none" : "";
    }
  }
  for (const [id, k, def] of [
    ["noorTheme", "theme", "auto"],
    ["noorHero", "hero", "green"],
    ["noorScale", "scale", "100"],
  ]) {
    $(id).value = p[k] || def;
    $(id).onchange = () => {
      p[k] = $(id).value;
      save();
    };
  }
  media.addEventListener?.("change", apply);
  $("noorHijri").value = $("hijriOffset").value;
  $("noorHijri").onchange = () => {
    $("hijriOffset").value = $("noorHijri").value;
    $("hijriOffset").dispatchEvent(new Event("change"));
  };
  $("hijriOffset").addEventListener("change", () => {
    $("noorHijri").value = $("hijriOffset").value;
  });
  for (const [k, label] of Object.entries({
    Imsak: "الإمساك",
    Fajr: "الفجر",
    Sunrise: "الشروق",
    Dhuhr: "الظهر",
    Asr: "العصر",
    Maghrib: "المغرب",
    Isha: "العشاء",
  })) {
    const row = document.createElement("div");
    row.className = "settings-line";
    const l = document.createElement("label"),
      check = document.createElement("input");
    check.type = "checkbox";
    check.checked = noorVisible(k);
    l.append(check, " " + label);
    check.onchange = () => {
      p.visible = { ...p.visible, [k]: check.checked };
      save();
      loadPrayers();
    };
    const n = document.createElement("input");
    n.type = "number";
    n.min = -60;
    n.max = 60;
    n.step = 1;
    n.setAttribute("aria-label", "تعديل " + label + " بالدقائق");
    n.value = k === "Maghrib" ? maghribAdjustment : noorOffset(k);
    if (k === "Maghrib") {
      $("maghribAdjustment").addEventListener(
        "change",
        () => (n.value = maghribAdjustment),
      );
    }
    n.onchange = () => {
      const v = Math.max(
        +n.min,
        Math.min(+n.max, Math.round(Number(n.value) || 0)),
      );
      n.value = v;
      if (k === "Maghrib") {
        maghribAdjustment = v;
        localStorage.setItem("myqibla-maghrib-adjustment", String(v));
        $("maghribAdjustment").value = String(v);
        window.dispatchEvent(new Event("noor-settings"));
      } else {
        p.offsets = { ...p.offsets, [k]: v };
        save();
      }
      loadPrayers();
    };
    row.append(l, n);
    $("noorPrayerPrefs").append(row);
  }
  for (const [k, label] of [
    ["resume", "متابعة القراءة"],
    ["today", "بطاقات اليوم"],
  ]) {
    const l = document.createElement("label");
    l.className = "settings-line";
    const n = document.createElement("input");
    n.type = "checkbox";
    n.checked = p.cards?.[k] !== false;
    n.onchange = () => {
      p.cards = { ...p.cards, [k]: n.checked };
      save();
    };
    l.append(label, n);
    $("noorCards").append(l);
  }
  $("noorTestNotice").onclick = async () => {
    const s = $("noorNoticeStatus");
    try {
      if (!("Notification" in window)) throw Error();
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        s.textContent = "لم يتم منح إذن التنبيهات";
        return;
      }
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg)
        await reg.showNotification("نور القبلة", { body: "تجربة التنبيه" });
      else new Notification("نور القبلة", { body: "تجربة التنبيه" });
      s.textContent = "تم طلب عرض التنبيه";
    } catch (e) {
      s.textContent = "التنبيه غير متاح في هذه البيئة";
    }
  };
  const dailyBox = document.createElement("section");
  dailyBox.className = "panel";
  dailyBox.dir = "rtl";
  dailyBox.innerHTML =
    '<h2>التذكير اليومي</h2><label><input type="checkbox" id="noorDaily"> تفعيل التذكير أثناء فتح التطبيق</label><div class="settings-line"><label for="noorDailyTime">وقت التذكير</label><input type="time" id="noorDailyTime"></div><div class="settings-line"><label for="noorDailyContent">المحتوى</label><select id="noorDailyContent"><option value="verse">آية قرآنية</option><option value="salawat">الصلاة على محمد وآل محمد</option></select></div><p class="muted">يعمل هذا التذكير عند فتح التطبيق فقط، وليس في الخلفية أو على شاشة القفل.</p>';
  root.after(dailyBox);
  $("noorDaily").checked = !!p.daily;
  $("noorDailyTime").value = p.dailyTime || "09:00";
  $("noorDailyContent").value = p.dailyContent || "verse";
  for (const [id, k] of [
    ["noorDaily", "daily"],
    ["noorDailyTime", "dailyTime"],
    ["noorDailyContent", "dailyContent"],
  ])
    $(id).onchange = () => {
      p[k] = k === "daily" ? $(id).checked : $(id).value;
      if (k === "dailyTime" && !p[k]) p[k] = $(id).value = "09:00";
      save();
      dailyCheck();
    };
  function dailyCheck() {
    if (!p.daily || document.hidden) return;
    const now = new Date(),
      date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-"),
      time =
        String(now.getHours()).padStart(2, "0") +
        ":" +
        String(now.getMinutes()).padStart(2, "0");
    if (
      time < (p.dailyTime || "09:00") ||
      localStorage.getItem("noor-daily-shown") === date
    )
      return;
    const box = document.createElement("aside");
    box.className = "panel";
    box.dir = "rtl";
    box.setAttribute("role", "status");
    const msg = document.createElement("p");
    msg.textContent = window.noorMessage();
    const close = document.createElement("button");
    close.textContent = "إغلاق";
    close.onclick = () => box.remove();
    box.append(msg, close);
    document.querySelector("main").prepend(box);
    localStorage.setItem("noor-daily-shown", date);
  }
  const orderBox = document.createElement("div");
  orderBox.id = "homeOrder";
  root.append(orderBox);
  // Display-only comparison. Unauthenticated files never set alarms or ritual boundaries.
  const comparison=document.createElement("details");
  comparison.innerHTML = `<summary>مقارنة جدول محلي</summary>
    <p>اختر جدول JSON من جهة محلية تثق بها. المقارنة على هذا الجهاز فقط، لا نتحقق من الجهة ولا نغير الحساب أو التنبيهات. أوقات الملف قبل أي تعديل.</p>
    <label>ملف المواقيت <input type="file" accept=".json" /></label>
    <output aria-live="polite"></output>
    <a href="https://www.sistani.org/arabic/book/23720/4623/" rel="noopener noreferrer" target="_blank">منهاج الصالحين · المواقيت</a>`;
  root.append(comparison);
  const output=comparison.querySelector("output");
  window.addEventListener("noor-location",()=>output.replaceChildren());
  comparison.querySelector("input").onchange=async e=>{
    const file=e.target.files[0];
    e.target.value="";
    output.replaceChildren();
    if(!file)return;
    try{
      if(file.size>150000)throw Error();
      const {source,zone,lat,lon,days}=JSON.parse(await file.text());
      const date=new Date().toLocaleDateString("sv-SE");
      if(!position || lat!==position.lat || lon!==position.lon ||
        zone!==Intl.DateTimeFormat().resolvedOptions().timeZone ||
        typeof source!=="string" || !source.trim() || source.length>120 ||
        !days?.[date])throw Error();
      const rows=["Fajr","Sunrise","Dhuhr","Asr","Sunset","Maghrib","Isha"].map(k=>{
        const value=days[date][k];
        if(typeof value!=="string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value))throw Error();
        return (prayerNames.ar[k]||"الغروب")+" "+value;
      });
      output.textContent=[source,date,zone,...rows].join(" · ");
    }catch{output.textContent="تعذّر التحقق من الملف أو الموقع أو المنطقة الزمنية أو تاريخ اليوم."}
  };
  function renderHome() {
    const labels = {
      hero: "الصلاة التالية",
      times: "جدول المواقيت",
      info: "التاريخ والحساب",
    };
    const order = p.order || Object.keys(groups);
    orderBox.innerHTML = "<h3>ترتيب الرئيسية</h3>";
    order.forEach((key, i) => {
      for (const e of groups[key]) {
        home.append(e);
        e.hidden = p.cards?.[key] === false;
      }
      const row = document.createElement("div");
      row.className = "settings-line";
      const label = document.createElement("label"),
        c = document.createElement("input");
      c.type = "checkbox";
      c.checked = p.cards?.[key] !== false;
      c.onchange = () => {
        p.cards = { ...p.cards, [key]: c.checked };
        save();
      };
      label.append(c, labels[key]);
      row.append(label);
      for (const delta of [-1, 1]) {
        const b = document.createElement("button");
        b.textContent = delta === 1 ? "↓" : "↑";
        b.disabled = !order[i + delta];
        b.setAttribute(
          "aria-label",
          labels[key] + (delta === 1 ? " للأسفل" : " للأعلى"),
        );
        b.onclick = () => {
          p.order = [...order];
          p.order.splice(i, 1);
          p.order.splice(i + delta, 0, key);
          save();
        };
        row.append(b);
      }
      orderBox.append(row);
    });
  }
  const audio = $("noorAudioPlayer"),
    slot = new URL("./personal-adhan", location.href).href;
  let url;
  function preview(blob) {
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    audio.src = url;
    audio.hidden = false;
  }
  const remove = document.createElement("button");
  remove.textContent = "حذف الأذان الشخصي";
  audio.after(remove);
  async function recordings() {
    return caches.open("noor-personal-audio-v1");
  }
  recordings()
    .then((c) => c.match(slot))
    .then(async (r) => {
      if (r && !url) preview(await r.blob());
    })
    .catch(() => {});
  $("noorAudio").onchange = async () => {
    const f = $("noorAudio").files[0];
    if (!f) return;
    try {
      if (!f.type.startsWith("audio/") || f.size > 30 * 1024 * 1024)
        throw Error();
      await (
        await recordings()
      ).put(slot, new Response(f, { headers: { "Content-Type": f.type } }));
      preview(f);
      $("noorNoticeStatus").textContent = "حُفظ الأذان على هذا الجهاز";
    } catch {
      $("noorNoticeStatus").textContent =
        "تعذّر الحفظ. اختر ملفاً صوتياً حتى ٣٠ ميغابايت وتحقق من المساحة.";
    }
  };
  remove.onclick = async () => {
    await (await recordings()).delete(slot);
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    audio.hidden = true;
    URL.revokeObjectURL(url);
    url = null;
    $("noorAudio").value = "";
  };
  const modes = {
    off: "إيقاف",
    short: "تنبيه قصير",
    silent: "صامت",
    vibrate: "اهتزاز",
    full: "أذان شخصي أثناء الفتح",
  };
  const panel = $("noorTestNotice").parentElement;
  for (const k of ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"]) {
    const row = document.createElement("label");
    row.className = "settings-line";
    const sel = document.createElement("select");
    sel.id = "alert" + k;
    for (const [value, title] of Object.entries(modes))
      sel.add(new Option(title, value));
    sel.value =
      p.alerts?.[k] || (localStorage.getItem("noor-notify") ? "short" : "off");
    sel.onchange = () => {
      p.alerts = { ...p.alerts, [k]: sel.value };
      save();
    };
    row.append(prayerNames.ar[k], sel);
    panel.insertBefore(row, $("noorTestNotice"));
  }
  $("noorDailyContent").add(new Option("نص شخصي", "custom"));
  $("noorDailyContent").value = p.dailyContent || "verse";
  dailyBox.insertAdjacentHTML(
    "beforeend",
    '<input id="personalMessage" maxlength="160" placeholder="نص التذكير الشخصي" aria-label="نص التذكير الشخصي"><label class="settings-line"><input type="checkbox" id="occasionReminder">تذكير بالمناسبات حسب التاريخ الهجري المعدّل في الوقت المحدد أعلاه</label>',
  );
  $("personalMessage").value = p.message || "";
  $("personalMessage").onchange = (e) => {
    p.message = e.target.value;
    save();
  };
  $("occasionReminder").checked = !!p.occasion;
  $("occasionReminder").onchange = (e) => {
    p.occasion = e.target.checked;
    save();
  };
  window.noorOccasion = (date) => {
    const h = v9Hijri(date);
    return v9Occasions
      .filter(([key]) => key === h.month + "-" + h.day)
      .map((x) => x[1])
      .join("، ");
  };
  window.noorMessage = () =>
    p.dailyContent === "custom"
      ? p.message || "تذكير يومي"
      : p.dailyContent === "salawat"
        ? "اللهم صل على محمد وآل محمد"
        : "رَبِّ زِدْنِي عِلْمًا — طه: ١١٤ (مقطع من الآية)";
  let scheduled = [],
    loaded = new Date().toDateString();
  window.noorTimeFailure = () => {
    if (dayShift) return;
    scheduled = [];
    if (!navigator.onLine) return;
    window.amaalClock = null;
    window.dispatchEvent(new Event("amaal-times"));
  };
  window.noorTimes = async (day, url, data, request) => {
    const box = $("nightEstimate"),
      zone = data.meta?.timezone,
      local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const high = Math.abs(position.lat) >= 48;
    const warning = high
      ? "تنبيه للعروض العليا: قد تُعدّل أوقات الفجر والمغرب والعشاء بنسبة من الليل فتختلف عن العلامات المحلية. راجع الجهة الشرعية المحلية. أوقفنا العدّ التنازلي وتنبيهات الصلاة داخل الصفحة احتياطاً. "
      : "";
    $("latitudeNotice").textContent=warning;
    $("latitudeNotice").hidden=!high;
    box.textContent = warning + "المواقيت حسابات فلكية تقريبية وليست فتوى. الإمساك تنبيه تقديري، تحقّق من الفجر محلياً.";
    const adjusted = (timings) =>
      Object.fromEntries(
        ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"].map((key) => {
          const raw = clockValue(timings[key]);
          return [
            key,
            raw === null
              ? null
              : raw + (key === "Maghrib" ? maghribAdjustment : noorOffset(key)),
          ];
        }),
      );
    function publish(clock) {
      window.amaalClock = clock;
      window.dispatchEvent(new Event("amaal-times"));
    }
    if (zone && zone !== local) {
      if (!dayShift) publish(null);
      box.textContent +=
        " تختلف منطقة الموقع عن الجهاز. تحقّق من الساعة المحلية.";
      scheduled = [];
      return;
    }
    if (!dayShift) {
      publish({
        date: day.toLocaleDateString("sv-SE"),
        zone: local,
        uncertain: high,
        times: adjusted(data.timings),
      });
      loaded = day.toDateString();
      scheduled = high ? [] : displayedPrayers
        .filter(
          (x) => $("alert" + x.key) && clockValue(data.timings[x.key]) !== null,
        )
        .map(({ key }) => {
          const at = new Date(day);
          at.setHours(
            0,
            clockValue(data.timings[key]) +
              (key === "Maghrib" ? maghribAdjustment : noorOffset(key)),
            0,
            0,
          );
          return { at, key };
        });
    }
    const sunset = clockValue(data.timings.Sunset);

    const next = new Date(day);
    next.setDate(day.getDate() + 1);
    try {
      const stamp = [next.getDate(), next.getMonth() + 1, next.getFullYear()]
        .map((n) => String(n).padStart(2, "0"))
        .join("-");
      const json = await (
        await fetch(url.replace(/timings\/[^?]+/, "timings/" + stamp))
      ).json();
      const dawn = clockValue(json.data.timings.Fajr);
      if (
        request !== prayerRequest ||
        json.code !== 200 ||
        dawn === null ||
        dawn >= 720 ||
        (json.data.meta?.timezone && json.data.meta.timezone!==local)
      )
        return;
      if (
        !dayShift &&
        window.amaalClock &&
        (!json.data.meta?.timezone || json.data.meta.timezone === local)
      )
        publish({
          ...window.amaalClock,
          next: {
            date: next.toLocaleDateString("sv-SE"),
            times: adjusted(json.data.timings),
          },
        });
      nextPrayer();
      if (high || sunset===null || sunset<720) return;
      const start = new Date(day);
      start.setHours(0, sunset, 0, 0);
      next.setHours(0, dawn, 0, 0);
      box.textContent +=
        " منتصف الليل التقريبي بين الغروب وفجر الغد قبل التعديلات: " +
        new Date((+start + +next) / 2).toLocaleTimeString("ar", {
          hour: "2-digit",
          minute: "2-digit",
        });
    } catch {}
  };
  function alerts() {
    if (document.hidden) return;
    const now = new Date();
    if (loaded !== now.toDateString()) {
      loaded = now.toDateString();
      scheduled = [];
      if (!dayShift) loadPrayers();
    }
    const native = !!window.Capacitor?.isNativePlatform?.();
    function send(key, text, mode) {
      const stamp = now.toDateString();
      if (localStorage.getItem("notice-" + key) === stamp) return;
      localStorage.setItem("notice-" + key, stamp);
      $("noorNoticeStatus").textContent = text;
      if (mode === "full" && url)
        audio.play().catch(() => {
          $("noorNoticeStatus").textContent =
            "اضغط على مشغل الأذان للسماح بالتشغيل";
        });
      if (native) return;
      if (mode === "vibrate") navigator.vibrate?.([300, 200, 300]);
      const banner = document.createElement("button");
      banner.className = "noor-banner";
      banner.textContent = text + " ×";
      banner.onclick = () => banner.remove();
      document.body.append(banner);
      setTimeout(() => banner.remove(), 20000);
      if (window.Notification?.permission === "granted")
        navigator.serviceWorker
          ?.getRegistration()
          .then((r) =>
            r?.showNotification("نور القبلة", {
              body: text,
              silent: mode !== "short",
            }),
          )
          .catch(() => {});
    }
    for (const { key, at } of scheduled) {
      const mode = $("alert" + key).value;
      if (mode !== "off" && now - at >= 0 && now - at < 60000)
        send(key, "موعد صلاة " + prayerNames.ar[key] + " التقريبي", mode);
    }
    if (
      p.occasion &&
      now.toTimeString().slice(0, 5) >= (p.dailyTime || "09:00") &&
      window.noorOccasion(now)
    )
      send("occasion", window.noorOccasion(now), "short");
  }
  setInterval(alerts, 15000);
  document.addEventListener("visibilitychange", alerts);
  setInterval(dailyCheck, 30000);
  document.addEventListener("visibilitychange", dailyCheck);
  dailyCheck();
  alerts();
  $("noorShare").onclick = async () => {
    const url = "https://joyful-mermaid-7e4910.netlify.app";
    try {
      if (navigator.share) await navigator.share({ title: "نور القبلة", url });
      else await navigator.clipboard.writeText(url);
    } catch (e) {}
  };
  apply();
})();
