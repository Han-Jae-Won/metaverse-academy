/**
 * Which outside services this deployment has, and what the site does without each one.
 * Missing values never break the site: the feature is hidden or falls back, so this list is where to see why.
 * The admin page shows it (설정 점검).
 */
const VALUES = {
  // written out in full: Next.js puts NEXT_PUBLIC_ values into browser code only when it sees the whole name
  DATABASE_URL: () => process.env.DATABASE_URL,
  BLOB_READ_WRITE_TOKEN: () => process.env.BLOB_READ_WRITE_TOKEN,
  ADMIN_PASSWORD: () => process.env.ADMIN_PASSWORD,
  NEXT_PUBLIC_SUPABASE_URL: () => process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: () => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_METAMOA_VERIFICATION: () => process.env.NEXT_PUBLIC_METAMOA_VERIFICATION,
  AI_FRIEND_ENABLED: () => (process.env.AI_FRIEND_ENABLED === "1" ? "1" : undefined),
};
export type SetupName = keyof typeof VALUES;

export const FEATURES = {
  accounts: {
    name: "계정 저장 (학습 코드·순위표·초대 보상·수료증 확인)",
    needs: ["DATABASE_URL"],
    without: "기록 저장 버튼과 순위표가 숨고, 기록은 각자 기기에만 남아요.",
  },
  multiplayer: {
    name: "여러 사람 접속 (친구 보기·채팅·접속자 수)",
    needs: ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"],
    without: "같은 브라우저의 탭끼리만 보이고, 접속자 수는 서버마다 따로 세어 정확하지 않아요. 넣은 뒤에는 다시 배포해야 해요.",
  },
  adminLogin: {
    name: "관리자 페이지 들어가기",
    needs: ["ADMIN_PASSWORD"],
    without: "아무도 관리자 페이지에 들어갈 수 없어요.",
  },
  adminCourses: {
    name: "관리자 강의 저장",
    needs: ["BLOB_READ_WRITE_TOKEN"],
    without: "강의를 고쳐도 저장할 수 없고, 학생에게는 처음 제공된 강의가 보여요.",
  },
  guestbook: {
    name: "방명록 보관과 채팅 신고 받기",
    needs: ["DATABASE_URL"],
    without: "방명록 글이 서버 메모리에만 있어서 서버가 다시 켜지면 사라지고, 신고는 받을 수 없어요.",
  },
  metamoa: {
    name: "메타모아 소유자 인증 (선택)",
    needs: ["NEXT_PUBLIC_METAMOA_VERIFICATION"],
    without: "메타모아에서 사이트 주인 확인을 할 수 없어요. 학원 기능에는 영향이 없어요.",
  },
  aiFriend: {
    name: "회화관 AI 영어 대화 친구 (선택)",
    needs: ["AI_FRIEND_ENABLED"],
    without: "기본은 꺼짐이라 버튼이 숨고 API는 404예요. 켜기 전에 Vercel AI Gateway 월 예산을 먼저 정해 주세요.",
  },
} as const satisfies Record<string, { name: string; needs: readonly SetupName[]; without: string }>;
export type FeatureId = keyof typeof FEATURES;

/** Names of the values a feature still needs. Empty when it is switched on. */
export const missing = (id: FeatureId): SetupName[] => FEATURES[id].needs.filter((name) => !VALUES[name]());
export const isOn = (id: FeatureId) => missing(id).length === 0;

export type SetupRow = { id: FeatureId; name: string; on: boolean; missing: SetupName[]; without: string; /** Set up, but it did not answer. */ broken?: string };

/** The checklist. Holds names only, never the values. */
export function setupRows(): SetupRow[] {
  return (Object.keys(FEATURES) as FeatureId[]).map((id) => {
    const { name, without } = FEATURES[id];
    const need = missing(id);
    return { id, name, without, missing: need, on: need.length === 0 };
  });
}
