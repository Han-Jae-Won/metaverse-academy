import type { Course } from "./types";

export const algorithm: Course = {
  id: "algorithm",
  title: "처음 만나는 알고리즘",
  emoji: "🧭",
  description: "문제를 푸는 순서를 배우는 6강 (가장 큰 수 찾기, 탐색, 정렬, 재귀, 스택과 큐, 길 찾기). 파이썬 첫걸음의 반복문과 함수를 알면 좋아요",
  lessons: [
    {
      id: "al-1",
      title: "1강. 알고리즘과 가장 큰 수 찾기",
      body: [
        "알고리즘은 문제를 푸는 순서예요. 라면 끓이는 법처럼, 누가 따라 해도 같은 결과가 나오도록 차례대로 적은 것이에요.",
        "카드 여러 장에서 가장 큰 수를 찾는다고 해 봐요. 첫 카드를 손에 들고, 다음 카드가 더 크면 바꿔 들어요. 끝까지 가면 손에 든 카드가 가장 커요.",
        "코드에서는 손에 든 카드가 변수예요. best에 첫 값을 넣고, 반복문으로 하나씩 견주며 더 큰 값이 나오면 best를 바꿔요.",
        "좋은 알고리즘은 답이 맞을 뿐 아니라 하는 일도 적어요. 카드가 10장이면 9번, 100장이면 99번 견줘요. 카드가 늘어난 만큼만 일이 늘어나요.",
        "파이썬에는 max()가 이미 있어요. 그래도 직접 만들어 보면 속에서 무슨 일이 일어나는지 알 수 있어요.",
      ],
      keyPoints: ["알고리즘 = 문제를 푸는 순서", "첫 값을 들고, 더 큰 값이 나오면 바꾸기", "n개 중 가장 큰 수: n - 1번 견주기", "답이 맞는지, 일을 얼마나 하는지를 함께 보기"],
      code: `cards = [31, 8, 77, 42, 65]

best = cards[0]
count = 0
for card in cards[1:]:
    count += 1
    if card > best:
        print(best, "보다", card, "이 커요. 바꿔 들어요")
        best = card

print("가장 큰 수:", best)
print("견준 횟수:", count)`,
      practice: {
        task: "이번에는 가장 작은 수를 찾아 출력하세요. (min()을 쓰지 않고 해 보세요)",
        starter: "cards = [31, 8, 77, 42, 65]\n\nbest = cards[0]\nfor card in cards[1:]:\n    # 여기를 완성하세요\n    pass\n\nprint(best)\n",
        expectedOutput: "8",
      },
      quiz: [
        { q: "알고리즘을 가장 잘 설명한 것은?", choices: ["문제를 푸는 순서", "컴퓨터 부품 이름", "파이썬의 다른 이름"], answer: 0 },
        { q: "카드 10장에서 가장 큰 수를 찾으려면 몇 번 견줘야 할까요?", choices: ["9번", "10번", "100번"], answer: 0, explain: "첫 카드를 들고 나머지 9장과 한 번씩 견줘요." },
        { q: "가장 큰 수를 찾을 때 best의 처음 값으로 알맞은 것은?", choices: ["리스트의 첫 값", "항상 100", "빈 글자"], answer: 0 },
        { q: "모든 수가 음수일 때 best = 0으로 시작하면?", choices: ["없는 수인 0이 답으로 나와요", "제대로 찾아요", "오류가 나요"], answer: 0, explain: "0보다 큰 수가 없어서 best가 한 번도 바뀌지 않아요." },
        { q: "카드가 100장에서 200장으로 늘면 견주는 횟수는?", choices: ["약 2배", "그대로", "약 100배"], answer: 0 },
      ],
    },
    {
      id: "al-2",
      title: "2강. 탐색: 차례로 찾기와 반씩 줄이기",
      body: [
        "원하는 값이 어디 있는지 찾는 일을 탐색이라고 해요.",
        "앞에서부터 하나씩 보는 방법이 순차 탐색이에요. 어떤 리스트에서든 쓸 수 있지만, 찾는 값이 맨 뒤에 있으면 끝까지 다 봐야 해요.",
        "값이 작은 것부터 차례로 놓여 있다면 이진 탐색을 쓸 수 있어요. 한가운데를 보고, 찾는 값이 더 크면 왼쪽 절반을, 더 작으면 오른쪽 절반을 버려요.",
        "한 번 볼 때마다 절반이 사라져요. 1,000개도 10번이면 충분하고, 100만 개도 20번이면 돼요.",
        "대신 이진 탐색은 정렬된 리스트에서만 쓸 수 있어요. 순서가 뒤섞여 있으면 버린 절반에 답이 있을 수도 있어요.",
      ],
      keyPoints: ["순차 탐색: 앞에서부터 하나씩", "이진 탐색: 가운데를 보고 절반 버리기", "이진 탐색은 정렬된 리스트에서만", "1,000개 → 10번이면 충분"],
      code: `def binary_search(nums, target):
    low, high = 0, len(nums) - 1
    tries = 0
    while low <= high:
        mid = (low + high) // 2
        tries += 1
        print(f"{tries}번째: {nums[mid]} 확인")
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            low = mid + 1      # 왼쪽 절반 버리기
        else:
            high = mid - 1     # 오른쪽 절반 버리기
    return -1                  # 없어요

nums = list(range(1, 101))
print("자리:", binary_search(nums, 77))`,
      practice: {
        task: "순차 탐색을 만들어 보세요. target이 있는 자리 번호를 출력해요. (0부터 세요)",
        starter: "nums = [5, 9, 2, 14, 7]\ntarget = 14\n\nfor i in range(len(nums)):\n    # nums[i]가 target이면 i를 출력하고 멈추세요\n    pass\n",
        expectedOutput: "3",
      },
      quiz: [
        { q: "앞에서부터 하나씩 살펴보는 탐색은?", choices: ["순차 탐색", "이진 탐색", "역 탐색"], answer: 0 },
        { q: "이진 탐색을 쓰려면 리스트가 어떻게 되어 있어야 할까요?", choices: ["정렬되어 있어야 해요", "짝수 개여야 해요", "글자만 있어야 해요"], answer: 0 },
        { q: "1부터 100까지에서 50을 봤더니 찾는 수가 더 커요. 다음에 볼 곳은?", choices: ["51부터 100까지", "1부터 49까지", "처음부터 다시"], answer: 0 },
        { q: "(low + high) // 2 에서 low가 0, high가 9이면?", choices: ["4", "4.5", "5"], answer: 0, explain: "//는 나눈 몫만 남겨요. 9 // 2 는 4예요." },
        { q: "리스트에 찾는 값이 없으면 순차 탐색은 몇 개를 볼까요?", choices: ["전부", "절반", "하나"], answer: 0 },
      ],
    },
    {
      id: "al-3",
      title: "3강. 정렬: 작은 것부터 줄 세우기",
      body: [
        "순서대로 늘어놓는 일을 정렬이라고 해요. 정렬해 두면 찾기도 쉽고, 1등부터 보여 주기도 쉬워요.",
        "버블 정렬은 이웃한 두 수를 견줘서 앞이 더 크면 자리를 바꿔요. 한 바퀴를 돌면 가장 큰 수가 거품처럼 맨 뒤로 올라가요.",
        "선택 정렬은 남은 것 중 가장 작은 수를 골라 맨 앞과 바꿔요. 1강에서 배운 '가장 작은 수 찾기'를 되풀이하는 셈이에요.",
        "두 방법 모두 쉽지만, 수가 10배로 늘면 하는 일은 약 100배로 늘어요. 그래서 많은 자료에는 더 빠른 병합 정렬이나 퀵 정렬 같은 방법을 써요.",
        "광장 남쪽의 정렬 막대에 가면 막대가 움직이며 정렬되는 모습을 눈으로 볼 수 있어요.",
      ],
      keyPoints: ["버블 정렬: 이웃끼리 견주고 바꾸기", "선택 정렬: 가장 작은 것을 골라 앞으로", "a, b = b, a → 두 값 바꾸기", "실제로는 sorted()를 쓰면 빨라요"],
      code: `nums = [5, 3, 8, 1, 4]

# 버블 정렬
for end in range(len(nums) - 1, 0, -1):
    for i in range(end):
        if nums[i] > nums[i + 1]:
            nums[i], nums[i + 1] = nums[i + 1], nums[i]
    print("한 바퀴 뒤:", nums)

print("파이썬이 해 주면:", sorted([5, 3, 8, 1, 4]))`,
      practice: {
        task: "이웃한 두 수를 견줘 바꾸는 일을 한 바퀴만 한 결과를 출력하세요.",
        starter: "nums = [4, 9, 2, 7]\n\nfor i in range(len(nums) - 1):\n    # 앞이 더 크면 두 수를 바꾸세요\n    pass\n\nprint(nums)\n",
        expectedOutput: "[4, 2, 7, 9]",
      },
      quiz: [
        { q: "버블 정렬에서 견주는 두 수는?", choices: ["바로 옆에 있는 두 수", "맨 앞과 맨 뒤", "아무 두 수"], answer: 0 },
        { q: "[3, 1, 2]를 버블 정렬로 한 바퀴 돌면?", choices: ["[1, 2, 3]", "[3, 2, 1]", "[1, 3, 2]"], answer: 0, explain: "3과 1을 바꾸고, 3과 2를 바꿔요." },
        { q: "선택 정렬이 되풀이하는 일은?", choices: ["남은 것 중 가장 작은 수 찾기", "절반 버리기", "무작위로 섞기"], answer: 0 },
        { q: "a = 1, b = 2일 때 a, b = b, a 를 하면?", choices: ["a는 2, b는 1", "둘 다 2", "오류"], answer: 0 },
        { q: "sorted([2, 3, 1])의 결과는?", choices: ["[1, 2, 3]", "[3, 2, 1]", "[2, 3, 1]"], answer: 0 },
      ],
    },
    {
      id: "al-4",
      title: "4강. 재귀: 자기 자신을 부르는 함수",
      body: [
        "함수가 자기 자신을 다시 부르는 것을 재귀라고 해요. 큰 문제를 모양이 같은 더 작은 문제로 바꿀 때 써요.",
        "5! (5 팩토리얼)은 5 × 4 × 3 × 2 × 1이에요. 다르게 보면 5 × 4! 이에요. 그러니 4!을 구하는 일을 자신에게 다시 맡기면 돼요.",
        "꼭 필요한 것은 멈추는 조건이에요. n이 1이면 더 부르지 않고 1을 돌려줘요. 멈추는 조건이 없으면 끝없이 부르다가 RecursionError가 나요.",
        "병합 정렬도 재귀예요. 리스트를 반으로 나눠 각각 정렬하고, 정렬된 두 줄을 앞에서부터 견주며 하나로 합쳐요.",
        "거북이 그림 공방의 '가지 뻗는 나무'도 재귀로 그려요. 가지 끝에서 더 작은 나무를 두 번 그리는 거예요.",
      ],
      keyPoints: ["재귀 = 자기 자신을 부르는 함수", "멈추는 조건이 꼭 있어야 해요", "부를 때마다 문제가 작아져야 해요", "병합 정렬: 나누고, 정렬하고, 합치기"],
      code: `def factorial(n):
    if n == 1:          # 멈추는 조건
        return 1
    return n * factorial(n - 1)

print("5! =", factorial(5))

def merge_sort(nums):
    if len(nums) <= 1:
        return nums
    half = len(nums) // 2
    left, right = merge_sort(nums[:half]), merge_sort(nums[half:])
    out = []
    while left and right:
        out.append(left.pop(0) if left[0] <= right[0] else right.pop(0))
    return out + left + right

print(merge_sort([5, 3, 8, 1, 4]))`,
      practice: {
        task: "1부터 n까지 더하는 함수를 재귀로 완성하세요. add(10)이 출력돼요.",
        starter: "def add(n):\n    if n == 1:\n        return 1\n    # n과 add(n - 1)을 더해 돌려주세요\n    return n\n\nprint(add(10))\n",
        expectedOutput: "55",
      },
      quiz: [
        { q: "재귀 함수란?", choices: ["자기 자신을 부르는 함수", "이름이 없는 함수", "값을 돌려주지 않는 함수"], answer: 0 },
        { q: "재귀 함수에 꼭 있어야 하는 것은?", choices: ["멈추는 조건", "리스트", "print"], answer: 0 },
        { q: "factorial(3)의 값은?", choices: ["6", "9", "3"], answer: 0, explain: "3 × 2 × 1 = 6" },
        { q: "멈추는 조건이 없으면 어떤 오류가 날까요?", choices: ["RecursionError", "NameError", "KeyError"], answer: 0 },
        { q: "병합 정렬이 가장 먼저 하는 일은?", choices: ["리스트를 반으로 나누기", "가장 큰 수 지우기", "거꾸로 뒤집기"], answer: 0 },
      ],
    },
    {
      id: "al-5",
      title: "5강. 스택과 큐: 꺼내는 순서",
      body: [
        "자료를 담아 두는 방법을 자료구조라고 해요. 어떤 순서로 꺼내느냐에 따라 쓰임이 달라져요.",
        "스택은 접시 쌓기예요. 마지막에 올린 접시를 가장 먼저 꺼내요. 파이썬 리스트의 append()로 넣고 pop()으로 꺼내면 돼요.",
        "앱의 '되돌리기' 버튼이 스택이에요. 가장 나중에 한 일부터 하나씩 취소하니까요.",
        "큐는 매표소 줄이에요. 먼저 온 사람이 먼저 나가요. collections의 deque를 쓰고, append()로 넣고 popleft()로 앞에서 꺼내요.",
        "괄호의 짝이 맞는지 볼 때도 스택을 써요. 여는 괄호는 쌓고, 닫는 괄호가 나오면 하나를 꺼내 짝을 맞춰요.",
      ],
      keyPoints: ["스택: 나중에 넣은 것이 먼저 (접시)", "큐: 먼저 넣은 것이 먼저 (줄 서기)", "스택은 append / pop", "큐는 deque의 append / popleft"],
      code: `from collections import deque

# 스택: 되돌리기
undo = []
for action in ["그리기", "색칠", "지우기"]:
    undo.append(action)
print("되돌리기:", undo.pop(), "→", undo.pop())

# 큐: 줄 서기
line = deque(["지우", "하린", "도윤"])
print("입장:", line.popleft(), "→", line.popleft())

# 스택으로 괄호 짝 맞추기
def balanced(text):
    stack = []
    for ch in text:
        if ch == "(":
            stack.append(ch)
        elif ch == ")":
            if not stack:
                return False
            stack.pop()
    return not stack

print(balanced("(1 + 2) * (3)"), balanced("(1 + 2"))`,
      practice: {
        task: "큐에서 두 사람을 차례로 꺼내 한 줄에 한 명씩 출력하세요.",
        starter: 'from collections import deque\n\nline = deque(["민서", "준호", "서아"])\n# 앞에서 두 명을 꺼내 출력하세요\n',
        expectedOutput: "민서\n준호",
      },
      quiz: [
        { q: "나중에 넣은 것을 먼저 꺼내는 자료구조는?", choices: ["스택", "큐", "딕셔너리"], answer: 0 },
        { q: "매표소 줄과 닮은 자료구조는?", choices: ["큐", "스택", "집합"], answer: 0 },
        { q: "s = [1, 2, 3] 일 때 s.pop()이 꺼내는 값은?", choices: ["3", "1", "2"], answer: 0 },
        { q: "deque의 앞에서 꺼내는 명령은?", choices: ["popleft()", "pop()", "first()"], answer: 0 },
        { q: "앱의 되돌리기 기능에 알맞은 것은?", choices: ["스택", "큐", "정렬"], answer: 0 },
      ],
    },
    {
      id: "al-6",
      title: "6강. 길 찾기: 가까운 곳부터 번지기",
      body: [
        "미로에서 가장 짧은 길을 어떻게 찾을까요? 물이 번지듯 한 걸음 거리, 두 걸음 거리, 세 걸음 거리를 차례로 살펴보면 돼요. 이것을 너비 우선 탐색(BFS)이라고 해요.",
        "5강에서 배운 큐가 여기에 쓰여요. 가 볼 곳을 줄 세우고, 앞에서 하나를 꺼내 이웃한 칸을 줄 뒤에 더해요.",
        "이미 가 본 칸은 다시 넣지 않아요. 그래서 처음 닿았을 때의 걸음 수가 가장 짧은 거리예요.",
        "큐 대신 스택을 쓰면 한 길을 끝까지 가 보고 막히면 돌아오는 깊이 우선 탐색(DFS)이 돼요. 길은 찾지만 가장 짧은 길이 아닐 수 있어요.",
        "지도 앱의 길 안내도 이 생각에서 출발해요. 거기에 길마다 다른 거리와 막히는 정도를 더해 계산해요.",
      ],
      keyPoints: ["BFS: 가까운 곳부터 번지기, 큐 사용", "가 본 곳은 다시 가지 않기", "칸마다 거리가 같으면 BFS가 가장 짧은 길", "DFS: 한 길로 깊이, 스택이나 재귀 사용"],
      code: `from collections import deque

maze = [
    "S.#.",
    "..#.",
    "#...",
    "..#G",
]

def shortest(maze):
    steps = {(0, 0): 0}
    queue = deque([(0, 0)])
    while queue:
        y, x = queue.popleft()
        if maze[y][x] == "G":
            return steps[(y, x)]
        for ny, nx in [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]:
            inside = 0 <= ny < len(maze) and 0 <= nx < len(maze[0])
            if inside and maze[ny][nx] != "#" and (ny, nx) not in steps:
                steps[(ny, nx)] = steps[(y, x)] + 1
                queue.append((ny, nx))
    return None

print("가장 짧은 길:", shortest(maze), "걸음")`,
      practice: {
        task: "친구 관계에서 지우부터 가까운 순서로 이름을 출력하세요. 큐에서 꺼낼 때마다 이름을 한 줄에 하나씩 출력해요.",
        starter: 'from collections import deque\n\nfriends = {"지우": ["하린", "도윤"], "하린": ["서연"], "도윤": ["서연"], "서연": []}\n\nseen = {"지우"}\nqueue = deque(["지우"])\nwhile queue:\n    name = queue.popleft()\n    print(name)\n    for f in friends[name]:\n        # f를 처음 봤다면 seen에 더하고 queue에도 넣으세요\n        pass\n',
        expectedOutput: "지우\n하린\n도윤\n서연",
      },
      quiz: [
        { q: "BFS가 사용하는 자료구조는?", choices: ["큐", "스택", "글자"], answer: 0 },
        { q: "BFS는 어떤 곳부터 살펴볼까요?", choices: ["가까운 곳", "가장 먼 곳", "벽"], answer: 0 },
        { q: "가 본 칸을 기억하지 않으면?", choices: ["같은 곳을 끝없이 돌 수 있어요", "더 빨라져요", "벽이 사라져요"], answer: 0 },
        { q: "한 길로 끝까지 가 보고 막히면 돌아오는 방법은?", choices: ["DFS", "BFS", "버블 정렬"], answer: 0 },
        { q: "칸마다 거리가 같은 미로에서 가장 짧은 길을 보장하는 것은?", choices: ["BFS", "DFS", "둘 다 아님"], answer: 0 },
      ],
    },
  ],
  finalExam: [
    { q: "알고리즘이란?", choices: ["문제를 푸는 순서", "프로그램의 이름", "오류 메시지"], answer: 0 },
    { q: "카드 50장에서 가장 큰 수를 찾을 때 견주는 횟수는?", choices: ["49번", "50번", "25번"], answer: 0 },
    { q: "정렬되지 않은 리스트에서 값을 찾는 알맞은 방법은?", choices: ["순차 탐색", "이진 탐색", "찾을 수 없어요"], answer: 0 },
    { q: "이진 탐색은 한 번 볼 때마다 남은 자료를 어떻게 할까요?", choices: ["절반으로 줄여요", "하나 줄여요", "두 배로 늘려요"], answer: 0 },
    { q: "정렬된 1,000개에서 이진 탐색은 많아야 몇 번 볼까요?", choices: ["10번", "500번", "1,000번"], answer: 0, explain: "2를 10번 곱하면 1,024예요." },
    { q: "버블 정렬 한 바퀴가 끝나면 맨 뒤에 있는 것은?", choices: ["가장 큰 수", "가장 작은 수", "가운데 수"], answer: 0 },
    { q: "선택 정렬의 첫 단계는?", choices: ["가장 작은 수를 찾아 맨 앞과 바꾸기", "반으로 나누기", "이웃한 수를 모두 지우기"], answer: 0 },
    { q: "버블 정렬에서 수가 10배로 늘면 하는 일은 약 몇 배가 될까요?", choices: ["100배", "10배", "2배"], answer: 0 },
    { q: "두 변수의 값을 바꾸는 파이썬 코드는?", choices: ["a, b = b, a", "a = b = a", "swap(a b)"], answer: 0 },
    { q: "sorted([3, 1, 2])[0]의 값은?", choices: ["1", "3", "2"], answer: 0 },
    { q: "재귀 함수에서 멈추는 조건이 하는 일은?", choices: ["더 부르지 않고 값을 돌려줘요", "함수를 지워요", "반복을 빠르게 해요"], answer: 0 },
    { q: "factorial(4)의 값은?", choices: ["24", "10", "16"], answer: 0 },
    { q: "add(n) = n + add(n - 1), add(1) = 1 일 때 add(4)는?", choices: ["10", "24", "4"], answer: 0 },
    { q: "병합 정렬의 순서로 맞는 것은?", choices: ["나누기 → 정렬 → 합치기", "합치기 → 지우기 → 나누기", "섞기 → 나누기 → 섞기"], answer: 0 },
    { q: "접시 쌓기와 닮은 자료구조는?", choices: ["스택", "큐", "표"], answer: 0 },
    { q: "먼저 넣은 것이 먼저 나오는 자료구조는?", choices: ["큐", "스택", "재귀"], answer: 0 },
    { q: "s = []; s.append(1); s.append(2); s.pop() 다음 s는?", choices: ["[1]", "[2]", "[]"], answer: 0 },
    { q: "q = deque([1, 2, 3]); q.popleft() 가 돌려주는 값은?", choices: ["1", "3", "2"], answer: 0 },
    { q: "괄호의 짝을 확인할 때 여는 괄호를 만나면?", choices: ["스택에 쌓아요", "스택에서 꺼내요", "건너뛰어요"], answer: 0 },
    { q: "BFS의 뜻은?", choices: ["너비 우선 탐색", "깊이 우선 탐색", "빠른 정렬"], answer: 0 },
    { q: "BFS에서 큐에서 꺼낸 칸의 이웃은 어디에 넣을까요?", choices: ["큐의 뒤", "큐의 앞", "넣지 않아요"], answer: 0 },
    { q: "DFS를 만들 때 쓰는 것은?", choices: ["스택이나 재귀", "정렬", "가장 큰 수 찾기"], answer: 0 },
    { q: "두 알고리즘의 답이 모두 맞을 때 더 견줘 볼 것은?", choices: ["하는 일의 양", "코드의 색", "변수 이름의 길이"], answer: 0 },
    { q: "low = 5, high = 8일 때 (low + high) // 2 는?", choices: ["6", "6.5", "7"], answer: 0 },
  ],
};
