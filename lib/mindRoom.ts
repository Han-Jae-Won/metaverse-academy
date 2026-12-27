/** What you can do in the breathing and sound rooms. Plain data and sums, so `npm test` can check them. */

export type Move = "in" | "hold" | "out";
export type BreathPattern = { id: string; name: string; desc: string; steps: { move: Move; say: string; sec: number }[] };

export const BREATHS: BreathPattern[] = [
  { id: "calm", name: "편안한 호흡", desc: "4초 들이쉬고 6초 내쉬기", steps: [{ move: "in", say: "들이쉬기", sec: 4 }, { move: "out", say: "내쉬기", sec: 6 }] },
  { id: "candle", name: "꽃과 촛불", desc: "처음이거나 어린이라면 이것부터", steps: [{ move: "in", say: "꽃향기 맡기", sec: 3 }, { move: "out", say: "촛불 불기", sec: 4 }] },
  { id: "even", name: "고른 호흡", desc: "5초씩 똑같이, 공부하기 전에", steps: [{ move: "in", say: "들이쉬기", sec: 5 }, { move: "out", say: "내쉬기", sec: 5 }] },
  {
    id: "box",
    name: "네모 호흡",
    desc: "4초씩 들이쉬고·멈추고·내쉬고·멈추기",
    steps: [{ move: "in", say: "들이쉬기", sec: 4 }, { move: "hold", say: "멈추기", sec: 4 }, { move: "out", say: "내쉬기", sec: 4 }, { move: "hold", say: "멈추기", sec: 4 }],
  },
  { id: "478", name: "4-7-8 호흡", desc: "잠들기 전에 좋아요", steps: [{ move: "in", say: "들이쉬기", sec: 4 }, { move: "hold", say: "멈추기", sec: 7 }, { move: "out", say: "내쉬기", sec: 8 }] },
];

export const cycleOf = (p: BreathPattern) => p.steps.reduce((a, s) => a + s.sec, 0);

/** Where in the breath you are after `t` seconds. `full` is how full the lungs are, 0 to 1. `count` numbers every step since the start. */
export function breathAt(p: BreathPattern, t: number) {
  const cycle = cycleOf(p);
  const round = Math.floor(t / cycle);
  let within = t - round * cycle;
  let full = 0;
  for (const [i, s] of p.steps.entries()) {
    const last = i === p.steps.length - 1;
    if (within < s.sec || last) {
      const k = Math.min(1, within / s.sec);
      if (s.move === "in") full = k;
      if (s.move === "out") full = 1 - k;
      return { step: s, left: Math.max(1, Math.ceil(s.sec - within)), full, count: round * p.steps.length + i };
    }
    full = s.move === "in" ? 1 : s.move === "out" ? 0 : full;
    within -= s.sec;
  }
  throw new Error("a breath needs steps");
}

/** Whole minutes to write down for a session that was stopped early: under a minute counts as nothing. */
export const minutesDone = (seconds: number) => Math.floor(seconds / 60);

// ── sounds to mix ────────────────────────────────────────────────────────
/** `clip` is a loop from public/sounds, `every` a short sound that comes back after so many seconds. `rain` has no recording and is made on the spot. */
export type MixSound = { id: string; name: string; emoji: string; gain: number; clip?: string; every?: [number, number] };
/** `gain` evens out the recordings, so the same setting sounds about as loud for each. */
export const MIX_SOUNDS = [
  { id: "rain", name: "빗소리", emoji: "🌧️", gain: 0.3 },
  { id: "waves", name: "파도", emoji: "🌊", gain: 1.1, clip: "beach" },
  { id: "birds", name: "숲속 새", emoji: "🌲", gain: 1.1, clip: "village-day" },
  { id: "stream", name: "시냇물", emoji: "🏞️", gain: 1.1, clip: "garden" },
  { id: "campfire", name: "모닥불", emoji: "🔥", gain: 2, clip: "campfire" },
  { id: "night", name: "풀벌레", emoji: "🦗", gain: 1.1, clip: "night" },
  { id: "leaves", name: "나뭇잎 바람", emoji: "🍃", gain: 1.1, clip: "windmill" },
  { id: "bowl", name: "싱잉볼", emoji: "🔔", gain: 0.6, clip: "s-bowl", every: [9, 13] },
  { id: "chime", name: "풍경", emoji: "🎐", gain: 0.6, clip: "s-chime", every: [7, 14] },
] as const satisfies readonly MixSound[];
export type MixId = (typeof MIX_SOUNDS)[number]["id"];
/** Volume of each sound that is on, 0 to 1. */
export type Mix = Partial<Record<MixId, number>>;
/** More than this and it turns to noise. */
export const MIX_MAX = 4;

