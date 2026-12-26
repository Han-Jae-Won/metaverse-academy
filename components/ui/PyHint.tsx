import { explainPython } from "@/lib/pyHint";

/** The easy one-line version of a Python error, with the line it is about. `code` is what was run. */
export function PyHint({ error, code }: { error: string; code: string }) {
  const hint = explainPython(error);
  if (!hint) return null;
  const wrong = hint.line ? code.split("\n")[hint.line - 1]?.trim() : "";
  return (
    <div role="status" data-pyhint className="break-keep bg-amber-50 px-4 py-3 text-sm text-amber-950">
      <p className="font-semibold">
        {hint.line ? <b>{hint.line}번째 줄: </b> : null}
        {hint.text}
      </p>
      {wrong && <code className="mt-1.5 block overflow-x-auto whitespace-pre rounded-lg bg-white px-2.5 py-1.5 font-mono text-rose-700">{wrong}</code>}
    </div>
  );
}
