import type { Course } from "./types";

export const python: Course = {
  id: "python",
  title: "파이썬 첫걸음",
  emoji: "🐍",
  description: "브라우저에서 바로 코드를 실행하며 배우는 파이썬 기초 8강 (변수부터 리스트·딕셔너리·문자열까지)",
  lessons: [
    {
      id: "py-1",
      title: "1강. print와 변수",
      body: [
        "print()는 괄호 안의 값을 화면에 보여 줘요. 글자(문자열)는 큰따옴표 \"...\"나 작은따옴표 '...'로 감싸고, 숫자는 그냥 써요.",
        "변수는 값을 담는 이름표예요. name = \"민지\" 처럼 = 오른쪽의 값을 왼쪽 이름에 넣어요. 수학의 '같다'가 아니라 '넣는다'라는 뜻이에요.",
        "변수 이름은 영어, 숫자, 밑줄(_)로 만들 수 있지만 숫자로 시작하면 안 돼요. 대소문자도 구분해요(age와 Age는 달라요).",
        "print에 쉼표로 여러 값을 넣으면 한 칸씩 띄어서 출력돼요. f-문자열을 쓰면 글자 안에 변수를 바로 넣을 수 있어요: print(f\"{name}님 안녕하세요\")",
        "# 뒤에 쓴 글은 주석이라 실행되지 않아요. 코드에 메모를 남길 때 써요.",
      ],
      keyPoints: [
        "print(값) → 화면에 출력",
        "변수 = 값 → 값에 이름 붙이기 (= 는 '넣기')",
        "f\"{변수}\" 로 글자 안에 값 넣기",
        "# 은 주석 (실행 안 됨)",
      ],
      code: `# 변수 만들기
name = "민지"
age = 12

print("안녕하세요!")
print(name, "는", age, "살이에요")

# f-문자열: 따옴표 앞에 f, 변수는 { } 안에
print(f"{name}는 내년에 {age + 1}살이 돼요")

# 변수 값은 바꿀 수 있어요
age = 13
print("지금 나이:", age)`,
      practice: {
        task: "변수 school에 \"메타버스 학원\"을 넣고, print로 출력해 보세요.",
        starter: `school = ""\nprint(school)`,
        expectedOutput: "메타버스 학원",
      },
      quiz: [
        { q: "화면에 값을 보여 주는 함수는?", choices: ["show()", "print()", "write()"], answer: 1 },
        { q: "변수에 값을 넣는 기호는?", choices: ["==", "=", ":"], answer: 1 },
        { q: 'print("1" + "2")의 결과는?', choices: ["3", "12", "오류"], answer: 1, explain: "따옴표 안은 글자라서 이어 붙여져요." },
        { q: "변수 이름으로 쓸 수 없는 것은?", choices: ["my_age", "age2", "2age"], answer: 2, explain: "변수 이름은 숫자로 시작할 수 없어요." },
        { q: 'name = "도윤" 일 때 print(f"{name}!")의 결과는?', choices: ["{name}!", "도윤!", "name!"], answer: 1 },
      ],
    },
    {
      id: "py-2",
      title: "2강. 자료형과 계산",
      body: [
        "파이썬의 기본 자료형은 정수(int: 7), 실수(float: 3.14), 문자열(str: \"hello\"), 참/거짓(bool: True, False)이에요.",
        "type()으로 자료형을 확인하고, int(\"5\"), str(10), float(\"2.5\")처럼 다른 자료형으로 바꿀 수 있어요. \"20\" + 5는 오류지만 int(\"20\") + 5는 25예요.",
        "산술 연산자: + 더하기, - 빼기, * 곱하기, / 나누기(결과는 항상 실수), // 몫, % 나머지, ** 거듭제곱. 7 // 2는 3, 7 % 2는 1, 2 ** 3은 8이에요.",
        "문자열에도 연산이 있어요. \"하\" * 3은 \"하하하\", \"안녕\" + \"하세요\"는 \"안녕하세요\"예요.",
        "여러 값을 순서대로 담을 때는 리스트를 써요. fruits = [\"사과\", \"바나나\"] 첫 번째 값은 fruits[0], 개수는 len(fruits)예요.",
      ],
      keyPoints: [
        "int 정수 · float 실수 · str 문자열 · bool 참/거짓",
        "int(), str(), float() 로 자료형 바꾸기",
        "/ 나누기 · // 몫 · % 나머지 · ** 거듭제곱",
        "리스트 인덱스는 0부터 시작",
      ],
      code: `n = 7
pi = 3.14
word = "hello"
ok = True
print(type(n), type(pi), type(word), type(ok))

# 계산
print(7 / 2, 7 // 2, 7 % 2, 2 ** 3)

# 자료형 바꾸기
print(int("20") + 5)
print("점수: " + str(100))

# 리스트
fruits = ["사과", "바나나", "포도"]
print(fruits[0], len(fruits))`,
      practice: {
        task: "문자열 \"20\"을 정수로 바꾼 뒤 5를 더해서 출력해 보세요. (결과: 25)",
        starter: `text = "20"\n# 여기에 코드를 작성하세요\n`,
        expectedOutput: "25",
      },
      quiz: [
        { q: "3.5의 자료형은?", choices: ["int", "float", "str"], answer: 1 },
        { q: "리스트 [10, 20, 30]에서 20의 인덱스는?", choices: ["0", "1", "2"], answer: 1 },
        { q: 'len("python")의 결과는?', choices: ["5", "6", "7"], answer: 1 },
        { q: "17 // 5 의 결과는?", choices: ["3", "2", "3.4"], answer: 0, explain: "// 는 나눗셈의 몫이에요." },
        { q: "2 ** 4 의 결과는?", choices: ["8", "16", "6"], answer: 1 },
      ],
    },
    {
      id: "py-3",
      title: "3강. 조건문",
      body: [
        "if 문은 조건이 참(True)일 때만 코드를 실행해요. 조건 뒤에는 콜론(:)을 붙이고, 실행할 코드는 스페이스 4칸 들여쓰기 해요.",
        "elif는 '아니면 만약', else는 '그 밖의 경우'예요. 위에서부터 차례로 검사해서 처음 참인 곳 하나만 실행해요.",
        "비교 연산자: == (같다), != (다르다), >, <, >=, <=. = 하나는 '넣기'라서 비교할 때는 꼭 == 두 개를 써요.",
        "조건을 합칠 때는 and(둘 다 참), or(하나라도 참), not(반대)을 써요. age >= 8 and age <= 13 처럼요.",
        "짝수인지 알고 싶으면 2로 나눈 나머지를 봐요. num % 2 == 0 이면 짝수예요.",
      ],
      keyPoints: [
        "if 조건: → elif 조건: → else:",
        "콜론(:)과 들여쓰기 4칸을 꼭!",
        "같다 == · 다르다 !=",
        "and 둘 다 · or 하나라도 · not 반대",
      ],
      code: `score = 85
if score >= 90:
    print("A")
elif score >= 80:
    print("B")
else:
    print("C")

# and / or 로 조건 합치기
age = 10
if age >= 8 and age <= 13:
    print("초등학생 요금이에요")

weather = "비"
if weather == "비" or weather == "눈":
    print("우산을 챙기세요 ☂️")`,
      practice: {
        task: "num이 짝수면 \"짝수\", 홀수면 \"홀수\"를 출력하세요. (num = 7 이면 홀수)",
        starter: `num = 7\n# % 는 나머지 연산자예요\n`,
        expectedOutput: "홀수",
      },
      quiz: [
        { q: "'같다'를 비교하는 연산자는?", choices: ["=", "==", "==="], answer: 1 },
        { q: "if 문 끝에 꼭 붙여야 하는 기호는?", choices: [";", ":", "."], answer: 1 },
        { q: "x = 3일 때 x > 5 의 결과는?", choices: ["True", "False", "오류"], answer: 1 },
        { q: "a = 5 일 때 a > 1 and a < 4 의 결과는?", choices: ["True", "False", "오류"], answer: 1, explain: "and는 둘 다 참이어야 True예요. a < 4가 거짓이에요." },
        { q: "'~가 아니면'처럼 앞의 조건이 모두 거짓일 때 실행되는 것은?", choices: ["elif", "else", "if"], answer: 1 },
      ],
    },
    {
      id: "py-4",
      title: "4강. 반복문",
      body: [
        "for 문은 정해진 횟수만큼, 또는 리스트의 값을 하나씩 꺼내며 반복해요. for 변수 in 리스트: 로 써요.",
        "range(5)는 0, 1, 2, 3, 4 를 만들어요. range(1, 6)은 1부터 5까지, range(0, 10, 2)는 0, 2, 4, 6, 8처럼 2씩 건너뛰어요.",
        "반복하면서 값을 모을 때는 total = 0을 먼저 만들고 total += n 으로 더해요. += 는 total = total + n 의 줄임이에요.",
        "while 문은 조건이 참인 동안 계속 반복해요. 끝나는 조건을 꼭 만들어 주세요! 안 그러면 영원히 반복돼요.",
        "break는 반복을 바로 끝내고, continue는 이번 차례만 건너뛰고 다음으로 넘어가요.",
      ],
      keyPoints: [
        "for x in 리스트: / for i in range(시작, 끝, 간격):",
        "range의 끝 숫자는 포함되지 않아요",
        "total += n → 누적해서 더하기",
        "while 조건: · break 멈춤 · continue 건너뛰기",
      ],
      code: `for i in range(1, 4):
    print(i, "번째 인사: 안녕!")

total = 0
for n in [10, 20, 30]:
    total += n
print("합계:", total)

# 2단 구구단
for i in range(1, 10):
    print(f"2 x {i} = {2 * i}")

# while: 10에서 거꾸로 세기
count = 3
while count > 0:
    print(count, "...")
    count -= 1
print("발사! 🚀")`,
      practice: {
        task: "for 문으로 1부터 10까지 더한 값을 출력하세요. (결과: 55)",
        starter: `total = 0\n# 여기에 for 문을 작성하세요\nprint(total)`,
        expectedOutput: "55",
      },
      quiz: [
        { q: "range(3)이 만드는 숫자는?", choices: ["1, 2, 3", "0, 1, 2", "0, 1, 2, 3"], answer: 1 },
        { q: "조건이 참인 동안 반복하는 문은?", choices: ["for", "while", "if"], answer: 1 },
        { q: "반복을 즉시 멈추는 키워드는?", choices: ["stop", "exit", "break"], answer: 2 },
        { q: "range(0, 10, 3)이 만드는 숫자는?", choices: ["0, 3, 6, 9", "3, 6, 9", "0, 3, 6, 9, 10"], answer: 0 },
        { q: "total = 5 일 때 total += 2 를 하면 total은?", choices: ["2", "7", "52"], answer: 1 },
      ],
    },
    {
      id: "py-5",
      title: "5강. 함수",
      body: [
        "함수는 자주 쓰는 코드를 묶어 이름을 붙인 거예요. def 함수이름(매개변수): 로 만들고, 안쪽 코드는 들여쓰기 해요.",
        "매개변수는 함수에 넣어 주는 값을 받는 변수예요. def greet(name): 에서 name이 매개변수고, greet(\"지훈\")의 \"지훈\"이 그 값이에요.",
        "return은 함수가 계산한 결과를 돌려줘요. print는 화면에 보여 주기만 하고, return은 값을 돌려줘서 다른 계산에 다시 쓸 수 있어요.",
        "매개변수에 기본값을 줄 수 있어요. def greet(name=\"친구\"): 라고 하면 greet()처럼 값 없이 불러도 \"친구\"가 들어가요.",
        "만든 함수는 이름(값) 으로 몇 번이든 다시 쓸 수 있어요. 같은 코드를 여러 번 복사하지 말고 함수로 만드는 습관을 들여요.",
      ],
      keyPoints: [
        "def 이름(매개변수): 로 함수 만들기",
        "return 값 → 결과 돌려주기 (print와 달라요)",
        "def f(x=기본값): 로 기본값 주기",
        "같은 코드가 반복되면 함수로!",
      ],
      code: `def greet(name="친구"):
    return "안녕, " + name + "!"

def square(x):
    return x * x

print(greet("지훈"))
print(greet())
print(square(4))

# return 값은 다른 계산에 다시 쓸 수 있어요
print(square(3) + square(4))

# 여러 값을 받는 함수
def average(a, b, c):
    return (a + b + c) / 3

print("평균:", average(80, 90, 100))`,
      practice: {
        task: "두 수를 더해 돌려주는 함수 add(a, b)를 만들고 add(3, 4)를 출력하세요. (결과: 7)",
        starter: `def add(a, b):\n    # 여기를 완성하세요\n    pass\n\nprint(add(3, 4))`,
        expectedOutput: "7",
      },
      quiz: [
        { q: "함수를 만드는 키워드는?", choices: ["func", "def", "function"], answer: 1 },
        { q: "함수의 결과를 돌려주는 키워드는?", choices: ["return", "print", "give"], answer: 0 },
        { q: "def double(x): return x * 2 일 때 double(5)는?", choices: ["7", "10", "25"], answer: 1 },
        { q: 'def hi(name="친구"): return name 일 때 hi()의 결과는?', choices: ["오류", "친구", "name"], answer: 1 },
        { q: "def f(a, b): return a - b 일 때 f(10, 3)은?", choices: ["7", "-7", "13"], answer: 0 },
      ],
    },
    {
      id: "py-6",
      title: "6강. 리스트 다루기",
      body: [
        "리스트는 여러 값을 순서대로 담는 상자예요. 값을 바꾸고, 더하고, 빼고, 정렬할 수 있어요.",
        "append(값)는 맨 뒤에 추가, insert(위치, 값)는 원하는 위치에 추가, remove(값)는 그 값을 삭제, pop()은 마지막 값을 꺼내요.",
        "인덱스로 값을 바꿀 수 있어요. nums[0] = 100. 음수 인덱스 -1은 맨 마지막, -2는 끝에서 두 번째예요.",
        "슬라이싱 nums[1:3]은 1번부터 3번 '앞'까지(1, 2번)를 잘라 새 리스트로 줘요. nums[:2]는 처음 두 개예요.",
        "sum(), max(), min(), len()으로 합계·최댓값·최솟값·개수를 바로 구하고, sorted()나 sort()로 정렬해요. 값이 있는지는 in으로 확인해요: \"사과\" in fruits",
      ],
      keyPoints: [
        "append 추가 · insert 끼워 넣기 · remove 삭제 · pop 꺼내기",
        "nums[-1] 마지막 값 · nums[1:3] 잘라내기",
        "sum · max · min · len · sorted",
        "값 in 리스트 → 들어 있는지 True/False",
      ],
      code: `scores = [70, 95, 82]
scores.append(88)       # 맨 뒤에 추가
print(scores)

scores[0] = 75          # 첫 번째 값 바꾸기
print("마지막 점수:", scores[-1])
print("앞의 두 개:", scores[:2])

print("합계:", sum(scores))
print("최고:", max(scores), "최저:", min(scores))
print("평균:", sum(scores) / len(scores))
print("정렬:", sorted(scores))

fruits = ["사과", "바나나"]
print("포도" in fruits)`,
      practice: {
        task: "리스트 nums에 40을 추가한 뒤, 모든 값의 합계를 출력하세요. (결과: 100)",
        starter: `nums = [10, 20, 30]\n# 40을 추가하고 합계를 출력하세요\n`,
        expectedOutput: "100",
      },
      quiz: [
        { q: "리스트 맨 뒤에 값을 추가하는 것은?", choices: ["add()", "append()", "push()"], answer: 1 },
        { q: "a = [1, 2, 3, 4] 일 때 a[-1]은?", choices: ["1", "4", "오류"], answer: 1 },
        { q: "a = [10, 20, 30, 40] 일 때 a[1:3]은?", choices: ["[10, 20]", "[20, 30]", "[20, 30, 40]"], answer: 1, explain: "1번부터 3번 앞까지(1, 2번)예요." },
        { q: "max([3, 9, 5])의 결과는?", choices: ["3", "9", "17"], answer: 1 },
        { q: '"고양이" in ["강아지", "고양이"] 의 결과는?', choices: ["True", "False", "1"], answer: 0 },
      ],
    },
    {
      id: "py-7",
      title: "7강. 딕셔너리",
      body: [
        "딕셔너리는 '이름표(키): 값' 짝을 모아 두는 자료형이에요. 사전에서 단어(키)를 찾으면 뜻(값)이 나오는 것과 같아요.",
        "중괄호로 만들어요. student = {\"이름\": \"민지\", \"나이\": 12} 값을 꺼낼 때는 student[\"이름\"]처럼 키를 써요.",
        "새 키에 값을 넣으면 추가되고, 있는 키에 넣으면 바뀌어요. student[\"반\"] = 3 / student[\"나이\"] = 13. 지울 때는 del student[\"반\"].",
        "없는 키를 꺼내면 오류가 나요. get(키, 기본값)을 쓰면 오류 대신 기본값을 돌려줘요. student.get(\"취미\", \"없음\")",
        "for 키, 값 in 딕셔너리.items(): 로 모든 짝을 하나씩 꺼낼 수 있어요. keys()는 키만, values()는 값만 줘요.",
      ],
      keyPoints: [
        "{키: 값, 키: 값} 으로 만들기",
        "d[키] 꺼내기 · d[키] = 값 추가/수정 · del d[키] 삭제",
        "d.get(키, 기본값) → 없으면 기본값",
        "for k, v in d.items(): 로 전부 돌기",
      ],
      code: `student = {"이름": "민지", "나이": 12}
print(student["이름"])

student["반"] = 3          # 추가
student["나이"] = 13       # 수정
print(student)

print(student.get("취미", "없음"))

# 영어 단어장
words = {"apple": "사과", "cat": "고양이", "sky": "하늘"}
for en, ko in words.items():
    print(f"{en} = {ko}")
print("단어 수:", len(words))`,
      practice: {
        task: "딕셔너리 prices에서 \"우유\"의 가격과 \"빵\"의 가격을 더해 출력하세요. (결과: 4500)",
        starter: `prices = {"우유": 1500, "빵": 3000, "사과": 1000}\n# 여기에 코드를 작성하세요\n`,
        expectedOutput: "4500",
      },
      quiz: [
        { q: "딕셔너리를 만들 때 쓰는 괄호는?", choices: ["[ ]", "( )", "{ }"], answer: 2 },
        { q: 'd = {"a": 1, "b": 2} 일 때 d["b"]는?', choices: ["1", "2", "b"], answer: 1 },
        { q: '없는 키를 꺼내도 오류가 나지 않게 하는 방법은?', choices: ['d.get("키", 0)', 'd["키"]', 'd.find("키")'], answer: 0 },
        { q: '키와 값을 함께 꺼내며 반복할 때 쓰는 것은?', choices: ["d.keys()", "d.items()", "d.values()"], answer: 1 },
        { q: 'd = {"x": 1} 에서 d["x"] = 5 를 하면?', choices: ["x가 하나 더 생겨요", "x의 값이 5로 바뀌어요", "오류가 나요"], answer: 1 },
      ],
    },
    {
      id: "py-8",
      title: "8강. 문자열 다루기",
      body: [
        "문자열도 리스트처럼 인덱스와 슬라이싱을 쓸 수 있어요. word = \"python\" 이면 word[0]은 \"p\", word[-1]은 \"n\", word[0:3]은 \"pyt\"예요.",
        "upper()는 대문자로, lower()는 소문자로 바꿔요. replace(\"원래\", \"새것\")는 글자를 바꾸고, strip()은 앞뒤 공백을 지워요.",
        "split()은 문자열을 잘라 리스트로 만들어요. \"사과 배 감\".split()은 [\"사과\", \"배\", \"감\"]이에요. 반대로 \" \".join(리스트)는 리스트를 이어 붙여요.",
        "count(\"a\")는 글자가 몇 번 나오는지, find(\"a\")는 처음 나오는 위치를 알려 줘요. 없으면 find는 -1을 돌려줘요.",
        "for ch in 문자열: 로 한 글자씩 꺼낼 수 있어요. 문자열[::-1]은 글자를 거꾸로 뒤집어요.",
      ],
      keyPoints: [
        "s[0] 첫 글자 · s[-1] 마지막 글자 · s[::-1] 뒤집기",
        "upper · lower · replace · strip",
        "split() 잘라서 리스트로 · join() 이어 붙이기",
        "count 개수 · find 위치 (없으면 -1)",
      ],
      code: `word = "python"
print(word[0], word[-1], word[0:3])
print(word.upper())
print(word[::-1])        # 거꾸로

sentence = "I like apples and bananas"
print(sentence.replace("apples", "grapes"))
print(sentence.count("a"))
print(sentence.find("like"))

parts = sentence.split()
print(parts)
print(len(parts), "단어")
print("-".join(parts))`,
      practice: {
        task: "변수 msg의 글자를 모두 대문자로 바꿔 출력하세요. (결과: HELLO METAVERSE)",
        starter: `msg = "hello metaverse"\n# 여기에 코드를 작성하세요\n`,
        expectedOutput: "HELLO METAVERSE",
      },
      quiz: [
        { q: 's = "hello" 일 때 s[1]은?', choices: ["h", "e", "l"], answer: 1 },
        { q: '"abc".upper()의 결과는?', choices: ["abc", "ABC", "Abc"], answer: 1 },
        { q: '"a b c".split()의 결과는?', choices: ['"abc"', '["a", "b", "c"]', '["a b c"]'], answer: 1 },
        { q: '"banana".count("a")의 결과는?', choices: ["2", "3", "1"], answer: 1 },
        { q: '"abc"[::-1]의 결과는?', choices: ["abc", "cba", "a"], answer: 1 },
      ],
    },
  ],
  finalExam: [
    { q: 'print("Hi" * 2)의 결과는?', choices: ["Hi2", "HiHi", "오류"], answer: 1 },
    { q: "변수 이름으로 쓸 수 없는 것은?", choices: ["my_name", "2name", "name2"], answer: 1 },
    { q: 'int("8") + 2 의 결과는?', choices: ["82", "10", "오류"], answer: 1 },
    { q: "7 / 2 의 결과는?", choices: ["3", "3.5", "1"], answer: 1 },
    { q: "리스트의 마지막 값을 가리키는 인덱스는?", choices: ["-1", "0", "last"], answer: 0 },
    { q: "10 % 3 의 결과는?", choices: ["1", "3", "3.33"], answer: 0 },
    { q: 'type("5")의 결과는?', choices: ["int", "str", "float"], answer: 1 },
    { q: "if 문 안의 코드를 구분하는 방법은?", choices: ["중괄호 { }", "들여쓰기", "세미콜론"], answer: 1 },
    { q: "x = 4 일 때 x > 2 or x > 10 의 결과는?", choices: ["True", "False", "오류"], answer: 0 },
    { q: "for i in range(2, 5): 에서 i가 가지는 값은?", choices: ["2, 3, 4", "2, 3, 4, 5", "3, 4, 5"], answer: 0 },
    { q: "while True: 를 멈추려면?", choices: ["continue", "break", "pass"], answer: 1 },
    { q: "반복에서 이번 차례만 건너뛰는 키워드는?", choices: ["break", "continue", "skip"], answer: 1 },
    { q: "함수를 만드는 올바른 문장은?", choices: ["def hello():", "function hello():", "def hello;"], answer: 0 },
    { q: "def f(x): return x + 1 일 때 f(f(1))은?", choices: ["2", "3", "4"], answer: 1 },
    { q: "len([1, 2, 3, 4])의 결과는?", choices: ["3", "4", "5"], answer: 1 },
    { q: "a = [1, 2]; a.append(3) 후 a는?", choices: ["[1, 2, 3]", "[3, 1, 2]", "[1, 2]"], answer: 0 },
    { q: "sum([1, 2, 3])의 결과는?", choices: ["6", "123", "3"], answer: 0 },
    { q: "a = [5, 6, 7, 8] 일 때 a[:2]는?", choices: ["[5, 6]", "[5, 6, 7]", "[7, 8]"], answer: 0 },
    { q: '{"a": 1}처럼 키와 값을 짝지어 담는 자료형은?', choices: ["리스트", "딕셔너리", "문자열"], answer: 1 },
    { q: 'd = {"고양이": 3} 일 때 d.get("강아지", 0)은?', choices: ["3", "0", "오류"], answer: 1 },
    { q: '"Hello".lower()의 결과는?', choices: ["HELLO", "hello", "Hello"], answer: 1 },
    { q: '"사과,배".split(",")의 결과는?', choices: ['["사과", "배"]', '"사과배"', '["사과,배"]'], answer: 0 },
    { q: '"python".find("z")의 결과는?', choices: ["0", "-1", "오류"], answer: 1 },
    { q: '"ab" in "cab"의 결과는?', choices: ["True", "False", "오류"], answer: 0 },
  ],
};
