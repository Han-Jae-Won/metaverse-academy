// Copies the Pyodide runtime into public/ so the Python practice room works without a CDN.
import { cpSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";

const src = join(process.cwd(), "node_modules", "pyodide");
const dest = join(process.cwd(), "public", "pyodide");
if (!existsSync(src)) process.exit(0);
mkdirSync(dest, { recursive: true });
for (const f of readdirSync(src)) {
  if (/\.(wasm|zip|json|mjs|js)$/.test(f) && !f.endsWith(".d.ts") && f !== "package.json") {
    cpSync(join(src, f), join(dest, f));
  }
}
console.log("pyodide copied to public/pyodide");
