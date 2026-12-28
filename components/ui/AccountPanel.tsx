"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { clearDevice, createAccount, deleteAccount, hasLocalProgress, login, logout, replaceCode, startAccountSync, useAccount } from "@/lib/account/client";
import { CODE_LENGTH, formatCode, normalizeCode } from "@/lib/account/code";
import { download } from "@/lib/cardArt";
import { codeCard } from "@/lib/codeCard";
import { useStore } from "@/lib/store";
import { Button, Modal } from "./Modal";
import { SaveSize } from "./SaveSize";

/** Keeps saving in the background. Put it on every page where progress can change. */
export function AccountSync() {
  useEffect(startAccountSync, []);
  return null;
}

/** Hidden until the server has somewhere to save. */
export function AccountButton({ className = "", short = false }: { className?: string; short?: boolean }) {
  const { enabled, accountId, expired, failed } = useAccount();
  const setPanel = useStore((s) => s.setPanel);
  if (!enabled) return null;
  const label = !accountId ? (short ? "기록 저장" : "기록 저장·이어하기") : expired ? "다시 로그인" : failed ? "저장 대기 중" : "기록 저장됨";
  return (
    <button onClick={() => setPanel("account")} className={className}>
      {label}
    </button>
  );
}

export function AccountPanel() {
  const accountId = useAccount((s) => s.accountId);
  const expired = useAccount((s) => s.expired);
  /** A new code is shown once; the server only keeps a scrambled copy. */
  const [code, setCode] = useState<string | null>(null);
  return (
    <Modal title="학습 기록 저장" locked={code ? "코드를 적거나 저장한 다음 ‘적어 뒀어요’를 눌러 주세요" : undefined}>
      {code ? (
        <NewCode code={code} onDone={() => setCode(null)} />
      ) : accountId && !expired ? (
        <LoggedIn onCode={setCode} />
      ) : (
        <LoggedOut onCode={setCode} expired={expired} />
      )}
    </Modal>
  );
}

/** Runs one request at a time and shows its error. */
function useTask() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async (job: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await job();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };
  return { busy, error, run };
}

const ErrorLine = ({ children }: { children: ReactNode }) =>
  children ? (
    <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
      {children}
    </p>
  ) : null;

function LoggedOut({ onCode, expired }: { onCode: (c: string) => void; expired: boolean }) {
  const { busy, error, run } = useTask();
  const [input, setInput] = useState("");
  const [askMerge, setAskMerge] = useState(false);
  const showToast = useStore((s) => s.showToast);
  const setPanel = useStore((s) => s.setPanel);
  const code = normalizeCode(input);

  const enter = (keepLocal: boolean) =>
    run(async () => {
      setAskMerge(false);
      await login(code, keepLocal);
      showToast("기록을 불러왔어요! 이어서 해 봐요");
      setPanel(null);
    });

  return (
    <div className="space-y-5 text-slate-700">
      {expired && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">
          로그인이 끝났어요. 학습 코드를 다시 넣으면 이어서 저장돼요. 이 기기의 기록은 그대로 있어요.
        </p>
      )}
      <ErrorLine>{error}</ErrorLine>
      {!expired && (
        <section className="rounded-2xl bg-slate-50 p-4">
          <h3 className="font-bold text-ink">처음이에요</h3>
          <p className="mt-1 text-sm">학습 코드를 받으면 지금까지의 진도·코인·수료증이 저장돼요. 이메일이나 전화번호는 필요 없어요.</p>
          <Button className="mt-3 w-full" disabled={busy} onClick={() => run(async () => onCode(await createAccount()))}>
            {busy ? "잠시만요…" : "내 학습 코드 받기"}
          </Button>
        </section>
      )}
      <form
        className="rounded-2xl bg-slate-50 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (code.length !== CODE_LENGTH) return;
          if (!expired && hasLocalProgress()) setAskMerge(true);
          else void enter(expired);
        }}
      >
        <label htmlFor="study-code" className="font-bold text-ink">
          학습 코드가 있어요
        </label>
        <input
          id="study-code"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setAskMerge(false);
          }}
          placeholder="예: ABCD-EFGH-JKMN"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="mt-2 w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-2.5 text-center font-mono text-lg uppercase tracking-wider outline-none focus:border-accent"
        />
        {askMerge ? (
          <div className="mt-3 space-y-2">
            <p className="text-sm font-semibold">이 기기에도 학습 기록이 있어요. 어떻게 할까요?</p>
            <Button className="w-full" disabled={busy} onClick={() => enter(true)}>
              내 기록이에요, 합칠래요
            </Button>
            <Button variant="ghost" className="w-full" disabled={busy} onClick={() => enter(false)}>
              내 기록이 아니에요, 지우고 불러올래요
            </Button>
          </div>
        ) : (
          <button
            disabled={busy || code.length !== CODE_LENGTH}
            className="mt-3 min-h-11 w-full rounded-xl bg-accent px-5 py-2 font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600"
          >
            이어하기
          </button>
        )}
      </form>
      {expired && (
        <button
          className="text-sm text-slate-500 underline hover:text-rose-500"
          onClick={() => window.confirm("저장되지 않은 기록은 사라져요. 이 기기에서 지울까요?") && clearDevice()}
        >
          내 기록이 아니에요. 이 기기에서 지우기
        </button>
      )}
      <PrivacyLink />
    </div>
  );
}

