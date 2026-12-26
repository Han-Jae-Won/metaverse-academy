import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(new URL("..", import.meta.url).pathname);
const readme = readFileSync(resolve(root, "README.md"), "utf8");

/** Paths that look like repository files or directories inside backticks in README.md. */
const PATH_PREFIXES = ["app/", "components/", "lib/", "db/", "docs/", "public/", "scripts/"];

test("file paths mentioned in README.md exist in the repository", () => {
  const matches = [...readme.matchAll(/`([^`\n]+)`/g)].map((m) => m[1].trim());
  const candidates = matches.filter((p) => {
    if (!PATH_PREFIXES.some((prefix) => p.startsWith(prefix))) return false;
    // Skip dynamic route patterns, globs, and virtual analytics paths
    if (p.includes("*") || p.includes("<") || p.includes(">") || p.includes("[") || p.includes("]")) return false;
    if (p.startsWith("app/campus/") && p.split("/").length > 2) return false;
    return true;
  });

  const missing = [];
  for (const p of candidates) {
    // Allow shorthand filenames mentioned in a table or directory context like "components/ui/LabArt.tsx"
    const full = resolve(root, p);
    if (!existsSync(full)) missing.push(p);
  }
  assert.deepEqual(missing, [], `README.md references missing paths: ${missing.join(", ")}`);
});
