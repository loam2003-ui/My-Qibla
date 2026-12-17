import { normalize, button, el, get, put } from "./ui.js";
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
    ["93", "الضحى"],
    ["95", "التين"],
    ["96", "العلق"],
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
  const extra = [
    "لطميات",
    "مناجاة",
    "أناشيد",
    "مواليد",
    "محاضرات ومجالس",
    "أذان",
  ];
  for (const s of extra) {
    menu.add(new Option(s));
    el("genre").add(new Option(s));
  }
  for (const s of ["التنزيلات", "سجل الاستماع", "أحدث الإصدارات"])
    menu.add(new Option(s));
  const data = get("listen", {
    lists: [],
    history: [],
    positions: {},
    follow: [],
    speed: 1,
  });
  const save = () => put("listen", data);
  let rows = [],
    timer,
    available = [],
    profile = null;
  panel
    .querySelector("h3")
    .insertAdjacentHTML(
      "afterend",
      `<div class="shelfTools"><input type="search" id="trackSearch" placeholder="ابحث عن تسجيل أو رادود" aria-label="بحث صوتي"><button id="artists">الرواديد</button></div><div id="directory" hidden><div class="shelfTools"><select id="country" aria-label="الدولة"></select><select id="occasionFilter" aria-label="المناسبة"></select></div><div id="profiles"></div></div><div id="resumeAudio"></div>`,
    );
  el("transport").insertAdjacentHTML(
    "afterend",
    `<div class="shelfTools"><button id="loopAudio">تكرار</button><button id="randomAudio">عشوائي</button><select aria-label="السرعة" id="speed"></select><select id="sleep" aria-label="مؤقت النوم"><option value="0">مؤقت النوم</option><option value="5">٥ دقائق</option><option value="15">١٥ دقيقة</option><option value="30">٣٠ دقيقة</option><option value="60">ساعة</option></select></div><div class="shelfTools"><select id="myLists" aria-label="قوائمي"></select><button id="addList">قائمة جديدة</button><button id="dropList">حذف القائمة</button></div><small id="rights"></small>`,
  );
  const lists = el("myLists"),
    speed = el("speed");
  const list = () => data.lists[lists.selectedIndex - 1];
  function fill() {
    lists.replaceChildren(
      new Option("كل التسجيلات"),
      ...data.lists.map((x) => new Option(x.name)),
    );
  }
  fill();
  lists.onchange = () => {
    menu.selectedIndex = 0;
    draw();
  };
  el("addList").onclick = () => {
    const name = prompt("اسم القائمة")?.trim().slice(0, 70);
    if (!name) return;
    data.lists.push({ name, ids: [] });
    save();
    fill();
    draw();
  };
  el("dropList").onclick = () => {
    if (list() && confirm("حذف القائمة دون الملفات؟")) {
      data.lists.splice(lists.selectedIndex - 1, 1);
      save();
      fill();
      draw();
    }
  };
  for (const n of [0.5, 0.75, 1, 1.25, 1.5, 2])
    speed.add(new Option(n + "×", n));
  speed.value = data.speed;
  speed.onchange = () => {
    data.speed = player.playbackRate = Number(speed.value);
    save();
  };
  el("loopAudio").onclick = (e) => {
    player.loop = !player.loop;
    e.target.setAttribute("aria-pressed", player.loop);
  };
  el("randomAudio").onclick = (e) => {
    data.shuffle = !data.shuffle;
    save();
    e.target.setAttribute("aria-pressed", !!data.shuffle);
  };
  el("randomAudio").setAttribute("aria-pressed", !!data.shuffle);
  el("sleep").onchange = (e) => {
    clearTimeout(timer);
    if (+e.target.value)
      timer = setTimeout(() => {
        player.pause();
        e.target.value = "0";
      }, +e.target.value * 60000);
  };
  function remember() {
    if (!active || !Number.isFinite(player.currentTime)) return;
    data.positions[active.id] = player.ended ? 0 : player.currentTime;
    data.history = [
      active.id,
      ...data.history.filter((id) => id !== active.id),
    ].slice(0, 150);
    save();
  }
  const lookup = (id) => tracks.find((t) => t.id === id);
  const matches = (s, q) => normalize(s).includes(q);
  function directory() {
    const box = el("profiles"),
      country = el("country").selectedIndex ? el("country").value : "",
      occasion = el("occasionFilter").selectedIndex
        ? el("occasionFilter").value
        : "";
    box.replaceChildren();
    const artists = rows.filter(
      (x) =>
        x.type === "reciter" &&
        (!country || x.country === country) &&
        matches(x.title, normalize(el("trackSearch").value)) &&
        (!occasion ||
          tracks.some((t) => t.artistId === x.id && t.occasion === occasion)),
    );
    for (const a of artists) {
      const card = document.createElement("article");
      card.className = "artist";
      card.append(
        button(
          a.title + " · " + a.country,
          () => {
            profile = profile === a.id ? null : a.id;
            directory();
          },
          profile === a.id,
        ),
      );
      if (profile === a.id) {
        const bio = document.createElement("p");
        bio.textContent = a.bio || a.attribution;
        const link = document.createElement("a");
        link.href = a.channel;
        link.rel = "noopener noreferrer";
        link.target = "_blank";
        link.textContent = "القناة الرسمية";
        card.append(
          bio,
          link,
          button(
            "متابعة",
            () => {
              data.follow = data.follow.includes(a.id)
                ? data.follow.filter((x) => x !== a.id)
                : [...data.follow, a.id];
              save();
              directory();
            },
            data.follow.includes(a.id),
          ),
        );
        for (const album of rows.filter(
          (r) => r.type === "album" && r.artistId === a.id,
        )) {
          const h = document.createElement("h4");
          h.textContent = album.title + " " + (album.release || "");
          card.append(h);
        }
        for (const t of tracks.filter(
          (t) => t.artistId === a.id && (!occasion || t.occasion === occasion),
        ))
          card.append(button(t.name + " " + (t.release || ""), () => play(t)));
      }
      box.append(card);
    }
    if (!artists.length)
      box.textContent = "لا توجد ملفات موثّقة مطابقة حالياً.";
  }
  el("artists").onclick = () => {
    el("directory").hidden = !el("directory").hidden;
    directory();
  };
  for (const k of ["country", "occasionFilter"])
    el(k).onchange = () => {
      directory();
      draw();
    };
  el("trackSearch").oninput = () => {
    draw();
    directory();
  };
  if ("mediaSession" in navigator)
    for (const [action, fn] of Object.entries({
      play: () => player.play(),
      pause: () => player.pause(),
      nexttrack: () => move(1),
      previoustrack: () => move(-1),
      seekto: (e) => (player.currentTime = e.seekTime),
    }))
      try {
        navigator.mediaSession.setActionHandler(action, fn);
      } catch {}
  let playRequest = 0;
  function stop() {
    playRequest++;
    remember();
    player.pause();
    player.removeAttribute("src");
    player.load();
    if (url) URL.revokeObjectURL(url);
    active = null;
    el("playing").textContent = "";
  }
  async function play(track, resume = false) {
    if (!track) return;
    stop();
    active = track;
    el("rights").textContent = track.attribution
      ? [track.attribution, track.license, track.source].join(" · ")
      : "";
    if ("mediaSession" in navigator && window.MediaMetadata)
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.name,
        artist: track.attribution || (track.src ? "Aaqib Azeez" : "ملف شخصي"),
      });
    el("playing").textContent = track.name;
    const request = playRequest;
    const start = resume ? data.positions[track.id] || 0 : 0;
    try {
      let source = track.blob;
      // WebKit can stall when a service worker forwards a ranged media request.
      // Buffer only our small, same-origin CC0 files. Never cache a stream-only item.
      if (
        !source &&
        track.src?.startsWith("./data/") &&
        !window.Capacitor?.isNativePlatform?.()
      ) {
        el("playing").textContent = "جارٍ التحميل · " + track.name;
        const res = await fetch(track.src);
        if (!res.ok) throw Error();
        source = await res.blob();
        if (request !== playRequest) return;
      }
      player.src = source ? (url = URL.createObjectURL(source)) : track.src;
      el("playing").textContent = track.name;
      player.playbackRate = data.speed;
      if (resume) player.currentTime = start;
      await player.play();
      remember();
      draw();
    } catch (e) {
      if (request !== playRequest) return;
      if (e.name === "NotAllowedError") {
        el("playing").textContent =
          "التسجيل جاهز. اضغط تشغيل في المشغّل للسماح بالصوت.";
        return;
      }
      if (e.name !== "AbortError")
        el("playing").textContent =
          "تعذّر التشغيل. تحقق من الاتصال أو صيغة التسجيل.";
    }
  }
  function move(n) {
    const i = queue.indexOf(active);
    if (data.shuffle && queue.length > 1)
      return play(
        queue[
          (i + 1 + Math.floor(Math.random() * (queue.length - 1))) %
            queue.length
        ],
      );
    play(queue[i + n]);
  }
  player.onended = () => move(1);
  el("transport").append(
    button("السابق", () => move(-1)),
    button("التالي", () => move(1)),
  );
  function tick() {
    remember();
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
            lists.selectedIndex = 0;
            menu.selectedIndex = i;
            draw();
          },
          menu.selectedIndex === i,
        ),
      ),
    );

    const filter = menu.value;
    const last = lookup(data.history[0]);
    el("resumeAudio").replaceChildren(
      ...(last
        ? [button("تابع الاستماع · " + last.name, () => play(last, true))]
        : []),
    );
    queue = (
      list()
        ? list().ids.map(lookup).filter(Boolean)
        : filter === "سجل الاستماع"
          ? data.history.map(lookup).filter(Boolean)
          : filter === "أحدث الإصدارات"
            ? tracks
                .filter((t) => t.release)
                .sort((a, b) => b.release.localeCompare(a.release))
            : tracks.filter(
                (t) =>
                  !menu.selectedIndex ||
                  (menu.selectedIndex === 1
                    ? liked.includes(t.id)
                    : filter === "التنزيلات"
                      ? t.blob
                      : t.genre === filter),
              )
    ).filter(
      (t) =>
        matches(
          t.name + " " + (t.attribution || ""),
          normalize(el("trackSearch").value),
        ) &&
        (!el("occasionFilter").selectedIndex ||
          t.occasion === el("occasionFilter").value),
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
              if (!t.src) {
                data.history = data.history.filter((id) => id !== t.id);
                delete data.positions[t.id];
                for (const l of data.lists)
                  l.ids = l.ids.filter((id) => id !== t.id);
                save();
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
      if (t.download === false && !t.blob) row.lastChild.remove();
      if (data.lists.length)
        row.append(
          button(list() ? "−" : "+", () => {
            const l =
              list() ||
              data.lists[
                Number(
                  prompt(
                    data.lists.map((x, i) => i + 1 + " · " + x.name).join("\n"),
                  ),
                ) - 1
              ];
            if (!l) return;
            if (list()) l.ids = l.ids.filter((x) => x !== t.id);
            else if (!l.ids.includes(t.id)) l.ids.push(t.id);
            save();
            draw();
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
  tracks = [...catalog];
  draw();
  (async () => {
    const cache = await storage();
    for (const key of await cache.keys()) {
      const res = await cache.match(key),
        id = key.url.split("/").pop();
      let t = tracks.find((x) => x.id === id);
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

  return {
    find: (q) => tracks.filter((t) => matches(t.name, q)),
    play: (t) => {
      el("audioTab").click();
      play(t);
    },
    update(next) {
      rows = next;
      const updated = rows.filter(
        (x) => x.type === "audio" && x.license !== "link only",
      );
      tracks = tracks.filter(
        (t) => !t.id.startsWith("ext-") || updated.some((x) => x.id === t.id),
      );
      for (const x of updated) {
        const t = lookup(x.id) || { id: x.id };
        if (!lookup(x.id)) tracks.push(t);
        Object.assign(t, {
          name: x.title,
          genre: x.category,
          src: x.url,
          artistId: x.artistId,
          occasion: x.occasion,
          release: x.release,
          attribution: x.attribution,
          source: x.source,
          license: x.license,
          download: x.download,
        });
      }
      el("country").replaceChildren(
        new Option("كل الدول"),
        ...Array.from(
          new Set(
            rows.filter((x) => x.type === "reciter").map((x) => x.country),
          ),
          (v) => new Option(v),
        ),
      );
      el("occasionFilter").replaceChildren(
        new Option("جميع المناسبات"),
        ...Array.from(
          new Set(
            rows.filter((x) => x.type === "occasion").map((x) => x.title),
          ),
          (v) => new Option(v),
        ),
      );
      directory();
      draw();
    },
  };
}