function NewCode({ code, onDone }: { code: string; onDone: () => void }) {
  const [copied, setCopied] = useState<string | null>(null);
  const text = formatCode(code);
  const [saved, setSaved] = useState<string | null>(null);
  // leaving or reloading the page would lose the code too
  useEffect(() => {
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, []);
  const save = async () => {
    try {
      download(await codeCard(text, window.location.host), "메타버스학원_학습코드.png");
      setSaved("한 번 더 저장하기");
    } catch {
      setSaved("저장이 안 돼요. 적어 주세요");
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("복사했어요");
    } catch {
      setCopied("종이에 적어 주세요");
    }
  };
  return (
    <div className="space-y-4 text-center text-slate-700">
      <p className="font-bold text-ink">내 학습 코드예요</p>
      <p className="break-keep rounded-xl bg-rose-50 px-3 py-2.5 text-sm font-semibold text-rose-800">이 코드는 내 기록을 여는 열쇠예요. 친구나 모르는 사람에게 보여 주거나 알려 주지 마세요.</p>
      <div className="select-all rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-2 py-5 font-mono text-2xl font-extrabold tracking-wider text-ink sm:text-3xl">
        {text}
      </div>
      <ul className="list-disc space-y-1 pl-5 text-left text-sm">
        <li>지금 그림으로 저장하거나 적어 두세요. 넘어가면 다시 볼 수 없어요.</li>
        <li>다른 기기에서 이 코드를 넣으면 이어서 할 수 있어요.</li>
        <li>여럿이 쓰는 컴퓨터라면 그림으로 저장하지 말고 종이에 적어 주세요.</li>
      </ul>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="ghost" onClick={save} className="!px-2">
          {saved ?? "코드 카드 저장"}
        </Button>
        <Button variant="ghost" onClick={copy} className="!px-2">
          {copied ?? "복사하기"}
        </Button>
        <Button className="col-span-2" onClick={onDone}>
          적어 뒀어요
        </Button>
      </div>
    </div>
  );
}

function LoggedIn({ onCode }: { onCode: (c: string) => void }) {
  const { savedAt, failed } = useAccount();
  const { busy, error, run } = useTask();
  const showToast = useStore((s) => s.showToast);

  return (
    <div className="space-y-4 text-slate-700">
      <div className={`rounded-2xl p-4 ${failed ? "bg-amber-50" : "bg-emerald-50"}`}>
        <div className="font-bold text-ink">{failed ? "아직 서버에 저장하지 못했어요" : "자동으로 저장하고 있어요"}</div>
        <p className="mt-1 text-sm">
          {failed
            ? "기록은 이 기기에 있어요. 연결되면 다시 저장할게요."
            : savedAt
              ? `마지막 저장: ${new Date(savedAt).toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "short" })}`
              : "첫 저장을 준비하고 있어요."}
        </p>
      </div>
      <p className="text-sm">다른 기기에서는 학습 코드를 넣으면 이어서 할 수 있어요. 감사 일기는 비밀이라 이 기기에만 남아요.</p>
      <SaveSize />
      <ErrorLine>{error}</ErrorLine>
      <Button
        variant="ghost"
        className="w-full"
        disabled={busy}
        onClick={() =>
          window.confirm("새 코드를 받으면 예전 코드는 못 쓰고, 다른 기기는 로그아웃돼요. 새로 받을까요?") &&
          run(async () => onCode(await replaceCode()))
        }
      >
        코드를 잃어버렸어요 (새 코드 받기)
      </Button>
      <Button
        variant="ghost"
        className="w-full"
        disabled={busy}
        onClick={() =>
          window.confirm("기록을 저장한 뒤 이 기기에서 지워요. 감사 일기와 엽서첩도 함께 지워져요. 학습 코드를 적어 뒀나요?") && run(logout)
        }
      >
        로그아웃 (함께 쓰는 컴퓨터라면 꼭!)
      </Button>
      <div className="flex items-center justify-between border-t border-slate-100 pt-4">
        <PrivacyLink />
        <button
          disabled={busy}
          className="text-sm text-slate-500 underline hover:text-rose-500"
          onClick={() =>
            window.confirm("서버에 저장된 기록을 모두 지워요. 순위표에서도 빠지고 수료증 확인도 안 돼요. 되돌릴 수 없어요. 이 기기의 기록은 남아요. 지울까요?") &&
            run(async () => {
              await deleteAccount();
              showToast("서버에 저장된 기록을 모두 지웠어요");
            })
          }
        >
          저장된 기록 모두 지우기
        </button>
      </div>
    </div>
  );
}

const PrivacyLink = () => (
  <Link href="/privacy" target="_blank" className="inline-flex items-center text-sm text-slate-500 underline hover:text-ink pointer-coarse:min-h-11">
    어떤 정보를 저장하나요?
  </Link>
);
