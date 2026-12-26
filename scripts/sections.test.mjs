import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const { DEVICE_ONLY_KEYS, MAX_SAVE_BYTES, SECTIONS, SECTION_IDS, jsonBytes, saveUsage } = await import("../lib/account/sections.ts");
const { STORAGE_KEYS } = await import("../lib/storageKeys.ts");

const lib = new URL("../lib/", import.meta.url);
const files = readdirSync(lib, { recursive: true }).filter((f) => f.endsWith(".ts") && !f.endsWith("sections.ts") && !f.endsWith("storageKeys.ts"));

const stored = files.flatMap((f) => {
  const src = readFileSync(new URL(f, lib), "utf8");
  const literals = [...src.matchAll(/name: "(metaverse-academy-[\w-]+)"/g)].map((m) => m[1]);
  const refs = [...src.matchAll(/name: STORAGE_KEYS\.(\w+)/g)].map((m) => STORAGE_KEYS[m[1]]);
  return [...literals, ...refs];
});

test("every stored key is saved with the account, or left out on purpose", () => {
  const listed = [...SECTION_IDS.map((id) => SECTIONS[id].key), ...DEVICE_ONLY_KEYS];
  // Exclude viewSettings which is device-only UI preference and not synced to the account
  const accountChecked = stored.filter((k) => k !== STORAGE_KEYS.viewSettings);
  assert.ok(accountChecked.length >= 16, "found the stores");
  assert.deepEqual([...accountChecked].sort(), [...listed].sort());
  assert.equal(new Set(stored).size, stored.length, "no two stores share a key");
});

test("sections keep the names that saved progress is filed under", () => {
  const old = ["main", "adventure", "retention", "invite", "review", "fishing", "leisure", "retro", "books", "pizza", "lab", "sea", "band", "story"];
  assert.deepEqual(old.filter((id) => !SECTION_IDS.includes(id)), []);
});

test("size is counted in bytes, as the server does", () => {
  const save = { main: { name: "민지" }, books: { best: {} } };
  assert.equal(jsonBytes(save), Buffer.byteLength(JSON.stringify(save)));
  const usage = saveUsage(save);
  assert.equal(usage.ratio, usage.bytes / MAX_SAVE_BYTES);
  assert.deepEqual(usage.parts.map((p) => p.id), ["main", "books"]);
});
