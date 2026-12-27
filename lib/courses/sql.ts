import type { Course } from "./types";

/** Runs on the small zoo database in lib/zooDb.ts. An expected output is the rows of the last SELECT, values joined by " | ". */
export const sql: Course = {
  id: "sql",
  title: "동물원 SQL",
  emoji: "🗃️",
  description: "동물원 자료에 물어보며 배우는 SQL 6강 (고르기, 조건, 줄 세우기, 묶어 세기, 표 잇기, 고치기). 처음이어도 괜찮아요",
  lessons: [
    {
      id: "sq-1",
      title: "1강. 표에서 골라 보기: SELECT",
      body: [
        "데이터베이스는 자료를 표로 모아 두는 곳이에요. 온라인 상점의 상품, 게임의 점수, 도서관의 책 목록이 모두 이런 표에 들어 있어요.",
        "표의 가로 한 줄을 행, 세로 한 칸을 열이라고 해요. 동물 표(animals)에서 한 행은 동물 한 마리이고, 열은 이름(name), 종류(kind), 나이(age), 몸무게(weight)예요.",
        "SQL은 표에 물어보는 말이에요. SELECT name FROM animals; 는 '동물 표에서 이름을 보여 줘'라는 뜻이에요.",
        "SELECT 뒤에는 보고 싶은 열을 쉼표로 이어 쓰고, 모든 열을 보고 싶으면 별표(*)를 써요. FROM 뒤에는 표 이름을 써요.",
        "SELECT, FROM 같은 말은 소문자로 써도 되지만, 눈에 잘 띄게 대문자로 쓰는 사람이 많아요. 문장 끝에는 세미콜론(;)을 붙여요.",
      ],
      keyPoints: ["행 = 가로 한 줄, 열 = 세로 한 칸", "SELECT 열 FROM 표;", "* → 모든 열", "AS → 결과에서 열 이름 바꾸기"],
      code: `SELECT * FROM animals;

SELECT name, kind FROM animals;

SELECT name AS 이름, age AS 나이 FROM animals;`,
      practice: { task: "사육사 표(keepers)에서 이름(name)만 보여 주세요.", starter: "SELECT  FROM keepers;", expectedOutput: "민서\n지호\n하은\n도윤\n서아" },
      quiz: [
        { q: "표의 가로 한 줄을 무엇이라고 할까요?", choices: ["행", "열", "키"], answer: 0 },
        { q: "모든 열을 보여 달라는 기호는?", choices: ["*", "#", "?"], answer: 0 },
        { q: "FROM 뒤에 오는 것은?", choices: ["표 이름", "열 이름", "숫자"], answer: 0 },
        { q: "이름과 나이를 함께 보려면?", choices: ["SELECT name, age FROM animals;", "SELECT name + age FROM animals;", "SELECT name FROM age;"], answer: 0 },
        { q: "SQL 문장 끝에 붙이는 것은?", choices: ["세미콜론 ;", "콜론 :", "마침표 ."], answer: 0 },
      ],
    },
    {
      id: "sq-2",
      title: "2강. 조건에 맞는 것만: WHERE",
      body: [
        "WHERE는 조건에 맞는 행만 남겨요. SELECT name FROM animals WHERE age >= 5; 는 다섯 살이 넘었거나 다섯 살인 동물만 보여 줘요.",
        "같다는 = 를 한 번만 써요. 파이썬의 == 와 달라요. 다르다는 <> 나 != 를 써요.",
        "글자는 작은따옴표로 감싸요. WHERE kind = '판다' 처럼요. 숫자에는 따옴표를 쓰지 않아요.",
        "조건이 여러 개면 AND(둘 다)와 OR(둘 중 하나라도)로 이어요. LIKE '하%' 는 '하'로 시작하는 글자를 찾아요. %는 아무 글자나 몇 개든 된다는 뜻이에요.",
        "값이 비어 있는 칸은 NULL이에요. 비어 있는지는 = NULL이 아니라 IS NULL로 물어봐야 해요.",
      ],
      keyPoints: ["WHERE 조건 → 맞는 행만", "같다는 = 한 번, 글자는 '작은따옴표'", "AND = 둘 다, OR = 하나라도", "빈칸은 IS NULL"],
      code: `SELECT name, age FROM animals WHERE age >= 5;

SELECT name, weight FROM animals
WHERE kind = '펭귄' AND weight > 13;

SELECT name FROM animals WHERE name LIKE '하%';

SELECT name, kind FROM animals WHERE keeper_id IS NULL;`,
      practice: { task: "몸무게(weight)가 200보다 무거운 동물의 이름(name)을 보여 주세요.", starter: "SELECT name FROM animals\nWHERE ;", expectedOutput: "키키\n토토" },
      quiz: [
        { q: "조건에 맞는 행만 고르는 말은?", choices: ["WHERE", "FROM", "SELECT"], answer: 0 },
        { q: "종류가 사자인 동물을 찾는 조건은?", choices: ["kind = '사자'", "kind == 사자", "kind IS LION"], answer: 0 },
        { q: "두 조건을 모두 만족해야 할 때 쓰는 말은?", choices: ["AND", "OR", "NOT"], answer: 0 },
        { q: "값이 비어 있는지 묻는 바른 방법은?", choices: ["IS NULL", "= NULL", "= ''"], answer: 0 },
        { q: "LIKE '토%' 로 찾을 수 있는 이름은?", choices: ["토토", "도토리", "비토"], answer: 0 },
      ],
    },
    {
      id: "sq-3",
      title: "3강. 줄 세우기: ORDER BY와 LIMIT",
      body: [
        "ORDER BY는 결과를 줄 세워요. ORDER BY age 는 나이가 적은 것부터, 뒤에 DESC를 붙이면 많은 것부터예요.",
        "ORDER BY를 쓰지 않으면 어떤 순서로 나올지 정해져 있지 않아요. 순서가 중요하면 꼭 써 주세요.",
        "LIMIT 3 은 위에서 세 줄만 보여 줘요. 줄 세우기와 함께 쓰면 '가장 무거운 동물 셋'처럼 순위를 만들 수 있어요.",
        "값이 같을 때 다음 기준을 쉼표로 이어 쓸 수 있어요. ORDER BY age DESC, name 은 나이가 많은 순서, 나이가 같으면 이름 순서예요.",
        "쓰는 차례도 정해져 있어요. SELECT, FROM, WHERE, ORDER BY, LIMIT 순서예요.",
      ],
      keyPoints: ["ORDER BY 열 → 작은 것부터", "DESC → 큰 것부터", "LIMIT n → 위에서 n줄", "SELECT → FROM → WHERE → ORDER BY → LIMIT"],
      code: `SELECT name, age FROM animals ORDER BY age;

SELECT name, weight FROM animals
ORDER BY weight DESC
LIMIT 3;

SELECT name, kind, age FROM animals
ORDER BY kind, age DESC;`,
      practice: { task: "나이가 가장 많은 동물 두 마리의 이름(name)과 나이(age)를 많은 순서로 보여 주세요.", starter: "SELECT name, age FROM animals\n;", expectedOutput: "키키 | 9\n레오 | 7" },
      quiz: [
        { q: "결과를 줄 세우는 말은?", choices: ["ORDER BY", "GROUP BY", "WHERE"], answer: 0 },
        { q: "큰 것부터 보려면 뒤에 붙이는 말은?", choices: ["DESC", "ASC", "BIG"], answer: 0 },
        { q: "위에서 다섯 줄만 보려면?", choices: ["LIMIT 5", "TOP = 5", "ONLY 5"], answer: 0 },
        { q: "가장 가벼운 동물 한 마리를 찾는 끝부분은?", choices: ["ORDER BY weight LIMIT 1", "ORDER BY weight DESC LIMIT 1", "LIMIT weight"], answer: 0 },
        { q: "쓰는 순서로 맞는 것은?", choices: ["WHERE 다음에 ORDER BY", "ORDER BY 다음에 WHERE", "LIMIT 다음에 FROM"], answer: 0 },
      ],
    },
    {
      id: "sq-4",
      title: "4강. 묶어서 세기: COUNT와 GROUP BY",
      body: [
        "SQL은 계산도 해요. COUNT(*)는 몇 줄인지, SUM은 합, AVG는 평균, MAX와 MIN은 가장 큰 값과 작은 값이에요.",
        "SELECT COUNT(*) FROM animals; 는 동물이 모두 몇 마리인지 한 줄로 알려 줘요.",
        "GROUP BY kind를 붙이면 종류가 같은 행끼리 묶어서 따로 계산해요. 종류마다 몇 마리인지 한 번에 볼 수 있어요.",
        "묶은 다음에 조건을 걸 때는 WHERE 대신 HAVING을 써요. HAVING COUNT(*) >= 3 은 세 마리가 넘거나 세 마리인 묶음만 남겨요.",
        "먹이 표(feedings)에는 누가 무엇을 몇 kg 먹었는지 들어 있어요. SUM(kg)으로 먹이 종류마다 모두 얼마나 썼는지 알 수 있어요.",
      ],
      keyPoints: ["COUNT · SUM · AVG · MAX · MIN", "GROUP BY → 같은 값끼리 묶기", "묶은 뒤의 조건은 HAVING", "ROUND(값, 1) → 소수 한 자리까지"],
      code: `SELECT COUNT(*) AS 마리 FROM animals;

SELECT kind, COUNT(*) AS 마리, ROUND(AVG(weight), 1) AS 평균무게
FROM animals
GROUP BY kind
ORDER BY 마리 DESC, kind;

SELECT food, SUM(kg) AS 합계 FROM feedings
GROUP BY food
HAVING SUM(kg) >= 10
ORDER BY 합계 DESC;`,
      practice: { task: "종류(kind)마다 가장 많은 나이(MAX(age))를 보여 주세요. 종류의 가나다 순서로 줄 세워요.", starter: "SELECT kind, MAX(age) FROM animals\n\nORDER BY kind;", expectedOutput: "기린 | 9\n사자 | 7\n앵무새 | 1\n판다 | 5\n펭귄 | 6" },
      quiz: [
        { q: "행의 개수를 세는 것은?", choices: ["COUNT(*)", "SUM(*)", "MAX(*)"], answer: 0 },
        { q: "평균을 구하는 것은?", choices: ["AVG", "SUM", "MIN"], answer: 0 },
        { q: "같은 종류끼리 묶는 말은?", choices: ["GROUP BY kind", "ORDER BY kind", "WHERE kind"], answer: 0 },
        { q: "묶은 다음에 조건을 거는 말은?", choices: ["HAVING", "WHERE", "LIMIT"], answer: 0 },
        { q: "SUM(kg)이 알려 주는 것은?", choices: ["kg을 모두 더한 값", "kg의 평균", "행의 개수"], answer: 0 },
      ],
    },
    {
      id: "sq-5",
      title: "5강. 표와 표 잇기: JOIN",
      body: [
        "동물 표에는 사육사 이름 대신 번호(keeper_id)만 있어요. 이름은 사육사 표에 한 번만 적어 두면 돼요. 사육사 이름이 바뀌어도 한 곳만 고치면 되니까요.",
        "두 표를 번호로 이어 한 번에 보는 것이 JOIN이에요. animals JOIN keepers ON animals.keeper_id = keepers.id 는 번호가 같은 행끼리 붙여 줘요.",
        "두 표에 같은 이름의 열이 있으면 animals.name, keepers.name처럼 표 이름을 앞에 붙여요. animals AS a처럼 짧은 별명을 지으면 a.name이라고 쓸 수 있어요.",
        "그냥 JOIN은 짝이 있는 행만 보여 줘요. 사육사가 정해지지 않은 하늘이는 빠져요. LEFT JOIN을 쓰면 왼쪽 표의 행을 모두 남기고, 짝이 없는 칸은 비워 둬요.",
        "JOIN한 결과에도 WHERE, GROUP BY, ORDER BY를 그대로 쓸 수 있어요.",
      ],
      keyPoints: ["JOIN 표 ON 번호 = 번호", "a.name → 어느 표의 열인지", "JOIN: 짝이 있는 행만", "LEFT JOIN: 왼쪽 표는 모두"],
      code: `SELECT a.name AS 동물, k.name AS 사육사
FROM animals AS a
JOIN keepers AS k ON a.keeper_id = k.id;

SELECT a.name AS 동물, k.name AS 사육사
FROM animals AS a
LEFT JOIN keepers AS k ON a.keeper_id = k.id
WHERE k.id IS NULL;

SELECT a.name, SUM(f.kg) AS 먹은양
FROM animals AS a
JOIN feedings AS f ON f.animal_id = a.id
GROUP BY a.id
ORDER BY 먹은양 DESC;`,
      practice: {
        task: "사육사 '도윤'이 돌보는 동물의 이름을 가나다 순서로 보여 주세요.",
        starter: "SELECT a.name\nFROM animals AS a\nJOIN keepers AS k ON \nWHERE k.name = '도윤'\nORDER BY a.name;",
        expectedOutput: "단추\n뚜뚜\n펭이",
      },
      quiz: [
        { q: "두 표를 이어 보는 말은?", choices: ["JOIN", "GROUP", "LIKE"], answer: 0 },
        { q: "어떤 열끼리 짝을 지을지 적는 곳은?", choices: ["ON 뒤", "SELECT 뒤", "LIMIT 뒤"], answer: 0 },
        { q: "짝이 없는 왼쪽 행도 남기려면?", choices: ["LEFT JOIN", "JOIN", "ORDER BY"], answer: 0 },
        { q: "a.name에서 a는 무엇일까요?", choices: ["표의 별명", "글자 a", "첫 번째 행"], answer: 0 },
        { q: "동물 표에 사육사 이름 대신 번호를 두면 좋은 점은?", choices: ["이름을 한 곳만 고치면 돼요", "표가 예뻐져요", "번호가 더 외우기 쉬워요"], answer: 0 },
      ],
    },
    {
      id: "sq-6",
      title: "6강. 더하고 고치고 지우기",
      body: [
        "지금까지는 보기만 했어요. 이번에는 자료를 바꿔 봐요. INSERT는 새 행 더하기, UPDATE는 고치기, DELETE는 지우기예요.",
        "INSERT INTO keepers (id, name, area) VALUES (6, '나은', '숲'); 처럼 어떤 열에 어떤 값을 넣을지 차례를 맞춰 써요.",
        "UPDATE animals SET age = 6 WHERE name = '콩이'; 에서 WHERE를 빠뜨리면 모든 동물의 나이가 6이 돼요! DELETE도 마찬가지로 WHERE가 없으면 모두 지워져요.",
        "그래서 고치거나 지우기 전에 같은 WHERE로 SELECT를 먼저 해 보면 안전해요. 어떤 행이 바뀔지 미리 볼 수 있으니까요.",
        "여기서는 마음껏 바꿔도 괜찮아요. 실행할 때마다 처음 동물원으로 돌아가요. CREATE TABLE로 나만의 표도 만들어 보세요.",
      ],
      keyPoints: ["INSERT INTO 표 (열) VALUES (값)", "UPDATE 표 SET 열 = 값 WHERE 조건", "DELETE FROM 표 WHERE 조건", "WHERE를 빠뜨리면 전부 바뀌어요!"],
      code: `INSERT INTO animals (id, name, kind, age, weight, keeper_id)
VALUES (11, '마루', '판다', 1, 20, 1);

UPDATE animals SET keeper_id = 5 WHERE name = '하늘';

DELETE FROM animals WHERE name = '레오';

SELECT name, kind, keeper_id FROM animals;

CREATE TABLE toys (name TEXT, price INTEGER);
INSERT INTO toys VALUES ('공', 3000), ('그네', 9000);
SELECT * FROM toys;`,
      practice: {
        task: "콩이의 나이(age)를 6으로 고치세요. 마지막 줄이 콩이의 나이를 보여 줘요.",
        starter: "-- 여기에 UPDATE 문장을 쓰세요\n\n\nSELECT name, age FROM animals WHERE kind = '판다' ORDER BY id;",
        expectedOutput: "콩이 | 6\n보리 | 2",
      },
      quiz: [
        { q: "새 행을 더하는 말은?", choices: ["INSERT INTO", "UPDATE", "ADD ROW"], answer: 0 },
        { q: "이미 있는 값을 고치는 말은?", choices: ["UPDATE", "SELECT", "CREATE"], answer: 0 },
        { q: "DELETE FROM animals; 를 실행하면?", choices: ["모든 행이 지워져요", "마지막 행만 지워져요", "아무 일도 없어요"], answer: 0 },
        { q: "지우기 전에 해 보면 안전한 것은?", choices: ["같은 조건으로 SELECT", "표 이름 바꾸기", "컴퓨터 끄기"], answer: 0 },
        { q: "새 표를 만드는 말은?", choices: ["CREATE TABLE", "NEW TABLE", "INSERT TABLE"], answer: 0 },
      ],
    },
  ],
  finalExam: [
    { q: "SQL은 무엇을 할 때 쓰는 말일까요?", choices: ["표에 있는 자료를 묻고 고칠 때", "그림을 그릴 때", "소리를 녹음할 때"], answer: 0 },
    { q: "표의 세로 한 칸(이름, 나이 등)을 무엇이라고 할까요?", choices: ["열", "행", "조건"], answer: 0 },
    { q: "animals 표의 모든 것을 보여 주는 문장은?", choices: ["SELECT * FROM animals;", "SHOW animals *;", "SELECT animals;"], answer: 0 },
    { q: "결과에서 열 이름을 바꿔 보여 주는 말은?", choices: ["AS", "IS", "TO"], answer: 0 },
    { q: "나이가 3보다 적은 동물을 고르는 조건은?", choices: ["WHERE age < 3", "WHERE age > 3", "ORDER BY age 3"], answer: 0 },
    { q: "SQL에서 '같다'를 뜻하는 기호는?", choices: ["=", "==", ":="], answer: 0 },
    { q: "글자 값을 감싸는 것은?", choices: ["작은따옴표 ' '", "괄호 ( )", "별표 * *"], answer: 0 },
    { q: "판다이거나 사자인 동물을 찾는 조건은?", choices: ["kind = '판다' OR kind = '사자'", "kind = '판다' AND kind = '사자'", "kind = '판다' '사자'"], answer: 0 },
    { q: "한 동물의 kind가 '판다'이면서 '사자'인 행은 몇 개일까요?", choices: ["0개", "2개", "모든 행"], answer: 0, explain: "한 칸에는 값이 하나라서 둘 다일 수 없어요." },
    { q: "LIKE '%이' 로 찾을 수 있는 이름은?", choices: ["콩이", "이콩", "보리"], answer: 0 },
    { q: "비어 있는 값을 부르는 이름은?", choices: ["NULL", "ZERO", "VOID"], answer: 0 },
    { q: "ORDER BY age DESC 의 첫 줄은?", choices: ["나이가 가장 많은 동물", "나이가 가장 적은 동물", "이름이 가장 긴 동물"], answer: 0 },
    { q: "LIMIT 1 은 무슨 뜻일까요?", choices: ["한 줄만 보여 줘요", "한 열만 보여 줘요", "1보다 큰 값만 보여 줘요"], answer: 0 },
    { q: "WHERE와 ORDER BY를 함께 쓸 때 먼저 쓰는 것은?", choices: ["WHERE", "ORDER BY", "아무거나"], answer: 0 },
    { q: "가장 큰 값을 구하는 것은?", choices: ["MAX", "MIN", "AVG"], answer: 0 },
    { q: "GROUP BY kind 와 COUNT(*)를 함께 쓰면?", choices: ["종류마다 몇 마리인지", "가장 큰 종류", "종류의 글자 수"], answer: 0 },
    { q: "세 마리가 넘는 종류만 남기는 끝부분은?", choices: ["HAVING COUNT(*) > 3", "WHERE COUNT(*) > 3", "LIMIT COUNT(*) > 3"], answer: 0 },
    { q: "JOIN ... ON a.keeper_id = k.id 는?", choices: ["번호가 같은 행끼리 이어요", "번호를 더해요", "표를 지워요"], answer: 0 },
    { q: "짝이 없는 동물도 보려면?", choices: ["animals LEFT JOIN keepers", "animals JOIN keepers", "keepers만 SELECT"], answer: 0 },
    { q: "INSERT INTO toys VALUES ('공', 3000); 은?", choices: ["toys 표에 행 하나를 더해요", "toys 표를 만들어요", "공을 찾아요"], answer: 0 },
    { q: "UPDATE animals SET age = 1; 처럼 WHERE가 없으면?", choices: ["모든 동물의 나이가 1이 돼요", "첫 동물만 바뀌어요", "오류가 나요"], answer: 0 },
    { q: "이름이 '보리'인 행만 지우는 문장은?", choices: ["DELETE FROM animals WHERE name = '보리';", "DELETE '보리';", "DROP animals '보리';"], answer: 0 },
    { q: "CREATE TABLE toys (name TEXT, price INTEGER); 에서 price에 넣을 값은?", choices: ["정수", "그림", "글자만"], answer: 0 },
    { q: "가장 무거운 동물의 이름을 찾는 문장은?", choices: ["SELECT name FROM animals ORDER BY weight DESC LIMIT 1;", "SELECT MAX FROM animals;", "SELECT name WHERE weight;"], answer: 0 },
  ],
};