export const MIXES: { name: string; emoji: string; mix: Mix }[] = [
  { name: "비 오는 처마 밑", emoji: "☔", mix: { rain: 0.7, chime: 0.4 } },
  { name: "바닷가 모닥불", emoji: "🏖️", mix: { waves: 0.6, campfire: 0.6 } },
  { name: "여름밤 마당", emoji: "🌙", mix: { night: 0.6, stream: 0.4, leaves: 0.3 } },
  { name: "산속 절", emoji: "⛰️", mix: { birds: 0.5, stream: 0.4, bowl: 0.6 } },
];

/** Turns a sound on at a middle volume, or off. Returns the same mix when it is full. */
export function toggleMix(mix: Mix, id: MixId): Mix {
  if (mix[id] !== undefined) return Object.fromEntries(Object.entries(mix).filter(([k]) => k !== id));
  return Object.keys(mix).length >= MIX_MAX ? mix : { ...mix, [id]: 0.6 };
}

// ── guided sessions ──────────────────────────────────────────────────────
/** Lines are read aloud one by one; `rest` is the silence after each, in seconds. */
export type Guide = { id: string; name: string; emoji: string; desc: string; mix: Mix; lines: { say: string; rest: number }[] };

const L = (say: string, rest = 8) => ({ say, rest });
export const GUIDES: Guide[] = [
  {
    id: "body",
    name: "몸에게 인사하기",
    emoji: "🖐️",
    desc: "발끝부터 머리까지 천천히 살펴봐요",
    mix: { stream: 0.25 },
    lines: [
      L("편하게 앉거나 누워 보세요. 눈은 감아도 좋고, 떠도 좋아요.", 6),
      L("숨을 깊게 들이쉬고, 천천히 내쉬어요.", 8),
      L("발가락을 느껴 보세요. 따뜻한가요, 시원한가요? 느껴지는 그대로면 돼요.", 12),
      L("종아리와 무릎으로 올라가요. 하루 종일 나를 데려다준 다리에게 고맙다고 말해 주세요.", 12),
      L("배에 손을 올려 보세요. 숨을 쉴 때마다 배가 부풀었다가 가라앉아요.", 16),
      L("어깨를 귀까지 으쓱 올렸다가, 툭 내려놓아요.", 10),
      L("주먹을 꼭 쥐었다가, 천천히 펴요. 손끝에서 힘이 빠져나가요.", 10),
      L("이마와 눈, 턱도 부드럽게 풀어 주세요.", 10),
      L("이제 온몸으로 숨을 쉬어요. 들이쉬고, 내쉬고.", 18),
      L("손가락과 발가락을 꼼지락 움직이며 돌아와요. 오늘도 애쓴 내 몸, 고마워요.", 5),
    ],
  },
  {
    id: "clouds",
    name: "걱정 구름 보내기",
    emoji: "☁️",
    desc: "생각이 많을 때, 하나씩 흘려보내요",
    mix: { leaves: 0.3 },
    lines: [
      L("넓은 들판에 누워 하늘을 보고 있다고 떠올려 보세요.", 8),
      L("숨을 천천히 들이쉬고, 길게 내쉬어요.", 10),
      L("머릿속에 생각이 하나 떠오르면, 구름 위에 살짝 올려놓아요.", 12),
      L("억지로 밀어내지 않아도 돼요. 구름은 스스로 흘러가요.", 14),
      L("또 다른 생각이 와도 괜찮아요. 아, 이런 생각이 왔구나 하고, 다시 구름에 올려요.", 18),
      L("걱정이 다시 돌아와도 잘못한 게 아니에요. 몇 번이고 올려놓으면 돼요.", 16),
      L("구름 뒤에는 늘 파란 하늘이 있어요. 그 하늘을 잠깐 바라봐요.", 18),
      L("숨을 한 번 깊게 쉬고, 준비가 되면 천천히 돌아와요.", 6),
    ],
  },
  {
    id: "kind",
    name: "다정한 마음 보내기",
    emoji: "💛",
    desc: "나와 다른 사람에게 따뜻한 말을 건네요",
    mix: { birds: 0.2 },
    lines: [
      L("가슴에 손을 가만히 올려 보세요. 손의 따뜻함을 느껴 봐요.", 8),
      L("먼저 나에게 말해요. 내가 편안하기를. 내가 건강하기를.", 14),
      L("이번에는 좋아하는 사람을 한 명 떠올려요. 얼굴도, 웃는 모습도요.", 10),
      L("그 사람에게 마음으로 말해요. 네가 편안하기를. 네가 건강하기를.", 14),
      L("오늘 스쳐 지나간 사람도 떠올려 보세요. 이름을 몰라도 괜찮아요.", 10),
      L("그 사람도 편안하기를 바라 주세요.", 12),
      L("따뜻한 마음이 온 마을로 퍼져 나가는 모습을 떠올려요.", 14),
      L("마지막으로 다시 나에게 돌아와요. 오늘도 참 애썼어요.", 6),
    ],
  },
  {
    id: "focus",
    name: "공부하기 전 1분",
    emoji: "✏️",
    desc: "흩어진 마음을 한곳에 모아요",
    mix: { stream: 0.2 },
    lines: [
      L("허리를 펴고, 두 발을 바닥에 붙여요.", 5),
      L("숨을 들이쉬며 하나, 내쉬며 둘. 이렇게 열까지 마음속으로 세어 봐요.", 26),
      L("세다가 잊어버렸다면, 웃고 다시 하나부터 세면 돼요.", 14),
      L("이제 할 일을 딱 하나만 떠올려요. 가장 먼저 할 작은 일이에요.", 8),
      L("좋아요. 그 하나부터 시작해 봐요.", 3),
    ],
  },
  {
    id: "sleep",
    name: "잠들기 전 하루 정리",
    emoji: "🌙",
    desc: "오늘을 내려놓고 푹 쉴 준비를 해요",
    mix: { night: 0.25 },
    lines: [
      L("불을 어둡게 하고, 편하게 누워요. 오늘 하루가 끝났어요.", 8),
      L("숨을 들이쉬고, 들이쉰 것보다 더 길게 내쉬어요.", 14),
      L("오늘 웃었던 순간을 하나 떠올려 보세요. 아주 작은 것도 좋아요.", 16),
      L("아쉬웠던 일도 있다면, 내일의 나에게 맡겨 두어요. 지금은 쉬는 시간이에요.", 14),
      L("몸이 이불 속으로 천천히 가라앉아요. 다리도, 팔도, 어깨도 무거워져요.", 18),
      L("파도가 밀려왔다 나가듯이, 숨이 들어왔다 나가요.", 22),
      L("오늘도 수고했어요. 잘 자요.", 4),
    ],
  },
];

/** Seconds it takes to read a line aloud slowly. Used when there is no voice, and to guess the length. */
export const readingTime = (say: string) => 1.5 + say.length * 0.17;
export const guideSeconds = (g: Guide) => g.lines.reduce((a, l) => a + readingTime(l.say) + l.rest, 0);
export const guideMinutes = (g: Guide) => Math.max(1, Math.round(guideSeconds(g) / 60));
