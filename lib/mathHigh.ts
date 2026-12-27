import { int, josa, shuffle } from "./mathKit";
import { c, choose, fact, graph, is, num, pick, wd, type Make, type RealLevels } from "./mathReal";

/**
 * High school maths met in real life. The levels are topics, from the first shared course to the electives.
 * To add a kind of question, add a function; `npm test` checks what it makes.
 */

const choose2 = (n: number) => (n * (n - 1)) / 2;

/** Functions: parabolas and averages, then growth and logs, then waves. */
export const grow: RealLevels = {
  sprout: [
    (r) => {
      const [best, k] = [int(r, 4, 8), pick([5, 10, 20], r)];
      const all = best * 2 * k;
      const [emoji, name] = pick([["🥤", "과일 주스"], ["🧁", "컵케이크"], ["🥪", "샌드위치"], ["🍢", "떡꼬치"]], r);
      return {
        ask: `${name} 하루 매출이 가장 커지는 값을 찾아봐요.`,
        facts: [fact(emoji, "공짜라면 하루에", `${all}개`), fact("📉", "1,000원 올릴 때마다", `${k}개씩 덜 팔려요`)],
        art: graph({ curves: [{ name: "매출", f: { kind: "poly", c: [0, all, -k] } }], x: { name: "값", unit: "천 원", max: best * 2 }, y: { unit: "천 원", max: best * best * k * 1.15 } }),
        want: { kind: "slide", x: best, step: 1 },
        rule: "매출 = 값 × 팔린 수, y = ax² + bx는 x = −b ÷ 2a에서 꼭대기",
        tip: "비싸게 받을수록 좋은 게 아니에요. 포물선의 꼭대기를 찾아요.",
        work: `매출은 x(${all} − ${k}x)라서 0과 ${best * 2} 한가운데인 ${best},000원에서 가장 커요. 그때 ${best * k}개를 팔아 ${c(best * best * k)},000원이에요.`,
      };
    },
    (r) => {
      const v = pick([10, 15, 20, 25, 30], r);
      const top = (v * v) / 20;
      const high = v % 10 === 0 && r() < 0.5;
      const art = graph({ curves: [{ name: "높이", f: { kind: "poly", c: [0, v, -5] } }], x: { name: "시간", unit: "초", max: v / 5 + 1 }, y: { unit: "m", max: top * 1.2 } });
      const facts = [fact("⚽", "똑바로 차올린 빠르기", `1초에 ${v}m`), fact("📈", "t초 뒤 높이", `${v}t − 5t² (m)`)];
      if (high)
        return {
          ask: "공은 가장 높이 몇 m까지 올라갈까요?",
          facts,
          want: num(top, "m"),
          rule: "−5t² + vt = −5(t − v/10)² + v²/20",
          tip: `완전제곱 꼴로 바꿔 봐요. 꼭대기에 닿는 때는 ${v / 10}초예요.`,
          work: `−5(t − ${v / 10})² + ${josa(top, ["이라", "라"])} ${v / 10}초일 때 가장 높고, 그 높이는 ${top}m예요.`,
        };
      return {
        ask: "공이 다시 땅에 닿는 때를 그래프에서 찾아봐요.",
        facts,
        art,
        want: { kind: "slide", x: v / 5, step: 0.5 },
        rule: "땅에 닿으면 높이가 0: ax² + bx = 0을 풀어요",
        tip: "높이가 다시 0이 되는 곳이에요.",
        work: `${v}t − 5t² = 5t(${v / 5} − t) = 0이라 t = 0이거나 t = ${is(v / 5)}. 땅에 닿는 때는 ${v / 5}초 뒤예요.`,
      };
    },
    (r) => {
      const [n, over, each] = [pick([20, 25, 40, 50], r), pick([1000, 2000, 3000], r), pick([5000, 7000, 8000], r)];
      const fixed = n * over;
      return {
        ask: `한 장에 평균 ${c(each + over)}원이 되려면 몇 장을 만들어야 할까요?`,
        facts: [fact("🎽", "단체 티셔츠 틀 만들기 (한 번)", `${c(fixed)}원`), fact("🧵", "한 장 찍을 때마다", `${c(each)}원`)],
        want: num(n, "장"),
        rule: "평균 값 = (한 번 드는 돈 ÷ 장수) + 한 장 값, 유리함수예요",
        tip: `한 장마다 틀 값으로 ${c(over)}원씩 나눠 내는 셈이에요.`,
        work: `${c(fixed)} ÷ x + ${c(each)} = ${c(each + over)}이라 x = ${c(fixed)} ÷ ${c(over)} = ${is(n)}. 많이 만들수록 ${c(each)}원에 가까워지지만 그보다 싸지지는 않아요.`,
      };
    },
  ],
  chef: [
    (r) => {
      const [a, n, h] = [pick([100, 200, 300, 500], r), int(r, 2, 4), pick([1, 2, 3], r)];
      const [emoji, name] = pick([["🦠", "유산균"], ["📹", "영상 조회 수"], ["🍞", "효모"]], r);
      return {
        ask: `${wd(name, "이", "가")} ${c(a * 2 ** n)}에 닿는 때를 찾아봐요.`,
        facts: [fact(emoji, "지금", c(a)), fact("✖️", `${h}시간마다`, "2배")],
        art: graph({ curves: [{ name, f: { kind: "exp", a, base: 2, per: h } }], x: { name: "시간", unit: "시간", max: h * 5 }, y: { unit: "", max: a * 32 } }),
        want: { kind: "slide", x: h * n, step: 1 },
        rule: "y = a × 2^(x ÷ 두 배가 되는 시간), 거꾸로 찾는 것이 로그예요",
        tip: `지금의 몇 배인지 구하고, 2를 몇 번 곱한 수인지 세어 봐요.`,
        work: `${c(a * 2 ** n)}은 ${c(a)}의 ${2 ** n}배, 2를 ${n}번 곱한 수예요. log₂${2 ** n} = ${josa(n, ["이니까", "니까"])} ${h} × ${n} = ${h * n}시간 뒤예요.`,
      };
    },
    (r) => {
      const [mg, n] = [pick([80, 120, 160, 200], r), int(r, 1, 3)];
      return {
        ask: `${5 * n}시간 뒤 몸에 남은 카페인은 몇 mg일까요?`,
        facts: [fact("☕", "마신 카페인", `${mg}mg`), fact("⏳", "절반으로 주는 시간", "5시간이라고 해요")],
        want: num(mg / 2 ** n, "mg"),
        rule: "남은 양 = 처음 양 × (1/2)^(지난 시간 ÷ 반감기)",
        tip: "5시간이 몇 번 지났는지 세고, 그만큼 절반으로 줄여요.",
        work: `5시간이 ${n}번 지났으니 ${mg} × (1/2)${"¹²³"[n - 1]} = ${mg / 2 ** n}mg이에요. 사람마다 차이가 있지만, 저녁 커피가 잠을 막는 까닭이에요.`,
      };
    },
    (r) => {
      const [lo, d] = [int(r, 3, 5), int(r, 2, 3)];
      const quake = r() < 0.5;
      return quake
        ? {
            ask: "땅이 흔들리는 폭은 몇 배일까요?",
            facts: [fact("🌏", "두 지진의 규모", `${lo}.0과 ${lo + d}.0`), fact("📊", "규모가 1 커지면", "흔들리는 폭은 10배")],
            want: num(10 ** d, "배"),
            rule: "로그 눈금: 값이 1 커질 때마다 실제로는 10배",
            tip: "10배가 몇 번 되풀이되는지 세어 봐요. 더하기가 아니라 곱하기예요.",
            work: `규모가 ${d} 차이니까 10을 ${d}번 곱해 ${c(10 ** d)}배예요. 규모는 흔들리는 폭의 상용로그로 정한 수예요.`,
          }
        : {
            ask: "소리의 세기는 몇 배일까요?",
            facts: [fact("🔊", "두 소리의 크기", `${lo * 10}dB과 ${(lo + d) * 10}dB`), fact("📊", "10dB 커지면", "세기는 10배")],
            want: num(10 ** d, "배"),
            rule: "데시벨 = 10 × log₁₀(세기의 비)",
            tip: "10dB이 몇 번 커졌는지 세고, 그만큼 10을 곱해요.",
            work: `${d * 10}dB 차이니까 10을 ${d}번 곱해 ${c(10 ** d)}배예요. 이어폰 소리를 조금만 올려도 귀가 받는 세기는 훌쩍 커져요.`,
          };
    },
    (r) => {
      const rate = pick([2, 3, 4, 6, 8, 9], r);
      const debt = r() < 0.5;
      return {
        ask: `${debt ? "갚지 않은 빚" : "맡긴 돈"}이 두 배가 되려면 약 몇 년이 걸릴까요?`,
        facts: [fact(debt ? "💳" : "🏦", "해마다 이자에 이자가 붙어요", `${rate}%`), fact("✨", "72의 법칙", "72 ÷ 이자율(%)")],
        want: num(72 / rate, "년"),
        rule: "(1 + 이자율)^x = 2, 그래서 x = log 2 ÷ log(1 + 이자율)",
        tip: "로그 계산을 쉽게 어림하는 방법이 72의 법칙이에요. 72를 이자율로 나눠요.",
        work: `72 ÷ ${rate} = ${72 / rate}년쯤이에요. 로그로 정확히 구하면 ${c(Math.round((Math.log(2) / Math.log(1 + rate / 100)) * 10) / 10)}년이라 아주 가까워요.`,
      };
    },
  ],
  master: [
    (r) => {
      const [amp, low, t] = [pick([20, 30, 40, 50], r), pick([2, 5, 10], r), pick([8, 12, 16, 20, 24], r)];
      return {
        ask: "대관람차를 타고 처음으로 꼭대기에 닿는 때를 찾아봐요.",
        facts: [fact("🎡", "타는 곳 높이", `${low}m`), fact("🔄", "한 바퀴 도는 시간", `${t}분`)],
        art: graph({ curves: [{ name: "높이", f: { kind: "wave", mid: low + amp, amp, period: t, top: t / 2 } }], x: { name: "시간", unit: "분", max: t * 1.5 }, y: { unit: "m", max: (low + amp * 2) * 1.12 } }),
        want: { kind: "slide", x: t / 2, step: 1 },
        rule: "높이 = 가운데 높이 − 반지름 × cos(2πt ÷ 주기)",
        tip: "가장 낮은 곳에서 출발해요. 꼭대기는 반 바퀴 돌았을 때예요.",
        work: `주기가 ${t}분이라 반 바퀴는 ${t / 2}분이에요. 그때 cos π = −1이라 높이는 ${low + amp} + ${amp} = ${low + amp * 2}m예요.`,
      };
    },
    (r) => {
      const [amp, low, t] = [pick([20, 30, 40, 50], r), pick([2, 5, 10], r), pick([12, 18, 24], r)];
      // cos of 60°, 90° and 120°
      const [part, cos, deg] = pick([[6, 0.5, 60], [4, 0, 90], [3, -0.5, 120]], r);
      const h = low + amp - amp * cos;
      return {
        ask: `출발하고 ${t / part}분 뒤에는 몇 m 높이에 있을까요?`,
        facts: [fact("🎡", "대관람차 반지름", `${amp}m`), fact("🚪", "타는 곳(가장 낮은 곳)", `${low}m`), fact("🔄", "한 바퀴", `${t}분`)],
        want: num(h, "m"),
        rule: `높이 = 가운데 높이 − 반지름 × cos θ, cos 60° = 1/2, cos 90° = 0, cos 120° = −1/2`,
        tip: `가운데 높이는 ${low + amp}m예요. ${t / part}분이면 몇 도 돌았을까요?`,
        work: `${t / part}분이면 360° ÷ ${part} = ${deg}° 돌아요. ${low + amp} − ${amp} × ${cos < 0 ? "(−1/2)" : cos ? "1/2" : "0"} = ${h}m예요.`,
      };
    },
    (r) => {
      const [top, mid, amp] = [int(r, 1, 5), int(r, 5, 7), int(r, 2, 4)];
      return {
        ask: "바지락을 캐러 가요. 물이 처음으로 가장 얕아지는 때는 몇 시일까요?",
        facts: [fact("🌊", "첫 만조 (물이 가장 깊은 때)", `오전 ${top}시`), fact("🔄", "다음 만조까지", "12시간이라고 해요")],
        art: graph({ curves: [{ name: "물 깊이", f: { kind: "wave", mid, amp, period: 12, top } }], x: { name: "시각", unit: "시", max: 24 }, y: { unit: "m", max: (mid + amp) * 1.15 } }),
        want: { kind: "slide", x: top + 6, step: 1 },
        rule: "깊이 = 가운데 깊이 + 진폭 × cos(2π(t − 만조 시각) ÷ 주기)",
        tip: "만조와 만조 사이 한가운데가 간조예요.",
        work: `주기의 절반인 6시간 뒤, ${top + 6}시에 가장 얕아요. 실제 주기는 약 12시간 25분이라 날마다 조금씩 늦어져요. 바다에 갈 때는 꼭 물때표를 봐요.`,
      };
    },
  ],
};

