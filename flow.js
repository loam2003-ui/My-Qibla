import { el, button } from "./ui.js";
// Keep a window around the chosen verse. Grow it at both edges without changing the scroll anchor.
export function flow(rows, initial, onSelect) {
  const box = el("stream");
  let first = Math.max(0, initial - 10),
    end = first,
    active = initial,
    frame;
  function line(index) {
    const row = rows[index],
      b = button("", () => seek(index));
    b.dataset.index = index;
    const tag = document.createElement("small"),
      text = document.createElement("span");
    tag.textContent = row[1];
    text.textContent = row[3];
    b.append(tag, text);
    return b;
  }
  function extend() {
    const stop = Math.min(end + 24, rows.length);
    while (end < stop) box.append(line(end++));
  }
  function select(index) {
    const entry = box.querySelector('[data-index="' + index + '"]');
    box.querySelector("[aria-current]")?.removeAttribute("aria-current");
    entry.setAttribute("aria-current", "true");
    if (index !== active) {
      active = index;
      onSelect(rows[index]);
    }
  }
  function seek(index) {
    const entry = box.querySelector('[data-index="' + index + '"]');
    if (!entry) return;
    select(index);
    box.scrollTop +=
      entry.getBoundingClientRect().top - box.getBoundingClientRect().top;
  }
  function update() {
    if (!box.clientHeight) return;
    if (
      box.scrollHeight - box.scrollTop - box.clientHeight < 500 &&
      end < rows.length
    )
      extend();
    if (box.scrollTop < 120 && first > 0) {
      const before = box.scrollHeight,
        stop = Math.max(0, first - 16);
      while (first > stop) box.prepend(line(--first));
      box.scrollTop += box.scrollHeight - before;
    }
    const rect = box.getBoundingClientRect();
    const lineAt = document
      .elementFromPoint(rect.left + rect.width / 2, rect.top + 20)
      ?.closest("#stream button");
    if (lineAt) select(+lineAt.dataset.index);
  }
  box.replaceChildren();
  extend();
  seek(initial);
  box.onscroll = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  };
  return {
    align: () => seek(active),
    dispose: () => {
      cancelAnimationFrame(frame);
      box.onscroll = null;
      box.replaceChildren();
    },
  };
}
