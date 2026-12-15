/** Word pairs for the balloon game (English word, Korean meaning). */
export const WORDS: [string, string][] = [
  ["apple", "사과"], ["book", "책"], ["water", "물"], ["friend", "친구"], ["school", "학교"],
  ["teacher", "선생님"], ["happy", "행복한"], ["run", "달리다"], ["eat", "먹다"], ["sleep", "자다"],
  ["window", "창문"], ["family", "가족"], ["weather", "날씨"], ["airport", "공항"], ["ticket", "표"],
  ["delicious", "맛있는"], ["tired", "피곤한"], ["library", "도서관"], ["yesterday", "어제"], ["tomorrow", "내일"],
  ["beautiful", "아름다운"], ["morning", "아침"], ["hospital", "병원"], ["money", "돈"], ["music", "음악"],
  ["dog", "개"], ["cat", "고양이"], ["red", "빨간"], ["big", "큰"], ["small", "작은"],
  ["buy", "사다"], ["sell", "팔다"], ["open", "열다"], ["close", "닫다"], ["remember", "기억하다"],
];

export type BugPuzzle = {
  title: string;
  lines: string[];
  bugLine: number; // index of the buggy line
  fixes: string[]; // candidate replacements for the buggy line
  answer: number; // index into fixes
  hint: string;
};

/** Each puzzle: find the buggy line, then choose the right fix. */
export const BUG_PUZZLES: BugPuzzle[] = [
  {
    title: "인사 출력하기",
    lines: ['name = "민수"', 'print("안녕, " + name)', 'print("반가워!)'],
    bugLine: 2,
    fixes: ['print("반가워!")', "print(반가워!)", "print('반가워!\")"],
    answer: 0,
    hint: "따옴표가 닫히지 않았어요.",
  },
  {
    title: "점수 판정",
    lines: ["score = 75", "if score >= 60", '    print("합격")'],
    bugLine: 1,
    fixes: ["if score >= 60;", "if score >= 60:", "if (score >= 60)"],
    answer: 1,
    hint: "if 문 끝에는 콜론이 필요해요.",
  },
  {
    title: "1부터 5까지 출력",
    lines: ["for i in range(1, 5):", "    print(i)"],
    bugLine: 0,
    fixes: ["for i in range(1, 6):", "for i in range(0, 5):", "for i in range(5):"],
    answer: 0,
    hint: "range의 끝 숫자는 포함되지 않아요.",
  },
  {
    title: "나이 계산",
    lines: ['age = input("나이: ")', "next_year = age + 1", "print(next_year)"],
    bugLine: 1,
    fixes: ["next_year = age + '1'", "next_year = int(age) + 1", "next_year = age.add(1)"],
    answer: 1,
    hint: "input()은 문자열을 돌려줘요.",
  },
  {
    title: "리스트 마지막 값",
    lines: ["nums = [3, 6, 9]", "print(nums[3])"],
    bugLine: 1,
    fixes: ["print(nums[-1])", "print(nums[4])", "print(nums(3))"],
    answer: 0,
    hint: "인덱스는 0부터 시작해요.",
  },
  {
    title: "두 수 더하는 함수",
    lines: ["def add(a, b):", "    print(a + b)", "result = add(2, 3)", "print(result * 10)"],
    bugLine: 1,
    fixes: ["    return a + b", "    a + b", "    print(a, b)"],
    answer: 0,
    hint: "결과를 돌려주려면 return이 필요해요.",
  },
  {
    title: "짝수 판별",
    lines: ["n = 4", "if n % 2 = 0:", '    print("짝수")'],
    bugLine: 1,
    fixes: ["if n % 2 == 0:", "if n / 2 = 0:", "if n % 2 := 0:"],
    answer: 0,
    hint: "비교는 = 가 아니라 == 예요.",
  },
  {
    title: "들여쓰기",
    lines: ["for fruit in ['사과', '배']:", "print(fruit)"],
    bugLine: 1,
    fixes: ["    print(fruit)", "print fruit", "print(fruit);"],
    answer: 0,
    hint: "반복할 코드는 들여쓰기 해야 해요.",
  },
  {
    title: "카운트다운",
    lines: ["count = 3", "while count > 0:", "    print(count)", "    count = count + 1"],
    bugLine: 3,
    fixes: ["    count = count - 1", "    count = 0 + 1", "    break count"],
    answer: 0,
    hint: "이대로면 영원히 반복돼요!",
  },
  {
    title: "문자열 붙이기",
    lines: ["level = 5", 'print("레벨: " + level)'],
    bugLine: 1,
    fixes: ['print("레벨: " + str(level))', 'print("레벨: " - level)', 'print("레벨: " + int(level))'],
    answer: 0,
    hint: "문자열과 숫자는 바로 더할 수 없어요.",
  },
];

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- 회화관 ---------- */

