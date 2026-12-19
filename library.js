import { provenance } from "./data/provenance.js";
import { postSections } from "./data/post.js";
import { icon } from "./icons.js";
import { flow } from "./flow.js";
let session,
  fromHome = false;
const groups = {
  "مفاتيح الجنان": (x) => /^(weekday|visit|post|ram|ashura)-/.test(x),
  الزيارات: (x) => x.startsWith("visit-") || x.startsWith("ashura-"),
  "الأدعية اليومية": (x) =>
    !x.includes(":") && !/^(visit-|sahifa-|ashura-)/.test(x),
};
import { readings } from "./data/readings.js";
import { button, el, get, put, normalize, day } from "./ui.js";
const state = get("reader", {
  marks: [],
  history: [],
  goal: 3,
  size: 26,
  days: {},
});
let fav = get("lib-fav", []);
if (!Array.isArray(fav)) fav = [];
import { loadBook } from "./quran.js";
let verses = [];
let items = readings,
  filter = "الكل",
  current,
  limit = 40;
const save = () => put("reader", state);
const find = (id) => items.find((x) => x[0] === id);
const toggle = (arr, id) =>
  arr.includes(id) ? arr.filter((i) => i !== id) : [id, ...arr];
function daily() {
  const d = new Date(),
    weekday = find("weekday-" + d.getDay()),
    entry = weekday || items[d.getDay() + 3] || items[0];
  const goal = document.createElement("input");
  Object.assign(goal, { type: "number", min: 1, max: 999, value: state.goal });
  goal.setAttribute("aria-label", "هدف القراءة اليومي");
  goal.onchange = () => {
    goal.value = state.goal = Math.max(
      1,
      Math.min(999, Math.floor(+goal.value) || 1),
    );
    save();
  };
  const last = find(localStorage.getItem("mq-lib-last"));
  const verse =
    find(localStorage.getItem("mq-quran-last")) ||
    (last?.[5] != null
      ? last
      : state.history.map(find).find((row) => row?.[5] != null));
  if (verse && verse[5] != null && !localStorage.getItem("mq-quran-last"))
    localStorage.setItem("mq-quran-last", verse[0]);
  const progress = document.createElement("progress");
  progress.max = state.goal;
  progress.value = (state.days[day()] || []).length;
  progress.setAttribute("aria-label", "تقدّم القراءة");
  goal.addEventListener("change", () => (progress.max = state.goal));
  const resume = el("resume");
  resume.replaceChildren();
  const start = verse?.[5] != null ? verse : verses[0];
  if (start) {
    const card = button("", () => open(start));
    const [s, n] = start[0].split(":");
    const name = start[1].split(" · ")[0];
    const label = document.createElement("span"),
      title = document.createElement("strong");
    label.textContent =
      verse?.[5] != null ? "متابعة القرآن" : "ابدأ قراءة القرآن";
    title.textContent =
      "سورة " + name + " · الآية " + Number(n).toLocaleString("ar");
    card.append(icon("book"), label, title);
    resume.append(card);
  }
  el("today").replaceChildren(
    button(
      weekday
        ? entry[1]
        : "ورد " +
            d.toLocaleDateString("ar", { weekday: "long" }) +
            " · " +
            entry[1],
      () => open(entry),
    ),
    document.createElement("br"),
    weekday ? "من مفاتيح الجنان" : "اختيار للقراءة، لا دعاء مخصوص باليوم",
    document.createElement("br"),
    "قرأت اليوم " + (state.days[day()] || []).length + " من ",
    goal,
    " نصوص ",
    progress,
    ...(last && last !== verse
      ? [button("متابعة · " + last[1], () => open(last))]
      : []),
  );
}
const history = "السجل",
  marks = "العلامات",
  favorites = "المفضلة";
