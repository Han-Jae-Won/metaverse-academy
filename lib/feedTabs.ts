/** Every live feed. `/api/feed/<id>` serves these, and lib/feeds.ts says where each one comes from. */
export const FEED_IDS = [
  "weather", "money", "onthisday",
  "trend-kr", "trend-us", "trend-gb", "trend-jp", "trend-fr", "trend-br", "trend-tech", "trend-hn",
  "news-top", "news-science", "news-tech", "news-health", "news-sports", "news-culture", "news-money", "news-world",
  "news-en", "news-en-kids", "news-en-science", "news-en-tech", "news-en-culture",
  "news-ai", "news-ai-life", "news-ai-words", "news-econ-words",
] as const;
export type FeedId = (typeof FEED_IDS)[number];
export const isFeedId = (id: string): id is FeedId => (FEED_IDS as readonly string[]).includes(id);

export type FeedTab = { id: FeedId; label: string };

/** Tabs inside one building's window. The first is the building's own feed. */
export const FEED_TABS: Partial<Record<FeedId, FeedTab[]>> = {
  "trend-us": [
    { id: "trend-us", label: "🇺🇸 미국" },
    { id: "trend-gb", label: "🇬🇧 영국" },
    { id: "trend-jp", label: "🇯🇵 일본" },
    { id: "trend-fr", label: "🇫🇷 프랑스" },
    { id: "trend-br", label: "🇧🇷 브라질" },
  ],
  "trend-tech": [
    { id: "trend-tech", label: "개발자 소식" },
    { id: "trend-hn", label: "세계 개발자" },
    { id: "news-tech", label: "한국 기술 뉴스" },
  ],
  "news-top": [
    { id: "news-top", label: "주요" },
    { id: "news-science", label: "과학" },
    { id: "news-tech", label: "기술" },
    { id: "news-health", label: "건강" },
    { id: "news-sports", label: "스포츠" },
    { id: "news-culture", label: "문화" },
    { id: "news-money", label: "경제" },
  ],
  "news-ai-life": [
    { id: "news-ai-life", label: "생활·과학" },
    { id: "news-ai", label: "전체" },
    { id: "news-ai-words", label: "요즘 AI 낱말" },
    { id: "news-en-tech", label: "영어 기술 뉴스" },
  ],
  "news-econ-words": [
    { id: "news-econ-words", label: "경제 낱말 소식" },
    { id: "news-money", label: "전체" },
    { id: "money", label: "오늘 환율" },
  ],
  "news-en": [
    { id: "news-en", label: "세계" },
    { id: "news-en-kids", label: "어린이" },
    { id: "news-en-science", label: "과학" },
    { id: "news-en-tech", label: "기술" },
    { id: "news-en-culture", label: "문화" },
  ],
};
