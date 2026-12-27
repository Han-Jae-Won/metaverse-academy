import { byNumber, int, josa, shuffle } from "./mathKit";
import { c, choose, fact, graph, is, num, pick, wd, type RealLevels } from "./mathReal";

/**
 * Middle school maths met in real life. The three levels are the three school years.
 * To add a kind of question, add a function; `npm test` checks what it makes.
 */

/** Plans and prices: proportion and equations, then lines and inequalities, then parabolas. */
export const plan: RealLevels = {
  sprout: [
    (r) => {
      const [per, min] = [pick([2, 3, 4], r), int(r, 8, 18)];
      const goal = pick([80, 90, 100], r);
      const from = goal - per * min;
      return {
        ask: `배터리가 ${goal}%가 되려면 몇 분 충전해야 할까요?`,
        facts: [fact("🔋", "지금 배터리", `${from}%`), fact("⚡", "1분에", `${per}%씩`)],
        want: num(min, "분"),
        rule: "지금 값 + 1분에 느는 값 × 시간 = 바라는 값",
        tip: `몇 %를 더 채워야 하는지 먼저 빼서 구해요.`,
        work: `x분이라고 하면 ${from} + ${per}x = ${goal}, 그래서 x = ${goal - from} ÷ ${per} = ${is(min)}.`,
      };
    },
    (r) => {
      const [emoji, place, one, extra, each] = pick([["🎳", "볼링장", "한 게임", "신발 빌리기", 4500], ["🎤", "노래방", "한 시간", "음료수", 12000], ["🛹", "스케이트장", "한 시간", "장비 빌리기", 6000], ["🏸", "배드민턴장", "한 시간", "라켓 빌리기", 8000]] as [string, string, string, string, number][], r);
      const [k, n] = [int(r, 2, 6) * 1000, int(r, 2, 6)];
      const unit = one === "한 게임" ? "게임" : "시간";
      return {
        ask: `모두 ${c(each * n + k)}원을 냈어요. 몇 ${unit} 했을까요?`,
        facts: [fact(emoji, `${place} ${one}`, `${c(each)}원`), fact("🧾", `${extra} (한 번만)`, `${c(k)}원`)],
        want: num(n, unit),
        rule: "한 번 값 × x + 한 번만 내는 돈 = 낸 돈",
        tip: `한 번만 내는 ${c(k)}원을 먼저 빼 봐요.`,
        work: `${c(each)}x + ${c(k)} = ${c(each * n + k)}이라 ${c(each)}x = ${c(each * n)}, x = ${is(n)}.`,
      };
    },
    (r) => {
      const [a, h, b] = pick([[4, 6, 3], [6, 4, 8], [2, 12, 3], [5, 6, 10], [3, 8, 4], [6, 10, 5], [8, 3, 4], [4, 9, 6]], r);
      const [emoji, job] = pick([["🧹", "체육관 청소"], ["📦", "이삿짐 싸기"], ["🎨", "벽화 칠하기"], ["🌱", "모종 심기"]], r);
      return {
        ask: `${b}명이 하면 몇 시간이 걸릴까요?`,
        facts: [fact(emoji, `${job}, ${a}명이 하면`, `${h}시간`), fact("👥", "모두 일하는 빠르기", "똑같음")],
        want: num((a * h) / b, "시간"),
        rule: "반비례: 사람 수 × 시간 = 늘 같은 값",
        tip: `사람이 ${b > a ? "늘면 시간은 줄어요" : "줄면 시간은 늘어요"}. 사람 수와 시간을 곱한 값은 그대로예요.`,
        work: `일의 양은 ${a} × ${h} = ${josa(a * h, ["이고", "고"])}, ${a * h} ÷ ${b} = ${(a * h) / b}시간이에요.`,
      };
    },
  ],
  chef: [
    (r) => {
      const x = int(r, 3, 9);
      const [ua, ub] = pick([[5, 2], [4, 1], [6, 3], [4, 2], [5, 3], [3, 1]], r);
      const fa = pick([10, 15, 20], r);
      const fb = fa + x * (ua - ub);
      return {
        ask: "두 요금제의 값이 같아지는 사용량을 그래프에서 찾아봐요.",
        facts: [fact("📱", "가벼운", `${fa},000원 + 1GB에 ${ua},000원`), fact("📶", "넉넉한", `${fb},000원 + 1GB에 ${ub},000원`)],
        art: graph({ curves: [{ name: "가벼운", f: { kind: "line", a: ua, b: fa } }, { name: "넉넉한", f: { kind: "line", a: ub, b: fb } }], x: { name: "쓴 데이터", unit: "GB", max: 12 }, y: { unit: "천 원", max: fa + ua * 12 } }),
        want: { kind: "slide", x, step: 1 },
        rule: "일차함수 y = (1GB 값) × x + 기본료, 두 직선이 만나는 곳",
        tip: "두 직선이 만나는 곳에서 값이 같아요.",
        work: `${fa} + ${ua}x = ${fb} + ${ub === 1 ? "" : ub}x에서 x = ${is(x)}. ${x}GB보다 많이 쓰면 넉넉한 요금제가 싸요.`,
      };
    },
    (r) => {
      const [g, d] = [pick([20, 30, 40, 50], r), pick([10, 20, 30, 40], r)];
      const p = pick([5000, 8000, 12000, 15000], r);
      const same = (g * (100 - d)) / 100;
      const [emoji, name] = pick([["🖼️", "미술관"], ["🎢", "놀이공원"], ["🐟", "수족관"], ["🏛️", "박물관"]], r);
      return {
        ask: `${g}명이 안 되어도, 적어도 몇 명부터 ${g}명 단체권을 사는 편이 더 쌀까요?`,
        facts: [fact(emoji, `${name} 한 사람`, `${c(p)}원`), fact("🎟️", `${g}명 단체권`, `${d}% 할인`)],
        want: num(same + 1, "명"),
        rule: "일차부등식: (한 사람 값) × x > (단체권 전체 값)",
        tip: `${g}명 단체권 값은 원래 값으로 몇 명분인지 구해 봐요. 같을 때 말고 더 쌀 때예요.`,
        work: `단체권은 ${g} × ${(100 - d) / 100} = ${same}명분 값이에요. x > ${same}이어야 하니 ${same + 1}명부터예요.`,
      };
    },
    (r) => {
      const [a, b] = pick([[12000, 8000], [15000, 10000], [9000, 6000], [10000, 7000]], r);
      const [x, y] = [int(r, 2, 9), int(r, 3, 12)];
      return {
        ask: "청소년은 몇 명일까요?",
        facts: [fact("🧑", "어른 표", `${c(a)}원`), fact("🧒", "청소년 표", `${c(b)}원`), fact("🎬", `모두 ${x + y}명`, `${c(a * x + b * y)}원`)],
        want: num(y, "명"),
        rule: "연립방정식: x + y = 사람 수, (어른 값)x + (청소년 값)y = 낸 돈",
        tip: `${x + y}명이 모두 어른이라면 얼마일지 생각해 봐요. 실제로 낸 돈과의 차이가 실마리예요.`,
        work: `모두 어른이면 ${c(a * (x + y))}원인데 ${c((a - b) * y)}원 적게 냈어요. 한 명에 ${c(a - b)}원 차이니까 청소년은 ${y}명이에요.`,
      };
    },
  ],
  master: [
    (r) => {
      const best = int(r, 5, 12);
      const [emoji, name] = pick([["🐕", "강아지 놀이터"], ["🥬", "텃밭"], ["🐔", "닭장"], ["🌷", "꽃밭"]], r);
      return {
        ask: `${name} 넓이가 가장 커지는 가로 길이를 찾아봐요.`,
        facts: [fact(emoji, "네모난 울타리 둘레", `${best * 4}m`), fact("📐", "세로 길이", `${best * 2} − 가로`)],
        art: graph({ curves: [{ name: "넓이", f: { kind: "poly", c: [0, best * 2, -1] } }], x: { name: "가로", unit: "m", max: best * 2 }, y: { unit: "㎡", max: best * best * 1.15 } }),
        want: { kind: "slide", x: best, step: 1 },
        rule: "이차함수 y = −(x − p)² + q는 x = p에서 가장 커요",
        tip: "포물선의 꼭대기를 찾아요. 그래프는 꼭대기를 가운데로 양쪽이 똑같아요.",
        work: `넓이는 x(${best * 2} − x) = −(x − ${best})² + ${josa(best * best, ["이라", "라"])} 가로 ${best}m일 때 ${best * best}㎡로 가장 커요. 바로 정사각형이에요.`,
      };
    },
    (r) => {
      const [w, d] = [int(r, 4, 12), int(r, 2, 7)];
      const [emoji, name] = pick([["🏊", "수영장"], ["🅿️", "주차장"], ["🎪", "무대"], ["🧺", "돗자리 자리"]], r);
      return {
        ask: "가로는 몇 m일까요?",
        facts: [fact(emoji, `네모난 ${name} 넓이`, `${w * (w + d)}㎡`), fact("📏", "세로", `가로보다 ${d}m 길어요`)],
        want: num(w, "m"),
        rule: "이차방정식: x(x + 차이) = 넓이, 길이는 0보다 커요",
        tip: `곱해서 ${w * (w + d)}, 차이가 ${d}인 두 수를 찾아요.`,
        work: `x² + ${d}x − ${w * (w + d)} = 0은 (x − ${w})(x + ${w + d}) = 0이에요. 길이는 0보다 크니까 ${w}m예요.`,
      };
    },
    (r) => {
      const [v, d, k] = pick([[30, 5, 2], [30, 5, 3], [40, 9, 2], [40, 9, 3], [50, 14, 2], [20, 2, 3], [20, 2, 4], [20, 2, 5]], r);
      return {
        ask: `시속 ${v * k}km로 달리다 밟으면 몇 m를 더 갈까요?`,
        facts: [fact("🚗", `시속 ${v}km에서 멈출 때까지`, `약 ${d}m`), fact("🛑", "멈출 때까지 가는 거리", "빠르기의 제곱에 비례")],
        want: num(d * k * k, "m"),
        rule: "y = ax²: x가 k배가 되면 y는 k²배",
        tip: `빠르기가 ${k}배예요. 거리는 ${k}배가 아니라 ${k} × ${k}배가 돼요.`,
        work: `빠르기가 ${k}배면 거리는 ${k}² = ${k * k}배, ${d} × ${k * k} = ${d * k * k}m예요. 그래서 과속이 위험해요.`,
      };
    },
  ],
};