const searchable = new Map();
function matches(id, title, body, q) {
  if (!q) return true;
  if (!searchable.has(id)) searchable.set(id, normalize(title + " " + body));
  return searchable.get(id).includes(q);
}
let returnY = 0;
function back() {
  closeReader();
  if (fromHome) home();
  else list();
  window.scrollTo(0, returnY);
}
function list() {
  el("reader").hidden = true;
  el("browse").hidden = false;
  el("dashboard").hidden = true;
  el("selectors").hidden = filter !== "القرآن الكريم";
  for (const tab of el("sections").children)
    tab.setAttribute("aria-pressed", tab.id === "searchTab");
  el("collectionTitle").textContent =
    filter === "الكل" ? "البحث في المكتبة" : filter;
  const quick = ["الكل", favorites, marks, history];
  const categories = [...new Set(items.map((x) => x[2])), "صباح ومساء"];
  const choose = (f) =>
    button(
      f,
      () => {
        filter = f;
        limit = 40;
        el("collections").open = false;
        list();
      },
      filter === f,
    );
  el("shortcuts").replaceChildren(...quick.map(choose));
  el("filters").replaceChildren(...categories.map(choose));
  el("collections").querySelector("summary").textContent = categories.includes(
    filter,
  )
    ? "المجموعة · " + filter
    : "تصفّح المجموعات";
  const q = normalize(el("search").value);
  const rows =
    !q && (filter === "الكل" || filter === "القرآن الكريم")
      ? []
      : (filter === history
          ? state.history.map(find).filter(Boolean)
          : items
        ).filter(
          ([id, title, cat, body]) =>
            (filter === "الكل" ||
              filter === history ||
              filter === cat ||
              groups[filter]?.(id) ||
              (filter === marks && state.marks.includes(id)) ||
              (filter === favorites && fav.includes(id)) ||
              (filter === "صباح ومساء" && cat === "أذكار")) &&
            (/^\d+:\d+$/.test(q) ? id === q : matches(id, title, body, q)),
        );
  el("resultsCount").textContent =
    filter + " · " + rows.length.toLocaleString("ar") + " نتيجة";
  el("results").replaceChildren(
    ...rows
      .slice(0, limit)
      .map((x) =>
        button(
          x[1] +
            (fav.includes(x[0]) ? " ♥" : "") +
            (state.marks.includes(x[0]) ? " ⚑" : ""),
          () => open(x),
        ),
      ),
  );
  if (!q && (filter === "الكل" || filter === "القرآن الكريم")) {
    el("resultsCount").textContent = "";
    if (filter === "القرآن الكريم") {
      el("results").replaceChildren(
        ...verses
          .filter((x) => x[0].endsWith(":1"))
          .map((x) =>
            button(x[0].split(":")[0] + " · " + x[1].split(" · ")[0], () =>
              open(x),
            ),
          ),
      );
    } else el("results").textContent = "اكتب كلمة أو اختر مجموعة";
  } else if (!rows.length) el("results").textContent = "لا توجد نتائج";
  if (rows.length > limit)
    el("results").append(
      button("عرض المزيد", () => {
        limit += 40;
        list();
      }),
    );
}
function closeReader() {
  session?.dispose();
  session = null;
  el("reader").classList.remove("mushaf");
  el("reader").hidden = true;
}
function open(x) {
  if (el("reader").hidden) {
    returnY = window.scrollY;
    fromHome = !el("dashboard").hidden;
  }
  closeReader();
  el("dashboard").hidden = true;
  const isVerse = x[5] != null;
  el("reader").classList.toggle("mushaf", isVerse);
  el("stream").hidden = !isVerse;
  el("jumpVerse").hidden = !isVerse;
  el("jumpVerse").onclick = () => {
    closeReader();
    browse("القرآن الكريم");
    el("surah").focus({ preventScroll: true });
  };
  el("scopeNote").hidden = isVerse;
  if (!isVerse) {
    const [id, title, group] = x;
    el("scopeNote").textContent = title.startsWith("مقطع")
      ? "مقتطف من النص · لا يشمل النص كاملًا"
      : id.startsWith("sahifa-")
        ? "نص الدعاء من مختارات الصحيفة السجادية"
        : /^(weekday|visit)-/.test(id)
          ? "متن من طبعة ويكي مصدر لمفاتيح الجنان · قد تختلف النسخ، وما بين معقوفين بدل أو إرشاد"
          : group;
  }
  update(x);
  if (isVerse) session = flow(verses, x[5], update);
  else {
    el("heading").focus({ preventScroll: true });
    el("reader").scrollIntoView();
  }
}
function update(x) {
  current = x;
  const [id, title, , body, source] = x;
  if (x[5] != null) {
    localStorage.setItem("mq-quran-last", id);
    const [surah, aya] = id.split(":");
    if (el("surah").value !== surah) {
      el("surah").value = surah;
      el("surah").onchange();
    }
    el("ayah").value = aya;
    el("juz").selectedIndex = x[6] - 1;
  }
  localStorage.setItem("mq-lib-last", id);
  state.history = [id, ...state.history.filter((i) => i !== id)].slice(0, 100);
  save();
  el("browse").hidden = true;
  el("reader").hidden = false;
  el("heading").textContent = title;
  el("passage").textContent = body;
  el("reference").replaceChildren(
    ...source.split(/(https:\/\/[^\s]+)/).map((part) => {
      if (!part.startsWith("https://")) return part;
      const link = document.createElement("a");
      link.href = part;
      link.rel = "noopener noreferrer";
      link.target = "_blank";
      link.textContent = part.includes("wikisource")
        ? "المصدر"
        : part.includes("creativecommons")
          ? "الترخيص"
          : "Tanzil";
      return link;
    }),
  );
  provenance(el("reference"), id, null, x[5] != null);
  if (Object.hasOwn(postSections, id)) {
    const details = document.createElement("details");
    const label = document.createElement("summary");
    label.textContent = "سياق المقطع من مفاتيح الجنان · النص العربي مع تعليمات فارسية";
    const section = document.createElement("div");
    section.lang = "fa";
    section.style.whiteSpace = "pre-wrap";
    section.textContent = postSections[id];
    details.append(label, section);
    el("reference").append(details);
  }
  controls();
}
function controls() {
  const [id, title, , body, source] = current;
  const today = (state.days[day()] ??= []);
  const size = (n) => {
    state.size = Math.max(18, Math.min(48, state.size + n));
    save();
    controls();
    session?.align();
  };
  el("reader").classList.toggle("dark", !!state.dark);
  el("stream").style.fontSize = state.size + "px";
  el("passage").style.fontSize = state.size + "px";
  el("controls").replaceChildren(
    button("رجوع", back),
    button(
      "♥ المفضلة",
      () => {
        fav = toggle(fav, id);
        put("lib-fav", fav);
        controls();
      },
      fav.includes(id),
    ),
    button(
      "علامة",
      () => {
        state.marks = toggle(state.marks, id);
        save();
        controls();
      },
      state.marks.includes(id),
    ),
    button("أ−", () => size(-2)),
    button("أ+", () => size(2)),
    button(
      "ليلي",
      () => {
        state.dark = !state.dark;
        save();
        controls();
      },
      !!state.dark,
    ),
    button("مشاركة", async () => {
      const text = [title, body, source].join("\n");
      try {
        if (navigator.share) await navigator.share({ text });
        else {
          await navigator.clipboard.writeText(text);
          alert("تم النسخ");
        }
      } catch (e) {
        if (e.name !== "AbortError") prompt("انسخ النص", text);
      }
    }),
  );
  el("steps").replaceChildren(
    button(
      "أتممت القراءة",
      () => {
        state.days[day()] = toggle(state.days[day()] || [], id);
        save();
        controls();
      },
      today.includes(id),
    ),
    ...[-1, 1].flatMap((n) => {
      const x = verses[current[5] + n];
      return x ? [button(n === 1 ? "التالية" : "السابقة", () => open(x))] : [];
    }),
  );
}
el("search").oninput = () => {
  limit = 40;
  list();
};
try {
  verses = await loadBook(readings, open);
  items = [...readings, ...verses];
} catch (e) {
  console.error(e);
  items = readings.slice(0, 3);
  el("selectors").textContent =
    "تعذّر التحقق من المصحف. أعد التحميل عند الاتصال.";
}
try {
  const selections = await fetch("./data/selections.json").then((r) =>
    r.json(),
  );
  items.splice(items.length - verses.length, 0, ...selections);
} catch {
  el("credits").append(" تعذّر تحميل المختارات. أعد المحاولة عند الاتصال.");
}
import "./tools.js";
function section(id, title, action) {
  const b = button(title, () => {
    for (const tab of el("sections").children)
      tab.setAttribute("aria-pressed", tab === b);
    closeReader();
    window.scrollTo(0, 0);
    for (const name of [
      "occasion",
      "dashboard",
      "browse",
      "reader",
      "extras",
      "sound","amaal",
      "shelf",
    ])
      if (el(name)) el(name).hidden = true;
    action();
  });
  b.id = id;
  el("sections").append(b);
  return b;
}
let renderedDay = day();
function refreshDaily() {
  if (day() !== renderedDay) {
    renderedDay = day();
    daily();
  }
}
document.addEventListener("visibilitychange", refreshDaily);
el("navWorship").addEventListener("click", refreshDaily);
function home() {
  for (const tab of el("sections").children)
    tab.setAttribute("aria-pressed", tab.id === "readTab");
  el("dashboard").hidden = false;
  el("browse").hidden = true;
  daily();
}
function browse(category) {
  el("search").value = "";
  filter = category;
  limit = 40;
  list();
  el("selectors").querySelector("details")?.setAttribute("open", "");
  window.scrollTo(0, 0);
}
section("readTab", "الرئيسية", home).click();
section("searchTab", "البحث", () => browse("الكل"));
const panels = [...el("extras").querySelectorAll("details")];
section("toolsTab", "الأدوات", () => {
  el("extras").hidden = false;
  panels.forEach((p) => (p.hidden = false));
});
export function tool(i) {
  el("toolsTab").click();
  panels.forEach((p, n) => {
    p.hidden = i !== n;
    p.open = i === n;
  });
}

