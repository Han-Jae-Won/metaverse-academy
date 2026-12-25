import test from "node:test";
import assert from "node:assert/strict";
import { EIGHTH_MS, INSTRUMENTS, KEYS, MAX_PER_SECOND, SONGS, bandOf, bandStatus, canPlay, freqOf, isJam, itemId, keysOf, loudness, phraseAt, rateLimit, readNotes, toBeat } from "../lib/bandNotes.ts";

test("친구에게 보이는 상태로 악기를 알아낸다", () => {
  for (const i of INSTRUMENTS) assert.equal(bandOf(bandStatus(i.id)), i.id);
  assert.equal(bandOf("🎣 낚시 중"), null);
  assert.equal(bandOf(undefined), null);
});

test("무료 악기는 누구나, 나머지는 사야 연주한다", () => {
  assert.ok(INSTRUMENTS.filter((i) => canPlay(i, [])).length >= 3);
  for (const i of INSTRUMENTS) assert.ok(canPlay(i, [itemId(i.id)]));
  assert.ok(!canPlay(INSTRUMENTS.find((i) => i.price > 0), []));
});

test("건반은 도레미 순서로 높아지고 마지막은 한 옥타브 위", () => {
  for (const { id } of INSTRUMENTS) {
    for (let k = 1; k < KEYS; k++) assert.ok(freqOf(id, k) > freqOf(id, k - 1));
    assert.ok(Math.abs(freqOf(id, 7) / freqOf(id, 0) - 2) < 1e-9);
  }
  assert.ok(Math.abs(freqOf("piano", 5) - 440) < 0.01);
});

test("노래는 모두 건반 안에 있고 마디를 빠짐없이 지난다", () => {
  for (const s of SONGS) {
    const keys = keysOf(s);
    assert.ok(keys.every((k) => Number.isInteger(k) && k >= 0 && k < KEYS), s.id);
    // a phrase has to fit on one line of a phone
    assert.ok(s.phrases.every((p) => p.length <= 12), s.id);
    keys.forEach((k, step) => {
      const { index, from } = phraseAt(s, step);
      assert.equal(Number(s.phrases[index][step - from]) - 1, k);
    });
    assert.equal(phraseAt(s, keys.length).index, s.phrases.length - 1);
  }
});

test("이상한 음은 버린다", () => {
  assert.deepEqual(readNotes([[0, 0], [7, 120]]), [[0, 0], [7, 120]]);
  assert.deepEqual(readNotes([[8, 0], [-1, 0], [1.5, 0], [1, -5], [1, 1e9], ["1", 0], null, 3, [2, NaN]]), []);
  for (const x of [null, undefined, "abc", {}, 5]) assert.deepEqual(readNotes(x), []);
  assert.ok(readNotes(Array(500).fill([1, 0])).length <= 12);
});

test("한 사람이 1초에 낼 수 있는 소리에는 끝이 있다", () => {
  const times = [];
  let through = 0;
  for (let i = 0; i < 20; i++) through += rateLimit(times, 1000 + i * 10, 12);
  assert.equal(through, MAX_PER_SECOND);
  assert.equal(rateLimit(times, 2500, 3), 3);
});

test("친구 소리는 다음 박자까지만 기다린다", () => {
  for (let t = 0; t < 2000; t += 7) {
    const wait = toBeat(t);
    assert.ok(wait >= 0 && wait < EIGHTH_MS / 2);
    assert.equal((t + wait) % (EIGHTH_MS / 2), 0);
  }
});

test("멀어질수록 작아지고 산책로 밖에서는 들리지 않는다", () => {
  assert.equal(loudness(5), 1);
  assert.ok(loudness(20) < 1 && loudness(20) > 0);
  assert.equal(loudness(46), 0);
});

test("둘 다 방금 연주했을 때만 합주", () => {
  const now = 100_000;
  const fresh = [1, 2, 3, 4].map((i) => now - i * 500);
  assert.ok(isJam(fresh, fresh, now));
  assert.ok(!isJam(fresh, fresh.slice(1), now));
  assert.ok(!isJam(fresh, fresh.map((t) => t - 20_000), now));
});
