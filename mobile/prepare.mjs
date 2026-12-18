import {
  copyFileSync,
  cpSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { build } from "esbuild";
mkdirSync("www", { recursive: true });
for (const file of [
  "index.html",
  "app.js",
  "settings.js",
  "schedule.js","amaal.js","amaal.css",
  "updates.js","shelf.js","shelf.css","catalog.js","imports.js",
  "settings.css",
  "library.js",
  "quran.js",
  "audio.js",
  "ui.js",
  "tools.js",
  "backup.js",
  "flow.js",
  "icons.js",
  "library.css",
  "dashboard.css",
  "icon.png",
  "icon-192.png",
  "icon-512.png",
  "manifest.webmanifest",
  "SOURCES.md",
]) {
  copyFileSync("../" + file, "www/" + file);
}
cpSync("../data", "www/data", { recursive: true });
cpSync("../vendor","www/vendor",{recursive:true});
if (
  createHash("sha256")
    .update(readFileSync("www/data/quran.txt"))
    .digest("hex") !==
  "bf4f57b968d03f4131c070b1e285da9be0e0a108a21c910e872801ca273312c8"
)
  throw Error("Unexpected Quran digest");
function change(file, pattern, replacement) {
  const path = "www/" + file,
    original = readFileSync(path, "utf8");
  const adapted = original.replace(pattern, replacement);
  if (original === adapted)
    throw Error("Missing Android integration point in " + file);
  writeFileSync(path, adapted);
}
// Android assets are served locally by Capacitor, independently of PWA cache versions.
change("app.js", /if\('serviceWorker'in navigator\)[^\n]+/, "");
change(
  "app.js",
  "'absolute device orientation (may be magnetic)'",
  "'اتجاه الجهاز (قد يكون مغناطيسيًا)'",
);
change(
  "app.js",
  "function orientation(event){",
  "function orientation(event){if(window.androidHeading && !event.nativeHeading)return;",
);
change(
  "index.html",
  "</body>",
  '<script type="module" src="android.js"></script></body>',
);
change(
  "backup.js",
  /const url = URL.createObjectURL\(file\),[\s\S]*?status.textContent = "تأكّد[^;]+;/,
  `
 const {saveEncrypted}=await import('./android.js')
 await saveEncrypted(file,'noor-'+day()+'.noor')
 status.textContent="حُفظت النسخة المشفرة في المكان الذي اخترته."
`,
);
await build({
  entryPoints: ["android-entry.js"],
  outfile: "www/android.js",
  bundle: true,
  format: "esm",
  target: "chrome89",
});
