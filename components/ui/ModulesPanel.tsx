"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { MODULE_KINDS, PY_MODULES, type ModuleKind, type PyModule } from "@/lib/pyModules";
import { Modal } from "./Modal";

/** A shelf of open-source Python modules: what each is for, with a few lines to get the feel. Nothing runs here. */
export function ModulesPanel() {
  const [kind, setKind] = useState<ModuleKind | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Modal title="오픈소스 파이썬 모듈 책장" wide>
      <p className="break-keep leading-relaxed text-slate-700">
        모듈은 다른 사람이 만들어 둔 기능 묶음이에요. 오픈소스 모듈은 코드가 공개되어 있어, 라이선스만 지키면 누구나 무료로 쓰고 고칠 수 있어요. 많이 쓰이는 {PY_MODULES.length}가지를 소개할게요.
      </p>
      <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="종류">
        {[{ id: null, name: "모두" }, ...MODULE_KINDS].map((k) => (
          <button
            key={k.name}
            onClick={() => setKind(k.id)}
            aria-pressed={kind === k.id}
            className={`min-h-10 rounded-full px-3.5 text-sm font-semibold pointer-coarse:min-h-11 ${kind === k.id ? "bg-ink text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
          >
            {k.name}
          </button>
        ))}
      </div>
      {MODULE_KINDS.filter((k) => !kind || k.id === kind).map((k) => (
        <section key={k.id} className="mt-5">
          <h3 className="mb-2 font-bold text-ink">{k.name}</h3>
          <ul className="grid items-start gap-2 sm:grid-cols-2">
            {PY_MODULES.filter((m) => m.kind === k.id).map((m) => (
              <li key={m.pip} className={open === m.pip ? "sm:col-span-2" : ""}>
                <ModuleCard m={m} open={open === m.pip} onToggle={() => setOpen(open === m.pip ? null : m.pip)} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <div className="mt-6 break-keep rounded-2xl bg-slate-100 px-4 py-3.5 text-[15px] leading-relaxed text-slate-700">
        <p className="font-bold text-ink">내 컴퓨터에서 써 보려면</p>
        <p className="mt-1">
          파이썬을 설치하고 명령 창에 <code className="rounded bg-white px-1.5 py-0.5 font-mono text-ink">pip install 이름</code>을 써요. 이름이 비슷한 가짜 모듈도 있으니 철자를 꼭 확인하세요. 어린이는 어른과 함께 설치해요.
        </p>
      </div>
    </Modal>
  );
}

function ModuleCard({ m, open, onToggle }: { m: PyModule; open: boolean; onToggle: () => void }) {
  return (
    <div className="rounded-2xl bg-slate-100">
      <button onClick={onToggle} aria-expanded={open} data-module={m.pip} className="block min-h-16 w-full rounded-2xl px-4 py-3 text-left transition hover:bg-slate-200">
        <span className="block text-[17px] font-bold text-ink">{m.name}</span>
        <span className="mt-0.5 block break-keep text-sm text-slate-700">{m.line}</span>
      </button>
      {open && (
        <div className="rise gap-5 px-4 pb-4 pt-1 sm:grid sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <p className="text-sm font-semibold text-ink">이런 데 써요</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[15px] text-slate-700">
              {m.uses.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-slate-700">
              설치: <code className="font-mono text-ink">pip install {m.pip}</code>
              <br />
              라이선스: {m.license}
            </p>
            <a href={m.home} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent hover:underline">
              공식 사이트 (영어) <ExternalLink size={15} />
            </a>
          </div>
          <figure className="min-w-0">
            <figcaption className="text-sm font-semibold text-ink">코드 맛보기</figcaption>
            <pre className="mt-1 overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-[13px] leading-6 text-emerald-200">{m.taste}</pre>
          </figure>
        </div>
      )}
    </div>
  );
}
