/** A listening script as its lines. No imports, so scripts/courses.test.mjs can run it. */
export type ScriptLine = { who?: "W" | "M"; text: string };

export const scriptLines = (script: string): ScriptLine[] =>
  script
    .split("\n")
    .map((line): ScriptLine => {
      const m = /^([WM]):\s*(.*)$/.exec(line.trim());
      return m ? { who: m[1] as "W" | "M", text: m[2] } : { text: line.trim() };
    })
    .filter((l) => l.text);
