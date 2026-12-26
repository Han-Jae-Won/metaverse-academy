/** The Python side of the train: `train` writes down what it is told, and mistakes come back in plain Korean. */
export const TRAIN_DRIVER = `
import io, json, contextlib


class Train:
    def __init__(self):
        object.__setattr__(self, "_log", [])
    def _add(self, *c):
        if len(self._log) >= 50:
            raise RuntimeError("명령이 너무 많아요. 반복 횟수를 줄여 보세요.")
        self._log.append(list(c))
    def go(self):
        self._add("go")
    def stop(self):
        self._add("stop")
    def horn(self):
        self._add("horn")
    def speed(self, n):
        if isinstance(n, bool) or not isinstance(n, int) or not 1 <= n <= 5:
            raise ValueError("속도는 1부터 5까지의 숫자로 넣어 주세요.")
        self._add("speed", n)
    def __setattr__(self, name, value):
        raise ValueError(f"= 대신 괄호를 써요. 예: train.{name}(3)" if name == "speed" else f"= 대신 괄호를 써요. 예: train.{name}()")
    def __getattr__(self, name):
        raise ValueError(f"기차는 {name} 명령을 몰라요. go, stop, speed, horn 중에서 써 보세요.")
    def __repr__(self):
        return "<기차>"

def __explain(e, src):
    import re
    if isinstance(e, SyntaxError):
        if src.count("(") != src.count(")"):
            return "괄호 ( )의 짝이 맞는지 확인해 보세요."
        if re.match(r"\\s*(if|for|while)\\b", src) and ":" not in src:
            return "if나 for 줄에는 쌍점(:)이 필요해요."
        if re.match(r"\\s*if\\b[^=]*[^=!<>]=[^=]", src):
            return "같은지 볼 때는 =를 두 번(==) 써요."
        return "글자나 기호가 빠졌는지 살펴보세요. 점, 괄호, 따옴표를 확인해요."
    if isinstance(e, NameError):
        return f"{e.name}이라는 이름을 몰라요. 기차 이름은 train이고, 글자는 따옴표로 감싸요."
    if isinstance(e, TypeError) and "speed()" in str(e):
        return "speed는 괄호 안에 숫자 하나가 필요해요. 예: train.speed(3)"
    if isinstance(e, TypeError) and "positional argument" in str(e):
        return "이 명령은 괄호 안을 비워 두세요. 예: train.go()"
    if isinstance(e, (ValueError, RuntimeError)):
        return str(e)
    return f"{type(e).__name__}: {e}"

def __drive(src):
    src = json.loads(src)
    res = {}
    for signal in ("red", "green"):
        train, buf, err = Train(), io.StringIO(), None
        try:
            with contextlib.redirect_stdout(buf):
                exec(compile(src.strip(), "<기차 명령>", "exec"), {"train": train, "signal": signal})
            if not train._log and __import__("re").search(r"train\\.(go|stop|horn|speed)\\s*($|[^\\s(])", src.strip()):
                err = "명령 뒤에 괄호 ()를 붙여야 기차가 움직여요."
        except BaseException as e:
            err = __explain(e, src)
        res[signal] = {"commands": train._log, "error": err, "output": buf.getvalue()[:300]}
    print(json.dumps(res))
`;
