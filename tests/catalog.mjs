import assert from "node:assert/strict";
import { authorize, approve } from "../admin/owner.mjs";
import { validate } from "../catalog.js";
const info = { owner: { login: "loam2003-ui" }, permissions: { admin: true } };
authorize("loam2003-ui", info);
assert.throws(() => authorize("another", info));
assert.throws(() =>
  authorize("loam2003-ui", { ...info, permissions: { admin: false } }),
);
const row = {
  id: "ext-check",
  title: "fixture",
  attribution: "test",
  type: "book",
  status: "review",
  source: "https://example.org",
  verified: "2025-02-01",
  evidence: "test",
  license: "link only",
};
assert.throws(() => validate([row]));
const [ok] = approve([{ ...row }], [row.id]);
for (const change of [
  { status: "draft" },
  { source: "javascript:alert(1)" },
  { license: "unknown" },
  { evidence: "" },
  { type: "reciter" },
  { verified: "2999-02-01" },
])
  assert.throws(() => validate([{ ...ok, ...change }]));
assert.throws(() => validate([ok, ok]));
assert.throws(() => approve([ok], [ok.id]));
console.log(
  "PASS owner role, review gate, duplicate ID, missing evidence, unsafe URL and license rejection",
);
