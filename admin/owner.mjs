// Local operator interface. No HTTP listener, client credentials or browser write API.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, relative } from "node:path";
import { validate } from "../catalog.js";
const owner = "loam2003-ui",
  repo = "repos/" + owner + "/My-Qibla",
  branch = "noor-catalog";
const api = (path, body) =>
  JSON.parse(
    execFileSync(
      "gh",
      [
        "api",
        "--hostname",
        "github.com",
        path,
        ...(body ? ["-X", "PUT", "--input", "-"] : []),
      ],
      {
        input: body ? JSON.stringify(body) : undefined,
        encoding: "utf8",
        maxBuffer: 24000000,
      },
    ),
  );
export function authorize(login, info) {
  if (
    login !== owner ||
    info.owner.login !== owner ||
    info.permissions.admin !== true
  )
    throw Error("Owner account required");
}
export function approve(draft, ids) {
  if (!ids.length) throw Error("Specify reviewed record IDs");
  for (const id of ids) {
    const r = draft.find((r) => r.id === id);
    if (!r || r.status !== "review") throw Error("Missing review record");
    r.status = "published";
  }
  return validate(draft.filter((r) => r.status === "published"));
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [action, path, ...ids] = process.argv.slice(2);
  if (!path)
    throw Error(
      "owner.mjs pull|queue|review|publish|remove PRIVATE_FILE [ids...]",
    );
  if (!relative(process.cwd(), resolve(path)).startsWith(".."))
    throw Error("Keep the review queue outside the checkout");
  authorize(api("user").login, api(repo));
  const endpoint = repo + "/contents/catalog.json";
  const current = api(endpoint + "?ref=" + branch);
  if (action === "pull") {
    if (existsSync(path))
      throw Error("Choose a new file to avoid replacing local drafts");
    const rows = validate(JSON.parse(Buffer.from(current.content, "base64")));
    writeFileSync(path, JSON.stringify({ sha: current.sha, rows }, null, 2), {
      mode: 0o600,
      flag: "wx",
    });
  } else {
    const draft = JSON.parse(readFileSync(path, "utf8"));
    const rows = draft.rows;
    if (action === "queue")
      console.log(rows.map((r) => [r.id, r.type, r.status, r.title]));
    else if (action === "review")
      console.log(
        JSON.stringify(
          rows.filter((r) => ids.includes(r.id)),
          null,
          2,
        ),
      );
    else {
      if (current.sha !== draft.sha)
        throw Error("Catalog changed. Pull into a new file and reconcile.");
      if (!ids.length || !["publish", "remove"].includes(action))
        throw Error("Use publish or remove and explicit IDs");
      const live = validate(JSON.parse(Buffer.from(current.content, "base64")));
      // Ignore edits to every other record, including ones with a forged published flag.
      const selected = rows.filter((r) => ids.includes(r.id));
      const approved = action === "remove" ? [] : approve(selected, ids);
      const output = validate([
        ...live.filter((r) => !ids.includes(r.id)),
        ...approved,
      ]);
      const bytes = Buffer.from(JSON.stringify(output, null, 2));
      if (bytes.length > 950000)
        throw Error(
          "GitHub contents limit. Split large editions before publication.",
        );
      const response = api(endpoint, {
        message: "Owner review " + action + " " + ids.join(", "),
        content: bytes.toString("base64"),
        branch,
        sha: current.sha,
      });
      const pending = rows.filter(
        (r) => !ids.includes(r.id) && r.status !== "published",
      );
      writeFileSync(
        path,
        JSON.stringify(
          { sha: response.content.sha, rows: [...output, ...pending] },
          null,
          2,
        ),
        { mode: 0o600 },
      );
      console.log(response.commit.sha);
    }
  }
}