/** Adding up and slopes: sequences, then derivatives, then integrals. */
export const change: RealLevels = {
  sprout: [
    (r) => {
      const [a, d, n] = [int(r, 5, 12) * 2, int(r, 1, 4), pick([10, 11, 15, 20, 21], r)];
      const last = a + d * (n - 1);
      const [emoji, name] = pick([["🎭", "공연장"], ["🏟️", "야구장 한 구역"], ["🎬", "영화관"]], r);
      return {
        ask: `${name} 자리는 모두 몇 개일까요?`,
        facts: [fact(emoji, "첫째 줄", `${a}석`), fact("➕", "한 줄 뒤로 갈 때마다", `${d}석씩 늘어요`), fact("↕️", "줄 수", `${n}줄`)],
        want: num((n * (a + last)) / 2, "석"),
        rule: "등차수열의 합 = 줄 수 × (첫째 + 마지막) ÷ 2",
        tip: `마지막 줄은 ${a} + ${d} × ${n - 1}석이에요. 첫 줄과 짝지어 봐요.`,
        work: `마지막 줄은 ${last}석이고, ${n} × (${a} + ${last}) ÷ 2 = ${c((n * (a + last)) / 2)}석이에요.`,
      };
    },
    (r) => {
      const [p, n] = [pick([1000, 2000, 3000, 5000], r), pick([2, 3], r)];
      const [emoji, name] = pick([["🏪", "가게 매출"], ["🌳", "숲에서 자라는 나무"], ["📖", "구독자"]], r);
      const unit = name === "가게 매출" ? "만 원" : name === "구독자" ? "명" : "그루";
      const end = Math.round(p * 1.1 ** n);
      return {
        ask: `${n}년 뒤에는 몇 ${unit}일까요?`,
        facts: [fact(emoji, `올해 ${name}`, `${c(p)}${unit}`), fact("📈", "해마다", "10%씩 늘어요")],
        want: num(end, unit),
        rule: "등비수열: 처음 값 × (1 + 비율)^햇수",
        tip: `10%가 ${n}번이라고 ${n * 10}%가 아니에요. 늘어난 값에서 또 10%가 늘어요.`,
        work: `${c(p)} × 1.1${n === 2 ? "²" : "³"} = ${c(p)} × ${n === 2 ? "1.21" : "1.331"}, 곧 ${c(end)}${unit}${unit === "그루" ? "예요" : "이에요"}.`,
      };
    },
    (r) => {
      const [k, n] = pick([[2, 4], [2, 5], [2, 6], [3, 3], [3, 4], [4, 3], [5, 3]], r);
      const sum = (k ** (n + 1) - 1) / (k - 1);
      return {
        ask: `${n}단계가 끝나면 소문을 아는 사람은 나까지 몇 명일까요?`,
        facts: [fact("🗣️", "처음", "나 한 사람"), fact("📨", "새로 안 사람이 저마다", `새로운 ${k}명에게 전해요`)],
        want: num(sum, "명"),
        rule: "등비수열의 합 = (비율^항의 수 − 1) ÷ (비율 − 1)",
        tip: `1명, ${k}명, ${k * k}명처럼 단계마다 ${k}배예요. 모두 더해요.`,
        work: `${Array.from({ length: n + 1 }, (_, i) => c(k ** i)).join(" + ")} = ${c(sum)}명이에요. 확인하지 않은 소문이 무서운 까닭이에요.`,
      };
    },
  ],
  chef: [
    (r) => {
      const side = pick([12, 18, 24, 30], r);
      const x = side / 6;
      const [emoji, name] = pick([["📦", "선물 상자"], ["🍪", "쿠키 상자"], ["🪴", "모종 상자"]], r);
      return {
        ask: `네 귀퉁이를 잘라 접은 ${name}가 가장 많이 담게 해 봐요.`,
        facts: [fact(emoji, "네모난 종이 한 변", `${side}cm`), fact("✂️", "귀퉁이에서 x cm씩 자르면", `부피 x(${side} − 2x)²`)],
        art: graph({ curves: [{ name: "부피", f: { kind: "poly", c: [0, side * side, -4 * side, 4] } }], x: { name: "자르는 길이", unit: "cm", max: side / 2 }, y: { unit: "㎤", max: x * (side - 2 * x) ** 2 * 1.15 } }),
        want: { kind: "slide", x, step: 0.5 },
        rule: "가장 큰 곳에서는 접선이 평평해요: 미분한 값 = 0",
        tip: "곡선이 오르다가 내려가기 시작하는 곳, 기울기가 0인 곳을 찾아요.",
        work: `부피를 미분하면 (${side} − 2x)(${side} − 6x)예요. 0이 되는 x 가운데 상자가 되는 것은 ${x}cm이고, 그때 ${c(x * (side - 2 * x) ** 2)}㎤예요.`,
      };
    },
    (r) => {
      const [k, t] = [int(r, 1, 4), int(r, 2, 7)];
      const [emoji, name] = pick([["🛷", "눈썰매"], ["🚗", "막 출발한 자동차"], ["🚲", "내리막 자전거"]], r);
      const kt = k === 1 ? "t²" : `${k}t²`;
      return {
        ask: `${t}초일 때 순간 속도는 1초에 몇 m일까요?`,
        facts: [fact(emoji, `${name}가 t초 동안 간 거리`, `${kt} (m)`)],
        want: num(2 * k * t, "m"),
        rule: "속도는 거리를 시간으로 미분한 값, (at²)′ = 2at",
        tip: `거리를 시간으로 나눈 ${josa(k * t, ["은", "는"])} 평균 속도예요. 바로 그때의 속도는 미분해서 구해요.`,
        work: `${kt}을 미분하면 ${2 * k}t예요. t = ${josa(t, ["을", "를"])} 넣으면 1초에 ${2 * k * t}m, 시속으로는 ${c(Math.round(2 * k * t * 3.6))}km쯤이에요.`,
      };
    },
    (r) => {
      const [a, t] = [pick([4, 6, 8], r), int(r, 2, 5)];
      const v = a * t;
      return {
        ask: "브레이크를 밟고 멈출 때까지 몇 m를 갈까요?",
        facts: [fact("🚙", "밟는 순간 빠르기", `1초에 ${v}m (시속 약 ${Math.round(v * 3.6)}km)`), fact("🛑", "t초 동안 가는 거리", `${v}t − ${a / 2}t² (m)`)],
        want: num((v * t) / 2, "m"),
        rule: "멈추는 순간은 속도 = 0, 속도는 거리를 미분한 값",
        tip: `미분하면 속도는 ${v} − ${a}t예요. 이것이 0이 되는 때를 먼저 찾아요.`,
        work: `${v} − ${a}t = 0에서 t = ${t}초에 멈춰요. 거리에 넣으면 ${v * t} − ${(a / 2) * t * t} = ${(v * t) / 2}m예요.`,
      };
    },
  ],
  master: [
    (r) => {
      const [v, up, mid, down] = [pick([10, 20, 30], r), int(r, 2, 5) * 2, int(r, 2, 6) * 5, int(r, 2, 5) * 2];
      const [end, far] = [up + mid + down, v * (up / 2 + mid + down / 2)];
      return {
        ask: "이 지하철은 다음 역까지 몇 m를 갔을까요?",
        facts: [fact("🚇", "가장 빠를 때", `1초에 ${v}m`)],
        art: graph({ curves: [{ name: "속도", f: { kind: "path", at: [[0, 0], [up, v], [up + mid, v], [end, 0]] } }], x: { name: "시간", unit: "초", max: end }, y: { unit: "m/초", max: v * 1.25 }, fill: true }),
        want: num(far, "m"),
        rule: "거리 = 속도를 시간으로 적분한 값 = 그래프 아래 넓이",
        tip: `색칠한 사다리꼴의 넓이예요. 아래쪽은 ${end}초, 위쪽은 ${mid}초예요.`,
        work: `사다리꼴 넓이는 (${end} + ${mid}) × ${v} ÷ 2 = ${c(far)}, 곧 ${c(far)}m예요.`,
      };
    },
    (r) => {
      const [k, t] = [pick([2, 4, 6], r), int(r, 3, 10)];
      return {
        ask: `${t}분 동안 욕조에 받은 물은 몇 L일까요?`,
        facts: [fact("🚰", "수도꼭지를 천천히 열어요", `t분일 때 1분에 ${k}t L`)],
        art: graph({ curves: [{ name: "물줄기", f: { kind: "line", a: k, b: 0 } }], x: { name: "시간", unit: "분", max: t }, y: { unit: "L/분", max: k * t * 1.15 }, fill: true }),
        want: num((k * t * t) / 2, "L"),
        rule: "∫ at dt = (a/2)t²",
        tip: `마지막 빠르기 ${k * t}L로 내내 받은 게 아니에요. 색칠한 세모의 넓이를 구해요.`,
        work: `${k}t를 0부터 ${t}까지 적분하면 ${k / 2} × ${t}² = ${(k * t * t) / 2}L예요. 세모 넓이 ${t} × ${k * t} ÷ 2와 같아요.`,
      };
    },
    (r) => {
      const [k, t] = [int(r, 1, 3), int(r, 2, 6)];
      return {
        ask: `물로켓이 ${t}초 동안 올라간 높이는 몇 m일까요?`,
        facts: [fact("🚀", "t초일 때 속도", `1초에 ${3 * k}t² m`)],
        art: graph({ curves: [{ name: "속도", f: { kind: "poly", c: [0, 0, 3 * k] } }], x: { name: "시간", unit: "초", max: t }, y: { unit: "m/초", max: 3 * k * t * t * 1.15 }, fill: true }),
        want: num(k * t ** 3, "m"),
        rule: "∫ 3at² dt = at³",
        tip: "휘어진 그래프 아래 넓이는 적분으로 구해요. 미분하면 속도가 되는 식을 찾아요.",
        work: `${3 * k}t²을 적분하면 ${k === 1 ? "" : k}t³이에요. ${k === 1 ? "" : `${k} × `}${t}³ = ${k * t ** 3}m예요.`,
      };
    },
  ],
};

