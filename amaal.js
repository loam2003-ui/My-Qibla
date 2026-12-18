import { button, el, get, put, day, normalize } from "./ui.js";
import { months, events } from "./data/events.js";
const date = (s) => new Date(s + "T12:00:00"),
  shift = (s, n) => {
    const d = date(s);
    d.setDate(d.getDate() + n);
    return d.toLocaleDateString("sv-SE");
  };
const node = (tag, value) => {
  const e = document.createElement(tag);
  e.textContent = value;
  return e;
};
const key = (d) => d.month + "-" + d.day;
const link = (label, href) => {
  const e = node("a", label);
  e.href = href;
  e.target = "_blank";
  e.rel = "noopener noreferrer";
  return e;
};
const after = "https://www.sistani.org/arabic/book/23720/4655/";
const fasting = "https://www.sistani.org/arabic/book/23720/4709/";
const friday = "https://fa.wikisource.org/w/index.php?oldid=142936";
const outside = {
  ahad: "dua-ahad",
  yasin: "ziyarat-aal-e-yasin",
  nudba: "dua-nudbah",
  sabah: "mobile/dua-sabah",
};
const labels = {
  dua: "دعاء اليوم",
  fatima: "تسبيح الزهراء (ع)",
  fatiha: "سورة الفاتحة",
  ikhlas: "سورة الإخلاص",
  kursi: "آية الكرسي · ٢٥٥",
  salawat: "الصلاة على محمد وآل محمد",
  four: "التسبيحات الأربع",
  istighfar: "الاستغفار",
  resume: "متابعة القرآن",
  ashura: "زيارة عاشوراء · مقطع",
  qada: "سجل القضاء",
  listen: "الاستماع إلى الفاتحة",
  kumayl: "دعاء كميل",
  personal: "عمل شخصي",
  ahad: "دعاء العهد · خارجي",
  yasin: "زيارة آل ياسين · خارجي",
  sabah: "دعاء الصباح · خارجي",
  nudba: "دعاء الندبة · خارجي",
  tawassul: "دعاء التوسل",
  jamia: "الجامعة الكبيرة · المتن",
  moon: "الصحيفة · رؤية الهلال",
  ramadan: "الصحيفة · دخول رمضان",
  farewell: "الصحيفة · وداع رمضان",
  arafa: "الصحيفة · يوم عرفة",
  adha: "الصحيفة · الأضحى والجمعة",
};
const target = (id) => (id === "fatima" ? 100 : id === "ikhlas" ? 3 : 1);
const counters = ["fatima", "four", "istighfar", "salawat"];
export function amaal({ section, find, open, tool, audio, book }) {
  const state = get("amaal14", {
    plans: Object.keys(labels)
      .slice(0, 9)
      .map((id) => ({
        id,
        type: id,
        title: labels[id],
        goal: target(id),
        week: -1,
      })),
    days: {},
    events: [],
    starts: [],
    home: true,
  });
  const save = () => put("amaal14", state);
  let today = day(),
    selected = today,
    active = null;
  const h = (s) => v9Hijri(date(s));
  window.localMonth = (d) => {
    const iso = d.toLocaleDateString("sv-SE");
    for (const r of [...state.starts].sort((a, b) =>
      b.start.localeCompare(a.start),
    )) {
      if (iso < r.start) continue;
      const n = (Date.parse(iso) - Date.parse(r.start)) / 86400000;
      if (n < r.length)
        return { month: r.month, year: r.year, day: n + 1, local: true };
      break;
    }
  };
  const format = (r) =>
    r.day +
    " " +
    months[r.month - 1] +
    " " +
    r.year +
    " · " +
    (r.local ? "بداية محلية أدخلتها" : "تقديري");
  const dated = (s) => events.filter((e) => e.key === key(h(s)));
  v9Occasions.splice(
    0,
    v9Occasions.length,
    ...events.map((e) => [e.key, e.title]),
  );
  const panel = node("section", "");
  panel.id = "amaal";
  panel.hidden = true;
  panel.dir = "rtl";
  el("extras").after(panel);
  panel.innerHTML = `<div class="a14hero"><div><h2>الأعمال اليومية</h2><div id="a14date"></div><small id="a14h"></small></div><strong id="ring14"></strong></div>
 <p>تنظيم شخصي فقط. النسبة لا تقيس الإيمان أو الثواب. الأهداف اختيارية وليست أحكاماً شرعية.</p>
 <div class="a14line"><label>السجل <input type="date" id="a14day"></label><button id="a14now">اليوم</button></div>
 <p id="a14history"></p><div id="a14suggest"></div><div id="a14list"></div>
 <details id="add14"><summary>إضافة عمل أو تعديل الجدول</summary>
 <form id="plan14"><select id="type14" aria-label="العمل"></select><input id="title14" maxlength="80" placeholder="اسم اختياري"><label>الهدف <input id="goal14" type="number" min="1" max="9999" value="1" required></label><select id="week14" aria-label="التكرار"></select><label>تذكير أثناء فتح التطبيق <input type="time" id="time14"></label><button>حفظ</button></form><div id="hidden14"></div></details>
 <details><summary>المصادر وحدود التغطية</summary><p>التسبيح والفاتحة وآية الكرسي من التعقيب. قراءة الإخلاص ثلاثاً هدف شخصي. اتبع نصّ النسخة المختارة فقط، والأقواس المربعة قد تعرض اختلافاً. لا يتوفر بعد نص محقّق هنا لدعاء العهد أو زيارة آل ياسين.</p></details>`;
  panel.lastElementChild.append(link("التعقيب · منهاج الصالحين", after));
  const post = node("details", "");
  post.append(
    node("summary", "التعقيب بعد الصبح والظهر والعصر والمغرب والعشاء"),
    node(
      "p",
      "من التعقيب العام بعد الصلاة. لا ندّعي أن هذه نصوص خاصة بكل فريضة.",
    ),
  );
  for (const k of ["fatima", "fatiha", "kursi"])
    post.append(
      button(labels[k], () => {
        const p = visible(today).find((x) => x.type === k);
        if (p && p.count < p.goal) start(p);
        else if (k === "fatima") {
          el("navCounter").click();
          el("sTab").click();
          document.querySelector('[data-dhikr="fatima"]').click();
        } else {
          el("searchTab").click();
          open(find(k === "kursi" ? "2:255" : "1:1"));
        }
      }),
    );
  post.append(link("منهاج الصالحين · التعقيب", after));
  panel.append(post);
  const bar = node("aside", "");
  bar.id = "return14";
  bar.hidden = true;
  bar.dir = "rtl";
  document.body.append(bar);
  const launch = section("daily14", "الأعمال اليومية", () => {
    stop();
    panel.hidden = false;
    render();
  });
  const shortcut = button("الأعمال اليومية", () => go());
  shortcut.id = "a14shortcut";
  el("dashboard").prepend(shortcut);
  const home = button("", () => go());
  home.id = "a14home";
  el("prayerView").append(home);
  const check = node("input", "");
  check.type = "checkbox";
  check.checked = state.home;
  check.onchange = () => {
    state.home = check.checked;
    save();
    render();
  };
  const label = node("label", " بطاقة الأعمال على الرئيسية");
  label.prepend(check);
  el("personalSettings").append(label);
  const go = () => {
    showView("worshipView");
    launch.click();
  };
  const matches = (p, s) =>
    !p.hidden &&
    (!p.on || p.on === s) &&
    (p.week === -1 || p.week === date(s).getDay());
  function list(s) {
    if (!state.days[s]) {
      state.days[s] = state.plans
        .filter((p) => matches(p, s))
        .map((p) => ({ ...p, count: 0 }));
      save();
    }
    return state.days[s];
  }
  const visible = (s) => list(s).filter((p) => !p.hidden);
  const stats = (rows) => [
    rows.filter((x) => x.count >= x.goal).length,
    rows.length,
  ];
  const isCounter = (p) => counters.includes(p.type);
  function adjust(p, n) {
    p.count = Math.max(0, Math.min(p.goal, n));
    save();
    render();
  }
  let editing;
  const type = el("type14"),
    week = el("week14"),
    goal = el("goal14");
  for (const [id, name] of Object.entries(labels))
    type.add(new Option(name, id));
  for (const [i, t] of [
    "كل يوم",
    "الأحد",
    "الإثنين",
    "الثلاثاء",
    "الأربعاء",
    "الخميس",
    "الجمعة",
    "السبت",
  ].entries())
    week.add(new Option(t, i - 1));
  type.onchange = () => {
    goal.value = target(type.value);
    goal.disabled = type.value === "fatima";
  };
  type.value = "personal";
  function add(p) {
    const old = state.plans.find((x) => x.id === p.id);
    if (old) Object.assign(old, p, { hidden: false });
    else state.plans.push(p);
    const arr = list(today),
      existing = arr.find((x) => x.id === p.id);
    if (existing) {
      Object.assign(existing, p, { hidden: !matches(p, today) });
      existing.count = Math.min(p.goal, existing.count);
    } else if (matches(p, today)) arr.push({ ...p, count: 0 });
    selected = today;
    save();
    go();
  }
  el("plan14").onsubmit = (e) => {
    e.preventDefault();
    const k = type.value,
      name = el("title14").value.trim();
    add({
      id: k === "personal" ? editing || crypto.randomUUID() : k,
      title: name || labels[k],
      type: k,
      goal: k === "fatima" ? 100 : +goal.value,
      week: +week.value,
      time: el("time14").value,
    });
    editing = null;
    el("add14").open = false;
    el("title14").value = "";
  };
  function reorder(a, b) {
    for (const arr of [state.plans, list(today)]) {
      const i = arr.findIndex((x) => x.id === a.id),
        j = arr.findIndex((x) => x.id === b.id);
      if (i >= 0 && j >= 0) [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    save();
    render();
  }
  function stop() {
    if (active && isCounter(active.p)) dhikrRender();
    active = null;
    bar.hidden = true;
    bar.replaceChildren();
  }
  function toolbar() {
    if (!active) return;
    const { p } = active;
    bar.hidden = false;
    bar.replaceChildren(node("span", p.title + " · " + p.count + "/" + p.goal));
    if (!isCounter(p))
      bar.append(
        button(
          p.type === "listen"
            ? "أتممت الاستماع"
            : p.type === "qada"
              ? "تمت المراجعة"
              : "أتممت القراءة",
          () => {
            if (active?.p !== p) return;
            adjust(p, p.count + 1);
            if (p.count === p.goal) go();
            else toolbar();
          },
        ),
      );
    bar.append(button("عودة للأعمال", go));
  }
  function counter() {
    const p = active.p,
      n = p.count;
    el("dhikrCounterArea").classList.remove("hidden");
    el("dhikrDaily").classList.add("hidden");
    const stage = n < 34 ? 0 : n < 67 ? 1 : 2;
    el("dhikrPhrase").textContent =
      p.type === "fatima"
        ? dhikrPhases[stage].phrase
        : p.type === "four"
          ? prayerPhrase
          : p.type === "salawat"
            ? find("salawat")[3]
            : "أستغفر الله";
    el("dhikrCount").textContent = n;
    el("dhikrProgress").textContent =
      (p.type === "fatima"
        ? "المرحلة " +
          (stage + 1) +
          " · " +
          (n - [0, 34, 67][stage]) +
          "/" +
          dhikrPhases[stage].target +
          " · "
        : "") +
      "المتبقي " +
      (p.goal - n);
    toolbar();
  }
  for (const id of ["dhikrTap", "dhikrUndo", "dhikrReset"])
    el(id).addEventListener(
      "click",
      (e) => {
        if (!active || !isCounter(active.p)) return;
        e.stopImmediatePropagation();
        const p = active.p;
        if (day() !== active.date) {
          roll();
          return;
        }
        if (id === "dhikrReset" && !confirm("تصفير هذا العمل فقط؟")) return;
        adjust(
          p,
          id === "dhikrReset" ? 0 : p.count + (id === "dhikrTap" ? 1 : -1),
        );
        if (vibration && id === "dhikrTap") navigator.vibrate?.(25);
        if (p.count === p.goal) go();
        else counter();
      },
      true,
    );
  el("dhikrVibration").addEventListener("click", () => {
    if (active && isCounter(active.p)) counter();
  });
  document.addEventListener(
    "click",
    (e) => {
      if (
        active &&
        e.target.closest(
          ".nav button,#settingsButton,[data-dhikr],#rTab,#sections button,#closeBook",
        )
      )
        stop();
    },
    true,
  );
  const sahifa = { moon: 43, ramadan: 44, farewell: 45, arafa: 47, adha: 48 };
  function start(p) {
    if (today !== day()) {
      roll();
      return;
    }

    if (p.type === "personal") {
      adjust(p, p.count + 1);
      return;
    }
    stop();
    if (isCounter(p)) {
      el("navCounter").click();
      el("sTab").click();
      active = { p, date: today };
      counter();
      el("dhikrTap").scrollIntoView({ block: "center" });
      return;
    }
    const route = {
      dua: "weekday-" + date(today).getDay(),
      fatiha: "1:1",
      ikhlas: "112:1",
      kursi: "2:255",
      ashura: "ashura-selection",
      resume: localStorage.getItem("mq-quran-last") || "1:1",
    };
    if (Object.prototype.hasOwnProperty.call(outside, p.type)) {
      const url = "https://www.duas.org/" + outside[p.type] + ".html";
      window.open(url, "_blank", "noopener,noreferrer");
      bar.hidden = false;
    } else if (Object.prototype.hasOwnProperty.call(sahifa, p.type))
      book("sahifa54", sahifa[p.type] - 1);
    else if (p.type === "qada") tool(4);
    else if (p.type === "listen")
      audio.play(audio.find("الفاتحة").find((t) => t.id === "1"));
    else if (p.type === "kumayl") book("kumayl");
    else {
      const x = find(route[p.type] || p.type);
      if (!x) return;
      el("searchTab").click();
      open(x);
    }
    active = { p, date: today };
    toolbar();
  }
  function suggest(box, k, title, on) {
    if (!labels[k] && !find(k)) return;
    const id = "special-" + k + "-" + on;
    const exists = list(on).some(
      (x) => !x.hidden && (x.type === k || x.id === id),
    );
    box.append(
      button((exists ? "✓ " : "+ ") + title, () => {
        if (!exists) add({ type: k, id, title, goal: 1, week: -1, on });
      }),
    );
  }
  function render() {
    const rows = visible(selected),
      [done, total] = stats(rows),
      pct = total ? Math.round((100 * done) / total) : 0;
    home.hidden = !state.home;
    const now = visible(today),
      sum = stats(now).join("/");
    home.textContent = shortcut.textContent = "الأعمال اليومية · " + sum;
    el("a14day").value = selected;
    el("a14day").max = today;
    el("a14date").textContent = date(selected).toLocaleDateString("ar", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    el("a14h").textContent = format(h(selected));
    el("ring14").textContent = pct + "%";
    el("ring14").style.setProperty("--pct", pct + "%");
    const history = Object.entries(state.days).filter(([s]) => s <= selected);
    const range = (since) =>
      stats(
        history
          .filter(([s]) => s >= since)
          .flatMap(([, a]) => a.filter((x) => !x.hidden)),
      ).join("/");
    el("a14history").textContent =
      "مكتمل " +
      done +
      " · متبقٍ " +
      (total - done) +
      " · آخر ٧ أيام " +
      range(shift(selected, -6)) +
      " · الشهر " +
      range(selected.slice(0, 8) + "01");
    const box = el("a14suggest");
    box.replaceChildren();
    if (selected === today) {
      const weekday = date(today).getDay(),
        m = h(today).month;
      box.append(
        button("دليل " + months[m - 1], () => {
          tool(0);
          el("monthGuide").value = m;
          el("monthGuide").onchange();
        }),
      );
      const num = h(today).day;
      if (num === 1) suggest(box, "moon", labels.moon, today);
      if (m === 9 && num === 1) suggest(box, "ramadan", labels.ramadan, today);
      if (m === 9 && num >= 29)
        suggest(box, "farewell", labels.farewell, today);
      if (m === 12 && num === 9) suggest(box, "arafa", labels.arafa, today);
      if ((m === 12 && num === 10) || weekday === 5)
        suggest(box, "adha", labels.adha, today);
      if ([1, 2].includes(m))
        suggest(box, "ashura", "قراءة شخصية · مقطع عاشوراء", today);
      if (m === 9)
        box.append(
          node("p", "ليالي القدر المحتملة: مساء ما قبل ١٩ و٢١ و٢٣ رمضان."),
        );
      const visit = [31, 52, 67, 75, 83, 91, 22][weekday];
      suggest(box, "visit-" + visit, find("visit-" + visit)[1], today);
      if (weekday === 4 || weekday === 5) {
        if (weekday === 4)
          suggest(box, "kumayl", "دعاء كميل · مساء الخميس بعد الغروب", today);
        if (weekday === 5)
          box.append(node("small", "ليلة الجمعة تبدأ مساء الخميس."));
        box.append(link("مصدر ليلة الجمعة", friday));
      }
      if (m === 7 || m === 8 || weekday === 4 || weekday === 5)
        box.append(link("شروط الصوم المستحب واستثناء العيدين", fasting));
      for (const r of [
        ...dated(today),
        ...dated(shift(today, 1)).filter((x) => x.category === "ليلة"),
      ])
        box.append(eventButton(r));
    }
    const area = el("a14list");
    area.replaceChildren();
    rows.forEach((p, i) => {
      const card = node("div", "");
      card.className = "task14";
      card.dataset.id = p.id;
      const done = p.count === p.goal;
      const run = button((done ? "✓ " : "") + p.title, () => start(p));
      run.disabled = done || selected !== today;
      const edit = node("details", "");
      edit.append(node("summary", "تعديل"));
      edit.append(
        button("تصحيح العدد", () => {
          const n = prompt("العدد المنجز", p.count);
          if (n !== null && Number.isInteger(+n)) adjust(p, +n);
        }),
      );
      if (selected === today) {
        if (!p.on)
          edit.append(
            button("تعديل الجدول والهدف", () => {
              editing = p.type === "personal" ? p.id : null;
              type.value = p.type;
              type.onchange();
              goal.value = p.goal;
              week.value = p.week;
              el("title14").value = p.title;
              el("time14").value = p.time || "";
              el("add14").open = true;
              el("add14").scrollIntoView({ block: "center" });
            }),
          );
        for (const d of [-1, 1])
          if (rows[i + d])
            edit.append(
              button(d < 0 ? "رفع" : "خفض", () => reorder(p, rows[i + d])),
            );
        edit.append(
          button("إخفاء", () => {
            p.hidden = true;
            const plan = state.plans.find((x) => x.id === p.id);
            if (plan) plan.hidden = true;
            save();
            render();
          }),
        );
      }
      card.append(run, node("small", p.count + " / " + p.goal));
      if (p.count) card.append(button("تراجع", () => adjust(p, p.count - 1)));
      card.append(edit);
      area.append(card);
    });
    const hidden = el("hidden14");
    hidden.replaceChildren();
    for (const p of state.plans.filter((x) => x.hidden && !x.on))
      hidden.append(
        button("إظهار " + p.title, () => add({ ...p, hidden: false })),
      );
  }
  el("a14day").onchange = (e) => {
    if (e.target.value && e.target.value <= today) {
      selected = e.target.value;
      render();
    }
  };
  el("a14now").onclick = () => {
    selected = today;
    render();
  };
  const calendar = node("section", "");
  calendar.id = "almanac";
  calendar.dir = "rtl";
  calendar.className = "panel";
  el("calendarView").append(calendar);
  calendar.innerHTML = `<h2>دليل السنة الهجرية</h2><p id="localToday"></p><p>التواريخ تقديرية ما لم تُدخِل بداية محلية. الليلة تبدأ من مساء اليوم السابق. راعِ الغروب وثبوت الهلال في بلدك.</p>
 <details><summary>تثبيت بداية شهر محلياً</summary><form id="local14">
 <input type="date" id="start14" aria-label="أول يوم ميلادي" required>
 <input type="number" aria-label="السنة الهجرية" id="year14" min="1300" max="1600" required>
 <select id="month14" aria-label="الشهر"></select><select id="length14" aria-label="عدد الأيام"><option>29</option><option>30</option></select><button>تثبيت</button></form><div id="starts14"></div></details>
 <details><summary>مناسبة شخصية</summary><form id="personal14"><input id="eventTitle" maxlength="100" required placeholder="المناسبة"><input type="date" required id="eventDay" aria-label="تاريخ المناسبة"><button>إضافة</button></form><div id="mine14"></div></details>
 <details><summary>تذكير المناسبات أثناء فتح التطبيق</summary><select id="before14" aria-label="موعد التذكير"><option value="-1">إيقاف</option><option value="0">يوم المناسبة</option><option value="1">قبل يوم</option><option value="2">قبل يومين</option></select><input type="time" id="alarm14" aria-label="ساعة التذكير"></details>
 <h3>القادمة</h3><div id="next14"></div><h3>جميع الأشهر</h3><input id="lookup14" type="search" placeholder="بحث في المناسبات"><select id="category14" aria-label="فئة المناسبة"><option>الكل</option></select><div id="yearList"></div>`;
  months.forEach((m, i) => el("month14").add(new Option(m, i + 1)));
  el("month14").value = h(today).month;
  el("year14").value = h(today).year;
  el("start14").value = el("eventDay").value = today;
  for (const c of new Set(events.map((r) => r.category)))
    el("category14").add(new Option(c));
  function eventButton(r, prefix = "") {
    const b = button(prefix + r.title, () => detail(r));
    b.dataset.event = r.id;
    return b;
  }
  function detail(r) {
    showView("worshipView");
    el("toolsTab").click();
    el("extras").hidden = true;
    const box = el("occasion");
    box.hidden = false;
    box.replaceChildren(
      node("h2", r.title),
      node("p", r.key + " · " + r.status),
      node("p", r.description),
      link("تقويم المصدر · " + r.reference, r.source),
    );
    if (r.alternatives.length)
      box.append(
        node(
          "p",
          "تواريخ أخرى في المصدر نفسه (الشهر ثم اليوم): " +
            r.alternatives.join("، "),
        ),
      );
    if (r.fast)
      box.append(
        node("p", "يُستحبّ " + r.fast + " لمن يصحّ منه صوم التطوع."),
        link("منهاج الصالحين · ١٠٦٤", fasting),
      );
    box.append(node("p", "خيارات شخصية لليوم، لا أعمال مخصوصة بالمناسبة."));
    const specific = { "12-9": "arafa", "12-10": "adha" }[r.key];
    if (specific) {
      box.append(
        button(labels[specific], () => book("sahifa54", sahifa[specific] - 1)),
      );
      suggest(box, specific, labels[specific], today);
    }
    for (const k of [...r.readings, "resume", "fatima", "listen"]) {
      const title = labels[k] || find(k)?.[1];
      if (!title) continue;
      box.append(
        button(title, () => {
          if (k === "resume") {
            el("searchTab").click();
            open(find(localStorage.getItem("mq-quran-last")) || find("1:1"));
          } else if (k === "listen")
            audio.play(audio.find("الفاتحة").find((t) => t.id === "1"));
          else if (k === "fatima") go();
          else {
            el("searchTab").click();
            open(find(k));
          }
        }),
      );
      if (k !== "fatima") suggest(box, k, title, today);
    }
    box.append(
      button("الكتب", () => el("booksTab").click()),
      button("العودة للتقويم", () => showView("calendarView")),
    );
    window.scrollTo(0, 0);
  }
  el("calendarView").addEventListener(
    "click",
    (e) => {
      const k = e.target.closest("[data-occasion]")?.dataset.occasion;
      if (!k) return;
      const rows = events.filter((r) => r.key === k);
      if (!rows.length) return;
      if (
        ![
          "7-27",
          "3-17",
          "11-25",
          "2-20",
          "1-10",
          "7-13",
          "8-15",
          "9-21",
          "6-3",
        ].includes(k)
      )
        detail(rows[0]);
      const box = el("occasion");
      for (const r of rows) box.append(eventButton(r, "التفاصيل والإضافة · "));
    },
    false,
  );
  function annual() {
    const out = el("yearList");
    out.replaceChildren();
    months.forEach((m, i) => {
      const entries = events.filter(
        (r) =>
          +r.key.split("-")[0] === i + 1 &&
          (!el("category14").selectedIndex ||
            el("category14").value === r.category) &&
          normalize(r.title + " " + m).includes(
            normalize(el("lookup14").value),
          ),
      );
      if (!entries.length) return;
      const group = node("details", "");
      group.open = !!el("lookup14").value;
      group.append(node("summary", m + " · " + entries.length));
      for (const r of entries)
        group.append(eventButton(r, r.key.split("-")[1] + " · "));
      out.append(group);
    });
    if (!out.children.length) out.textContent = "لا نتائج";
  }
  el("category14").onchange = el("lookup14").oninput = annual;
  function updateCalendar() {
    renderHijri();
    v9CalendarRender();
    annual();
    el("localToday").textContent = format(h(today));
    const next = el("next14");
    next.replaceChildren();
    for (let n = 0; n < 90 && next.children.length < 5; n++) {
      const s = shift(today, n);
      for (const r of dated(s)) next.append(eventButton(r, s + " · "));
      for (const x of state.events.filter((x) => x.date === s))
        next.append(node("p", s + " · " + x.title));
    }
    for (const [id, arr] of [
      ["starts14", state.starts],
      ["mine14", state.events],
    ]) {
      const box = el(id);
      box.replaceChildren();
      for (const x of arr)
        box.append(
          button(
            (x.title
              ? x.date + " " + x.title
              : x.start + " · " + months[x.month - 1]) + " · حذف",
            () => {
              arr.splice(arr.indexOf(x), 1);
              save();
              updateCalendar();
            },
          ),
        );
    }
    render();
  }
  el("personal14").onsubmit = (e) => {
    e.preventDefault();
    state.events.push({
      title: el("eventTitle").value,
      date: el("eventDay").value,
    });
    el("eventTitle").value = "";
    save();
    updateCalendar();
  };
  el("local14").onsubmit = (e) => {
    e.preventDefault();
    const x = {
      month: +el("month14").value,
      year: +el("year14").value,
      start: el("start14").value,
      length: +el("length14").value,
    };
    const rest = state.starts.filter(
      (y) => y.month !== x.month || y.year !== x.year,
    );
    if (
      rest.some(
        (y) =>
          x.start < shift(y.start, y.length) &&
          y.start < shift(x.start, x.length),
      )
    )
      return alert("يوجد تداخل مع شهر مثبّت");
    state.starts = [...rest, x];
    save();
    updateCalendar();
  };
  el("before14").value = state.before ?? -1;
  el("alarm14").value = state.alarm || "08:00";
  el("before14").onchange = el("alarm14").onchange = () => {
    state.before = +el("before14").value;
    state.alarm = el("alarm14").value;
    save();
  };
  el("hijriOffset").addEventListener("change", updateCalendar);
  function roll() {
    if (today !== day()) {
      today = selected = day();
      const linked = active;
      stop();
      updateCalendar();
      if (linked) go();
    }
    if (document.hidden) return;
    const now = new Date().toTimeString().slice(0, 5),
      messages = [];
    for (const x of visible(today))
      if (x.time === now && x.count < x.goal) messages.push(x.title);
    if (state.before >= 0 && state.alarm === now) {
      const s = shift(today, state.before);
      messages.push(
        ...dated(s).map((x) => x.title),
        ...state.events.filter((x) => x.date === s).map((x) => x.title),
      );
    }
    if (
      messages.length &&
      localStorage.getItem("mq-a14-alert") !== today + now
    ) {
      localStorage.setItem("mq-a14-alert", today + now);
      const b = button(messages.join(" · "), () => b.remove());
      b.className = "noor-banner";
      document.body.append(b);
      setTimeout(() => b.remove(), 30000);
    }
  }
  document.addEventListener("visibilitychange", roll);
  setInterval(roll, 15000);
  updateCalendar();
}
