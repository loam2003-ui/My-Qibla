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
  el("today").replaceChildren(
    ...(verse?.[5] != null
      ? [button("متابعة القرآن · " + verse[1], () => open(verse))]
      : []),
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
  list();
  window.scrollTo(0, returnY);
}
function list() {
  el("reader").hidden = true;
  el("browse").hidden = false;
  daily();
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
  const rows = (
    filter === history ? state.history.map(find).filter(Boolean) : items
  ).filter(
    ([id, title, cat, body]) =>
      (filter === "الكل" ||
        filter === history ||
        filter === cat ||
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
  if (!rows.length) el("results").textContent = "لا توجد نتائج";
  if (rows.length > limit)
    el("results").append(
      button("عرض المزيد", () => {
        limit += 40;
        list();
      }),
    );
}
function open(x) {
  if (!el("browse").hidden) returnY = window.scrollY;
  current = x;
  const [id, title, , body, source] = x;
  if (x[5] != null) {
    localStorage.setItem("mq-quran-last", id);
    const [surah, aya] = id.split(":");
    el("surah").value = surah;
    el("surah").onchange();
    el("ayah").value = aya;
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
  controls();
  el("heading").focus({ preventScroll: true });
  el("reader").scrollIntoView();
}
function controls() {
  const [id, title, , body, source] = current;
  const today = (state.days[day()] ??= []);
  const size = (n) => {
    state.size = Math.max(18, Math.min(48, state.size + n));
    save();
    controls();
  };
  el("reader").classList.toggle("dark", !!state.dark);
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
    for (const name of ["browse", "reader", "extras", "sound"])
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
section("readTab", "القراءة", list).click();
section("toolsTab", "الأدوات", () => (el("extras").hidden = false));
import { audioLibrary } from "./audio.js";
audioLibrary(section);
import "./backup.js";