/** Out of 1,000: how many have it, how many of those are caught, and how many others are caught by mistake. */
const TESTS = [
  { have: 10, hit: 9, wrong: 99 },
  { have: 20, hit: 18, wrong: 49 },
  { have: 50, hit: 45, wrong: 95 },
  { have: 100, hit: 90, wrong: 90 },
  { have: 10, hit: 10, wrong: 50 },
];
const SCENES = [
  { emoji: "🧪", all: "검사받은 사람", have: "정말 병이 있는 사람", say: "양성", who: "양성이 나온 사람", unit: "명", what: "정말 병이 있을" },
  { emoji: "📧", all: "받은 메일", have: "진짜 스팸", say: "스팸 표시", who: "스팸 표시된 메일", unit: "통", what: "진짜 스팸일" },
  { emoji: "🚨", all: "경보기 달린 문을 지난 사람", have: "정말 계산을 안 한 사람", say: "경보", who: "경보가 울린 사람", unit: "명", what: "정말 계산을 안 했을" },
];
const crowd = (t: (typeof TESTS)[number], s: (typeof SCENES)[number]) => ({
  kind: "crowd" as const,
  groups: [
    { name: `${s.have}, ${s.say}`, n: t.hit },
    { name: `${s.have}, 놓침`, n: t.have - t.hit },
    { name: `아닌데 ${s.say}`, n: t.wrong },
    { name: "아니고 조용함", n: 1000 - t.have - t.wrong },
  ],
});
const testFacts = (t: (typeof TESTS)[number], s: (typeof SCENES)[number]) => [
  fact(s.emoji, `${s.all} 1,000${s.unit} 가운데 ${s.have}`, `${t.have}${s.unit}`),
  fact("✅", `그 가운데 ${s.say}`, `${t.hit}${s.unit}`),
  fact("⚠️", `아닌데도 ${s.say}`, `${t.wrong}${s.unit}`),
];
const caught: Make = (r) => {
  const [t, s] = [pick(TESTS, r), pick(SCENES, r)];
  const pct = Math.round((t.hit / (t.hit + t.wrong)) * 100);
  const others = shuffle([Math.round((t.hit / t.have) * 100), 100 - Math.round((t.wrong / (1000 - t.have)) * 100), Math.round(t.have / 10), 75, 60], r);
  const wrongs = [...new Set(others)].filter((x) => Math.abs(x - pct) > 5).slice(0, 2);
  return {
    ask: `${wd(s.who, "이", "가")} ${s.what} 확률은 얼마쯤일까요?`,
    facts: testFacts(t, s),
    art: crowd(t, s),
    want: choose(`약 ${pct}%`, wrongs.map((x) => `약 ${x}%`), r),
    rule: "조건부확률 P(A|B) = P(A∩B) ÷ P(B)",
    tip: `${s.say}만 모아 놓고 그 가운데 진짜가 몇인지 봐요. 전체 1,000으로 나누지 않아요.`,
    work: `${wd(s.say, "은", "는")} 모두 ${t.hit} + ${t.wrong} = ${t.hit + t.wrong}${s.unit}이고 진짜는 ${t.hit}${s.unit}이라 약 ${pct}%예요. 드문 일일수록 잘못 나온 ${wd(s.say, "이", "가")} 많이 섞여요.`,
  };
};

