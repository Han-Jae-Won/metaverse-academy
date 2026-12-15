"use client";

import { useEffect, useRef, useState } from "react";
import { ROBOT_LEVELS } from "@/lib/games";
import { Button } from "@/components/ui/Modal";
import { GameOver, Ready, TopBar, finishGame, type GameProps } from "./common";

type Dir = "up" | "down" | "left" | "right";
type Block = { dir: Dir; n: number };

const ARROW: Record<Dir, string> = { up: "⬆️", down: "⬇️", left: "⬅️", right: "➡️" };
const DELTA: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const MAX_BLOCKS = 12;

function find(map: string[], ch: string): [number, number] {
  for (let y = 0; y < map.length; y++) {
    const x = map[y].indexOf(ch);
    if (x >= 0) return [x, y];
  }
  return [0, 0];
}

/** 로봇 길찾기: build a program of moves ("→ ×3") and run it to guide the robot to the flag. */
export default function RobotGame({ onExit }: GameProps) {
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const [level, setLevel] = useState(0);
  const [program, setProgram] = useState<Block[]>([]);
  const [robot, setRobot] = useState<[number, number]>([0, 0]);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<"win" | "crash" | "short" | null>(null);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [trail, setTrail] = useState<string[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const lv = ROBOT_LEVELS[level];
  const map = lv?.map ?? [];

  const reset = (l = level) => {
    if (timer.current) clearTimeout(timer.current);
    setRobot(find(ROBOT_LEVELS[l].map, "S"));
    setRunning(false);
    setResult(null);
    setTrail([]);
  };

  const start = () => {
    setLevel(0);
    setScore(0);
    setProgram([]);
    reset(0);
    setPhase("play");
  };

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const add = (dir: Dir) => {
    if (running) return;
    setResult(null);
    setProgram((p) => {
      const last = p[p.length - 1];
      if (last && last.dir === dir && last.n < 9) return [...p.slice(0, -1), { dir, n: last.n + 1 }];
      if (p.length >= MAX_BLOCKS) return p;
      return [...p, { dir, n: 1 }];
    });
  };

  const run = () => {
    reset();
    setRunning(true);
    const steps = program.flatMap((b) => Array(b.n).fill(b.dir) as Dir[]);
    let [x, y] = find(map, "S");
    const goal = find(map, "G");
    const seen: string[] = [];
    let i = 0;
    const tick = () => {
      if (i >= steps.length) {
        setRunning(false);
        setResult(x === goal[0] && y === goal[1] ? "win" : "short");
        if (x === goal[0] && y === goal[1]) onWin();
        return;
      }
      const [dx, dy] = DELTA[steps[i++]];
      const nx = x + dx,
        ny = y + dy;
      if (ny < 0 || ny >= map.length || nx < 0 || nx >= map[0].length || map[ny][nx] === "#") {
        setRunning(false);
        setResult("crash");
        return;
      }
      seen.push(`${x},${y}`);
      x = nx;
      y = ny;
      setRobot([x, y]);
      setTrail([...seen]);
      if (x === goal[0] && y === goal[1]) {
        setRunning(false);
        setResult("win");
        onWin();
        return;
      }
      timer.current = setTimeout(tick, 260);
    };
    timer.current = setTimeout(tick, 260);
  };

  const onWin = () => {
    // Fewer blocks = better program. A "→ ×3" block counts once, like a loop.
    setScore((s) => s + 20 + Math.max(0, 15 - program.length * 2));
  };

  const next = () => {
    if (level + 1 >= ROBOT_LEVELS.length) {
      setCoins(finishGame("robot", score));
      setPhase("over");
      return;
    }
    setLevel(level + 1);
    setProgram([]);
    reset(level + 1);
  };

  if (phase === "ready")
    return (
      <Ready emoji="🤖" onStart={start}>
        화살표로 <b>로봇 프로그램</b>을 만들고 ▶ 실행해서 깃발 🏁까지 데려가요. 같은 방향을 여러 번 누르면 &lsquo;➡️ ×3&rsquo;처럼 반복 블록이 돼요. 블록이 적을수록 보너스!
      </Ready>
    );
  if (phase === "over") return <GameOver score={score} coins={coins} onRetry={start} onExit={onExit} extra={<div className="text-sm text-slate-500">{ROBOT_LEVELS.length}단계 모두 통과!</div>} />;

  return (
    <div className="space-y-4">
      <TopBar left={`${level + 1}단계 · ${lv.name}`} mid={`최단 ${lv.best}칸`} right={`⭐ ${score}`} />
      <div className="flex justify-center">
        <div className="inline-grid gap-1 rounded-2xl bg-slate-200 p-2" style={{ gridTemplateColumns: `repeat(${map[0].length}, minmax(0, 1fr))` }}>
          {map.flatMap((row, y) =>
            row.split("").map((c, x) => {
              const isRobot = robot[0] === x && robot[1] === y;
              const isTrail = trail.includes(`${x},${y}`);
              return (
                <div
                  key={`${x},${y}`}
                  className={`flex h-11 w-11 items-center justify-center rounded-lg text-2xl sm:h-12 sm:w-12 ${
                    c === "#" ? "bg-slate-600" : isTrail ? "bg-sky-200" : "bg-white"
                  }`}
                >
                  {isRobot ? (result === "crash" ? "💥" : "🤖") : c === "G" ? "🏁" : c === "#" ? "🧱" : ""}
                </div>
              );
            }),
          )}
        </div>
      </div>
      <div className="rounded-2xl bg-slate-900 p-3">
        <div className="mb-2 text-xs font-semibold text-slate-400">
          내 프로그램 ({program.length}/{MAX_BLOCKS} 블록) · 블록을 누르면 지워져요
        </div>
        <div className="flex min-h-12 flex-wrap gap-2">
          {program.length === 0 && <span className="text-sm text-slate-500">아래 화살표를 눌러 명령을 추가해요</span>}
          {program.map((b, i) => (
            <button
              key={i}
              disabled={running}
              onClick={() => {
                setProgram(program.filter((_, j) => j !== i));
                setResult(null);
              }}
              className="rounded-lg bg-amber-400 px-3 py-1.5 font-bold text-amber-950 shadow"
            >
              {ARROW[b.dir]} {b.n > 1 && `×${b.n}`}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(["left", "up", "down", "right"] as Dir[]).map((d) => (
          <button key={d} onClick={() => add(d)} disabled={running} className="h-12 w-12 rounded-xl bg-white text-2xl shadow hover:bg-amber-50 disabled:opacity-40">
            {ARROW[d]}
          </button>
        ))}
        <Button variant="ghost" onClick={() => { setProgram([]); reset(); }} disabled={running}>
          지우기
        </Button>
        <Button variant="success" onClick={run} disabled={running || program.length === 0 || result === "win"}>
          ▶ 실행
        </Button>
      </div>
      {result && (
        <div className={`flex items-center justify-between rounded-2xl p-3 ${result === "win" ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>
          <span className="font-bold">
            {result === "win" ? `도착! 🎉 (${program.length}블록)` : result === "crash" ? "앗, 벽이나 바깥에 부딪혔어요! 프로그램을 고쳐 봐요." : "깃발까지 아직 남았어요. 명령을 더 넣어 봐요."}
          </span>
          {result === "win" ? (
            <Button onClick={next}>{level + 1 >= ROBOT_LEVELS.length ? "결과 보기" : "다음 단계"}</Button>
          ) : (
            <Button variant="ghost" onClick={() => reset()}>
              처음 위치로
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