/** Triangles you can walk along: [ground, up, slope]. */
const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [15, 20, 25], [7, 24, 25]];
/** Rounded to two places. */
const TAN: [number, number][] = [[22, 0.4], [27, 0.51], [31, 0.6], [35, 0.7], [42, 0.9], [45, 1]];
const SIN: [number, number][] = [[12, 0.21], [17, 0.29], [24, 0.41], [30, 0.5], [37, 0.6]];

/** Lengths nobody can reach with a ruler: circles and solids, then likeness and Pythagoras, then sines. */
export const measure: RealLevels = {
  sprout: [
    (r) => {
      const [rad, deg] = [pick([10, 12, 18, 20], r), pick([60, 90, 120], r)];
      const area = (3 * rad * rad * deg) / 360;
      return {
        ask: "피자 한 조각의 넓이는 몇 ㎠일까요? 원주율은 3으로 어림해요.",
        facts: [],
        art: { kind: "slice", deg, r: `${rad}cm` },
        want: num(area, "㎠"),
        rule: "부채꼴 넓이 = 원주율 × 반지름² × (중심각 ÷ 360)",
        tip: `${deg}°는 한 바퀴 360°의 ${360 / deg}분의 1이에요. 피자 한 판 넓이부터 구해요.`,
        work: `한 판은 3 × ${rad} × ${rad} = ${c(3 * rad * rad)}㎠이고, ${byNumber(360 / deg)} 나누면 ${c(area)}㎠예요.`,
      };
    },
    (r) => {
      const [small, n, big] = pick([[20, 2, 30], [20, 3, 30], [24, 2, 30], [25, 2, 40], [22, 2, 36], [26, 2, 33]], r);
      const [a, b] = [small * small * n, big * big];
      const names = [`작은 피자 ${n}판`, "큰 피자 1판"];
      return {
        ask: "값이 같다면 어느 쪽이 더 많이 먹을 수 있을까요?",
        facts: [fact("🍕", names[0], `지름 ${small}cm`), fact("🍕", names[1], `지름 ${big}cm`)],
        want: choose(names[a > b ? 0 : 1], [names[a > b ? 1 : 0], "둘이 똑같아요"], r),
        rule: "원의 넓이는 지름의 제곱에 비례해요",
        tip: "지름이 아니라 지름을 두 번 곱한 값을 비교해요.",
        work: `지름의 제곱으로 견주면 작은 피자는 ${small}² × ${n} = ${c(a)}, 큰 피자는 ${big}² = ${is(b)}.`,
      };
    },
    (r) => {
      const [rad, h] = pick([[10, 20], [10, 30], [10, 40], [20, 30], [20, 40], [20, 50], [30, 40], [30, 50]], r);
      const [emoji, name] = pick([["🪣", "물통"], ["🐠", "둥근 어항"], ["🌧️", "빗물받이 통"]], r);
      return {
        ask: `${name}을 가득 채우면 물이 몇 L 들어갈까요? 원주율은 3으로 어림해요.`,
        facts: [fact(emoji, "1L", "1,000㎤")],
        art: { kind: "tank", r: `${rad}cm`, h: `${h}cm`, tall: h / rad },
        want: num((3 * rad * rad * h) / 1000, "L"),
        rule: "원기둥 부피 = 원주율 × 반지름² × 높이",
        tip: "바닥 넓이에 높이를 곱한 다음 1,000으로 나눠요.",
        work: `3 × ${rad} × ${rad} × ${h} = ${c(3 * rad * rad * h)}㎤이고, 1,000으로 나누면 ${(3 * rad * rad * h) / 1000}L예요.`,
      };
    },
  ],
  chef: [
    (r) => {
      const [h, s] = pick([[1, 2], [2, 3], [3, 2], [2, 1], [3, 4]], r);
      const k = int(r, 3, 7);
      const [emoji, name] = pick([["🌳", "나무"], ["🗼", "탑"], ["🏢", "건물"], ["🚩", "깃대"]], r);
      return {
        ask: `${name}의 높이는 몇 m일까요?`,
        facts: [fact("📏", "막대", `높이 ${h}m, 그림자 ${s}m`), fact(emoji, `같은 시각 ${name}`, `그림자 ${s * k}m`)],
        art: { kind: "shadows", items: [{ h, s, hText: `${h}m`, sText: `${s}m` }, { h: h * k, s: s * k, hText: "?", sText: `${s * k}m` }] },
        want: num(h * k, "m"),
        rule: "닮은 삼각형은 짝이 되는 변의 비가 같아요",
        tip: `그림자가 막대 그림자의 몇 배인지 구해요. 높이도 똑같이 커져요.`,
        work: `그림자가 ${s * k} ÷ ${s} = ${k}배니까 높이도 ${h} × ${k} = ${h * k}m예요.`,
      };
    },
    (r) => {
      const [a, b, s] = pick(TRIPLES, r);
      const [w, h] = r() < 0.5 ? [a, b] : [b, a];
      return pick(
        [
          () => ({
            ask: "잔디밭을 가로지르면 몇 m를 덜 걸을까요?",
            facts: [fact("🚶", "길을 따라 걸으면", `${w * 10}m + ${h * 10}m`)],
            art: { kind: "triangle" as const, w, h, base: `${w * 10}m`, side: `${h * 10}m`, slope: "지름길" },
            want: num((w + h - s) * 10, "m"),
            rule: "피타고라스 정리: 밑변² + 높이² = 빗변²",
            tip: "지름길이 빗변이에요. 빗변을 구한 다음 돌아가는 길에서 빼요.",
            work: `지름길은 ${w * 10}² + ${h * 10}² = ${s * 10}²이라 ${s * 10}m예요. ${(w + h) * 10} − ${s * 10} = ${(w + h - s) * 10}m를 덜 걸어요.`,
          }),
          () => ({
            ask: "연은 땅에서 몇 m 높이에 있을까요?",
            facts: [fact("🪁", "팽팽한 연줄", `${s * 5}m`), fact("🧒", "연 바로 아래까지", `${w * 5}m`)],
            art: { kind: "triangle" as const, w, h, base: `${w * 5}m`, side: "?", slope: `${s * 5}m` },
            want: num(h * 5, "m"),
            rule: "피타고라스 정리: 높이² = 빗변² − 밑변²",
            tip: "연줄이 빗변이에요. 빗변의 제곱에서 밑변의 제곱을 빼요.",
            work: `${s * 5}² − ${w * 5}² = ${h * 5}²이라 높이는 ${h * 5}m예요. 손 높이는 빼고 생각했어요.`,
          }),
          () => ({
            ask: "이 화면은 대각선이 몇 cm일까요?",
            facts: [fact("🖥️", "가로와 세로", `${w * 4}cm, ${h * 4}cm`)],
            art: { kind: "triangle" as const, w, h, base: `${w * 4}cm`, side: `${h * 4}cm`, slope: "?" },
            want: num(s * 4, "cm"),
            rule: "피타고라스 정리: 밑변² + 높이² = 빗변²",
            tip: "두 변을 각각 제곱해서 더해요. 어떤 수의 제곱이 될까요?",
            work: `${w * 4}² + ${h * 4}² = ${c(s * s * 16)} = ${s * 4}²이라 ${s * 4}cm예요. 화면 크기는 이 대각선으로 말해요.`,
          }),
        ],
        r,
      )();
    },
    (r) => {
      const [scale, cm] = [pick([5000, 10000, 25000, 50000], r), int(r, 2, 9)];
      return {
        ask: "실제 거리는 몇 m일까요?",
        facts: [fact("🗺️", "지도의 축척", `1 : ${c(scale)}`), fact("📏", "지도에서 잰 거리", `${cm}cm`)],
        want: num((cm * scale) / 100, "m"),
        rule: "닮음비 1 : k이면 실제 길이 = 지도 길이 × k",
        tip: "1cm가 실제로 몇 m인지 먼저 구해요. 100cm가 1m예요.",
        work: `1cm는 ${c(scale)}cm, 곧 ${scale / 100}m예요. ${scale / 100} × ${cm} = ${c((cm * scale) / 100)}m예요.`,
      };
    },
  ],
  master: [
    (r) => {
      const [deg, t] = pick(TAN, r);
      const d = pick(t === 0.51 ? [100, 200] : [20, 30, 40, 50, 60, 80], r);
      const h = Math.round(d * t);
      const [emoji, name] = pick([["🏢", "건물"], ["🗼", "전망대"], ["⛰️", "절벽"], ["🌲", "큰 나무"]], r);
      return {
        ask: `${name}의 높이는 몇 m일까요? 눈높이는 빼고 생각해요.`,
        facts: [fact(emoji, "떨어진 거리", `${d}m`), fact("📐", "꼭대기를 올려다본 각", `${deg}°`), fact("🔢", `tan ${deg}°`, deg === 45 ? "1" : `약 ${t}`)],
        art: { kind: "triangle", w: 1, h: t, base: `${d}m`, side: "?", slope: "", angle: `${deg}°` },
        want: num(h, "m"),
        rule: "tan A = 높이 ÷ 밑변",
        tip: "높이를 모르고 밑변을 알 때는 탄젠트를 써요. 밑변에 tan 값을 곱해요.",
        work: `높이 = ${d} × tan ${deg}° = ${d} × ${t} = ${h}m예요.`,
      };
    },
    (r) => {
      const [deg, s] = pick(SIN, r);
      const len = int(r, 1, 6) * 100;
      const [emoji, name] = pick([["🎿", "스키장 비탈"], ["🚡", "케이블카 줄"], ["🛝", "산악 미끄럼틀"]], r);
      const h = Math.round(len * s);
      return {
        ask: "출발하는 곳은 도착하는 곳보다 몇 m 높을까요?",
        facts: [fact(emoji, `${name} 길이`, `${len}m`), fact("🔢", `sin ${deg}°`, deg === 30 ? "0.5" : `약 ${s}`)],
        art: { kind: "triangle", w: Math.cos((deg * Math.PI) / 180), h: s, base: "", side: "?", slope: `${len}m`, angle: `${deg}°` },
        want: num(h, "m"),
        rule: "sin A = 높이 ÷ 빗변",
        tip: "비탈 길이가 빗변이에요. 빗변에 sin 값을 곱하면 높이예요.",
        work: `높이 = ${len} × sin ${deg}° = ${len} × ${s} = ${h}m예요.`,
      };
    },
    (r) => {
      const h = int(r, 2, 10) * 5;
      const [emoji, name] = pick([["🏫", "학교 현관"], ["🏪", "가게 문턱"], ["📚", "도서관 입구"]], r);
      return {
        ask: "휠체어 경사로를 놓으려면 바닥 길이가 적어도 몇 cm여야 할까요?",
        facts: [fact(emoji, `${name} 높이`, `${h}cm`), fact("♿", "안전한 기울기", "12분의 1 이하")],
        art: { kind: "triangle", w: 3, h: 0.7, base: "?", side: `${h}cm`, slope: "" },
        want: num(h * 12, "cm"),
        rule: "기울기 = 높이 ÷ 밑변 = tan A",
        tip: "1cm 올라갈 때마다 바닥이 12cm씩 필요해요.",
        work: `${h} ÷ 밑변이 1/12 이하여야 하니 밑변은 ${h} × 12 = ${h * 12}cm 이상이에요. 턱 하나를 오르는 데도 이만큼 긴 길이 필요해요.`,
      };
    },
  ],
};

