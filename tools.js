import { el, button, get, put, day } from "./ui.js";
const root = el("extras");
const names =
  "محرّم|صفر|ربيع الأول|ربيع الآخر|جمادى الأولى|جمادى الآخرة|رجب|شعبان|رمضان|شوّال|ذو القعدة|ذو الحجة".split(
    "|",
  );
const acts = {
  1: "ورد استحباب صيام الأيام ١ و٣ و٧ من محرّم.",
  3: "من الأيام المذكورة للصيام المستحب يوم مولد النبيّ صلى الله عليه وآله.",
  7: "ورد استحباب صيام رجب كلّه أو بعضه، ومن الأيام المذكورة يوم المبعث.",
  8: "ورد استحباب صيام شعبان كلّه أو بعضه.",
  9: "نظّم ختمة شخصية من لوحة الأجزاء أدناه، وراجع سجل الصيام. هذه وسيلة تنظيم شخصية.",
  10: "لا يجوز صوم عيد الفطر. في سائر الشهر راعِ شروط الصوم وموانعه.",
  11: "من الصيام المستحب يوم دحو الأرض، ٢٥ ذي القعدة.",
  12: "من الصيام المستحب يوم الغدير ويوم المباهلة، ٢٤ ذي الحجة. وصوم عرفة مستحبّ لمن لا يضعفه عن الدعاء مع عدم الشكّ في الهلال. يحرم صوم يوم العيد.",
};
root.innerHTML = `
<details open><summary>دليل الشهر</summary>
<select id="monthGuide" aria-label="الشهر الهجري"></select><p id="act"></p>
<p>من صور صيام ثلاثة أيام مستحبة في الشهر لمن يصحّ منه التطوّع: الخميس الأول والخميس الأخير وأول أربعاء من العشرة الوسطى. لا ينطبق ذلك على صيام رمضان الواجب.</p>التاريخ تقديري. تحقّق من الهلال وشروط الصوم وموانعه، ومنها قضاء رمضان قبل التطوّع. لا تصم يوم العيد.
<p>راجع شروط الصوم قبل العمل. يحرم صوم العيدين وأيام التشريق لمن كان بمنى. لا يحدّد التطبيق أهليتك للصيام. إتمام القراءة لا يعني أداء الصوم.</p>
<p>قبل التطوّع تحقّق من أحكام السفر والضرر والحيض والنفاس. من عليه قضاء رمضان لا يتطوّع بالصوم حتى يقضيه. للجهل والنسيان عند التذكّر بعد الفراغ تفصيل في المسألة ١٠٣٥. لا يستنتج التطبيق حكمك من سجلّ القضاء.</p>
<a href="https://www.sistani.org/arabic/book/23720/4704/">شروط صحة الصوم ووجوبه · ومنها ١٠٣٥</a>
<p>١٠٦٤–١٠٦٥ · في عرفة يشترط للاستحباب عدم الشك في الهلال وألا يضعف الصوم عن الدعاء. يكره عند خوف الضعف عنه أو الشك المحتمل معه أن يكون اليوم عيد الأضحى. ومن موارد الكراهة صوم الضيف تطوعاً أو لواجب غير معيّن من دون إذن مضيفه، ونافلة الولد من دون إذن والده.</p>
<p>١٠٦٦ · يشمل منع صوم أيام التشريق بمنى الحاج وغيره. ويحرم صوم يوم الشك بنية أنه من رمضان، وصوم الوصال، ونذر الصوم شكراً على المعصية. راجع النص للتفاصيل.</p>
<p>١٠٦٧ · للزوجة في التطوع والواجب غير المعيّن احتياط استحبابي بطلب إذن الزوج مع عدم مزاحمة حقه، وإذا نهاها فلا تترك الاحتياط بترك الصوم حتى مع عدم المزاحمة. راجع الحكم قبل العمل.</p><a href="https://www.sistani.org/arabic/book/23720/4709/">منهاج الصالحين · ١٠٦٤–١٠٦٧</a>
</details>
<details><summary>صلاة الليل</summary>ثمان ركعات للّيل تُصلّى مثنى مثنى، ثم ركعتا الشفع ثم ركعة الوتر. الأفضل قرب الفجر الصادق، والأحوط الأولى بعد منتصف الليل. يجوز الاقتصار على الشفع والوتر أو الوتر وحده.
<a href="https://www.sistani.org/arabic/book/13/565/">النوافل اليومية · السيد السيستاني</a></details>
<details><summary>الاستخارة بالقرآن</summary>ابدأ بالتفكير واستشارة أهل الخبرة والأهل والأصدقاء. عند بقاء الحيرة وتعذّر الترجيح يجوز الاعتماد على الاستخارة. ليست وسيلة لكشف الغيب. هذا دليل فقط ولا يصدر نتيجة.
<a href="https://www.sistani.org/arabic/qa/0310/">استفتاءات السيد السيستاني</a></details>
<details><summary>متابعة الختمة</summary>سجل خاص بهذا الجهاز. في الختمة الجماعية يدوّن المنسّق الأسماء المستعارة والإنجاز يدويًا.
<select id="kind" aria-label="نوع الختمة"><option value="solo">شخصية</option><option value="group">جماعية</option></select>
<p id="progress"></p><div id="parts"></div><button id="resetParts">بدء ختمة جديدة</button></details>
<details><summary>سجلّ القضاء</summary>أدخل المتبقي عليك حسب تكليفك، وأنقصه بعد الأداء. هذا السجل لا يحدّد ما يجب عليك.<div id="owed"></div><p><a href="https://www.sistani.org/arabic/book/23720/4667/">صلاة القضاء</a> · <a href="https://www.sistani.org/arabic/book/13/597/">صلاة الآيات</a> · <a href="https://www.sistani.org/arabic/book/13/604/">قضاء الصوم</a></p></details>
<details><summary>مسوّدة وصية</summary><p>للتنظيم فقط. ليست فتوى أو وثيقة قانونية نافذة. راجع أهل الاختصاص في الحقوق والثلث والميراث والقانون المحلي. لا تكتب كلمات المرور. تبقى الحقول في الذاكرة فقط حتى إعادة التحميل. النسخ المطبوعة خارج التطبيق.</p>
<a href="https://www.sistani.org/arabic/book/13/688/">أحكام الوصية</a>
<div id="draft"></div><button id="preview">معاينة</button><button id="clearDraft">مسح</button><div id="paper" hidden></div><button hidden id="print">طباعة أو حفظ PDF</button></details>
<details><summary>تذكير القراءة</summary>يظهر داخل التطبيق أثناء فتحه فقط. <input id="when" aria-label="وقت التذكير" type="time"><button id="cancelTime">إلغاء</button></details>`;
const month = el("monthGuide");
names.forEach((n, i) => month.add(new Option(n, i + 1)));
month.onchange = () =>
  (el("act").textContent =
    acts[month.value] ||
    "من المستحبّات صيام ثلاثة أيام من الشهر لمن يصحّ منه التطوّع، مع اجتناب أيام المنع.");
