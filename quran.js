import { el, button } from "./ui.js";
export async function loadBook(readings, open) {
  const [text, index] = await Promise.all(
    ["quran.txt", "index.json"].map((path) =>
      fetch("./data/" + path).then((r) => r.text()),
    ),
  );
  const { suras, juz } = JSON.parse(index);
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  if (
    Array.from(new Uint8Array(digest), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("") !==
    "bf4f57b968d03f4131c070b1e285da9be0e0a108a21c910e872801ca273312c8"
  )
    throw Error("Quran integrity");
  const lines = text.split("\n"),
    verses = [],
    lookup = new Map();
  let part = 0;
  const attribution = "Tanzil Project · https://tanzil.net · CC BY 3.0";
  suras.forEach(([name, count], i) => {
    for (let a = 1; a <= count; a++) {
      const [s, n, body] = lines[verses.length].split("|");
      if (+s !== i + 1 || +n !== a || !body) throw Error("Invalid verse");
      const id = s + ":" + n;
      if (juz[part] === id) part++;
      const row = [
        id,
        name + " · " + id,
        "القرآن الكريم",
        body,
        "الجزء " + part + " · " + attribution,
        verses.length,
        part,
      ];
      lookup.set(id, row);
      verses.push(row);
    }
  });
  if (part !== 30 || suras.length !== 114 || verses.length !== 6236)
    throw Error("Invalid index");
  const refs = [
    "2:201",
    "20:25",
    "21:87",
    "7:23",
    "20:114",
    "17:24",
    "14:40",
    "7:126",
    "23:118",
  ];
  refs.forEach((id, i) => {
    const rows =
      i === 1
        ? verses.slice(lookup.get(id)[5], lookup.get(id)[5] + 4)
        : [lookup.get(id)];
    readings[i + 3][3] = rows.map((x) => x[3]).join("\n");
    readings[i + 3][4] = rows.map((x) => x[1]).join("، ") + " · " + attribution;
  });
  el("selectors").innerHTML =
    '<details><summary>تصفّح المصحف · ١١٤ سورة</summary><select aria-label="السورة" id="surah"></select> <select aria-label="الآية" id="ayah"></select><button id="goVerse">اقرأ</button><br><select id="juz" aria-label="الجزء"></select><button id="goJuz">بداية الجزء</button></details>';
  const s = el("surah"),
    a = el("ayah"),
    j = el("juz");
  suras.forEach(([name], i) => s.add(new Option(i + 1 + " · " + name, i + 1)));
  s.onchange = () => {
    a.replaceChildren();
    for (let n = 1; n <= suras[s.selectedIndex][1]; n++)
      a.add(new Option("آية " + n, n));
  };
  s.onchange();
  juz.forEach((id, i) => j.add(new Option("الجزء " + (i + 1), id)));
  el("goVerse").onclick = () => open(lookup.get(s.value + ":" + a.value));
  el("goJuz").onclick = () => open(lookup.get(j.value));
  el("credits").innerHTML =
    'نص المصحف العثماني 1.1 © <a href="https://tanzil.net">Tanzil Project</a> · <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a> · <a href="data/quran.txt">النص وشروط النسخ دون تغيير</a> · الفهرس مقتبس من Tanzil.info';
  return verses;
}
