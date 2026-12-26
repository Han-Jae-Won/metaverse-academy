/** Why a chat message was reported. The admin page shows the same labels. */
export const REPORT_REASONS = {
  swear: "욕설이나 나쁜 말",
  bully: "놀리거나 괴롭혀요",
  personal: "이름·전화번호·학교를 물어봐요",
  spam: "같은 말을 계속 해요",
} as const;

export type ReportReason = keyof typeof REPORT_REASONS;

export const isReportReason = (v: unknown): v is ReportReason => typeof v === "string" && Object.hasOwn(REPORT_REASONS, v);

/** `recent` holds what the same person said just before, so the message can be judged in context. */
export type ChatReport = { id: string; reason: ReportReason; hall: string; name: string; text: string; recent: string[]; createdAt: string };
