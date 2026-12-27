import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { FEATURES, isOn, missing, setupRows } from "../lib/setup.ts";

test("a feature is on only when every value it needs is there, and values never leak", () => {
  for (const f of Object.values(FEATURES)) for (const n of f.needs) delete process.env[n];
  assert.ok(setupRows().every((r) => !r.on && r.missing.length && r.without));
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://secret.example";
  assert.deepEqual(missing("multiplayer"), ["NEXT_PUBLIC_SUPABASE_ANON_KEY"]);
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "secret-key";
  assert.ok(isOn("multiplayer"));
  assert.ok(!JSON.stringify(setupRows()).includes("secret"));
});

test("every value the code reads is on the checklist", () => {
  const listed = new Set([...Object.values(FEATURES).flatMap((f) => f.needs), "NODE_ENV", "AI_GATEWAY_API_KEY", "AI_GATEWAY_URL", "AI_FRIEND_MODEL"]);
  const root = new URL("../", import.meta.url);
  for (const dir of ["app/", "lib/", "components/"]) {
    for (const f of readdirSync(new URL(dir, root), { recursive: true }).filter((f) => /\.tsx?$/.test(f))) {
      const used = readFileSync(new URL(dir + f, root), "utf8").matchAll(/process\.env\.(\w+)/g);
      for (const [, name] of used) assert.ok(listed.has(name), `${dir}${f} reads ${name}: add it to FEATURES in lib/setup.ts`);
    }
  }
});
