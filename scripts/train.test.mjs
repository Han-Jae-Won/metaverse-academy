import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { TRAIN_DRIVER } from "../lib/trainDriver.ts";
import { LAP, PLATFORM_HALF, STATION_S, TRAIN_MISSIONS, atPlatform, command, fromStation, missionOpen, newTrain, stepTrain } from "../lib/trainPlay.ts";

const python = spawnSync("python3", ["--version"]).status === 0;
/** Same call as lib/trainRunner.ts, on the computer's own Python. */
function drive(line) {
  const p = spawnSync("python3", ["-c", `${TRAIN_DRIVER}\n__drive(${JSON.stringify(JSON.stringify(line))})`], { encoding: "utf8" });
  assert.equal(p.status, 0, p.stderr);
  return JSON.parse(p.stdout);
}
const runOf = (code, signal = "green") => {
  const r = drive(code);
  assert.equal(r[signal].error, null, `${code}: ${r[signal].error}`);
  return { code, now: r[signal].commands, red: r.red.commands, green: r.green.commands };
};

test("each model answer passes its own mission", { skip: !python }, () => {
  for (const m of TRAIN_MISSIONS) {
    const v = m.check(runOf(m.answer, m.signal));
    assert.ok(v === "halt" ? m.id === "stop" : v.ok, m.id);
  }
});

test("near misses are turned down with a reason", { skip: !python }, () => {
  const bad = { go: "train.stop()", fast: "train.speed(3)", slow: "train.speed(2)", stop: "train.go()", horn: "train.horn()", signal: "train.stop()" };
  for (const m of TRAIN_MISSIONS) assert.match(m.check(runOf(bad[m.id], m.signal)).say, /[가-힣]/, m.id);
  const signal = TRAIN_MISSIONS.find((m) => m.id === "signal");
  assert.equal(signal.check(runOf('if signal == "green": train.stop()', "red")).ok, false);
  const horn = TRAIN_MISSIONS.find((m) => m.id === "horn");
  assert.equal(horn.check(runOf("train.horn(); train.horn(); train.horn()")).ok, false);
});

test("common mistakes come back in plain Korean", { skip: !python }, () => {
  const says = {
    "train.go": /괄호 \(\)/,
    "train.go(": /짝/,
    "train.speed = 3": /train\.speed\(3\)/,
    "train.speed()": /숫자 하나/,
    "train.speed(9)": /1부터 5/,
    "train.go(1)": /비워/,
    "train.run()": /run 명령을 몰라요/,
    "tran.go()": /tran/,
    'if signal = "red": train.stop()': /==/,
    "for i in range(3) train.horn()": /쌍점/,
    "while True: train.horn()": /너무 많아요/,
  };
  for (const [line, want] of Object.entries(says)) assert.match(drive(line).red.error ?? "", want, line);
});

test("at speed 1 there is time to stop at the platform, and too late means passing it", () => {
  const m = TRAIN_MISSIONS.find((x) => x.id === "stop");
  const t = newTrain(m.start);
  let seconds = 0;
  while (fromStation(t.s) < -PLATFORM_HALF) {
    stepTrain(t, 1 / 60);
    seconds += 1 / 60;
  }
  assert.ok(seconds > 8, `${seconds}`);
  let window = 0;
  const pass = newTrain(m.start);
  for (let i = 0; i < 60 * 40; i++) {
    stepTrain(pass, 1 / 60);
    const halt = { ...pass };
    command(halt, [["stop"]]);
    while (halt.v > 0) stepTrain(halt, 1 / 60);
    if (atPlatform(halt)) window += 1 / 60;
  }
  assert.ok(window > 2.5, `${window}`);
  command(t, [["stop"]]);
  while (t.v > 0) stepTrain(t, 1 / 60);
  assert.ok(atPlatform(t));
  assert.equal(atPlatform(newTrain({ s: STATION_S + LAP / 2 })), false);
});

test("missions open one after another", () => {
  assert.ok(missionOpen(0, []));
  assert.equal(missionOpen(1, []), false);
  assert.ok(missionOpen(1, ["go"]));
});
