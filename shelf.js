import { provenance } from "./data/provenance.js";
import { editions } from "./data/editions.js";
import { references } from "./data/references.js";
import { button, el, get, put, normalize } from "./ui.js";
import { parseBook, pdf } from "./imports.js";
import { catalog } from "./catalog.js";
const text = (tag, value) => {
  const n = document.createElement(tag);
  n.textContent = value;
  return n;
};
const link = (name, href) => {
  const a = text("a", name);
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
};
const genres = [
  "التفسير وعلوم القرآن",
  "الحديث والتراث",
  "الفقه وفتاوى السيد السيستاني",
  "التاريخ والسير",
  "العقائد",
  "الدعاء والروحانيات والأخلاق",
  "سير أهل البيت",
];
const path = (id) => new URL("./books/" + id, location.href).href;
const store = () => caches.open("noor-books-v1");
export function shelf(section, items, audio, readItem) {
  const panel = document.createElement("section");
  panel.id = "shelf";
  panel.hidden = true;
  panel.dir = "rtl";
  panel.innerHTML = `<div id="stacks"><div class="shelfHead"><small>نور القبلة · خزانة القراءة</small><h2>المكتبة الإسلامية</h2><input type="search" id="universal" placeholder="ابحث في الكتب والقرآن والصوت" aria-label="بحث شامل"></div>
 <div class="shelfTools"><select id="subject" aria-label="موضوع المكتبة"></select><button id="syncShelf">تحديث الفهرس</button></div>
 <p id="shelfStatus" role="status"></p><div id="lastBook"></div><div id="bookGrid"></div><div id="hits"></div>
 <details><summary>دليل المصادر الإسلامية والصوتية</summary><p>روابط للمصادر الأصلية، وليست تسجيلات أو كتباً مستضافة في نور القبلة. الدمج المباشر والتنزيل يتطلبان التحقق من الإذن.</p><div id="sourceDirectory"></div></details><details><summary>إضافة كتاب من جهازي</summary><p>TXT · EPUB · PDF · JSON حتى ٢٥ م.ب. تُحفظ الكتب على هذا الجهاز ولا تُرفع إلى الإنترنت. احتفظ بالملف الأصلي. البحث في PDF يحتاج طبقة نصية.</p><input id="importBook" type="file" accept=".txt,.epub,.pdf,.json"></details>
 <details><summary>سجل القراءة والعلامات والملاحظات</summary><div id="bookLog"></div></details></div><article id="leaf" hidden></article>`;
  el("sound").after(panel);
  const directory = el("sourceDirectory");
  for (const [name, url, kind] of [
    ["صوت الشيعة","https://shiavoice.com/","لطميات وأدعية"],
    ["شيعة كاست","https://app.shiacast.com/","صوتيات"],
    ["صوت الأحزان","https://web.soutalahzan.com/","صوتيات"],
    ["ويكي مصدر","https://ar.wikisource.org/","نصوص عربية"],
    ["Shia Central","https://www.shiacentral.com/books","دليل كتب"],
    ["مكتبة أهل البيت","https://ablibrary.net/","كتب"],
    ["مكتبة رافد","https://lib.rafed.net/","كتب"],
    ["المكتبة الإسلامية","https://www.al-islam.org/","كتب وترجمات"],
    ["مكتب السيد السيستاني","https://www.sistani.org/arabic/","فقه"]
  ]) {
    const entry = document.createElement("p");
    entry.append(link(name, url), text("small", " · " + kind));
    directory.append(entry);
  }
  const topic = el("subject"),
    q = el("universal"),
    grid = el("bookGrid"),
    leaf = el("leaf"),
    status = el("shelfStatus");
  const local = [],
    state = get("shelf", {
      recent: [],
      marks: [],
      notes: {},
      size: 24,
      theme: "auto",
    });
  const save = () => put("shelf", state);
  const base = [
    {
      id: "sahifa",
      title: "الصحيفة السجادية",
      author: "الإمام علي بن الحسين (ع)",
      about: "مختارات من الأدعية المنسوبة للإمام زين العابدين (ع).",
      prefix: "sahifa-",
    },
    {
      id: "mafatih",
      title: "مفاتيح الجنان",
      author: "الشيخ عباس القمي",
      about: "جامع مفاتيح الجنان. تضم هذه المختارات أدعية الأسبوع وزياراته.",
      prefix: /^(visit|weekday)-/,
    },
  ]
    .map((b) => ({
      ...b,
      category: genres[5],
      chapters: items
        .filter((x) => x[0].match(b.prefix))
        .map((x) => [x[1], x[3], x[4], x[0]]),
    }))
    .filter((b) => b.chapters.length);
  const additions = editions.map(([id,title,author,scope,rev,genre,chapters]) => ({
    id,title,author,scope,chapters,category: genres[genre],
    source: "https://ar.wikisource.org/w/index.php?oldid="+rev,
    attribution: "مساهمو ويكي مصدر · تنسيق نصي",
    license: "CC BY-SA 4.0",
    about: scope+" · نسخة تعاونية غير محقّقة، قد تختلف عن الطبعات المطبوعة.",
  }));
  let remote = [],
    books = [],
    session = 0,
    documentPDF;
  const openTab = section("booksTab", "الكتب", () => {
    panel.hidden = false;
    draw();
  });
  const types = (t) => remote.filter((x) => x.type === t);
  const options = (select, values) => {
    const prev = select.value;
    select.replaceChildren(
      ...Array.from(new Set(values), (v) => new Option(v, v)),
    );
    if (values.includes(prev)) select.value = prev;
  };
  function reload() {
    books = [
      ...base,
      ...additions,
      ...local,
      ...types("book")
        .filter((b) => b.license !== "link only")
        .map((b) => ({
          ...b,
          author:
            types("author").find((a) => a.id === b.authorId)?.title ||
            b.author ||
            b.attribution,
          about:
            types("author").find((a) => a.id === b.authorId)?.bio ||
            b.attribution,
        })),
    ];
    options(topic, [
      "الكل",
      "كتبي",
      ...genres,
      ...types("category").map((r) => r.title),
    ]);
    audio.update(remote);
    draw();
  }
  const key = (b, i) => b.id + ":" + i;
  function log(id) {
    const [k, n] = id.split(":"),
      b = books.find((x) => x.id === k),
      i = Number(n);
    if (!b?.chapters[i]) return;
    return button(b.title + " · " + b.chapters[i][0], () => read(b, i));
  }
  function draw() {
    const search = normalize(q.value),
      hits = el("hits");
    grid.replaceChildren();
    hits.replaceChildren();
    el("lastBook").replaceChildren();
    const last = log(state.recent[0] || "");
    if (last) {
      last.textContent = "تابع القراءة · " + last.textContent;
      el("lastBook").append(last);
    }
    const history = el("bookLog");
    history.replaceChildren();
    for (const id of new Set([
      ...state.marks,
      ...Object.keys(state.notes),
      ...state.recent,
    ])) {
      const b = log(id);
      if (b)
        history.append(
          b,
          text(
            "p",
            (state.marks.includes(id) ? "★ " : "") + (state.notes[id] || ""),
          ),
        );
    }
    const match = (s) => normalize(s).includes(search);
    for (const b of books) {
      if (
        topic.selectedIndex === 1
          ? !b.personal
          : topic.selectedIndex > 1 && b.category !== topic.value
      )
        continue;
      const idx = Number(
        state.recent.find((k) => k.startsWith(b.id + ":"))?.split(":")[1] || 0,
      );
      if (search) {
        b.chapters.forEach(([title, body], i) => {
          if (
            hits.childElementCount < 100 &&
            match([b.title, b.author, title, body].join(" "))
          )
            hits.append(log(key(b, i)));
        });
        continue;
      }
      const card = button("", () =>
        read(b, Math.min(idx, b.chapters.length - 1)),
      );
      card.className = "cover";
      card.append(
        text("small", b.personal ? "من جهازي" : b.scope || "مختارات"),
        text("strong", b.title),
        text("span", b.author),
        text(
          "small",
          (state.recent.some((k) => k.startsWith(b.id + ":")) ? idx + 1 : 0) +
            " / " +
            b.chapters.length,
        ),
      );
      grid.append(card);
    }
    if (topic.selectedIndex === 0 && search) {
      for (const t of audio.find(search).slice(0, 20))
        hits.append(button("صوت · " + t.name, () => audio.play(t)));
      for (const x of items) {
        if (hits.childElementCount >= 100) break;
        if (match(x[1] + " " + x[3]))
          hits.append(
            button(x[1], () => {
              el("searchTab").click();
              readItem(x);
            }),
          );
      }
    }
    if (
      !remote.some((x) => x.id === "ext-minhaj") &&
      [0, 4].includes(topic.selectedIndex) &&
      (!search || match("منهاج الصالحين السيد السيستاني"))
    )
      hits.append(
        link(
          "منهاج الصالحين · مكتب السيد السيستاني ↗",
          "https://www.sistani.org/arabic/book/fatwa/",
        ),
      );
    for (const r of references) {
      const subject = r.attribution === "مكتب السيد السيستاني" ? genres[2]
        : r.title.includes("الميزان") ? genres[0] : genres[1];
      if (topic.selectedIndex && (r.type !== "book" || topic.value !== subject)) continue;
      if (!search && r.type !== "book") continue;
      if (!match([r.title,r.artist,r.group,r.attribution].join(" "))) continue;
      hits.append(link([r.title,r.type === "audio" ? r.artist : "",r.group,r.attribution,"خارجي ↗"].filter(Boolean).join(" · "),r.source));
    }
    for (const r of remote.filter(
      (x) =>
        ["featured", "latest"].includes(x.type) ||
        (x.type === "book" && x.license === "link only"),
    ))
      if (
        (topic.selectedIndex === 0 || r.category === topic.value) &&
        match(r.title)
      )
        hits.append(link(r.title + " ↗", r.source));
    if (!hits.childElementCount && !grid.childElementCount)
      hits.append(text("p", "لا توجد نتائج منشورة في هذا القسم بعد."));
  }
  function exit() {
    session++;
    documentPDF?.destroy();
    documentPDF = null;
    leaf.hidden = true;
    el("stacks").hidden = false;
    draw();
    window.scrollTo(0, 0);
  }
  async function read(b, i) {
    const serial = ++session,
      id = key(b, i),
      [title, body, credit] = b.chapters[i];
    state.recent = [id, ...state.recent.filter((x) => x !== id)].slice(0, 120);
    save();
    el("stacks").hidden = true;
    leaf.hidden = false;
    leaf.dataset.paper = state.theme;
    leaf.innerHTML = `<div class="shelfTools"><button id="closeBook">الكتب</button><select id="chapters" aria-label="الفصول"></select></div><details id="bio"><summary></summary></details><div class="shelfTools" id="bookActions"></div><progress id="progress"></progress><h3></h3><div id="bookText"></div><small id="bookCredit"></small><p><textarea id="annotation" placeholder="ملاحظة خاصة" aria-label="ملاحظة خاصة" maxlength="3000"></textarea></p><div id="turnPage"></div>`;
    el("closeBook").onclick = exit;
    el("bio").firstChild.textContent = b.title + " · " + b.author;
    el("bio").append(text("p", b.about || "ملف شخصي"));
    const chapters = el("chapters");
    b.chapters.forEach(([title], n) => chapters.add(new Option(title, n)));
    chapters.selectedIndex = i;
    chapters.onchange = () => read(b, chapters.selectedIndex);
    const target = el("bookText"),
      actions = el("bookActions");
    el("progress").max = b.chapters.length;
    el("progress").value = i + 1;
    leaf.querySelector("h3").textContent = title;
    const size = (d) => {
      state.size = Math.min(42, Math.max(16, state.size + d));
      target.style.fontSize = state.size + "px";
      save();
    };
    const mark = button(
      "علامة",
      () => {
        state.marks = state.marks.includes(id)
          ? state.marks.filter((x) => x !== id)
          : [...state.marks, id];
        mark.setAttribute("aria-pressed", state.marks.includes(id));
        save();
      },
      state.marks.includes(id),
    );
    const paper = document.createElement("select");
    paper.setAttribute("aria-label", "لون الصفحة");
    for (const [value, name] of [
      ["auto", "تلقائي"],
      ["cream", "ورقي"],
      ["dark", "ليلي"],
    ])
      paper.add(new Option(name, value));
    paper.value = state.theme;
    paper.onchange = () => {
      leaf.dataset.paper = state.theme = paper.value;
      save();
    };
    actions.append(
      button("أ−", () => size(-2)),
      button("أ+", () => size(2)),
      mark,
      paper,
    );
    if (b.personal)
      actions.append(
        button("حذف الكتاب", async () => {
          if (!confirm("حذف الكتاب وعلاماته وملاحظاته من الجهاز؟")) return;
          const c = await store();
          await c.delete(path(b.id));
          await c.delete(path(b.id + ".pdf"));
          local.splice(local.indexOf(b), 1);
          for (const k of ["marks", "recent"])
            state[k] = state[k].filter((x) => !x.startsWith(b.id + ":"));
          for (const k in state.notes)
            if (k.startsWith(b.id + ":")) delete state.notes[k];
          save();
          reload();
          exit();
        }),
      );
    el("bookCredit").textContent =
      credit ||
      [b.attribution, b.license, b.source].filter(Boolean).join(" · ");
    if (b.license === "CC BY-SA 4.0")
      el("bookCredit").replaceChildren(b.attribution+" · ",link("المصدر ↗",b.source)," · ",link(b.license,"https://creativecommons.org/licenses/by-sa/4.0/"));
    if (!b.personal) provenance(el("bookCredit"), b.chapters[i][3] || b.id+":"+(i+1), b.author);
    el("annotation").value = state.notes[id] || "";
    el("annotation").oninput = (e) => {
      if (e.target.value) state.notes[id] = e.target.value;
      else delete state.notes[id];
      save();
    };
    for (const delta of [-1, 1])
      if (b.chapters[i + delta])
        el("turnPage").append(
          button(delta === 1 ? "التالي" : "السابق", () => read(b, i + delta)),
        );
    size(0);
    window.scrollTo(0, 0);
    if (!b.pdf) {
      target.textContent = body;
      return;
    }
    try {
      if (!documentPDF)
        documentPDF = await pdf(
          new Uint8Array(
            await (
              await (await store()).match(path(b.id + ".pdf"))
            ).arrayBuffer(),
          ),
        );
      const page = await documentPDF.getPage(i + 1);
      if (serial !== session) return;
      const canvas = document.createElement("canvas"),
        view = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({
        scale: Math.min(3, 1500 / Math.max(view.width, view.height)),
      });
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      canvas.style.width = "100%";
      canvas.setAttribute("aria-label", body || title);
      target.append(canvas);
      await page.render({ canvasContext: canvas.getContext("2d"), viewport })
        .promise;
    } catch {
      target.textContent = body || "تعذّر عرض الصفحة";
    }
  }
  q.oninput = draw;
  topic.onchange = draw;
  el("importBook").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    status.textContent = "جارٍ تجهيز الكتاب…";
    try {
      const b = await parseBook(file),
        c = await store();
      if (local.some((x) => x.id === b.id)) {
        status.textContent = "هذا الكتاب محفوظ بالفعل";
        return;
      }
      if (b.pdf) await c.put(path(b.id + ".pdf"), new Response(file));
      try {
        await c.put(path(b.id), new Response(JSON.stringify(b)));
      } catch (err) {
        await c.delete(path(b.id + ".pdf"));
        throw err;
      }
      local.push(b);
      q.value = "";
      topic.selectedIndex = 1;
      reload();
      status.textContent = "تم الحفظ على الجهاز";
    } catch {
      status.textContent =
        "تعذّر استيراد الملف. تحقق من الصيغة والحجم والمساحة.";
    }
    e.target.value = "";
  };
  el("syncShelf").onclick = async () => {
    try {
      remote = await catalog(true);
      reload();
      status.textContent = "تم تحديث الفهرس المعتمد";
    } catch {
      status.textContent = "تعذّر التحديث. بقي الفهرس المحفوظ متاحاً.";
    }
  };
  reload();
  (async () => {
    const c = await store();
    for (const r of await c.keys())
      if (!r.url.endsWith(".pdf")) local.push(await (await c.match(r)).json());
    remote = await catalog();
    reload();
  })().catch(() => {
    status.textContent = "تعذّر فتح التخزين المحلي";
    reload();
  });
return (id,i=0)=>{const b=books.find(x=>x.id===id);if(b){openTab.click();read(b,i)}}
}
