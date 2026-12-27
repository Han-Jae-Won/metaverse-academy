// Lets tests load files that import each other the way Next.js does: "./types" for types.ts, "@/lib/x" for lib/x.ts.
import { existsSync } from "node:fs";
import { register } from "node:module";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);

export async function resolve(specifier, context, next) {
  // guards against use in the browser; there is nothing to guard in a test
  if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
  const inProject = context.parentURL?.startsWith(root.href) && !context.parentURL.includes("/node_modules/");
  if (inProject && /^(\.\.?|@)\//.test(specifier)) {
    const base = specifier.startsWith("@/") ? new URL(specifier.slice(2), root) : new URL(specifier, context.parentURL);
    for (const end of ["", ".ts", "/index.ts"]) {
      const file = new URL(base.href + end);
      if (/\.\w+$/.test(file.pathname) && existsSync(fileURLToPath(file))) return next(file.href, context);
    }
  }
  return next(specifier, context);
}

/** Call once, then load with `await import(...)`. */
export const useTsImports = () => register(import.meta.url);