import { audioLibrary } from "./audio.js";
import { shelf } from "./shelf.js";
const a14audio=audioLibrary(section);const a14book=shelf(section, items, a14audio, open);
import "./backup.js";
const cards = [
  ["book", "القرآن الكريم", "كامل · ١١٤ سورة", () => browse("القرآن الكريم")],
  ["key", "مفاتيح الجنان", "أدعية وزيارات وتعقيبات", () => browse("مفاتيح الجنان")],
  [
    "pages",
    "الصحيفة السجادية",
    "مختارات · ٢٠ من ٥٤",
    () => browse("الصحيفة السجادية · مختارات"),
  ],
  ["dome", "الزيارات", "مختارات ومقاطع", () => browse("الزيارات")],
  [
    "sun",
    "الأدعية اليومية",
    "أدعية وأذكار ومقاطع",
    () => browse("الأدعية اليومية"),
  ],
  ["calendar", "أعمال الشهور", "دليل مختصر", () => tool(0)],
  ["sound", "مكتبة الصوت", "تلاوات وملفاتك", () => el("audioTab").click()],
  ["check", "سجلّ القضاء", "الصلاة والصيام", () => tool(4)],
  ["ring", "ختمة القرآن", "شخصية وجماعية", () => tool(3)],
  ["compass", "الاستخارة", "إرشادات السيّد السيستاني", () => tool(2)],
  ["scroll", "الوصية", "مسوّدة للطباعة", () => tool(5)],
  ["night", "صلاة الليل", "دليل مختصر", () => tool(1)],
];
for (const [glyph, title, note, action] of cards) {
  const b = button("", action),
    strong = document.createElement("strong"),
    small = document.createElement("small");
  strong.textContent = title;
  small.textContent = note;
  b.append(icon(glyph), strong, small);
  el("cards").append(b);
}
el("navWorship").addEventListener("click", () => el("readTab").click());
for (const [id, title] of [
  ["files", "اختيار ملفات صوتية"],
  ["backupFile", "اختيار ملف النسخة"],
]) {
  const input = el(id),
    label = document.createElement("label"),
    value = document.createElement("span");
  label.className = "fileLabel";
  label.append(title, value);
  input.parentElement.after(label);
  label.append(input);
  input.addEventListener(
    "change",
    () =>
      (value.textContent = input.files.length
        ? " · " + Array.from(input.files, (f) => f.name).join("، ")
        : ""),
  );
}
const occasions = {
  "3-17": [
    "يُستحبّ صيام يوم مولد النبيّ لمن يصحّ منه صوم التطوّع.",
    "sahifa-2",
  ],
  "7-27": ["يُستحبّ صيام يوم المبعث لمن يصحّ منه صوم التطوّع.", "sahifa-2"],
  "11-25": ["يُستحبّ صيام يوم دحو الأرض لمن يصحّ منه صوم التطوّع."],
  "2-20": [
    "من خدمة زوّار الأربعين المساهمة في تنظيف الطريق وإزالة الأذى وتيسير مرور الزائرين.",
    "visit-59",
  ],
  "1-10": [null, "ashura-body"],
  "9-21": [null, "visit-31"],
  "7-13": [null, "visit-31"],
  "8-15": [null, "visit-91"],
  "6-3": [null, "visit-38"],
};
const occasionPanel = document.createElement("section");
occasionPanel.id = "occasion";
el("extras").before(occasionPanel);
el("calendarView").addEventListener("click", (event) => {
  const key = event.target.closest("[data-occasion]")?.dataset.occasion;
  if (!key) return;
  const [act, id] = occasions[key] || [];
  const text = find(id),
    heading = document.createElement("h3"),
    link = document.createElement("a");
  heading.textContent = v9Occasions.find((x) => x[0] === key)[1];
  showView("worshipView");
  el("toolsTab").click();
  el("extras").hidden = true;
  occasionPanel.hidden = false;
  const body = document.createElement("p");
  body.textContent = act || "لم نتحقّق بعد من عمل خاص بهذه المناسبة.";
  link.href =
    "https://www.sistani.org/arabic/" +
    (key === "2-20" ? "archive/25492/" : "book/23720/4709/");
  link.textContent = "المصدر · مكتب السيّد السيستاني";
  occasionPanel.replaceChildren(heading, body, ...(act ? [link] : []));
  if (text)
    occasionPanel.append(
      document.createElement("p"),
      "قراءة ذات صلة، لا تُنسب إلى هذا اليوم بخصوصه.",
      button(text[1], () => {
        occasionPanel.hidden = true;
        fromHome = true;
        open(text);
      }),
    );
  const note = document.createElement("p");
  note.textContent =
    "التاريخ تقديري. تحقّق من ثبوت الهلال وشروط العبادة قبل العمل.";
  occasionPanel.append(
    note,
    button("دليل الشهر", () => {
      tool(0);
      el("monthGuide").value = key.split("-")[0];
      el("monthGuide").onchange();
    }),
    button("العودة للتقويم", () => showView("calendarView")),
  );
});
occasionPanel.hidden = true;

import {amaal} from './amaal.js';amaal({section,find,open,tool,audio:a14audio,book:a14book})
