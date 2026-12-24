"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useStore } from "./store";
import { HALLS, isHallId, type HallId } from "./halls";
import { today } from "./retention";

export const SITE_URL = "https://metaverse-academy.vercel.app";

/** Coins for a friend who arrives through an invite link (once per device). */
export const WELCOME_GIFT = 50;
/** Coins for sharing an invite or a certificate (once a day). */
export const SHARE_REWARD = 30;
/** Coins when an invited friend saves their progress and finishes a first lesson. */
export const FRIEND_REWARD = 100;

type ShareState = {
  /** Name of the friend who invited this device, if it came through an invite link. */
  invitedBy: string | null;
  welcomed: boolean;
  lastShareDay: string | null;
  shares: number;
  /** The inviter's code from the link, sent along when this visitor starts an account. */
  inviterCode: string | null;
  /** This learner's own code for invite links (needs an account). */
  myCode: string | null;
  /** How many invited friends have already been paid out. */
  friendsPaid: number;
};

export const useShare = create<ShareState>()(
  persist(() => ({ invitedBy: null, welcomed: false, lastShareDay: null, shares: 0, inviterCode: null, myCode: null, friendsPaid: 0 }) as ShareState, {
    name: "metaverse-academy-invite-v1",
  }),
);

/**
 * Link a friend opens. A hall link shows that hall's preview card in KakaoTalk/SNS;
 * a newcomer is sent on to the entrance with the inviter's name and that hall picked.
 */
export function inviteUrl(hall?: HallId) {
  const origin = typeof window !== "undefined" ? window.location.origin : SITE_URL;
  const name = useStore.getState().name;
  const code = useShare.getState().myCode;
  const q = name ? `?${new URLSearchParams({ ref: name, ...(code ? { i: code } : {}) })}` : "";
  return `${origin}/${hall ? `campus/${hall}` : ""}${q}`;
}

/** Read ?ref= and ?hall= from the address the visitor arrived with. */
export function readInvite(): { ref: string | null; hall: HallId | null } {
  if (typeof window === "undefined") return { ref: null, hall: null };
  const q = new URLSearchParams(window.location.search);
  const ref = q.get("ref")?.trim().slice(0, 12) || null;
  const hall = q.get("hall");
  return { ref, hall: isHallId(hall) ? hall : null };
}

/** Remember the inviter once, only for a device that has never entered before. */
export function rememberInviter(ref: string | null) {
  if (!ref) return;
  const s = useShare.getState();
  if (s.invitedBy || s.welcomed || useStore.getState().name) return;
  useShare.setState({ invitedBy: ref, inviterCode: new URLSearchParams(window.location.search).get("i") });
}

/** Called when a new visitor enters: hand out the welcome gift once. */
export function claimWelcomeGift() {
  const s = useShare.getState();
  if (!s.invitedBy || s.welcomed) return;
  useShare.setState({ welcomed: true });
  setTimeout(() => useStore.getState().addCoins(WELCOME_GIFT, `${s.invitedBy}님의 초대 선물! 🎁`), 1500);
}

type ShareInput = { title: string; text: string; url: string; file?: File };

/**
 * Open the phone's share sheet (KakaoTalk, Instagram, messages…), or copy the link on desktop.
 * Rewards the first share of the day.
 */
export async function shareLink({ title, text, url, file }: ShareInput) {
  const store = useStore.getState();
  let done = false;
  try {
    if (navigator.share) {
      const data: ShareData = { title, text, url };
      if (file && navigator.canShare?.({ files: [file] })) data.files = [file];
      await navigator.share(data);
      done = true;
    }
  } catch (e) {
    if ((e as Error)?.name === "AbortError") return false; // closed the share sheet
  }
  if (!done) {
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      store.showToast("링크를 복사했어요! 카톡이나 SNS에 붙여 넣어 보세요 📋");
      done = true;
    } catch {
      window.prompt("이 링크를 복사해서 친구에게 보내 주세요", url);
      done = true;
    }
  }
  const s = useShare.getState();
  const day = today();
  useShare.setState({ shares: s.shares + 1, lastShareDay: day });
  if (s.lastShareDay !== day) setTimeout(() => store.addCoins(SHARE_REWARD, "공유 보상! 📣"), 1200);
  return true;
}

export function shareInvite(hall?: HallId) {
  const h = hall ? HALLS[hall] : null;
  return shareLink({
    title: "메타버스 학원",
    text: h
      ? `${h.emoji} 메타버스 학원 ${h.name}에서 같이 놀자! 3D 캠퍼스에서 영어·파이썬 배우고 미니게임도 해요. 링크로 오면 환영 선물 🪙${WELCOME_GIFT}!`
      : `🏫 메타버스 학원에 놀러 와! 3D 캠퍼스에서 영어·파이썬 배우고 미니게임도 해요. 링크로 오면 환영 선물 🪙${WELCOME_GIFT}!`,
    url: inviteUrl(hall),
  });
}

export function shareRewardReady() {
  return useShare.getState().lastShareDay !== today();
}
