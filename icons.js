const paths = {
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M6 9l2 1m8 0 2-1",
  key: "M14 13a5 5 0 1 0-3-3L3 18v3h4v-3h3v-2zM17 7h.1",
  pages: "M5 4h13v15H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M6 19v2h15V7M7 9h7m-7 4h5",
  dome: "M3 21h18M5 20v-8h14v8M7 12C3 8 11 6 12 3c1 3 9 5 5 9M10 20v-4a2 2 0 0 1 4 0v4M12 3V1",
  sun: "M2 18h20M5 21h14M6 15a6 6 0 0 1 12 0M12 2v3M3 6l2 2m16-2-2 2M1 13h2m18 0h2",
  calendar: "M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 14h2m3 0h2m-7 3h2",
  sound: "M3 16v-5a9 9 0 0 1 18 0v5M3 13h4v7H5q-2 0-2-2zm18 0h-4v7h2q2 0 2-2z",
  check: "M8 4h12v17H4V4h4m0-2h8v5H8zM8 14l3 3 5-6",
  ring: "M12 3a9 9 0 1 0 9 9M16 3l1 4 4 1-4 1-1 4-1-4-4-1 4-1zM8 13l3 3 2-2",
  compass: "M12 2a10 10 0 1 1-.01 0M16 7l-2 7-6 3 2-7z",
  scroll:
    "M5 20V5a2 2 0 0 1 2-2h12v14M7 21h12a2 2 0 0 0 2-2v-2H9v2a2 2 0 1 1-4 0M9 8h6m-6 4h4",
  night: "M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z",
  settings:
    "M3 6h7m4 0h7M3 12h3m4 0h11M3 18h11m4 0h3M10 4h4v4h-4zM6 10h4v4H6zM14 16h4v4h-4z",
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  kaaba: "M3 6l9-3 9 3v13l-9 3-9-3zM3 6l9 3 9-3M3 10l9 3 9-3M12 9v13",
  mark: "M6 3h12v18l-6-4-6 4z",
};
export function icon(kind) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  node.setAttribute("viewBox", "0 0 24 24");
  node.setAttribute("aria-hidden", "true");
  node.classList.add("glyph");
  node.innerHTML = '<path d="' + paths[kind] + '"/>';
  return node;
}
for (const [id, name] of Object.entries({
  navCounter: "ring",
  navDaily: "check",
  navCalendar: "calendar",
  navWorship: "book",
  navQibla: "compass",
  navPrayers: "sun",
})) {
  document.querySelector("#" + id + " span").replaceChildren(icon(name));
}
document.getElementById("settingsButton").replaceChildren(icon("settings"));
document
  .querySelectorAll(".center,.camera-kaaba")
  .forEach((x) => x.replaceChildren(icon("kaaba")));
function times() {
  document
    .querySelectorAll(".prayer-symbol:not(:has(svg))")
    .forEach((x) =>
      x.replaceChildren(
        icon(
          ["Imsak", "Isha", "Maghrib"].includes(x.parentNode.dataset.key)
            ? "night"
            : "sun",
        ),
      ),
    );
}
new MutationObserver(times).observe(document.getElementById("times"), {
  childList: true,
});
times();
