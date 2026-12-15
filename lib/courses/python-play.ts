import type { Course } from "./types";

export const pythonPlay: Course = {
  id: "python-play",
  title: "파이썬 놀이 프로젝트",
  emoji: "🎮",
  description: "배운 문법으로 작은 프로그램을 직접 만들어 보는 프로젝트 6강 (별 그림, 숫자 게임, 가위바위보, 단어장, 암호, 성적표)",
  lessons: [
    {
      id: "pp-1",
      title: "1강. 별 그림과 구구단",
      body: [
        "반복문 안에 반복문을 넣는 것을 '중첩 반복'이라고 해요. 바깥 반복이 한 번 돌 때마다 안쪽 반복이 처음부터 끝까지 다 돌아요.",
        "구구단 전체는 바깥 for로 단(2~9)을, 안쪽 for로 곱하는 수(1~9)를 돌리면 만들 수 있어요.",
        "문자열 곱하기를 쓰면 그림도 그릴 수 있어요. \"*\" * 3 은 \"***\"예요. 줄 번호만큼 별을 찍으면 계단 모양 삼각형이 돼요.",
        "print(값, end=\"\")처럼 end를 바꾸면 줄을 바꾸지 않고 이어서 출력해요. 기본값은 줄바꿈이에요.",
        "공백(\" \")과 별을 함께 곱하면 가운데 정렬된 피라미드도 만들 수 있어요. 숫자를 바꿔 가며 크기를 조절해 보세요!",
      ],
      keyPoints: [
        "중첩 반복: 바깥 1번 → 안쪽 전체",
        "\"*\" * n → 별 n개",
        "print(x, end=\"\") → 줄 안 바꾸기",
        "공백 + 별 조합으로 피라미드",
      ],
      code: `# 계단 삼각형
for i in range(1, 6):
    print("*" * i)

# 가운데 정렬 피라미드
n = 4
for i in range(1, n + 1):
    print(" " * (n - i) + "*" * (2 * i - 1))

# 구구단 2~3단
for dan in range(2, 4):
    for k in range(1, 10):
        print(f"{dan}x{k}={dan * k}", end="  ")
    print()`,
      practice: {
        task: "for 문으로 별을 1개, 2개, 3개 찍어 3줄짜리 계단을 출력하세요.",
        starter: `# 결과:\n# *\n# **\n# ***\n`,
        expectedOutput: "*\n**\n***",
      },
      quiz: [
        { q: '"#" * 4 의 결과는?', choices: ["#4", "####", "오류"], answer: 1 },
        { q: "for i in range(3): 안에 for j in range(2): 가 있으면 안쪽 코드는 모두 몇 번 실행될까요?", choices: ["5번", "6번", "3번"], answer: 1, explain: "바깥 3번 × 안쪽 2번 = 6번이에요." },
        { q: 'print("A", end="") 다음 print("B")의 결과는?', choices: ["A와 B가 두 줄로", "AB", "A B"], answer: 1 },
        { q: "구구단 7단의 8번째 줄 결과는?", choices: ["56", "63", "48"], answer: 0 },
        { q: "print()처럼 괄호 안이 비어 있으면?", choices: ["오류가 나요", "빈 줄을 출력해요", "아무 일도 안 해요"], answer: 1 },
      ],
    },
    {
      id: "pp-2",
      title: "2강. 숫자 맞히기 게임",
      body: [
        "컴퓨터가 고른 숫자를 맞히는 게임을 만들어요. random 모듈의 random.randint(1, 100)은 1부터 100 사이의 숫자를 무작위로 골라 줘요.",
        "모듈은 다른 사람이 만들어 둔 기능 묶음이에요. import random 으로 불러와서 random.이름() 으로 써요.",
        "추측한 숫자가 정답보다 크면 \"더 작아요\", 작으면 \"더 커요\"라고 알려 주고, 맞히면 몇 번 만에 맞혔는지 보여 줘요.",
        "예제에서는 컴퓨터가 스스로 맞혀요. 남은 범위의 한가운데를 고르면(이진 탐색) 1~100 사이 숫자는 7번 안에 꼭 맞힐 수 있어요. 실행할 때마다 정답이 바뀌니 여러 번 눌러 보세요.",
        "random.seed(숫자)를 쓰면 매번 같은 '무작위' 결과가 나와서 테스트하기 좋아요. random.choice(리스트)는 리스트에서 하나를 골라 줘요.",
      ],
      keyPoints: [
        "import random → random.randint(a, b)",
        "random.choice(리스트) → 하나 뽑기",
        "크면 '더 작아요', 작으면 '더 커요'",
        "횟수를 세는 변수 tries += 1",
      ],
      code: `import random

answer = random.randint(1, 100)

# 똑똑한 추측: 남은 범위의 한가운데를 골라요
low, high = 1, 100
tries = 0
while True:
    g = (low + high) // 2
    tries += 1
    if g > answer:
        print(g, "→ 더 작아요 ⬇️")
        high = g - 1
    elif g < answer:
        print(g, "→ 더 커요 ⬆️")
        low = g + 1
    else:
        print(g, f"→ 정답! {tries}번 만에 맞혔어요 🎉")
        break

print("오늘의 간식:", random.choice(["🍩", "🍪", "🍦"]))`,
      practice: {
        task: "answer = 42일 때, 추측 목록 [50, 30, 42]를 차례로 확인해 크면 \"down\", 작으면 \"up\", 맞으면 \"correct\"를 한 줄씩 출력하세요.",
        starter: `answer = 42\nguesses = [50, 30, 42]\nfor g in guesses:\n    # 여기를 완성하세요\n    pass\n`,
        expectedOutput: "down\nup\ncorrect",
      },
      quiz: [
        { q: "모듈을 불러오는 키워드는?", choices: ["include", "import", "load"], answer: 1 },
        { q: "random.randint(1, 6)이 고를 수 있는 숫자는?", choices: ["1~5", "1~6", "0~6"], answer: 1, explain: "randint는 끝 숫자도 포함해요." },
        { q: "리스트에서 하나를 무작위로 고르는 함수는?", choices: ["random.choice()", "random.pick()", "random.one()"], answer: 0 },
        { q: "추측 50, 정답 70이면 알려 줄 말은?", choices: ["더 작아요", "더 커요", "정답!"], answer: 1 },
        { q: "매번 같은 무작위 결과가 나오게 하려면?", choices: ["random.seed(숫자)", "random.same()", "random.stop()"], answer: 0 },
      ],
    },
    {
      id: "pp-3",
      title: "3강. 가위바위보 심판",
      body: [
        "두 사람이 낸 손을 받아 누가 이겼는지 알려 주는 함수 judge(a, b)를 만들어요.",
        "같으면 무승부예요. 그다음 a가 이기는 세 가지 경우(가위-보, 바위-가위, 보-바위)를 검사하고, 나머지는 모두 b의 승리예요.",
        "조건이 많을 때는 딕셔너리로 '무엇이 무엇을 이기는지'를 적어 두면 코드가 짧고 읽기 쉬워져요. wins = {\"가위\": \"보\", ...}",
        "함수로 만들어 두면 여러 판을 반복문으로 한꺼번에 심판할 수 있어요. 점수를 세는 변수도 함께 만들어 봐요.",
        "random.choice([\"가위\", \"바위\", \"보\"])로 컴퓨터의 손을 정하면 컴퓨터와 대결하는 게임이 돼요.",
      ],
      keyPoints: [
        "같으면 무승부부터 검사",
        "wins[a] == b → a가 이김",
        "함수 + 반복문으로 여러 판 심판",
        "점수 변수로 승패 기록",
      ],
      code: `wins = {"가위": "보", "바위": "가위", "보": "바위"}

def judge(a, b):
    if a == b:
        return "무승부"
    elif wins[a] == b:
        return "A 승리"
    else:
        return "B 승리"

games = [("가위", "보"), ("바위", "바위"), ("보", "가위"), ("바위", "가위")]
score_a = 0
for a, b in games:
    result = judge(a, b)
    print(a, "vs", b, "→", result)
    if result == "A 승리":
        score_a += 1
print("A가 이긴 판:", score_a)`,
      practice: {
        task: "wins 딕셔너리를 써서 judge(\"바위\", \"보\")의 결과를 출력하세요. (보가 바위를 이기므로: B 승리)",
        starter: `wins = {"가위": "보", "바위": "가위", "보": "바위"}\n\ndef judge(a, b):\n    if a == b:\n        return "무승부"\n    # 여기를 완성하세요\n\nprint(judge("바위", "보"))`,
        expectedOutput: "B 승리",
      },
      quiz: [
        { q: "wins = {\"가위\": \"보\"} 일 때 wins[\"가위\"]는?", choices: ["가위", "보", "바위"], answer: 1 },
        { q: "judge(\"보\", \"보\")의 결과는?", choices: ["A 승리", "B 승리", "무승부"], answer: 2 },
        { q: "judge(\"바위\", \"가위\")의 결과는?", choices: ["A 승리", "B 승리", "무승부"], answer: 0 },
        { q: "for a, b in [(1, 2), (3, 4)]: 에서 첫 번째 b는?", choices: ["1", "2", "3"], answer: 1 },
        { q: "가장 먼저 검사하면 좋은 경우는?", choices: ["두 손이 같은 경우", "A가 가위인 경우", "B가 보인 경우"], answer: 0 },
      ],
    },
    {
      id: "pp-4",
      title: "4강. 나만의 영어 단어장",
      body: [
        "딕셔너리로 영어 단어장을 만들고, 퀴즈 기능까지 붙여 봐요. 키는 영어 단어, 값은 한국어 뜻이에요.",
        "새 단어는 words[\"moon\"] = \"달\"로 추가하고, 이미 있는 단어인지 \"moon\" in words 로 확인해요.",
        "퀴즈는 정답 목록(answers)을 따로 두고, 단어장의 뜻과 비교해서 맞힌 개수를 세요.",
        "sorted(words)를 쓰면 단어를 알파벳 순서로 정렬해서 볼 수 있어요.",
        "맞힌 비율은 맞힌 개수 / 전체 개수 * 100 으로 구하고, round(값)으로 반올림해요. 회화관에서 배운 단어로 단어장을 채워 보세요!",
      ],
      keyPoints: [
        "words[영어] = 뜻 → 단어 추가",
        "단어 in words → 있는지 확인",
        "sorted(words) → 알파벳 순서",
        "점수 = 맞힌 수 / 전체 * 100",
      ],
      code: `words = {"apple": "사과", "dog": "개", "sky": "하늘"}
words["moon"] = "달"

print("📖 단어장 (알파벳 순)")
for w in sorted(words):
    print(f"  {w}: {words[w]}")

# 퀴즈: 내가 쓴 답
answers = {"apple": "사과", "dog": "고양이", "sky": "하늘", "moon": "달"}
correct = 0
for w, my in answers.items():
    if words[w] == my:
        correct += 1
        print(w, "⭕")
    else:
        print(w, "❌ 정답:", words[w])

print("점수:", round(correct / len(words) * 100), "점")`,
      practice: {
        task: "words에 \"star\": \"별\"을 추가한 뒤, 단어 수를 출력하세요. (결과: 3)",
        starter: `words = {"sun": "해", "tree": "나무"}\n# 여기에 코드를 작성하세요\n`,
        expectedOutput: "3",
      },
      quiz: [
        { q: 'words["cat"] = "고양이" 는 무엇을 하나요?', choices: ["cat을 지워요", "cat을 추가(또는 수정)해요", "cat을 찾아요"], answer: 1 },
        { q: 'sorted({"b": 1, "a": 2})의 결과는?', choices: ['["a", "b"]', '["b", "a"]', "[1, 2]"], answer: 0 },
        { q: "10문제 중 7개를 맞혔을 때 점수 계산식은?", choices: ["7 / 10 * 100", "10 / 7 * 100", "7 * 10"], answer: 0 },
        { q: "round(86.6)의 결과는?", choices: ["86", "87", "86.6"], answer: 1 },
        { q: '"sun" in {"sun": "해"} 의 결과는?', choices: ["True", "False", "해"], answer: 0 },
      ],
    },
    {
      id: "pp-5",
      title: "5강. 비밀 암호 만들기",
      body: [
        "알파벳을 몇 칸씩 밀어서 글자를 바꾸는 '시저 암호'를 만들어요. 3칸 밀면 a → d, b → e, x → a가 돼요. 아주 오래전 로마 시대에 쓰였던 방법이에요.",
        "컴퓨터는 글자를 숫자로 저장해요. ord(\"a\")는 97, chr(97)은 \"a\"예요. 숫자에 3을 더하고 다시 글자로 바꾸면 밀기가 돼요.",
        "z를 넘어가면 다시 a로 돌아와야 해요. 알파벳 위치(0~25)를 구하고 % 26 을 하면 끝에서 처음으로 돌아와요.",
        "알파벳이 아닌 글자(공백, 숫자)는 그대로 두면 돼요. ch.isalpha()로 알파벳인지 확인해요.",
        "암호를 풀 때는 같은 칸 수만큼 반대로(-3) 밀면 돼요. 친구와 칸 수를 약속하고 비밀 편지를 주고받아 보세요! 🔐",
      ],
      keyPoints: [
        "ord(글자) → 숫자 · chr(숫자) → 글자",
        "(위치 + 칸) % 26 → z 다음은 a",
        "ch.isalpha() → 알파벳인지 확인",
        "풀기 = 반대 방향으로 밀기",
      ],
      code: `def encode(text, shift):
    result = ""
    for ch in text:
        if ch.isalpha():
            pos = (ord(ch) - ord("a") + shift) % 26
            result += chr(ord("a") + pos)
        else:
            result += ch
    return result

secret = encode("hello world", 3)
print("암호:", secret)
print("해독:", encode(secret, -3))
print(ord("a"), chr(98))`,
      practice: {
        task: "encode 함수로 \"abc\"를 1칸 밀어서 출력하세요. (결과: bcd)",
        starter: `def encode(text, shift):\n    result = ""\n    for ch in text:\n        pos = (ord(ch) - ord("a") + shift) % 26\n        result += chr(ord("a") + pos)\n    return result\n\n# 여기에 코드를 작성하세요\n`,
        expectedOutput: "bcd",
      },
      quiz: [
        { q: "3칸 미는 시저 암호에서 a는 무엇으로 바뀌나요?", choices: ["c", "d", "b"], answer: 1 },
        { q: 'chr(ord("a") + 2)의 결과는?', choices: ["b", "c", "a2"], answer: 1 },
        { q: "z 다음이 a로 돌아오게 하는 연산은?", choices: ["% 26", "// 26", "* 26"], answer: 0 },
        { q: '"7".isalpha()의 결과는?', choices: ["True", "False", "7"], answer: 1 },
        { q: "5칸 밀어 만든 암호를 풀려면?", choices: ["5칸 더 밀기", "-5칸 밀기", "26칸 밀기"], answer: 1 },
      ],
    },
    {
      id: "pp-6",
      title: "6강. 우리 반 성적표",
      body: [
        "지금까지 배운 리스트, 딕셔너리, 반복문, 함수, 조건문을 모두 써서 성적표 프로그램을 만들어요.",
        "학생 한 명은 딕셔너리 {\"이름\": \"민지\", \"점수\": [90, 85, 100]} 로, 반 전체는 이런 딕셔너리들의 리스트로 표현해요.",
        "평균은 sum(점수) / len(점수)로 구하고, 등급을 정하는 함수 grade(평균)를 따로 만들면 깔끔해요.",
        "1등은 max(리스트, key=함수)로 찾을 수 있어요. key에 '무엇으로 비교할지' 알려 주는 함수를 넣어요.",
        "f\"{값:.1f}\" 처럼 쓰면 소수점 한 자리까지만 보여 줘요. 이렇게 작은 기능들을 모으면 실제로 쓸 만한 프로그램이 돼요. 축하해요, 이제 여러분도 프로그래머예요! 🎓",
      ],
      keyPoints: [
        "학생 = 딕셔너리 · 반 = 딕셔너리의 리스트",
        "평균 = sum / len",
        "max(리스트, key=함수) → 기준대로 최댓값",
        "f\"{x:.1f}\" → 소수점 한 자리",
      ],
      code: `students = [
    {"이름": "민지", "점수": [90, 85, 100]},
    {"이름": "도윤", "점수": [70, 80, 75]},
    {"이름": "서연", "점수": [95, 92, 98]},
]

def average(s):
    return sum(s["점수"]) / len(s["점수"])

def grade(avg):
    if avg >= 90:
        return "A"
    elif avg >= 80:
        return "B"
    return "C"

print("📋 성적표")
for s in students:
    avg = average(s)
    print(f"{s['이름']}: 평균 {avg:.1f}점, 등급 {grade(avg)}")

best = max(students, key=average)
print("🏆 1등:", best["이름"])`,
      practice: {
        task: "scores 리스트의 평균을 구해 정수로 출력하세요. (결과: 85)",
        starter: `scores = [80, 90, 85]\n# 평균을 구해 int()로 바꿔 출력하세요\n`,
        expectedOutput: "85",
      },
      quiz: [
        { q: "[80, 90, 100]의 평균을 구하는 식은?", choices: ["sum(a) / len(a)", "max(a) / 3", "len(a) / sum(a)"], answer: 0 },
        { q: 'f"{3.14159:.1f}"의 결과는?', choices: ["3.14159", "3.1", "3"], answer: 1 },
        { q: "grade(85)의 결과는? (90 이상 A, 80 이상 B, 나머지 C)", choices: ["A", "B", "C"], answer: 1 },
        { q: 'max(["a", "ccc", "bb"], key=len)의 결과는?', choices: ["a", "bb", "ccc"], answer: 2 },
        { q: '학생 s = {"이름": "민지"} 에서 이름을 꺼내는 방법은?', choices: ['s["이름"]', "s.이름", "s(이름)"], answer: 0 },
      ],
    },
  ],
  finalExam: [
    { q: '"*" * 5 의 결과는?', choices: ["*5", "*****", "오류"], answer: 1 },
    { q: "for i in range(4): 안에 for j in range(3): 가 있으면 안쪽은 모두 몇 번 실행될까요?", choices: ["7번", "12번", "4번"], answer: 1 },
    { q: 'print("hi", end="!")의 결과는?', choices: ["hi", "hi!", "hi end"], answer: 1 },
    { q: "구구단 9단의 마지막 줄 결과는?", choices: ["72", "81", "90"], answer: 1 },
    { q: "random 모듈을 쓰기 위해 맨 위에 쓰는 문장은?", choices: ["import random", "use random", "random()"], answer: 0 },
    { q: "random.randint(1, 10)이 고를 수 없는 숫자는?", choices: ["1", "10", "11"], answer: 2 },
    { q: "for 반복이 break 없이 끝까지 돌았을 때만 실행되는 것은?", choices: ["for ... else", "for ... elif", "for ... finally"], answer: 0 },
    { q: "숫자 맞히기에서 추측 30, 정답 20이면?", choices: ["더 커요", "더 작아요", "정답"], answer: 1 },
    { q: 'wins = {"보": "바위"} 일 때 wins["보"] == "바위" 는?', choices: ["True", "False", "오류"], answer: 0 },
    { q: "가위바위보 판정에서 가위 vs 보의 승자는?", choices: ["가위", "보", "무승부"], answer: 0 },
    { q: "def f(): return 1 에서 return 다음 줄의 코드는?", choices: ["실행돼요", "실행되지 않아요", "오류가 나요"], answer: 1 },
    { q: "for x, y in [(1, 2)]: 에서 x + y는?", choices: ["3", "12", "(1, 2)"], answer: 0 },
    { q: '딕셔너리 d에 "key"가 있는지 확인하는 식은?', choices: ['"key" in d', 'd.has("key")', 'd["key"] == True'], answer: 0 },
    { q: 'sorted({"dog": 1, "cat": 2, "ant": 3})의 결과는?', choices: ['["ant", "cat", "dog"]', '["dog", "cat", "ant"]', "[1, 2, 3]"], answer: 0 },
    { q: "round(4.4)의 결과는?", choices: ["4", "5", "4.4"], answer: 0 },
    { q: "20문제 중 15개를 맞히면 몇 점?", choices: ["75점", "80점", "15점"], answer: 0 },
    { q: 'ord("a")의 결과는?', choices: ["1", "97", "a"], answer: 1 },
    { q: "chr(99)의 결과는?", choices: ["a", "b", "c"], answer: 2 },
    { q: "3칸 밀기 시저 암호에서 y는 무엇이 되나요?", choices: ["b", "a", "z"], answer: 0, explain: "y → z → a → b" },
    { q: '"a b".isalpha()의 결과는?', choices: ["True", "False", "오류"], answer: 1, explain: "공백은 알파벳이 아니에요." },
    { q: "sum([90, 80]) / len([90, 80])의 결과는?", choices: ["85.0", "170", "2"], answer: 0 },
    { q: 'f"{2.567:.1f}"의 결과는?', choices: ["2.5", "2.6", "2.567"], answer: 1 },
    { q: "max([3, 7, 5])의 결과는?", choices: ["3", "5", "7"], answer: 2 },
    { q: "학생 여러 명의 정보를 담기 좋은 구조는?", choices: ["딕셔너리들의 리스트", "숫자 하나", "문자열 하나"], answer: 0 },
  ],
};
