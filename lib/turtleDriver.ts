/**
 * The Python side of the drawing studio: a `turtle` module that writes down what the turtle does instead of opening a window.
 * The names and numbers match Python's own turtle, so the same code draws the same picture on a computer.
 * Every message starts in Korean, which is how lib/pyHint.ts knows to show it as it is.
 */
export const TURTLE_DRIVER = `
import sys, io, json, math, types, ast, contextlib, traceback, difflib

NAMES_ = set("""aqua aquamarine azure beige bisque black blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue crimson cyan
darkblue darkcyan darkgray darkgreen darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray
darkturquoise darkviolet deeppink deepskyblue dimgray dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green
greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lawngreen lemonchiffon lightblue lightcoral lightcyan lightgray lightgreen lightpink
lightsalmon lightseagreen lightskyblue lightslategray lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple
mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive
olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple red rosybrown
royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray snow springgreen steelblue tan teal thistle tomato
turquoise violet wheat white whitesmoke yellow yellowgreen""".split())
MOST_ = 4000


class Turtle:
    def __init__(self):
        self._ops, self._bg, self._mode = [], "", 1.0
        self._x = self._y = self._h = 0.0
        self._down, self._shown, self._w = True, True, 1
        self._pc = self._fc = "black"
        self._filling = False

    def _put(self, op):
        if len(self._ops) >= MOST_:
            raise RuntimeError("거북이가 너무 많이 움직였어요. 반복 횟수를 줄여 보세요.")
        self._ops.append(op)

    def _to(self, x, y):
        self._x, self._y = max(-5000, min(5000, x)), max(-5000, min(5000, y))
        self._put([round(self._x, 1), round(self._y, 1)])

    def _turn(self, a):
        self._h += a
        self._put("h%g" % round(self._h, 1))

    def _go(self, d):
        a = math.radians(self._h)
        self._to(self._x + d * math.cos(a), self._y + d * math.sin(a))

    def _one(self, a, name, eg):
        if len(a) != 1:
            raise ValueError(f"괄호 안에 숫자를 하나 넣어 주세요. 예: {name}({eg})")
        return self._num(a[0], name, eg)

    def _num(self, v, name, eg):
        if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v):
            raise ValueError(f"숫자가 들어가야 하는 자리예요. 따옴표 없이 써 주세요. 예: {name}({eg})")
        return v

    def _color(self, a):
        if len(a) == 3:
            a = (a,)
        if len(a) != 1:
            raise ValueError('색 이름을 하나 넣어 주세요. 예: color("red")')
        c = a[0]
        if isinstance(c, str):
            low = c.lower().replace(" ", "")
            if low in NAMES_:
                return low
            if low.startswith("#") and len(low) in (4, 7) and all(x in "0123456789abcdef" for x in low[1:]):
                return low
            near = difflib.get_close_matches(low, sorted(NAMES_), 1)
            raise ValueError(f'모르는 색이에요: "{c}". ' + (f'혹시 "{near[0]}" 아닌가요?' if near else '색은 영어로 써 주세요. 예: "red", "blue", "gold"'))
        if isinstance(c, (tuple, list)) and len(c) == 3 and all(isinstance(v, (int, float)) and 0 <= v <= self._mode for v in c):
            return "#%02x%02x%02x" % tuple(round(255 * v / self._mode) for v in c)
        raise ValueError('색은 "red" 같은 이름이나 "#ff8800" 같은 번호로 써 주세요.')

    def forward(self, *a): self._go(self._one(a, "forward", 100))
    def back(self, *a): self._go(-self._one(a, "back", 100))
    def left(self, *a): self._turn(self._one(a, "left", 90))
    def right(self, *a): self._turn(-self._one(a, "right", 90))
    def goto(self, *a):
        if len(a) == 1 and isinstance(a[0], (tuple, list)):
            a = tuple(a[0])
        if len(a) != 2:
            raise ValueError("가로와 세로 자리 숫자를 두 개 넣어 주세요. 예: goto(50, 100)")
        self._to(self._num(a[0], "goto", "50, 100"), self._num(a[1], "goto", "50, 100"))
    def setx(self, *a): self._to(self._one(a, "setx", 50), self._y)
    def sety(self, *a): self._to(self._x, self._one(a, "sety", 50))
    def setheading(self, *a):
        turn = (self._one(a, "setheading", 90) - self._h) % 360
        self._turn(turn - 360 if turn > 180 else turn)
    def home(self):
        self._to(0, 0)
        self.setheading(0)
    def circle(self, radius=None, extent=None, steps=None):
        radius = self._num(radius, "circle", 50)
        extent = 360 if extent is None else self._num(extent, "circle", "50, 180")
        if steps is None:
            steps = 1 + int(min(11 + abs(radius) / 6.0, 59.0) * abs(extent) / 360)
        steps = max(1, int(self._num(steps, "circle", "50, steps=6")))
        w = extent / steps
        l = 2.0 * radius * math.sin(math.radians(w / 2))
        if radius < 0:
            l, w = -l, -w
        self._h += w / 2
        for _ in range(steps):
            self._go(l)
            self._turn(w)
        self._h -= w / 2
    def dot(self, size=None, *color):
        size = max(self._w + 4, self._w * 2) if size is None else self._num(size, "dot", 20)
        self._put("o%g|%s" % (size, self._color(color) if color else self._pc))
    def stamp(self): self._put("m" + self._pc)
    def write(self, arg="", move=False, align="left", font=("Arial", 8, "normal")):
        size = font[1] if isinstance(font, (tuple, list)) and len(font) > 1 and isinstance(font[1], int) else 8
        self._put("t%d|%s|%s" % (max(4, min(120, size)), align if align in ("left", "center", "right") else "left", str(arg)[:80]))

    def pensize(self, *a):
        if not a:
            return self._w
        self._w = max(1, min(200, self._one(a, "pensize", 5)))
        self._put("w%g" % self._w)
    def pencolor(self, *a):
        if not a:
            return self._pc
        self._pc = self._color(a)
        self._put("c" + self._pc)
    def fillcolor(self, *a):
        if not a:
            return self._fc
        self._fc = self._color(a)
    def color(self, *a):
        if not a:
            return self._pc, self._fc
        if len(a) == 2:
            self.pencolor(a[0]), self.fillcolor(a[1])
        else:
            self.pencolor(*a), self.fillcolor(*a)
    def begin_fill(self):
        self._filling = True
        self._put("f")
    def end_fill(self):
        if self._filling:
            self._put("F" + self._fc)
        self._filling = False
    def filling(self): return self._filling
    def penup(self):
        self._down = False
        self._put("u")
    def pendown(self):
        self._down = True
        self._put("d")
    def isdown(self): return self._down
    def hideturtle(self):
        self._shown = False
        self._put("x")
    def showturtle(self):
        self._shown = True
        self._put("s")
    def isvisible(self): return self._shown

    def position(self): return (round(self._x, 2), round(self._y, 2))
    def xcor(self): return round(self._x, 2)
    def ycor(self): return round(self._y, 2)
    def heading(self): return round(self._h % 360, 2)
    def _xy(self, x, y): return x if y is None else (x, y)
    def distance(self, x, y=None):
        x, y = self._xy(x, y)
        return math.hypot(x - self._x, y - self._y)
    def towards(self, x, y=None):
        x, y = self._xy(x, y)
        return math.degrees(math.atan2(y - self._y, x - self._x)) % 360
    def clear(self): self._put("r")
    def reset(self):
        self._put("r")
        self._put("u")
        self.home()
        self._filling = False
        self.color("black"), self.pensize(1), self.showturtle(), self.pendown()
    def bgcolor(self, *a):
        if not a:
            return self._bg or "white"
        self._bg = self._color(a)
    def colormode(self, m=None):
        if m is None:
            return self._mode
        self._mode = 255 if m == 255 else 1.0
    # things that only matter to a real window
    def _nothing(self, *a, **k): return None
    speed = shape = shapesize = turtlesize = setup = screensize = title = tracer = update = delay = done = mainloop = exitonclick = bye = _nothing
    def Screen(self): return self
    getscreen = Screen

    fd, bk, backward, lt, rt = forward, back, back, left, right
    setpos = setposition = goto
    seth, width, pos = setheading, pensize, position
    pu, up, pd, down, ht, st = penup, penup, pendown, pendown, hideturtle, showturtle

    def __getattr__(self, name):
        if name.startswith("__"):
            raise AttributeError(name)
        near = difflib.get_close_matches(name, [n for n in dir(Turtle) if not n.startswith("_")], 1)
        raise ValueError(f"거북이는 {name} 명령을 몰라요. " + (f"혹시 {near[0]} 아닌가요?" if near else "명령 이름을 다시 살펴봐 주세요."))
    def __setattr__(self, name, value):
        if not name.startswith("_"):
            raise ValueError(f"거북이 명령에는 = 대신 괄호를 써요. 예: t.{name}(...)")
        object.__setattr__(self, name, value)
    def __repr__(self):
        return "<거북이>"


def __studio():
    it, made = Turtle(), []
    def one():
        if made:
            raise ValueError("이 공방에는 거북이가 한 마리예요. Turtle()은 한 번만 써 주세요.")
        made.append(1)
        return it
    m = types.ModuleType("turtle")
    for n in dir(Turtle):
        if not n.startswith("_"):
            setattr(m, n, getattr(it, n))
    m.Turtle = m.Pen = one
    m.__getattr__ = lambda n: getattr(it, n)
    return it, m


def __draw(src):
    src = json.loads(src)
    it, module = __studio()
    buf, err = io.StringIO(), None
    before = sys.modules.get("turtle")
    sys.modules["turtle"] = module
    try:
        tree = ast.parse(src, "<거북이 코드>")
        with contextlib.redirect_stdout(buf):
            exec(compile(src, "<거북이 코드>", "exec"), {"__name__": "__main__"})
        for n in ast.walk(tree):
            if isinstance(n, ast.Expr) and isinstance(n.value, ast.Attribute):
                err = f"{n.lineno}번째 줄: ValueError: 명령 뒤에 괄호 ( )가 빠졌어요. 예: {ast.unparse(n.value)}()"
                break
    except BaseException as e:
        line, tb = getattr(e, "lineno", None) if isinstance(e, SyntaxError) else None, e.__traceback__
        while tb:
            if tb.tb_frame.f_code.co_filename == "<거북이 코드>":
                line = tb.tb_lineno
            tb = tb.tb_next
        err = (f"{line}번째 줄: " if line else "") + traceback.format_exception_only(e)[-1].strip()
    finally:
        if before is None:
            sys.modules.pop("turtle", None)
        else:
            sys.modules["turtle"] = before
    ops = (["b" + it._bg] if it._bg else []) + it._ops
    print(json.dumps({"ops": ops, "error": err, "output": buf.getvalue()[:1000]}))
`;
