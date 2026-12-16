import { button, el, get, put } from "./ui.js";
export function audioLibrary(section) {
  const panel = document.createElement("section");
  panel.hidden = true;
  panel.id = "sound";
  panel.innerHTML = `<h3>مكتبة الصوت</h3>تلاوة مرتلة · Aaqib Azeez · Wikimedia Commons · CC0
 <p id="playing" role="status"></p><audio id="player" controls preload="none"></audio>
 <div id="transport"></div><p id="usage"></p>
 <div id="genres"></div><select hidden id="playlist" aria-label="قائمة التشغيل"><option>الكل</option><option>المفضّلة</option><option>قرآن</option><option>دعاء</option><option>زيارة</option></select>
 <div id="tracks"></div>
 <label>إضافة ملفاتك المسموح بها لهذا الجهاز فقط
 <select id="genre" aria-label="نوع التسجيل"><option>دعاء</option><option>زيارة</option><option>قرآن</option></select>
 <input type="file" accept="audio/*" multiple id="files"></label>`;
  el("extras").after(panel);
  const player = el("player"),
    menu = el("playlist");
  let active,
    url,
    queue = [],
    tracks = [],
    liked = get("liked", []),
    seconds = get("seconds", 0),
    since = null;
  const catalog = [
    ["1", "الفاتحة"],
    ["107", "الماعون"],
    ["108", "الكوثر"],
    ["110", "النصر"],
    ["112", "الإخلاص"],
    ["113", "الفلق"],
    ["114", "الناس"],
  ].map(([id, name]) => ({
    id,
    name,
    genre: "قرآن",
    src: "./data/" + id + ".mp3",
  }));
  const storage = () => caches.open("noor-recordings-v1");
  const report = () => {
    el("usage").textContent =
      "الاستماع " +
      Math.floor(seconds) +
      " ث · المحفوظ " +
      (tracks.reduce((n, t) => n + (t.blob?.size || 0), 0) / 1048576).toFixed(
        2,
      ) +
      " م.ب";
  };
  function stop() {
    player.pause();
    player.removeAttribute("src");
    player.load();
    if (url) URL.revokeObjectURL(url);
    active = null;
    el("playing").textContent = "";
  }
  async function play(track) {
    if (!track) return;
    stop();
    active = track;
    el("playing").textContent = track.name;
    player.src = track.blob
      ? (url = URL.createObjectURL(track.blob))
      : track.src;
    try {
      await player.play();
    } catch (e) {
      if (e.name !== "AbortError")
        el("playing").textContent =
          "تعذّر التشغيل. تحقق من الاتصال أو صيغة التسجيل.";
    }
  }
  function move(n) {
    const i = queue.indexOf(active);
    play(queue[i + n]);
  }
  player.onended = () => move(1);
  el("transport").append(
    button("السابق", () => move(-1)),
    button("التالي", () => move(1)),
  );
  function tick() {
    const now = performance.now();
    if (since !== null) {
      seconds += (now - since) / 1000;
      put("seconds", seconds);
      report();
      since = now;
    }
  }
  player.onplaying = () => (since = performance.now());
  player.onwaiting =
    player.onpause =
    player.onseeking =
      () => {
        tick();
        since = null;
      };
  window.addEventListener("pagehide", tick);
  setInterval(tick, 5000);
  function draw() {
    el("genres").replaceChildren(
      ...Array.from(menu.options, (o, i) =>
        button(
          o.textContent,
          () => {
            menu.selectedIndex = i;
            draw();
          },
          menu.selectedIndex === i,
        ),
      ),
    );

    queue = tracks.filter(
      (t) =>
        menu.selectedIndex === 0 ||
        (menu.selectedIndex === 1
          ? liked.includes(t.id)
          : menu.value === t.genre),
    );
    el("tracks").replaceChildren();
    for (const t of queue) {
      const row = document.createElement("div");
      row.append(
        button("▷ " + t.name, () => play(t)),
        button(
          "♥",
          () => {
            liked = liked.includes(t.id)
              ? liked.filter((x) => x !== t.id)
              : [...liked, t.id];
            put("liked", liked);
            draw();
          },
          liked.includes(t.id),
        ),
        button(t.blob ? "حذف" : "تنزيل", async () => {
          try {
            const cache = await storage();
            if (t.blob) {
              if (!confirm("حذف النسخة المحلية؟")) return;
              if (active === t) stop();
              await cache.delete(t.key);
              if (!t.src) {
                tracks = tracks.filter((x) => x !== t);
                liked = liked.filter((id) => id !== t.id);
                put("liked", liked);
              }
              delete t.blob;
            } else {
              const res = await fetch(t.src);
              if (
                !res.ok ||
                !res.headers.get("Content-Type")?.startsWith("audio/")
              )
                throw Error();
              await storeTrack(cache, t, await res.blob());
            }
            draw();
          } catch {
            alert("تعذّر تحديث التخزين المحلي. تحقّق من الاتصال والمساحة.");
          }
        }),
      );
      el("tracks").append(row);
    }
    if (!queue.length)
      el("tracks").textContent =
        menu.selectedIndex >= 3
          ? "لا تتوفر تسجيلات مرخّصة لهذه الفئة حاليًا. يمكنك إضافة ملفاتك الخاصة."
          : "لا توجد تسجيلات هنا.";
    report();
  }
  async function storeTrack(cache, t, blob) {
    t.key = new URL("./recordings/" + t.id, location.href).href;
    await cache.put(
      t.key,
      new Response(blob, {
        headers: {
          "X-Name": encodeURIComponent(t.name),
          "X-Genre": encodeURIComponent(t.genre),
        },
      }),
    );
    t.blob = blob;
  }
  el("files").onchange = async (e) => {
    try {
      const cache = await storage();
      for (const file of e.target.files) {
        if (!file.type.startsWith("audio/")) continue;
        const t = {
          id: crypto.randomUUID(),
          name: file.name,
          genre: el("genre").value,
        };
        await storeTrack(cache, t, file);
        tracks.push(t);
        draw();
      }
    } catch {
      alert("تعذّر حفظ التسجيل. تحقّق من المساحة.");
    }
    e.target.value = "";
  };
  menu.onchange = draw;
  section("audioTab", "الصوت", () => (panel.hidden = false));
  tracks = catalog;
  draw();
  (async () => {
    const cache = await storage();
    for (const key of await cache.keys()) {
      const res = await cache.match(key),
        id = key.url.split("/").pop();
      let t = catalog.find((x) => x.id === id);
      if (!t) {
        t = {
          id,
          name: decodeURIComponent(res.headers.get("X-Name")),
          genre: decodeURIComponent(res.headers.get("X-Genre")),
        };
        tracks.push(t);
      }
      t.key = key.url;
      t.blob = await res.blob();
    }
    draw();
  })().catch(() => (el("usage").textContent = "التخزين المحلي غير متاح"));
}
