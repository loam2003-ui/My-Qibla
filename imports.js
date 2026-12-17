// Read only text from EPUB. No document scripts, styles, external images or links are installed.
const xml = (s) => {
  if (/<!ENTITY/i.test(s)) throw Error();
  const doc = new DOMParser().parseFromString(s, "application/xml");
  if (doc.querySelector("parsererror")) throw Error();
  return doc;
};
async function epub(data) {
  const { unzipSync, strFromU8 } = await import("./vendor/zip.js");
  let total = 0;
  const files = unzipSync(data, {
    filter: (f) => {
      if (!/\.(opf|xml|x?html?|xht)$/i.test(f.name)) return false;
      total += f.originalSize;
      if (total > 12000000 || f.originalSize > 4000000) throw Error();
      return true;
    },
  });
  function read(path) {
    return xml(strFromU8(files[path]));
  }
  const path = read("META-INF/container.xml")
    .querySelector("rootfile")
    .getAttribute("full-path");
  const opf = read(path);
  const pages = new Map(
    Array.from(opf.querySelectorAll("manifest item"), (n) => [
      n.id,
      n.getAttribute("href"),
    ]),
  );
  const chapters = [];
  for (const ref of opf.querySelectorAll("spine itemref")) {
    const src = pages.get(ref.getAttribute("idref"));
    if (!src) continue;
    const name = decodeURIComponent(
      new URL(src, "https://epub.invalid/" + path).pathname.slice(1),
    );
    const doc = read(name);
    doc
      .querySelectorAll("script,style,svg,iframe,object")
      .forEach((e) => e.remove());
    doc.querySelectorAll("p,br,li,h1,h2,h3,div").forEach((e) => e.after("\n"));
    const text = doc.querySelector("body")?.textContent.trim();
    if (text)
      chapters.push([
        doc.querySelector("h1,h2,title")?.textContent.trim() ||
          String(chapters.length + 1),
        text,
      ]);
  }
  return {
    title: opf.querySelector("metadata title")?.textContent,
    author: opf.querySelector("metadata creator")?.textContent,
    chapters,
  };
}
export async function pdf(data) {
  const lib = await import("./vendor/pdf.min.mjs");
  lib.GlobalWorkerOptions.workerSrc = new URL(
    "./vendor/pdf.worker.min.mjs",
    import.meta.url,
  ).href;
  return lib.getDocument({
    data,
    isEvalSupported: false,
    enableXfa: false,
    disableFontFace: true,
    maxImageSize: 10000000,
    useSystemFonts: true,
  }).promise;
}
export async function parseBook(file) {
  if (!file.size || file.size > 25000000) throw Error();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const id = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
  let book = {};
  if (/\.epub$/i.test(file.name)) book = await epub(bytes);
  else if (/\.pdf$/i.test(file.name)) {
    const doc = await pdf(bytes);
    try {
      if (doc.numPages > 750) throw Error();
      book.chapters = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const content = await page.getTextContent();
        book.chapters.push([
          "صفحة " + i,
          content.items.map((x) => x.str).join(" "),
        ]);
        page.cleanup();
      }
      book.pdf = true;
    } finally {
      await doc.destroy();
    }
  } else if (/\.json$/i.test(file.name)) book = JSON.parse(await file.text());
  else if (/\.txt$/i.test(file.name))
    book.chapters = (await file.text())
      .split(/\f|\n(?=# )/)
      .filter((t) => t.trim())
      .map((t, i) => [
        t.startsWith("# ") ? t.split("\n")[0].slice(2) : "قسم " + (i + 1),
        t,
      ]);
  else throw Error();
  if (
    !Array.isArray(book.chapters) ||
    !book.chapters.length ||
    book.chapters.length > 2000 ||
    !book.chapters.every(
      (c) =>
        Array.isArray(c) &&
        c.length === 2 &&
        c.every((x) => typeof x === "string"),
    ) ||
    JSON.stringify(book.chapters).length > 12000000
  )
    throw Error();
  return {
    id,
    title: String(book.title || file.name).slice(0, 160),
    author: String(book.author || "ملف شخصي").slice(0, 120),
    chapters: book.chapters,
    pdf: /\.pdf$/i.test(file.name),
    personal: true,
  };
}
