const endpoint =
  "https://raw.githubusercontent.com/loam2003-ui/My-Qibla/noor-catalog/catalog.json";
const licenses = [
  "CC0",
  "CC BY 4.0",
  "CC BY-SA 4.0",
  "permission",
  "public domain",
  "link only",
];
export function validate(rows) {
  if (!Array.isArray(rows) || rows.length > 10000) throw Error();
  const ids = new Set();
  for (const r of rows) {
    if (
      ![
        "book",
        "author",
        "reciter",
        "album",
        "audio",
        "category",
        "occasion",
        "featured",
        "latest",
      ].includes(r.type) ||
      r.status !== "published" ||
      !licenses.includes(r.license) ||
      !["id", "title", "attribution", "source", "verified", "evidence"].every(
        (k) => typeof r[k] === "string" && r[k].trim(),
      ) ||
      !/^ext-[a-z0-9-]{1,70}$/.test(r.id) ||
      ids.has(r.id) ||
      !/^https:\/\//.test(r.source) ||
      !/^\d{4}-\d\d-\d\d$/.test(r.verified) ||
      !Number.isFinite(Date.parse(r.verified)) ||
      Date.parse(r.verified) > Date.now()
    )
      throw Error();
    ids.add(r.id);
    if (
      r.type === "book" &&
      r.license !== "link only" &&
      (!Array.isArray(r.chapters) ||
        !r.chapters.length ||
        !r.chapters.every(
          (c) =>
            Array.isArray(c) &&
            c.length === 2 &&
            c.every((x) => typeof x === "string"),
        ))
    )
      throw Error();
    if (
      r.type === "audio" &&
      r.license !== "link only" &&
      (!/^https:\/\//.test(r.url) || typeof r.download !== "boolean")
    )
      throw Error();
    if (r.type === "reciter" && (!r.country || !/^https:\/\//.test(r.channel)))
      throw Error();
  }
  return rows;
}
export async function catalog(refresh = false) {
  const store = await caches.open("noor-catalog-v1");
  const res = refresh
    ? await fetch(endpoint, {
        cache: "no-store",
        referrerPolicy: "no-referrer",
      })
    : await store.match(endpoint);
  if (!res && !refresh) return [];
  if (!res?.ok) throw Error();
  const rows = validate(await res.json());
  if (refresh) await store.put(endpoint, new Response(JSON.stringify(rows)));
  return rows;
}
