/**
 * Turns a Python error into one easy Korean line: which line went wrong and how to fix it.
 * No imports, so scripts/pyHint.test.mjs can run it against the real Python.
 */
export type PyHint = { line: number | null; text: string };

type Rule = [pattern: RegExp, text: string | ((m: RegExpMatchArray) => string)];

const TYPE_KO: Record<string, string> = { int: "정수", float: "소수", str: "글자", list: "리스트", dict: "딕셔너리", tuple: "튜플", bool: "참/거짓", NoneType: "빈 값(None)", function: "함수", builtin_function_or_method: "함수", set: "집합" };
const ko = (type: string) => TYPE_KO[type] ?? type;

// The first match wins, so the more exact messages come first.
const RULES: Rule[] = [
  // our own tools (lib/turtleDriver.ts) already speak Korean
  [/^(?:ValueError|RuntimeError): ([가-힣].*)/, (m) => m[1]],
  // punctuation
  [/^SyntaxError: '(.)' was never closed/, (m) => `여는 괄호 ${m[1]} 의 짝이 없어요. 닫는 괄호 ${{ "(": ")", "[": "]", "{": "}" }[m[1]]} 를 넣어 주세요.`],
  [/^SyntaxError: .*unmatched '(.)'/, (m) => `닫는 괄호 ${m[1]} 가 하나 더 많아요. 지우거나 앞에 여는 괄호를 넣어 주세요.`],
  [/^SyntaxError: closing parenthesis '(.)' does not match opening parenthesis '(.)'/, (m) => `괄호 짝이 달라요. ${m[2]} 로 열었으니 ${m[1]} 대신 ${{ "(": ")", "[": "]", "{": "}" }[m[2]]} 로 닫아 주세요.`],
  [/^SyntaxError: unterminated triple-quoted/, "따옴표 세 개로 연 글자가 끝나지 않았어요. 끝에도 따옴표 세 개를 넣어 주세요."],
  [/^SyntaxError: unterminated/, "따옴표가 닫히지 않았어요. 글자의 앞뒤에 같은 따옴표를 하나씩 넣어 주세요."],
  [/^SyntaxError: expected ':'/, "줄 끝에 콜론( : )이 빠졌어요. if, else, for, while, def 줄은 : 로 끝나요."],
  [/^SyntaxError: Missing parentheses in call to '(\w+)'/, (m) => `${m[1]} 뒤에 괄호가 없어요. ${m[1]}(내용) 처럼 괄호로 감싸 주세요.`],
  [/^SyntaxError: invalid character '(.)'/, (m) =>
    "“”‘’＂＇".includes(m[1]) ? `따옴표 ${m[1]} 는 파이썬이 몰라요. 키보드의 " 나 ' 로 바꿔 주세요.` : `${m[1]} 는 파이썬이 모르는 글자예요. 한글 자판이 아닌 영어 자판으로 다시 써 주세요.`],
  [/^SyntaxError: invalid non-printable character/, "눈에 안 보이는 글자가 섞여 있어요. 이 줄을 지우고 다시 써 주세요."],
  [/^SyntaxError: cannot assign to literal/, "= 의 왼쪽에는 변수 이름만 올 수 있어요. 이름 = 값 순서로 써 주세요. 비교라면 == 를 써요."],
  [/^SyntaxError: .*Maybe you meant '=='/, "같은지 비교할 때는 = 를 두 번 써요. = 를 == 로 바꿔 주세요."],
  [/^SyntaxError: .*Perhaps you forgot a comma/, "값과 값 사이에 쉼표( , )가 빠진 것 같아요. 쉼표를 넣어 주세요."],
  [/^SyntaxError: invalid syntax\. Did you mean '(\w+)'/, (m) => `낱말의 철자가 달라요. ${m[1]} 로 고쳐 주세요.`],
  [/^SyntaxError: invalid (decimal|hexadecimal|octal|binary) literal/, "숫자 바로 뒤에 글자가 붙었어요. 이름은 숫자로 시작할 수 없으니 글자부터 써 주세요."],
  [/^SyntaxError: leading zeros/, "숫자는 0으로 시작할 수 없어요. 앞의 0을 지워 주세요."],
  [/^SyntaxError: cannot assign to/, "= 의 왼쪽에는 변수 이름만 올 수 있어요. 이름 = 값 순서로 써 주세요."],
  [/^SyntaxError: '(return|yield)' outside function/, (m) => `${m[1]} 은 함수 안에서만 써요. def 아래로 들여쓰기했는지 봐 주세요.`],
  [/^SyntaxError: ('break' outside loop|'continue' not properly in loop)/, "break와 continue는 반복문 안에서만 써요. for나 while 아래로 들여쓰기해 주세요."],
  [/^SyntaxError: expected 'except' or 'finally' block/, "try 다음에는 except가 꼭 있어야 해요. except: 줄을 넣어 주세요."],
  [/^SyntaxError: f-string/, "f 글자 안의 중괄호 { } 가 맞지 않아요. { 로 열고 } 로 닫았는지, 안에 변수 이름이 있는지 봐 주세요."],
  [/^SyntaxError: positional argument follows keyword argument/, "이름=값 뒤에는 이름 없는 값을 쓸 수 없어요. 이름 없는 값을 앞으로 옮겨 주세요."],
  [/^SyntaxError/, "문법에 맞지 않는 곳이 있어요. 괄호, 따옴표, 콜론( : ), 철자를 차례로 살펴봐 주세요."],
  // indentation
  [/^IndentationError: expected an indented block after (?:'(\w+)' statement|(\w+) definition)/, (m) => `${m[1] ?? (m[2] === "function" ? "def" : m[2])} 줄의 바로 아래 줄은 들여써야 해요. 맨 앞에 스페이스 4칸을 넣어 주세요.`],
  [/^IndentationError: expected an indented block/, "이 줄은 들여써야 해요. 맨 앞에 스페이스 4칸을 넣어 주세요."],
  [/^IndentationError: unexpected indent/, "줄 앞에 빈칸이 더 들어갔어요. 윗줄과 시작하는 자리를 맞춰 주세요."],
  [/^IndentationError: unindent does not match/, "들여쓰기 칸 수가 윗줄들과 달라요. 스페이스 4칸씩 맞춰 주세요."],
  [/^(TabError|IndentationError)/, "들여쓰기가 섞여 있어요. 줄 앞을 모두 스페이스 4칸으로 맞춰 주세요."],
  // names
  [/^NameError: name '_{2,}' is not defined/, "빈칸 ___ 이 남아 있어요. 지우고 알맞은 코드를 채워 주세요."],
  [/^NameError: name '(.+?)' is not defined\. Did you mean: '(.+?)'/, (m) => `${m[1]} 라는 이름을 몰라요. 혹시 ${m[2]} 아닌가요? 글자라면 "${m[1]}" 처럼 따옴표로 감싸 주세요.`],
  [/^NameError: name '(.+?)' is not defined\. (?:Or did|Did) you forget to import/, (m) => `${m[1]} 도구를 아직 불러오지 않았어요. 맨 위에 import ${m[1]} 줄을 넣어 주세요.`],
  [/^NameError: name '(.+?)' is not defined/, (m) => `${m[1]} 라는 이름을 몰라요. 글자라면 "${m[1]}" 처럼 따옴표로 감싸고, 변수라면 먼저 값을 넣어 주세요.`],
  [/^UnboundLocalError: .*variable '(.+?)'/, (m) => `함수 안에서 ${m[1]} 에 값을 넣기 전에 썼어요. 먼저 ${m[1]} = 값 을 써 주세요.`],
  // types
  [/^TypeError: can only concatenate str \(not "(\w+)"\)/, (m) => `글자와 ${ko(m[1])}는 + 로 이을 수 없어요. ${m[1] === "int" || m[1] === "float" ? "숫자를" : "값을"} str( ) 로 감싸 글자로 바꿔 주세요.`],
  [/^TypeError: can only concatenate list/, "리스트에는 리스트만 + 로 이을 수 있어요. 값 하나를 넣을 때는 .append(값) 을 써 주세요."],
  [/^TypeError: unsupported operand type\(s\) for (\S+): '(\w+)' and '(\w+)'/, (m) =>
    [m[2], m[3]].includes("NoneType")
      ? "계산할 값이 비어 있어요(None). 함수에 return이 있는지, 변수에 값이 들어갔는지 봐 주세요."
      : [m[2], m[3]].includes("str")
        ? "글자와 숫자는 함께 계산할 수 없어요. 글자를 int( ) 로 감싸 숫자로 바꿔 주세요."
        : `${ko(m[2])}와 ${ko(m[3])}는 ${m[1].replace(/:$/, "")} 로 계산할 수 없어요. 두 값의 종류를 맞춰 주세요.`],
  [/^TypeError: '\S+' not supported between instances of/, "종류가 다른 값은 크기를 비교할 수 없어요. 글자라면 int( ) 로 숫자로 바꾼 다음 비교해 주세요."],
  [/^TypeError: '(\w+)' object cannot be interpreted as an integer/, (m) => `여기에는 정수가 들어가야 하는데 ${ko(m[1])}가 들어갔어요. int( ) 로 감싸 주세요.`],
  [/^TypeError: '(\w+)' object is not callable/, (m) => (m[1] === "str" ? "글자 뒤에 괄호가 붙었어요. 쉼표나 + 가 빠졌는지, print 같은 함수 이름을 변수로 쓰지 않았는지 봐 주세요." : `${ko(m[1])} 뒤에 괄호가 붙었어요. 곱하기라면 * 를 넣고, 함수 이름을 변수로 쓰지 않았는지 봐 주세요.`)],
  [/^TypeError: '(\w+)' object is not iterable/, (m) => (m[1] === "int" ? "숫자 하나로는 반복할 수 없어요. range(숫자) 로 감싸 주세요." : `${ko(m[1])}는 하나씩 꺼낼 수 없어요. 리스트나 글자를 넣어 주세요.`)],
  [/^TypeError: '(\w+)' object is not subscriptable/, (m) => `${ko(m[1])}에는 [ ] 를 붙일 수 없어요. [ ] 앞의 변수가 리스트나 딕셔너리인지 봐 주세요.`],
  [/^TypeError: '(\w+)' object does not support item assignment/, (m) => `${ko(m[1])}는 한 칸만 바꿀 수 없어요. 새 값을 만들어 변수에 다시 넣어 주세요.`],
  [/^TypeError: (?:list|string|tuple) indices must be integers/, "[ ] 안에는 몇 번째인지 정수로 써야 해요. 0부터 세는 숫자를 넣어 주세요."],
  [/^TypeError: (.+?)\(\) missing \d+ required/, (m) => `${m[1]}( ) 괄호 안에 넣을 값이 모자라요. def 줄에 적은 만큼 값을 넣어 주세요.`],
  [/^TypeError: (.+?)\(\) takes .* given/, (m) => `${m[1]}( ) 괄호 안에 넣은 값의 개수가 달라요. 함수가 받는 개수만큼만 넣어 주세요.`],
  [/^TypeError/, "괄호 안에 넣은 값의 종류나 개수가 맞지 않아요. 글자인지 숫자인지, 빠진 값은 없는지 살펴봐 주세요."],
  // values
  [/^ValueError: invalid literal for int\(\)/, "숫자가 아닌 글자는 int( ) 로 바꿀 수 없어요. 괄호 안에 숫자로 된 글자를 넣어 주세요."],
  [/^ValueError: could not convert string to float/, "숫자가 아닌 글자는 float( ) 로 바꿀 수 없어요. 괄호 안에 숫자로 된 글자를 넣어 주세요."],
  [/^ValueError: (not enough|too many) values to unpack/, "= 왼쪽의 변수 개수와 오른쪽의 값 개수가 달라요. 개수를 똑같이 맞춰 주세요."],
  [/^ValueError: .*not in list/, "리스트에 없는 값을 찾거나 지우려고 했어요. 리스트에 그 값이 있는지 봐 주세요."],
  [/^ZeroDivisionError/, "0으로는 나눌 수 없어요. 나누는 수가 0이 되지 않게 바꿔 주세요."],
  [/^IndexError/, "리스트에 없는 칸을 꺼냈어요. 칸 번호는 0부터 시작해 (개수 - 1)까지예요."],
  [/^KeyError: (.+)/, (m) => `딕셔너리에 ${m[1]} 라는 열쇠가 없어요. 철자를 확인하거나 먼저 넣어 주세요.`],
  [/^AttributeError: .*Did you mean: '(.+?)'/, (m) => `점( . ) 뒤의 이름이 달라요. ${m[1]} 로 고쳐 주세요.`],
  [/^AttributeError: '(\w+)' object has no attribute '(.+?)'/, (m) => `${ko(m[1])}에는 .${m[2]} 기능이 없어요. 점( . ) 뒤의 철자와 앞의 변수를 살펴봐 주세요.`],
  [/^AttributeError: module '(.+?)' has no attribute '(.+?)'/, (m) => `${m[1]} 안에 ${m[2]} 가 없어요. 점( . ) 뒤의 철자를 살펴봐 주세요.`],
  [/^(ModuleNotFoundError|ImportError)/, "불러올 수 없는 이름이에요. import 뒤의 철자를 살펴봐 주세요."],
  [/^RecursionError/, "함수가 자기 자신을 끝없이 불러요. 멈추는 조건(if)을 넣어 주세요."],
  [/^\w*(Error|Exception)\b/, "이 줄에서 멈췄어요. 예제 코드와 한 글자씩 견줘 보세요."],
];

/** `error` is a traceback from lib/pyodide or a "3번째 줄: NameError: ..." line from lib/fieldRunner. Null: not a Python error. */
export function explainPython(error: string): PyHint | null {
  const numbered = error.match(/^(\d+)번째 줄: /);
  const lines = (numbered ? error.slice(numbered[0].length) : error).trim().split("\n");
  const message = lines.findLast((l) => /^\w*(Error|Exception)\b/.test(l));
  if (!message) return null;
  // the last frame in the student's code is where it stopped
  const at = numbered?.[1] ?? [...error.matchAll(/"<학생 코드>", line (\d+)/g)].at(-1)?.[1];
  for (const [pattern, text] of RULES) {
    const m = message.match(pattern);
    if (m) return { line: at ? Number(at) : null, text: typeof text === "string" ? text : text(m) };
  }
  return null;
}
