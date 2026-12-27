"use client";

import { scriptLines } from "./script";
import { useStore } from "./store";
import { useViewSettings } from "./viewSettings";

/**
 * English text-to-speech with the Web Speech API, hardened for the usual failure modes:
 * - Chrome drops speak() that comes straight after cancel(), so we wait a tick when something is playing.
 * - Voices load asynchronously; without an explicit English voice some phones (Korean locale) stay silent.
 * - Chrome can get stuck "paused"; resume() before speaking.
 * - Utterances that get garbage-collected never fire events, so we keep a reference.
 * When nothing starts, the student gets a toast that says what to check.
 */

let voices: SpeechSynthesisVoice[] = [];
let current: SpeechSynthesisUtterance | null = null;
let hinted = false;

function supported() {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

function loadVoices() {
  if (!supported()) return;
  voices = window.speechSynthesis.getVoices();
}

if (supported()) {
  loadVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
}

function englishVoice(): SpeechSynthesisVoice | undefined {
  if (!voices.length) loadVoices();
  const en = voices.filter((v) => v.lang?.toLowerCase().replace("_", "-").startsWith("en"));
  const us = en.filter((v) => /en-us/i.test(v.lang.replace("_", "-")));
  const pick = (list: SpeechSynthesisVoice[]) =>
    list.find((v) => /google|samantha|siri|natural|enhanced|premium/i.test(v.name)) ?? list.find((v) => v.localService) ?? list[0];
  return pick(us) ?? pick(en);
}

function toast(msg: string) {
  useStore.getState().showToast(msg);
}

function isInAppBrowser() {
  return /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent);
}

function isMobile() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

/** Some devices have no man's voice; the usual voice is then lowered, so two speakers can still be told apart. */
function manVoice(): SpeechSynthesisVoice | undefined {
  return voices.find((v) => /^en/i.test(v.lang ?? "") && /\b(male|david|mark|guy|daniel|alex|fred|aaron|arthur|christopher|eric|roger)\b/i.test(v.name));
}

/** `word` gets the position in the text of each word as it is spoken; not every voice reports it. `end` is told when it ended because it failed. */
export type SpeechEvents = { word?: (at: number) => void; end?: (failed?: boolean) => void };

/** Speak English text. Returns false when the browser has no speech support at all. */
export function speakEn(text: string, rate = 0.9, on?: SpeechEvents, speaker: "W" | "M" = "W"): boolean {
  if (!supported()) {
    toast(isInAppBrowser() ? "🔇 이 앱 안 브라우저는 음성을 지원하지 않아요. 크롬이나 사파리로 열어 주세요" : "🔇 이 브라우저는 음성 재생을 지원하지 않아요");
    return false;
  }
  const synth = window.speechSynthesis;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = rate;
  u.volume = useViewSettings.getState().speechVolume;
  const usual = englishVoice();
  const man = speaker === "M" ? manVoice() : undefined;
  if (speaker === "M" && (!man || man === usual)) u.pitch = 0.6;
  const v = man ?? usual;
  if (v) {
    u.voice = v;
    u.lang = v.lang;
  }
  let started = false;
  u.onstart = () => {
    started = true;
  };
  if (on) {
    u.onboundary = (e) => current === u && e.name !== "sentence" && on.word?.(e.charIndex);
    u.onend = () => current === u && on.end?.();
  }
  u.onerror = (e) => {
    if (current === u) on?.end?.(true);
    if (e.error === "interrupted" || e.error === "canceled") return;
    toast(e.error === "not-allowed" ? "🔊 한 번 더 눌러 주세요" : "🔇 음성을 재생하지 못했어요. 볼륨과 무음 모드를 확인해 주세요");
  };
  current = u;

  const go = () => {
    synth.resume();
    synth.speak(u);
  };
  if (synth.speaking || synth.pending) {
    synth.cancel();
    setTimeout(go, 80);
  } else go();

  if (isMobile() && !hinted) {
    hinted = true;
    toast("🔊 소리가 안 들리면 무음 모드를 끄고 볼륨을 올려 주세요");
  }
  // Nothing started: usually no English voice installed, or an in-app browser.
  setTimeout(() => {
    if (started || current !== u || synth.speaking) return;
    if (isInAppBrowser()) toast("🔇 앱 안 브라우저에서는 소리가 안 날 수 있어요. 크롬이나 사파리로 열어 주세요");
    else if (!englishVoice()) toast("🔇 기기에 영어 음성이 없어요. 설정 > 텍스트 음성 변환에서 영어를 추가해 주세요");
    else toast("🔇 음성이 재생되지 않았어요. 볼륨을 확인하고 다시 눌러 주세요");
  }, 2500);
  return true;
}

/** Speaks a script line by line. "W: ..." and "M: ..." lines are a woman and a man talking. `end` comes once, after the last line or a failure. */
export function speakScript(script: string, rate = 0.9, end?: () => void) {
  const lines = scriptLines(script);
  const say = (i: number): void => {
    const line = lines[i];
    if (!line) return end?.();
    if (!speakEn(line.text, rate, { end: (failed) => (failed ? end?.() : say(i + 1)) }, line.who)) end?.();
  };
  say(0);
}

/** Reads Korean slowly, for guided meditation and stories. Without a Korean voice it stays silent and returns false: the words are on the screen anyway. */
export function speakKo(text: string, end: () => void, rate = 0.82): boolean {
  if (!supported()) return false;
  if (!voices.length) loadVoices();
  const ko = voices.filter((v) => /^ko/i.test(v.lang ?? ""));
  if (voices.length && !ko.length) return false;
  const synth = window.speechSynthesis;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ko-KR";
  u.rate = rate;
  u.volume = useViewSettings.getState().speechVolume;
  const v = ko.find((x) => /google|yuna|natural|enhanced|premium/i.test(x.name)) ?? ko[0];
  if (v) u.voice = v;
  u.onend = () => current === u && end();
  current = u;
  synth.cancel();
  setTimeout(() => {
    // stopped, or another line came, in the meantime
    if (current !== u) return;
    synth.resume();
    synth.speak(u);
  }, 80);
  return true;
}

export function stopSpeaking() {
  current = null;
  if (supported()) window.speechSynthesis.cancel();
}

/** True from the moment something is about to be said until it ends. */
export const isSpeaking = () => supported() && current !== null && (window.speechSynthesis.speaking || window.speechSynthesis.pending);
