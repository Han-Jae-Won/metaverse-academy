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