/** Chance and judgement: ways to choose, then conditions and expectation, then the normal curve. */
export const judge: RealLevels = {
  sprout: [
    (r) => {
      const n = int(r, 5, 12);
      const [emoji, ask] = pick([["⚽", "모든 반이 서로 한 번씩 경기하면 몇 경기일까요?"], ["🤝", "모두 서로 한 번씩 악수하면 몇 번일까요?"], ["🧹", "당번 2명을 뽑는 방법은 몇 가지일까요?"]], r);
      const unit = ask.includes("경기") ? "경기" : ask.includes("악수") ? "번" : "가지";
      return {
        ask,
        facts: [fact(emoji, unit === "경기" ? "반의 수" : "사람 수", `${n}${unit === "경기" ? "개" : "명"}`)],
        want: num(choose2(n), unit),
        rule: "조합 nC2 = n × (n − 1) ÷ 2",
        tip: "가와 나, 나와 가는 같은 짝이에요. 두 번씩 센 것을 2로 나눠요.",
        work: `${n} × ${n - 1} ÷ 2 = ${choose2(n)}${wd(unit, "이에요", "예요")}.`,
      };
    },
    (r) => {
      const n = int(r, 5, 12);
      const jobs = pick([["회장", "부회장"], ["1등", "2등"], ["첫째 날 발표", "둘째 날 발표"]], r);
      return {
        ask: `${wd(jobs[0], "과", "와")} ${wd(jobs[1], "을", "를")} 정하는 방법은 몇 가지일까요?`,
        facts: [fact("👥", "사람 수", `${n}명`), fact("☝️", "한 사람이 둘 다", "못 해요")],
        want: num(n * (n - 1), "가지"),
        rule: "순열 nP2 = n × (n − 1)",
        tip: "두 자리의 역할이 달라요. 차례대로 고르고 곱해요.",
        work: `첫 자리는 ${n}명, 다음 자리는 남은 ${n - 1}명이라 ${n} × ${n - 1} = ${n * (n - 1)}가지예요. 자리의 역할이 다르니 2로 나누지 않아요.`,
      };
    },
    (r) => {
      const n = int(r, 6, 9);
      const [emoji, name] = pick([["🍕", "피자 토핑"], ["🍧", "빙수 고명"], ["🥗", "샐러드 채소"]], r);
      const total = (n * (n - 1) * (n - 2)) / 6;
      return {
        ask: "서로 다른 3가지를 고르는 방법은 몇 가지일까요?",
        facts: [fact(emoji, name, `${n}가지`), fact("🔀", "고른 차례", "상관없어요")],
        want: num(total, "가지"),
        rule: "조합 nC3 = n × (n − 1) × (n − 2) ÷ (3 × 2 × 1)",
        tip: "같은 세 가지를 고르는 차례가 6가지예요. 차례대로 센 다음 6으로 나눠요.",
        work: `${n} × ${n - 1} × ${n - 2} ÷ 6 = ${total}가지예요.`,
      };
    },
  ],
  chef: [
    caught,
    caught,
    (r) => {
      const all = pick([100, 200, 500], r);
      const [first, second] = [pick([50000, 100000], r), pick([5000, 10000], r)];
      const n2 = pick([5, 10], r);
      const mean = (first + second * n2) / all;
      return {
        ask: "뽑기 한 장으로 받는 상금의 기댓값은 얼마일까요?",
        facts: [fact("🎟️", "뽑기 전체", `${all}장`), fact("🥇", "1등 1장", `${c(first)}원`), fact("🥈", `2등 ${n2}장`, `${c(second)}원`)],
        want: num(mean, "원"),
        rule: "기댓값 = (상금 × 그 확률)을 모두 더한 값",
        tip: "상금을 모두 더해서 뽑기 장수로 나눈 것과 같아요.",
        work: `상금은 모두 ${c(first)} + ${c(second * n2)} = ${c(first + second * n2)}원, ${all}장으로 나누면 ${c(mean)}원이에요. 한 장이 ${c(mean)}원보다 비싸면 살수록 손해예요.`,
      };
    },
  ],
  master: [
    (r) => {
      const [mean, sd, name, emoji, unit] = pick([[170, 5, "키", "📏", "cm"], [60, 10, "시험 점수", "📝", "점"], [500, 4, "과자 무게", "🍿", "g"], [40, 5, "배터리 수명", "🔋", "시간"]] as [number, number, string, string, string][], r);
      const [from, to, pct, say] = pick([[-1, 1, 68, "평균 ± 표준편차 안이라"], [-2, 2, 95, "평균 ± 표준편차 2배 안이라"], [0, 1, 34, "68%의 절반이라"], [1, 4, 16, "68%를 뺀 32%의 절반이라"]] as [number, number, number, string][], r);
      const range = to === 4 ? `${mean + sd}${unit} 이상` : `${mean + from * sd}~${mean + to * sd}${unit}`;
      return {
        ask: `전체의 약 몇 %가 ${range}일까요?`,
        facts: [fact(emoji, `${name} (정규분포)`, `평균 ${mean}${unit}, 표준편차 ${sd}${unit}`), fact("🔔", "평균 ± 표준편차", "약 68%"), fact("🔔", "평균 ± 표준편차 2배", "약 95%")],
        art: { kind: "bell", mean, sd, unit, from, to },
        want: num(pct, "%"),
        rule: "정규분포는 평균을 가운데로 양쪽이 똑같아요",
        tip: "평균에서 표준편차의 몇 배만큼 떨어졌는지 보고, 양쪽이 똑같다는 것을 써요.",
        work: `색칠한 곳은 ${say} 약 ${pct}%예요.`,
      };
    },
    (r) => {
      const [za, zb] = shuffle([1, 2, 1.5, 0.5], r);
      const [sa, sb] = [pick([10, 20], r), pick([4, 6, 8], r)];
      const [ma, mb] = [int(r, 10, 12) * 5, int(r, 12, 15) * 5];
      const names = ["국어", "수학"];
      const z = [za, zb];
      const right = za > zb ? 0 : 1;
      const mine = [ma + za * sa, mb + zb * sb];
      return {
        ask: "다른 학생들과 견주면 어느 과목을 더 잘 본 것일까요?",
        facts: names.map((n, i) => fact(i ? "🧮" : "📖", `${n} ${mine[i]}점`, `평균 ${[ma, mb][i]}, 표준편차 ${[sa, sb][i]}`)),
        want: choose(names[right], [names[1 - right], "둘이 똑같아요"], r),
        rule: "표준화: z = (점수 − 평균) ÷ 표준편차",
        tip: "평균보다 몇 점 높은지만 보지 말고, 그것이 표준편차의 몇 배인지 견줘요.",
        work: `국어는 (${mine[0]} − ${ma}) ÷ ${sa} = ${za}, 수학은 (${mine[1]} − ${mb}) ÷ ${sb} = ${zb}. z가 큰 ${wd(names[right], "이", "가")} 앞쪽이에요.`,
      };
    },
    (r) => {
      const [n, k] = [pick([100, 400, 500, 1000], r), pick([2, 3, 4], r)];
      return {
        ask: `여론 조사의 오차를 ${k === 2 ? "절반으로" : `${k}분의 1로`} 줄이려면 몇 명에게 물어야 할까요?`,
        facts: [fact("📋", "지금 물어본 사람", `${c(n)}명`), fact("🎯", "오차의 크기", "√(물어본 사람 수)에 반비례")],
        want: num(n * k * k, "명"),
        rule: "신뢰구간의 길이는 1 ÷ √n에 비례해요",
        tip: `√n이 ${k}배가 되어야 해요. n은 몇 배가 되어야 할까요?`,
        work: `√n이 ${k}배가 되려면 n은 ${k}² = ${k * k}배, ${c(n)} × ${k * k} = ${c(n * k * k)}명이에요. 조금 더 정확해지려면 훨씬 많이 물어야 해요.`,
      };
    },
  ],
};
