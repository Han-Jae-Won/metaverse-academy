"use client";

import { useEffect, useState } from "react";

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** "Add to home screen": Android/desktop Chrome get the real prompt, iPhone gets a one-line tip. */
export function InstallButton() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [ios, setIos] = useState(false);
  const [tip, setTip] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone;
    if (standalone) return;
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPrompt);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!prompt && !ios) return null;

  const install = async () => {
    if (prompt) {
      await prompt.prompt();
      await prompt.userChoice;
      setPrompt(null);
    } else setTip(!tip);
  };

  return (
    <div className="mt-2 text-center">
      <button onClick={install} className="text-xs font-semibold text-sky-700 underline underline-offset-2">
        📲 홈 화면에 추가하고 앱처럼 쓰기
      </button>
      {tip && <p className="mt-1 text-xs text-slate-500">Safari 아래쪽 공유 버튼 ⬆️ → &lsquo;홈 화면에 추가&rsquo;를 눌러 주세요.</p>}
    </div>
  );
}
