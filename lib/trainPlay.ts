/**
 * Driving a toy train with one line of Python at a time. The track, the train's movement and the missions are here,
 * free of the browser, so scripts/train.test.mjs can drive it. Python runs in lib/trainRunner.ts.
 */
export type TrainCommand = ["go"] | ["stop"] | ["horn"] | ["speed", number];
export type Signal = "red" | "green";

/** A round track. `s` is how far along it the middle of the engine is. */
export const TRACK_R = 9;
export const LAP = 2 * Math.PI * TRACK_R;
/** The engine should halt here, beside the platform, give or take PLATFORM_HALF. */
export const STATION_S = LAP * 0.25;
export const PLATFORM_HALF = 3.6;
export const MAX_SPEED = 5;
const UNITS_PER_LEVEL = 2;
const PICKUP = 3;
const BRAKE = 5;

export type TrainState = { s: number; v: number; moving: boolean; level: number; horns: number };
export const newTrain = (start: { s?: number; moving?: boolean; level?: number } = {}): TrainState => {
  const { s = STATION_S, moving = false, level = 2 } = start;
  return { s, moving, level, v: moving ? level * UNITS_PER_LEVEL : 0, horns: 0 };
};

export function command(t: TrainState, commands: TrainCommand[]) {
  for (const c of commands) {
    if (c[0] === "go") t.moving = true;
    else if (c[0] === "stop") t.moving = false;
    else if (c[0] === "horn") t.horns++;
    else t.level = c[1];
  }
}

export function stepTrain(t: TrainState, dt: number) {
  const want = t.moving ? t.level * UNITS_PER_LEVEL : 0;
  t.v = t.v < want ? Math.min(want, t.v + PICKUP * dt) : Math.max(want, t.v - BRAKE * dt);
  t.s = (t.s + t.v * dt) % LAP;
}

/** Distance past the middle of the platform; negative while still on the way. */
export function fromStation(s: number) {
  const d = (((s - STATION_S) % LAP) + LAP) % LAP;
  return d > LAP / 2 ? d - LAP : d;
}
export const atPlatform = (t: TrainState) => t.v === 0 && Math.abs(fromStation(t.s)) <= PLATFORM_HALF;

/** What happened when the line ran, once with the signal as it is and once with the other colour. */
export type Run = { code: string; now: TrainCommand[]; red: TrainCommand[]; green: TrainCommand[] };
type Verdict = { ok: true } | { ok: false; say: string };
export type TrainMission = {
  id: string;
  title: string;
  goal: string;
  hint: string;
  answer: string;
  /** Shown when it is done: what the line taught. */
  learned: string;
  start: { s?: number; moving?: boolean; level?: number };
  signal?: Signal;
  /** Judged as soon as the line has run. "halt": judged by where the train comes to rest. */
  check: (r: Run) => Verdict | "halt";
};

const OK: Verdict = { ok: true };
const no = (say: string): Verdict => ({ ok: false, say });
const has = (list: TrainCommand[], name: TrainCommand[0]) => list.some((c) => c[0] === name);
const lastSpeed = (list: TrainCommand[]) => list.reduce<number | null>((n, c) => (c[0] === "speed" ? c[1] : n), null);