/** Sentence puzzle + listening game material. */
export const SENTENCES: { en: string; ko: string }[] = [
  { en: "Nice to meet you", ko: "만나서 반가워요" },
  { en: "My name is Minji", ko: "제 이름은 민지예요" },
  { en: "I like playing soccer", ko: "저는 축구하는 걸 좋아해요" },
  { en: "She goes to school by bus", ko: "그녀는 버스로 학교에 가요" },
  { en: "Do you speak English", ko: "영어 할 줄 아세요?" },
  { en: "I watched a movie yesterday", ko: "나는 어제 영화를 봤어요" },
  { en: "Where is the subway station", ko: "지하철역이 어디예요?" },
  { en: "How much is this", ko: "이거 얼마예요?" },
  { en: "I would like a coffee please", ko: "커피 한 잔 주세요" },
  { en: "Could you take a picture for us", ko: "저희 사진 좀 찍어 주실래요?" },
  { en: "What time is it now", ko: "지금 몇 시예요?" },
  { en: "I am from Seoul Korea", ko: "저는 한국 서울에서 왔어요" },
  { en: "He does not like spicy food", ko: "그는 매운 음식을 좋아하지 않아요" },
  { en: "We went to the beach last summer", ko: "우리는 지난 여름 바닷가에 갔어요" },
  { en: "Can I have the bill please", ko: "계산서 주시겠어요?" },
];

/* ---------- 코딩관 ---------- */

export type OutputPuzzle = { code: string; choices: string[]; answer: number };

/** "What does this print?" */
export const OUTPUT_PUZZLES: OutputPuzzle[] = [
  { code: 'print(3 + 4 * 2)', choices: ["14", "11", "10"], answer: 1 },
  { code: 'print("ab" * 3)', choices: ["ab3", "ababab", "오류"], answer: 1 },
  { code: "x = 5\nx = x + 2\nprint(x)", choices: ["5", "7", "52"], answer: 1 },
  { code: "print(len([1, 2, 3]))", choices: ["3", "2", "6"], answer: 0 },
  { code: "nums = [4, 8, 15]\nprint(nums[-1])", choices: ["4", "15", "오류"], answer: 1 },
  { code: "print(10 // 3)", choices: ["3.33", "3", "1"], answer: 1 },
  { code: "print(10 % 4)", choices: ["2", "2.5", "6"], answer: 0 },
  { code: "s = 0\nfor i in range(4):\n    s += i\nprint(s)", choices: ["10", "6", "4"], answer: 1 },
  { code: 'name = "Ada"\nprint("Hi " + name)', choices: ["Hi Ada", "Hi name", "HiAda"], answer: 0 },
  { code: "print(7 > 3 and 2 > 5)", choices: ["True", "False", "오류"], answer: 1 },
  { code: 'word = "python"\nprint(word[0])', choices: ["p", "y", "python"], answer: 0 },
  { code: "def f(n):\n    return n * n\nprint(f(3) + 1)", choices: ["10", "7", "9"], answer: 0 },
  { code: "x = 3\nif x > 5:\n    print('big')\nelse:\n    print('small')", choices: ["big", "small", "아무것도 안 나옴"], answer: 1 },
  { code: 'print(str(1) + str(2))', choices: ["3", "12", "오류"], answer: 1 },
];

/** Parsons problems: lines in the right order (indentation is part of each line). */
export const PARSONS: { title: string; lines: string[] }[] = [
  { title: "1부터 3까지 출력", lines: ["for i in range(1, 4):", "    print(i)"] },
  { title: "짝수면 '짝수' 출력", lines: ["n = 8", "if n % 2 == 0:", "    print('짝수')"] },
  { title: "리스트 합계 구하기", lines: ["total = 0", "for x in [3, 5, 7]:", "    total += x", "print(total)"] },
  { title: "인사 함수 만들고 부르기", lines: ["def hello(name):", "    return '안녕 ' + name", "msg = hello('지우')", "print(msg)"] },
  { title: "카운트다운", lines: ["n = 3", "while n > 0:", "    print(n)", "    n -= 1", "print('발사!')"] },
  { title: "점수 등급 매기기", lines: ["score = 85", "if score >= 90:", "    print('A')", "else:", "    print('B')"] },
];

/** Code typing practice. */
export const TYPING_LINES: string[] = [
  'print("Hello, World!")',
  "for i in range(10):",
  "total = total + i",
  "if score >= 70:",
  'name = input("이름: ")',
  "def add(a, b):",
  "return a + b",
  "fruits = ['apple', 'banana']",
  "while count > 0:",
  "print(len(fruits))",
  "x = int(text) * 2",
  "else:",
  "numbers.append(5)",
  "import random",
  "answer = random.randint(1, 10)",
];

/** Robot maze levels. S = start, G = goal, # = wall, . = floor. */
export const ROBOT_LEVELS: { name: string; map: string[]; best: number }[] = [
  { name: "첫 걸음", map: ["S...G"], best: 4 },
  { name: "모퉁이 돌기", map: ["S..#", "##.#", "##.G"], best: 5 },
  { name: "지그재그", map: ["S.#...", "#.#.#.", "#...#G"], best: 11 },
  { name: "벽 피하기", map: ["S....", "####.", "G....", ".####", "....."], best: 10 },
  { name: "미로 탈출", map: ["S...#...", "###.#.#.", "#...#.#.", "#.###.#.", "#.....#G"], best: 23 },
];
