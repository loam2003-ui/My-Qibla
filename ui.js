export const el = (id) => document.getElementById(id);
export function button(label, action, pressed) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = action;
  if (pressed !== undefined) b.setAttribute("aria-pressed", pressed);
  return b;
}
export const day = () => new Date().toLocaleDateString("sv-SE");
export function get(key, def) {
  try {
    return JSON.parse(localStorage.getItem("mq-" + key)) ?? def;
  } catch {
    return def;
  }
}
export function put(key, value) {
  try {
    localStorage.setItem("mq-" + key, JSON.stringify(value));
    return true;
  } catch {
    alert("تعذّر الحفظ على الجهاز. تحقّق من المساحة.");
    return false;
  }
}
export const normalize = (s) =>
  s
    .normalize("NFKD")
    .replace(/[٠-٩۰-۹]/g, (c) => String(c.charCodeAt(0) & 15))
    .replace(/[\p{M}ـۖ-ۭ]/gu, "")
    .replace(/ٱ/g, "ا")
    .replace(/ک/g, "ك")
    .replace(/[ىی]/g, "ي")
    .trim();