export const TRAIN_MISSIONS: TrainMission[] = [
  {
    id: "go",
    title: "출발",
    goal: "역에 서 있는 기차를 출발시켜요.",
    hint: "점(.) 뒤에 명령을 쓰고 괄호를 붙여요. 출발 명령은 go예요.",
    answer: "train.go()",
    learned: "train.go()처럼 ‘이름.명령()’이라고 쓰면 기차가 그 명령을 해요.",
    start: {},
    check: (r) => (has(r.now, "stop") ? no("멈추라는 명령도 있어요. 출발 명령만 써 보세요.") : has(r.now, "go") ? OK : no("아직 출발하지 않았어요. 출발 명령을 써 보세요.")),
  },
  {
    id: "fast",
    title: "더 빠르게",
    goal: "넓은 들판이에요. 속도를 4나 5로 올려요.",
    hint: "speed 명령의 괄호 안에 숫자를 넣어요. 숫자가 클수록 빨라요.",
    answer: "train.speed(5)",
    learned: "괄호 안에 넣는 값을 바꾸면 같은 명령도 다르게 움직여요.",
    start: { moving: true, level: 2 },
    check: (r) => {
      const n = lastSpeed(r.now);
      return n === null ? no("속도를 바꾸는 명령이 없어요. speed를 써 보세요.") : n >= 4 ? OK : no(`속도 ${n}은 아직 느려요. 4나 5를 넣어 보세요.`);
    },
  },
  {
    id: "slow",
    title: "천천히",
    goal: "곧 역이에요. 속도를 1로 줄여요.",
    hint: "빠르게 할 때 쓴 명령에 작은 숫자를 넣어 보세요.",
    answer: "train.speed(1)",
    learned: "먼저 속도를 줄이면 원하는 곳에 멈추기 쉬워요.",
    start: { moving: true, level: 5 },
    check: (r) => {
      const n = lastSpeed(r.now);
      return has(r.now, "stop") ? no("멈추지는 말고 속도만 1로 줄여 보세요.") : n === null ? no("속도를 바꾸는 명령이 없어요. speed를 써 보세요.") : n === 1 ? OK : no(`속도 ${n}은 아직 빨라요. 1을 넣어 보세요.`);
    },
  },
  {
    id: "stop",
    title: "역에 멈추기",
    goal: "기관차가 승강장 옆 노란 칸에 오면 멈춰요. 명령을 미리 써 두고 때맞춰 실행하세요.",
    hint: "멈춤 명령은 stop이에요. 지나쳤으면 train.go()로 다시 출발해 한 바퀴 돌아오면 돼요.",
    answer: "train.stop()",
    learned: "명령은 실행한 바로 그때 움직여요. 무엇을 하느냐만큼 언제 하느냐도 중요해요.",
    start: { moving: true, level: 1, s: STATION_S - 22 },
    check: (r) => (has(r.now, "stop") ? "halt" : has(r.now, "go") || has(r.now, "speed") ? no("좋아요. 이제 노란 칸에 오면 train.stop()을 실행하세요.") : no("멈춤 명령을 써 보세요.")),
  },
  {
    id: "horn",
    title: "기적 세 번",
    goal: "for를 써서 한 줄로 기적을 세 번 울려요.",
    hint: "for i in range(3): 뒤에 할 일을 이어 써요. 기적 명령은 horn이에요.",
    answer: "for i in range(3): train.horn()",
    learned: "반복문을 쓰면 같은 명령을 여러 번 쓰지 않아도 돼요.",
    start: { moving: true, level: 2 },
    check: (r) => {
      const n = r.now.filter((c) => c[0] === "horn").length;
      if (n !== 3) return no(n ? `기적이 ${n}번 울렸어요. 세 번이 되게 숫자를 바꿔 보세요.` : "기적이 울리지 않았어요. train.horn()을 써 보세요.");
      return /\bfor\b/.test(r.code) ? OK : no("세 번 울렸어요! 이번에는 for로 짧게 써 보세요.");
    },
  },
  {
    id: "signal",
    title: "신호 지키기",
    goal: "signal이 \"red\"이면 멈추고, \"green\"이면 계속 달리게 한 줄로 써요.",
    hint: "if signal == \"red\": 뒤에 멈춤 명령을 이어 써요. 같은지 볼 때는 =를 두 번 써요.",
    answer: "if signal == \"red\": train.stop()",
    learned: "조건문을 쓰면 기차가 신호를 보고 스스로 다르게 움직여요.",
    start: { moving: true, level: 2, s: STATION_S + LAP * 0.45 },
    signal: "red",
    check: (r) =>
      !has(r.red, "stop") ? no("빨간불인데 멈추지 않았어요. signal이 \"red\"인지 확인해 보세요.") : has(r.green, "stop") ? no("초록불일 때도 멈춰 버려요. if로 빨간불일 때만 멈추게 해 보세요.") : OK,
  },
];
/** For each mission the first time, and once for all of them. */
export const TRAIN_REWARD = 5;
export const TRAIN_BONUS = 30;

/** Mission 0 is always open; each of the others opens after the one before it. */
export const missionOpen = (i: number, done: string[]) => i === 0 || done.includes(TRAIN_MISSIONS[i - 1].id);