function refresh() {
  month.value = v9Hijri(new Date()).month;
  month.onchange();
}
refresh();
const jump = button("دليل الشهر الحالي", () => {
  showView("worshipView");
  el("toolsTab").click();
  refresh();
  root.querySelector("details").open = true;
});
jump.id = "calendarTools";
el("v9Events").after(jump);
const kind = el("kind");
function render() {
  const group = kind.value === "group",
    key = "parts-" + kind.value,
    parts = get(key, {});
  const progress = () =>
    (el("progress").textContent =
      "المكتمل " + Object.values(parts).filter((x) => x.done).length + " / 30");
  progress();
  el("parts").replaceChildren();
  for (let i = 1; i <= 30; i++) {
    const row = document.createElement("div");
    const item = (parts[i] ??= { done: false, name: "" });
    const done = button(
      "الجزء " + i,
      () => {
        item.done = !item.done;
        put(key, parts);
        done.setAttribute("aria-pressed", item.done);
        progress();
      },
      item.done,
    );
    row.append(done);
    if (group) {
      const input = document.createElement("input");
      input.placeholder = "المكلّف بالجزء " + i;
      input.setAttribute("aria-label", input.placeholder);
      input.value = item.name;
      input.maxLength = 64;
      input.onchange = () => {
        item.name = input.value;
        put(key, parts);
      };
      row.append(input);
    }
    row.append(
      button("قراءة", () => {
        el("readTab").click();
        const j = el("juz");
        if (j) {
          j.selectedIndex = i - 1;
          el("goJuz").click();
        }
      }),
    );
    el("parts").append(row);
  }
  el("resetParts").onclick = () => {
    if (confirm("مسح سجل الختمة المحددة؟") && put(key, {})) render();
  };
}
kind.onchange = render;
render();
const debts = get("debts", {});
for (const name of [
  "الفجر",
  "الظهر",
  "العصر",
  "المغرب",
  "العشاء",
  "الآيات",
  "أيام الصيام",
]) {
  const row = document.createElement("div"),
    n = document.createElement("input");
  Object.assign(n, { type: "number", min: 0, value: debts[name] || 0 });
  n.setAttribute("aria-label", name);
  n.onchange = () => {
    n.value = debts[name] = Math.min(
      999999,
      Math.max(0, Math.floor(+n.value) || 0),
    );
    put("debts", debts);
  };
  row.append(
    name,
    " ",
    n,
    button("−", () => {
      n.stepDown();
      n.onchange();
    }),
    button("+", () => {
      n.stepUp();
      n.onchange();
    }),
  );
  el("owed").append(row);
}
const hide = () => (el("paper").hidden = el("print").hidden = true);
const fields = [
  "الاسم والتاريخ",
  "الوصي المقترح",
  "الديون والأمانات والحقوق المالية",
  "الواجبات العبادية",
  "الوصايا والتوجيهات",
];
const inputs = fields.map((name) => {
  const label = document.createElement("label"),
    box = document.createElement("textarea");
  box.autocomplete = "off";
  box.spellcheck = false;
  box.oninput = hide;
  label.append(name, box);
  el("draft").append(label);
  return box;
});
el("preview").onclick = () => {
  el("paper").textContent =
    "مسودة وصية للمراجعة الشرعية والقانونية\n\n" +
    inputs.map((x, i) => fields[i] + "\n" + x.value).join("\n\n");
  el("paper").hidden = el("print").hidden = false;
};
el("print").onclick = () => {
  document.body.classList.add("printWill");
  window.print();
};
window.addEventListener("afterprint", () =>
  document.body.classList.remove("printWill"),
);
el("clearDraft").onclick = () => {
  if (confirm("مسح المسودة؟")) {
    inputs.forEach((x) => (x.value = ""));
    hide();
  }
};
const when = el("when");
when.value = get("time", "");
when.onchange = () => put("time", when.value);
el("cancelTime").onclick = () => {
  when.value = "";
  when.onchange();
};
setInterval(() => {
  if (
    !document.hidden &&
    when.value &&
    new Date().toTimeString().slice(0, 5) === when.value &&
    get("shown", "") !== day() &&
    put("shown", day())
  )
    alert("حان وقت القراءة");
}, 15000);
