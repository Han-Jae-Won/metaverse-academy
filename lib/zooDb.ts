/**
 * The zoo that the SQL course asks about, and the Python that runs a learner's SQL on it (Python's own sqlite3).
 * No imports, so scripts/sql.test.mjs can run it. Every run starts from this zoo again, so nothing can be broken.
 */
export const ZOO_SQL = `
CREATE TABLE keepers (id INTEGER PRIMARY KEY, name TEXT, area TEXT);
INSERT INTO keepers VALUES (1,'민서','숲'),(2,'지호','초원'),(3,'하은','초원'),(4,'도윤','얼음 나라'),(5,'서아','새장');
CREATE TABLE animals (id INTEGER PRIMARY KEY, name TEXT, kind TEXT, age INTEGER, weight INTEGER, keeper_id INTEGER);
INSERT INTO animals VALUES
 (1,'콩이','판다',5,98,1),(2,'보리','판다',2,45,1),(3,'레오','사자',7,190,2),(4,'나라','사자',4,130,2),(5,'키키','기린',9,800,3),
 (6,'토토','기린',3,450,3),(7,'펭이','펭귄',2,12,4),(8,'뚜뚜','펭귄',6,15,4),(9,'단추','펭귄',4,14,4),(10,'하늘','앵무새',1,1,NULL);
CREATE TABLE feedings (id INTEGER PRIMARY KEY, animal_id INTEGER, food TEXT, kg INTEGER);
INSERT INTO feedings VALUES (1,1,'대나무',12),(2,2,'대나무',6),(3,3,'고기',7),(4,4,'고기',5),(5,5,'나뭇잎',30),(6,6,'나뭇잎',18),(7,7,'생선',1),(8,8,'생선',2),(9,9,'생선',1),(10,1,'사과',2),(11,5,'사과',3);
`;

/** For the "표 보기" list above the editor. */
export const ZOO_TABLES: { name: string; ko: string; columns: [string, string][] }[] = [
  { name: "animals", ko: "동물", columns: [["id", "번호"], ["name", "이름"], ["kind", "종류"], ["age", "나이"], ["weight", "몸무게(kg)"], ["keeper_id", "사육사 번호"]] },
  { name: "keepers", ko: "사육사", columns: [["id", "번호"], ["name", "이름"], ["area", "맡은 곳"]] },
  { name: "feedings", ko: "먹이", columns: [["id", "번호"], ["animal_id", "동물 번호"], ["food", "먹이"], ["kg", "준 양(kg)"]] },
];

export type SqlTable = { columns: string[]; rows: (string | number | null)[][]; more: boolean };
/** Rows changed by INSERT, UPDATE or DELETE. */
export type SqlStep = SqlTable | { changed: number };
export type SqlRun = { steps: SqlStep[]; error: string | null };

export const SQL_DRIVER = `
import json, sqlite3

def __sql(setup, src):
    db = sqlite3.connect(":memory:", isolation_level=None)
    db.executescript(json.loads(setup))
    ticks = [0]
    def tick():
        ticks[0] += 1
        return ticks[0] > 2000
    db.set_progress_handler(tick, 1000)
    steps, err, part = [], None, ""
    def run(q):
        cur = db.execute(q)
        if cur.description:
            rows = cur.fetchmany(101)
            steps.append({"columns": [d[0] for d in cur.description], "more": len(rows) > 100,
                          "rows": [[v if v is None or isinstance(v, (int, float)) else str(v)[:200] for v in r] for r in rows[:100]]})
        elif cur.rowcount >= 0:
            steps.append({"changed": cur.rowcount})
    def blank(q):
        # only spaces, semicolons and comments
        return all(not l.split("--")[0].strip(" ;\\t\\r") for l in q.split("\\n"))
    try:
        for ch in json.loads(src):
            part += ch
            if ch == ";" and sqlite3.complete_statement(part):
                if not blank(part):
                    run(part)
                part = ""
            if len(steps) >= 20:
                break
        if not blank(part):
            run(part)
    except (sqlite3.Error, sqlite3.Warning, ValueError, OverflowError) as e:
        err = str(e)
    print(json.dumps({"steps": steps, "error": err}))
`;

