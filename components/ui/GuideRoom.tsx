"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { bell } from "@/lib/ambient";
import { GUIDES, guideMinutes, readingTime, type Guide } from "@/lib/mindRoom";
import { playMix, stopMix } from "@/lib/soundMix";
import { isSpeaking, speakKo, stopSpeaking } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { MeditationStats, WellDone } from "./MeditationPanels";
import { Button } from "./Modal";

/** Short meditations led line by line, read aloud over a quiet sound of nature. */
export function GuideRoom() {
  const [guide, setGuide] = useState<Guide | null>(null);
  const [done, setDone] = useState(0);
  const log = useStore((s) => s.logMeditation);

  if (done) return <WellDone minutes={done} onAgain={() => setDone(0)} />;
  if (guide)
    return (
      <Session
        guide={guide}
        onEnd={(finished) => {
          setGuide(null);
          if (!finished) return;
          const m = guideMinutes(guide);
          setDone(m);
          log(m);
        }}
      />
    );
  return (
    <div className="space-y-4">
      <MeditationStats />
      <ul className="space-y-2">
        {GUIDES.map((g) => (
          <li key={g.id}>
            <button
              onClick={() => setGuide(g)}
              data-guide={g.id}
              className="flex w-full items-center gap-4 rounded-2xl border-2 border-slate-200 px-4 py-3 text-left transition hover:border-accent hover:bg-accent/5"
            >
              <span className="text-3xl">{g.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-ink">{g.name}</span>
                <span className="block break-keep text-sm text-slate-600">{g.desc}</span>
              </span>
              <span className="shrink-0 text-sm font-semibold text-slate-600">약 {guideMinutes(g)}분</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Session({ guide, onEnd }: { guide: Guide; onEnd: (finished: boolean) => void }) {
  const [at, setAt] = useState(0);
  const [voice, setVoice] = useState(true);
  const line = guide.lines[at];

  useEffect(() => {
    bell(0, 0.12);
    playMix(guide.mix);
    return () => {
      stopMix();
      stopSpeaking();
    };
  }, [guide]);

  // Say the line, rest, go on. The clock moves it along too, so a voice that never answers cannot leave you waiting.
  useEffect(() => {
    let rest: ReturnType<typeof setTimeout> | undefined;
    let said = false;
    const next = () => {
      if (said) return;
      said = true;
      rest = setTimeout(() => {
        if (at + 1 < guide.lines.length) return setAt(at + 1);
        bell(0, 0.25);
        onEnd(true);
      }, line.rest * 1000);
    };
    if (voice) speakKo(line.say, next);
    const read = readingTime(line.say) * 1000;
    const silent = setTimeout(() => !isSpeaking() && next(), read);
    const spare = setTimeout(next, read * 2);
    return () => {
      said = true;
      clearTimeout(rest);
      clearTimeout(silent);
      clearTimeout(spare);
      stopSpeaking();
    };
    // onEnd is new on every render of the parent
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, voice, guide]);

  const Icon = voice ? Volume2 : VolumeX;
  return (
    <div className="space-y-5">
      <div className="flex min-h-56 flex-col items-center justify-center gap-4 rounded-2xl bg-accent/10 px-5 py-8 text-center short:min-h-32 short:py-4">
        <span className="text-4xl short:hidden">{guide.emoji}</span>
        <p key={at} aria-live="polite" className="rise max-w-md break-keep text-xl font-semibold leading-relaxed text-ink">
          {line.say}
        </p>
      </div>
      <div className="flex justify-center gap-1.5" aria-label={`${guide.lines.length}마디 가운데 ${at + 1}번째`} role="img">
        {guide.lines.map((l, i) => (
          <span key={l.say} className={`h-2 w-2 rounded-full ${i <= at ? "bg-accent" : "bg-slate-200"}`} />
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="ghost" onClick={() => setVoice(!voice)} className="inline-flex items-center gap-2">
          <Icon size={18} /> {voice ? "목소리 끄기" : "목소리 켜기"}
        </Button>
        <Button variant="ghost" onClick={() => onEnd(false)}>
          그만하기
        </Button>
      </div>
    </div>
  );
}