/** Deviations whose squares have a whole mean, with their standard deviation. */
const SPREADS: [number[], number][] = [[[-3, -1, 0, 1, 3], 2], [[-6, -2, 0, 2, 6], 4], [[-7, -1, 1, 7], 5]];

/** Reading data: averages, then counting chances, then spread. */
export const data: RealLevels = {
  sprout: [
    (r) => {
      const mid = int(r, 3, 6);
      const [a, b, d] = [mid - int(r, 1, 2), mid - int(r, 0, 1), mid + int(r, 0, 2)];
      const list = shuffle([a, b, mid, d, pick([30, 40, 50], r)], r);
      const mean = list.reduce((x, y) => x + y, 0) / 5;
      return {
        ask: "다섯 사람 용돈의 중앙값은 몇만 원일까요?",
        facts: [fact("💰", "한 달 용돈 (만 원)", list.join(", "))],
        want: num(mid, "만 원"),
        rule: "중앙값: 작은 것부터 줄 세웠을 때 한가운데 값",
        tip: "작은 수부터 차례로 다시 써 봐요. 다섯 개면 세 번째가 가운데예요.",
        work: `줄 세우면 ${[...list].sort((x, y) => x - y).join(", ")}이라 가운데는 ${mid}만 원이에요. 한 사람이 아주 많이 받으면 평균(${c(mean)}만 원)보다 중앙값이 보통을 더 잘 보여 줘요.`,
      };
    },
    (r) => {
      const sizes = [235, 240, 245, 250, 255];
      const top = int(r, 0, 4);
      const bars = sizes.map((s, i) => ({ name: String(s), n: i === top ? int(r, 13, 16) : int(r, 3, 11) }));
      return {
        ask: "신발 가게에서 가장 넉넉히 주문해야 할 크기는 몇 mm일까요?",
        facts: [],
        art: { kind: "bars", bars, unit: "켤레" },
        want: num(sizes[top], "mm"),
        rule: "최빈값: 가장 자주 나온 값",
        tip: "이럴 때는 평균 크기보다 가장 많이 팔린 크기가 쓸모 있어요.",
        work: `${sizes[top]}mm가 ${bars[top].n}켤레로 가장 많이 팔렸어요. 크기의 평균을 내면 아무도 안 신는 크기가 나올 수도 있어요.`,
      };
    },
    (r) => {
      const [na, nb] = shuffle([20, 25, 40, 50], r);
      const pa = int(r, 6, 16) * 5;
      const pb = pick([-15, -10, 10, 15], r) + pa;
      const [ca, cb] = [Math.round((na * pa) / 100), Math.round((nb * pb) / 100)];
      const [ra, rb] = [(ca / na) * 100, (cb / nb) * 100];
      const better = ra > rb ? 0 : 1;
      const names = [`1반 (${na}명 중 ${ca}명)`, `2반 (${nb}명 중 ${cb}명)`];
      return {
        ask: "자전거로 학교에 오는 비율이 더 높은 반은 어디일까요?",
        facts: [fact("🚲", "1반", `${na}명 중 ${ca}명`), fact("🚲", "2반", `${nb}명 중 ${cb}명`)],
        want: choose(names[better], [names[1 - better]], r),
        rule: "상대도수 = 그 일의 수 ÷ 전체 수",
        tip: "반마다 사람 수가 달라요. 전체로 나눈 값을 비교해요.",
        work: `1반은 ${ca} ÷ ${na} = ${c(ca / na)}, 2반은 ${cb} ÷ ${nb} = ${c(cb / nb)}. 그래서 ${better + 1}반이 높아요.`,
      };
    },
  ],
  chef: [
    (r) => {
      const [a, b, d] = [int(r, 3, 6), int(r, 2, 5), int(r, 2, 4)];
      const [e, names] = pick([["👕", ["윗옷", "바지", "신발"]], ["🍱", ["밥", "반찬", "국"]], ["🍨", ["아이스크림", "토핑", "그릇"]]] as [string, string[]][], r);
      return {
        ask: "하나씩 골라 짝지으면 모두 몇 가지일까요?",
        facts: names.map((n, i) => fact(e, n, `${[a, b, d][i]}가지`)),
        want: num(a * b * d, "가지"),
        rule: "잇달아 고르는 경우의 수는 서로 곱해요",
        tip: `${names[0]} 하나마다 ${wd(names[1], "을", "를")} 고르는 방법이 ${b}가지씩 있어요.`,
        work: `${a} × ${b} × ${d} = ${a * b * d}가지예요.`,
      };
    },
    (r) => {
      const [n, same] = [pick([3, 4, 5], r), r() < 0.5];
      const total = same ? 10 ** n : Array.from({ length: n }, (_, i) => 10 - i).reduce((x, y) => x * y);
      const way = Array.from({ length: n }, (_, i) => (same ? 10 : 10 - i)).join(" × ");
      return {
        ask: `숫자 ${n}자리 비밀번호는 모두 몇 가지일까요?`,
        facts: [fact("🔐", "쓸 수 있는 숫자", "0부터 9까지"), fact("🔁", "같은 숫자 또 쓰기", same ? "돼요" : "안 돼요")],
        want: num(total, "가지"),
        rule: "자리마다 고를 수 있는 숫자의 개수를 곱해요",
        tip: same ? "자리마다 10가지씩 고를 수 있어요." : "한 번 쓴 숫자는 못 쓰니까 다음 자리는 고를 것이 하나 줄어요.",
        work: `${way} = ${c(total)}가지예요. ${same ? "한 자리만 늘려도 10배로 안전해져요." : "같은 숫자를 막으면 오히려 가짓수가 줄어요."}`,
      };
    },
    (r) => {
      const [p, q] = [int(r, 2, 6) * 10, int(r, 2, 6) * 10];
      const none = ((100 - p) * (100 - q)) / 100;
      const any = r() < 0.5;
      return {
        ask: any ? "주말에 한 번이라도 비가 올 확률은 몇 %일까요?" : "주말 이틀 모두 비가 안 올 확률은 몇 %일까요?",
        facts: [fact("🌧️", "토요일에 비 올 확률", `${p}%`), fact("🌧️", "일요일에 비 올 확률", `${q}%`), fact("🔗", "두 날의 날씨", "서로 상관없다고 해요")],
        want: num(any ? 100 - none : none, "%"),
        rule: "적어도 한 번 일어날 확률 = 1 − 한 번도 안 일어날 확률",
        tip: any ? "이틀 모두 안 올 확률을 먼저 구해서 100%에서 빼요. 두 확률을 더하면 안 돼요." : "날마다 비가 안 올 확률을 구해서 곱해요.",
        work: `이틀 모두 안 올 확률은 ${(100 - p) / 100} × ${(100 - q) / 100} = ${c(none / 100)}, 곧 ${none}%예요.${any ? ` 그래서 한 번이라도 올 확률은 ${100 - none}%예요.` : ""}`,
      };
    },
  ],
  master: [
    (r) => {
      const med = int(r, 24, 30);
      const tight: [number, number, number, number, number] = [med - int(r, 4, 5), med - 2, med, med + 2, med + int(r, 4, 5)];
      const shift = int(r, 1, 2);
      const wide: [number, number, number, number, number] = [med - 11, med - 7, med - shift, med + 5, med + int(r, 11, 13)];
      const flip = r() < 0.5;
      const rows = (flip ? [wide, tight] : [tight, wide]).map((five, i) => ({ name: `${"가나"[i]} 버스`, five }));
      const right = rows[flip ? 1 : 0].name;
      return {
        ask: "약속에 늦지 않으려면 걸리는 시간이 더 고른 버스를 타야 해요. 어느 쪽일까요?",
        facts: [],
        art: { kind: "boxes", rows, unit: "분", from: med - 14, to: med + 16 },
        want: choose(right, [rows[flip ? 0 : 1].name], r),
        rule: "상자그림: 상자 길이가 짧을수록 가운데 절반이 모여 있어요",
        tip: "가운데 줄(중앙값)보다 상자와 수염의 길이를 봐요.",
        work: `중앙값은 비슷하지만 ${right}는 상자가 4분, 다른 버스는 12분 길이예요. 짧은 쪽이 날마다 비슷하게 걸려요.`,
      };
    },
    (r) => {
      const q1 = int(r, 10, 14) * 5;
      const box = int(r, 2, 4) * 5;
      const five: [number, number, number, number, number] = [q1 - int(r, 2, 4) * 5, q1, q1 + 5, q1 + box, Math.min(100, q1 + box + int(r, 1, 2) * 5)];
      if (five[2] === five[3]) five[3] += 5;
      const top = r() < 0.5;
      return {
        ask: top ? "점수가 높은 쪽 4분의 1에 들려면 적어도 몇 점이어야 할까요?" : "가운데 절반의 점수는 몇 점 폭에 모여 있을까요?",
        facts: [],
        art: { kind: "boxes", rows: [{ name: "시험 점수", five }], unit: "점", from: 25, to: 105 },
        want: num(top ? five[3] : five[3] - five[1], "점"),
        rule: "상자의 왼쪽 끝은 제1사분위수, 오른쪽 끝은 제3사분위수",
        tip: top ? "상자의 오른쪽 끝 위로 전체의 4분의 1이 있어요." : "상자의 오른쪽 끝에서 왼쪽 끝을 빼요. 이 값을 사분위범위라고 해요.",
        work: top ? `상자 오른쪽 끝이 제3사분위수예요. ${five[3]}점부터 높은 쪽 4분의 1이에요.` : `${five[3]} − ${five[1]} = ${five[3] - five[1]}점이에요. 이것이 사분위범위예요.`,
      };
    },
    (r) => {
      const [dev, sd] = pick(SPREADS, r);
      const mean = int(r, 25, 40);
      const list = shuffle(dev.map((d) => mean + d), r);
      const sum = dev.reduce((a, d) => a + d * d, 0);
      const [emoji, name] = pick([["🛵", "배달"], ["🚌", "등굣길"], ["🏃", "달리기"]], r);
      return {
        ask: `${name}에 걸린 시간의 표준편차는 몇 분일까요?`,
        facts: [fact(emoji, "걸린 시간 (분)", list.join(", ")), fact("➗", "평균", `${mean}분`)],
        want: num(sd, "분"),
        rule: "표준편차 = √(편차 제곱의 평균), 편차 = 값 − 평균",
        tip: "평균과의 차이를 제곱해서 평균을 내고, 어떤 수의 제곱인지 찾아요.",
        work: `편차 제곱을 모두 더하면 ${sum}, ${byNumber(dev.length)} 나누면 ${josa(sum / dev.length, ["이고", "고"])} √${sum / dev.length} = ${sd}분이에요. 보통 ${sd}분쯤 들쭉날쭉하다는 뜻이에요.`,
      };
    },
  ],
};
