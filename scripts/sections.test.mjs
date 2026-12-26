import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { DEVICE_ONLY_KEYS, MAX_SAVE_BYTES, SECTIONS, SECTION_IDS, jsonBytes, saveUsage } from "../lib/account/sections.ts";

const lib = new URL("../lib/", import.meta.url);
const files = readdirSync(lib, { recursive: true }).filter((f) => f.endsWith(".ts") && !f.endsWith("sections.ts"));
const stored = files.flatMap((f) => [...readFileSync(new URL(f, lib), "utf8").matchAll(/name: "(metaverse-academy-[\w-]+)"/g)].map((m) => m[1]));

test("every stored key is saved with the account, or left out on purpose", () => {
  const listed = [...SECTION_IDS.map((id) => SECTIONS[id].key), ...DEVICE_ONLY_KEYS];
  assert.ok(stored.length >= 16, "found the stores");
  assert.deepEqual([...stored].sort(), [...listed].sort());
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
