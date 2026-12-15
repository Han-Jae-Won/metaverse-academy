import type { Course } from "./types";

export const python: Course = {
  id: "python",
  title: "파이썬 첫걸음",
  emoji: "🐍",
  description: "브라우저에서 바로 코드를 실행하며 배우는 파이썬 기초 5강",
  lessons: [
    {
      id: "py-1",
      title: "1강. print와 변수",
      body: [
        "print()는 괄호 안의 값을 화면에 보여 줘요. 글자는 따옴표로 감싸요.",
        "변수는 값을 담는 이름표예요. name = \"민지\" 처럼 = 로 값을 넣어요.",
        "print에 쉼표로 여러 값을 넣으면 한 칸씩 띄어서 출력돼요.",
      ],
      code: `name = "민지"\nage = 12\nprint("안녕하세요!")\nprint(name, "는", age, "살이에요")`,
      practice: {
        task: "변수 school에 \"메타버스 학원\"을 넣고, print로 출력해 보세요.",
        starter: `school = ""\nprint(school)`,
        expectedOutput: "메타버스 학원",
      },
      quiz: [
        { q: "화면에 값을 보여 주는 함수는?", choices: ["show()", "print()", "write()"], answer: 1 },
        { q: "변수에 값을 넣는 기호는?", choices: ["==", "=", ":"], answer: 1 },
        { q: 'print("1" + "2")의 결과는?', choices: ["3", "12", "오류"], answer: 1, explain: "따옴표 안은 글자라서 이어 붙여져요." },
      ],
    },
    {
      id: "py-2",
      title: "2강. 자료형",
      body: [
        "파이썬의 기본 자료형은 정수(int), 실수(float), 문자열(str), 참/거짓(bool)이에요.",
        "type()으로 자료형을 확인할 수 있어요. int(\"5\")처럼 다른 자료형으로 바꿀 수도 있어요.",
        "여러 값을 순서대로 담을 때는 리스트를 써요. fruits = [\"사과\", \"바나나\"]",
      ],
      code: `n = 7\npi = 3.14\nword = "hello"\nok = True\nfruits = ["사과", "바나나", "포도"]\nprint(type(n), type(pi), type(word), type(ok))\nprint(fruits[0], len(fruits))`,
      practice: {
        task: "문자열 \"20\"을 정수로 바꾼 뒤 5를 더해서 출력해 보세요. (결과: 25)",
        starter: `text = "20"\n# 여기에 코드를 작성하세요\n`,
        expectedOutput: "25",
      },
      quiz: [
        { q: "3.5의 자료형은?", choices: ["int", "float", "str"], answer: 1 },
        { q: "리스트 [10, 20, 30]에서 20의 인덱스는?", choices: ["0", "1", "2"], answer: 1 },
        { q: 'len("python")의 결과는?', choices: ["5", "6", "7"], answer: 1 },
      ],
    },
    {
      id: "py-3",
      title: "3강. 조건문",
      body: [
        "if 문은 조건이 참일 때만 코드를 실행해요. 조건 뒤에는 콜론(:)을 붙이고, 실행할 코드는 들여쓰기 해요.",
        "elif는 '아니면 만약', else는 '그 밖의 경우'예요.",
        "비교 연산자: == (같다), != (다르다), >, <, >=, <=",
      ],
      code: `score = 85\nif score >= 90:\n    print("A")\nelif score >= 80:\n    print("B")\nelse:\n    print("C")`,
      practice: {
        task: "num이 짝수면 \"짝수\", 홀수면 \"홀수\"를 출력하세요. (num = 7 이면 홀수)",
        starter: `num = 7\n# % 는 나머지 연산자예요\n`,
        expectedOutput: "홀수",
      },
      quiz: [
        { q: "'같다'를 비교하는 연산자는?", choices: ["=", "==", "==="], answer: 1 },
        { q: "if 문 끝에 꼭 붙여야 하는 기호는?", choices: [";", ":", "."], answer: 1 },
        { q: "x = 3일 때 x > 5 의 결과는?", choices: ["True", "False", "오류"], answer: 1 },
      ],
    },
    {
      id: "py-4",
      title: "4강. 반복문",
      body: [
        "for 문은 정해진 횟수만큼, 또는 리스트의 값을 하나씩 꺼내며 반복해요.",
        "range(5)는 0, 1, 2, 3, 4 를 만들어요. range(1, 6)은 1부터 5까지예요.",
        "while 문은 조건이 참인 동안 계속 반복해요. 끝나는 조건을 꼭 만들어 주세요!",
      ],
      code: `for i in range(1, 4):\n    print(i, "번째 인사: 안녕!")\n\ntotal = 0\nfor n in [10, 20, 30]:\n    total += n\nprint("합계:", total)`,
      practice: {
        task: "for 문으로 1부터 10까지 더한 값을 출력하세요. (결과: 55)",
        starter: `total = 0\n# 여기에 for 문을 작성하세요\nprint(total)`,
        expectedOutput: "55",
      },
      quiz: [
        { q: "range(3)이 만드는 숫자는?", choices: ["1, 2, 3", "0, 1, 2", "0, 1, 2, 3"], answer: 1 },
        { q: "조건이 참인 동안 반복하는 문은?", choices: ["for", "while", "if"], answer: 1 },
        { q: "반복을 즉시 멈추는 키워드는?", choices: ["stop", "exit", "break"], answer: 2 },
      ],
    },
    {
      id: "py-5",
      title: "5강. 함수",
      body: [
        "함수는 자주 쓰는 코드를 묶어 이름을 붙인 거예요. def 함수이름(매개변수): 로 만들어요.",
        "return은 함수가 계산한 결과를 돌려줘요.",
        "만든 함수는 이름(값) 으로 몇 번이든 다시 쓸 수 있어요.",
      ],
      code: `def greet(name):\n    return "안녕, " + name + "!"\n\ndef square(x):\n    return x * x\n\nprint(greet("지훈"))\nprint(square(4))`,
      practice: {
        task: "두 수를 더해 돌려주는 함수 add(a, b)를 만들고 add(3, 4)를 출력하세요. (결과: 7)",
        starter: `def add(a, b):\n    # 여기를 완성하세요\n    pass\n\nprint(add(3, 4))`,
        expectedOutput: "7",
      },
      quiz: [
        { q: "함수를 만드는 키워드는?", choices: ["func", "def", "function"], answer: 1 },
        { q: "함수의 결과를 돌려주는 키워드는?", choices: ["return", "print", "give"], answer: 0 },
        { q: "def double(x): return x * 2 일 때 double(5)는?", choices: ["7", "10", "25"], answer: 1 },
      ],
    },
  ],
  finalExam: [
    { q: 'print("Hi" * 2)의 결과는?', choices: ["Hi2", "HiHi", "오류"], answer: 1 },
    { q: "변수 이름으로 쓸 수 없는 것은?", choices: ["my_name", "2name", "name2"], answer: 1 },
    { q: 'int("8") + 2 의 결과는?', choices: ["82", "10", "오류"], answer: 1 },
    { q: "리스트의 마지막 값을 가리키는 인덱스는?", choices: ["-1", "0", "last"], answer: 0 },
    { q: "10 % 3 의 결과는?", choices: ["1", "3", "3.33"], answer: 0 },
    { q: "if 문 안의 코드를 구분하는 방법은?", choices: ["중괄호 { }", "들여쓰기", "세미콜론"], answer: 1 },
    { q: "for i in range(2, 5): 에서 i가 가지는 값은?", choices: ["2, 3, 4", "2, 3, 4, 5", "3, 4, 5"], answer: 0 },
    { q: "while True: 를 멈추려면?", choices: ["continue", "break", "pass"], answer: 1 },
    { q: "함수를 만드는 올바른 문장은?", choices: ["def hello():", "function hello():", "def hello;"], answer: 0 },
    { q: "len([1, 2, 3, 4])의 결과는?", choices: ["3", "4", "5"], answer: 1 },
  ],
};