/** What a practice is graded by: the rows of the last table. */
export function lastRows(steps: SqlStep[]): string {
  const t = steps.findLast((s): s is SqlTable => "rows" in s);
  return t ? t.rows.map((r) => r.map((v) => v ?? "NULL").join(" | ")).join("\n") : "";
}

const RULES: [RegExp, string | ((m: RegExpMatchArray) => string)][] = [
  [/^near "(.+?)": syntax error/s, (m) => `"${m[1]}" 바로 앞이나 이 자리가 문법에 맞지 않아요. 빠진 말, 쉼표, 쓰는 순서를 살펴봐 주세요.`],
  [/^incomplete input/, "문장이 중간에 끝났어요. 조건이나 괄호가 빠졌는지 봐 주세요."],
  [/^unrecognized token: "(.*)"?/s, (m) => (/['"]/.test(m[1]) ? "따옴표가 닫히지 않았어요. 글자의 앞뒤에 작은따옴표 ' 를 하나씩 넣어 주세요." : "SQL이 모르는 기호가 있어요. 글자는 작은따옴표 ' 로 감싸 주세요.")],
  [/^no such table: (.+)/, (m) => `${m[1]} 라는 표가 없어요. animals, keepers, feedings 중에서 골라 주세요.`],
  [/^no such column: (.+?)(?: - .*)?$/, (m) => `${m[1]} 라는 열이 없어요. 글자라면 '${m[1].replace(/"/g, "")}' 처럼 작은따옴표로 감싸고, 열 이름이라면 표 보기에서 철자를 확인해 주세요.`],
  [/^ambiguous column name: (.+)/, (m) => `${m[1]} 열이 두 표에 모두 있어요. a.${m[1]} 처럼 어느 표인지 앞에 붙여 주세요.`],
  [/^no such function: (.+)/, (m) => `${m[1]} 라는 계산을 몰라요. COUNT, SUM, AVG, MAX, MIN 의 철자를 확인해 주세요.`],
  [/^misuse of aggregate/, "COUNT나 SUM 같은 계산은 WHERE에 쓸 수 없어요. GROUP BY 뒤에 HAVING으로 써 주세요."],
  [/^no tables specified/, "어느 표에서 볼지 정해 주세요. 끝에 FROM animals 를 넣어 보세요."],
  [/^a GROUP BY clause is required before HAVING/, "HAVING은 GROUP BY 다음에 써요. 먼저 GROUP BY를 넣어 주세요."],
  [/^UNIQUE constraint failed/, "같은 번호(id)가 이미 있어요. 다른 번호를 넣어 주세요."],
  [/^table (\S+) already exists/, (m) => `${m[1]} 표가 이미 있어요. 다른 이름으로 만들어 주세요.`],
  [/^table (\S+) has (\d+) columns but (\d+) values/, (m) => `${m[1]} 표에는 열이 ${m[2]}개인데 값을 ${m[3]}개 넣었어요. 개수를 맞춰 주세요.`],
  [/^\d+ values for \d+ columns/, "열의 개수와 값의 개수가 달라요. 똑같이 맞춰 주세요."],
  [/^interrupted/, "시간이 너무 오래 걸려 멈췄어요. JOIN에 ON 조건이 있는지 봐 주세요."],
];

/** The database's message as one easy Korean line. */
export function explainSql(error: string): string {
  for (const [pattern, text] of RULES) {
    const m = error.match(pattern);
    if (m) return typeof text === "string" ? text : text(m);
  }
  return "문장을 실행하지 못했어요. 예제와 한 글자씩 견줘 보세요.";
}
