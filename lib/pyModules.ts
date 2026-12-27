/**
 * Open-source Python modules, introduced only: nothing here runs on this site.
 * Names, licences and home pages were checked against pypi.org on 2026-12-28 (KST).
 */
export type ModuleKind = "data" | "ai" | "art" | "web" | "tool";
export const MODULE_KINDS: { id: ModuleKind; name: string }[] = [
  { id: "data", name: "숫자와 자료" },
  { id: "ai", name: "인공지능" },
  { id: "art", name: "그림과 게임" },
  { id: "web", name: "웹" },
  { id: "tool", name: "편리한 도구" },
];

export type PyModule = {
  /** What you type after `pip install`. */
  pip: string;
  name: string;
  kind: ModuleKind;
  line: string;
  /** What people make with it. */
  uses: string[];
  /** A few lines to get the feel. */
  taste: string;
  license: string;
  home: string;
};

export const PY_MODULES: PyModule[] = [
  { pip: "numpy", name: "NumPy", kind: "data", line: "많은 숫자를 한꺼번에 빠르게 계산해요", uses: ["표와 행렬 계산", "소리와 사진의 숫자 다루기", "다른 과학 모듈의 바탕"], taste: "import numpy as np\n\nscores = np.array([80, 95, 70])\nprint(scores + 5)     # 모두 5점씩\nprint(scores.mean())  # 평균", license: "BSD", home: "https://numpy.org" },
  { pip: "pandas", name: "pandas", kind: "data", line: "엑셀 같은 표를 코드로 다뤄요", uses: ["엑셀·CSV 파일 정리", "조건에 맞는 줄 고르기", "묶어서 합계와 평균 내기"], taste: 'import pandas as pd\n\ndf = pd.read_csv("animals.csv")\nprint(df[df["age"] >= 5])\nprint(df.groupby("kind")["weight"].mean())', license: "BSD", home: "https://pandas.pydata.org" },
  { pip: "matplotlib", name: "Matplotlib", kind: "data", line: "숫자를 그래프로 그려요", uses: ["꺾은선·막대·원 그래프", "보고서에 넣을 그림", "실험 결과 살펴보기"], taste: 'import matplotlib.pyplot as plt\n\nplt.plot([1, 2, 3, 4], [3, 7, 5, 9])\nplt.title("일주일 독서량")\nplt.show()', license: "Matplotlib 라이선스 (PSF 계열)", home: "https://matplotlib.org" },
  { pip: "sympy", name: "SymPy", kind: "data", line: "방정식을 글자 그대로 풀어 줘요", uses: ["방정식 풀기", "식 정리하고 펼치기", "수학 숙제 답 확인"], taste: 'from sympy import symbols, solve\n\nx = symbols("x")\nprint(solve(x**2 - 5*x + 6, x))  # [2, 3]', license: "BSD", home: "https://www.sympy.org" },
  { pip: "scikit-learn", name: "scikit-learn", kind: "ai", line: "자료를 보고 배우는 기계 학습을 해요", uses: ["꽃 종류 알아맞히기", "집값 짐작하기", "비슷한 것끼리 묶기"], taste: "from sklearn.neighbors import KNeighborsClassifier\n\nmodel = KNeighborsClassifier(n_neighbors=3)\nmodel.fit(특징들, 정답들)\nprint(model.predict(새로운_것))", license: "BSD", home: "https://scikit-learn.org" },
  { pip: "torch", name: "PyTorch", kind: "ai", line: "사람 뇌를 흉내 낸 신경망을 만들어요", uses: ["사진 알아보기", "글을 이해하는 AI", "AI 연구"], taste: "import torch\nfrom torch import nn\n\nmodel = nn.Sequential(\n    nn.Linear(784, 64), nn.ReLU(), nn.Linear(64, 10))\nprint(model(torch.rand(1, 784)))", license: "BSD 등", home: "https://pytorch.org" },
  { pip: "opencv-python", name: "OpenCV", kind: "ai", line: "컴퓨터가 사진과 영상을 보게 해요", uses: ["얼굴 위치 찾기", "카메라 영상 다루기", "움직임 알아채기"], taste: 'import cv2\n\nimg = cv2.imread("cat.jpg")\ngray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)\ncv2.imwrite("gray.jpg", gray)', license: "Apache 2.0", home: "https://opencv.org" },
  { pip: "pillow", name: "Pillow", kind: "art", line: "사진을 자르고 줄이고 꾸며요", uses: ["사진 크기 한꺼번에 줄이기", "글자 넣기", "흑백으로 바꾸기"], taste: 'from PIL import Image\n\nimg = Image.open("cat.jpg")\nimg.resize((300, 300)).save("small.jpg")', license: "MIT-CMU", home: "https://python-pillow.org" },
  { pip: "pygame-ce", name: "pygame-ce", kind: "art", line: "2D 게임을 만들어요", uses: ["피하기·벽돌 깨기 게임", "키보드와 소리 다루기", "움직이는 그림"], taste: 'import pygame\n\npygame.init()\nscreen = pygame.display.set_mode((400, 300))\npygame.draw.circle(screen, "gold", (200, 150), 40)\npygame.display.flip()', license: "LGPL", home: "https://pyga.me" },
  { pip: "requests", name: "Requests", kind: "web", line: "인터넷에서 자료를 받아 와요", uses: ["날씨·환율 정보 받기", "파일 내려받기", "다른 서비스와 이야기하기"], taste: 'import requests\n\nr = requests.get("https://api.github.com")\nprint(r.status_code)  # 200이면 성공', license: "Apache 2.0", home: "https://requests.readthedocs.io" },
  { pip: "beautifulsoup4", name: "Beautiful Soup", kind: "web", line: "웹페이지에서 필요한 글만 골라내요", uses: ["제목과 링크 모으기", "공지 사항 정리", "웹페이지 구조 배우기"], taste: 'from bs4 import BeautifulSoup\n\nsoup = BeautifulSoup("<h1>안녕</h1>", "html.parser")\nprint(soup.h1.text)  # 안녕', license: "MIT", home: "https://www.crummy.com/software/BeautifulSoup/" },
  { pip: "flask", name: "Flask", kind: "web", line: "몇 줄로 작은 웹사이트를 열어요", uses: ["나만의 홈페이지", "간단한 서버", "처음 배우는 웹 개발"], taste: 'from flask import Flask\n\napp = Flask(__name__)\n\n@app.route("/")\ndef home():\n    return "안녕하세요!"', license: "BSD", home: "https://flask.palletsprojects.com" },
  { pip: "django", name: "Django", kind: "web", line: "회원과 게시판이 있는 큰 웹사이트를 만들어요", uses: ["게시판과 쇼핑몰", "관리자 화면", "데이터베이스와 함께 쓰기"], taste: 'from django.db import models\n\nclass Post(models.Model):\n    title = models.CharField(max_length=100)\n    body = models.TextField()', license: "BSD", home: "https://www.djangoproject.com" },
  { pip: "fastapi", name: "FastAPI", kind: "web", line: "앱이 부르는 서버를 빠르게 만들어요", uses: ["휴대폰 앱의 서버", "AI 모델 연결하기", "자동으로 생기는 설명서"], taste: 'from fastapi import FastAPI\n\napp = FastAPI()\n\n@app.get("/hello/{name}")\ndef hello(name: str):\n    return {"message": f"안녕, {name}!"}', license: "MIT", home: "https://fastapi.tiangolo.com" },
  { pip: "streamlit", name: "Streamlit", kind: "web", line: "파이썬만으로 눌러 보는 화면을 만들어요", uses: ["자료를 보여 주는 화면", "AI 체험 페이지", "발표용 도구"], taste: 'import streamlit as st\n\nage = st.slider("나이", 1, 100)\nst.write("내년에는", age + 1, "살이에요")', license: "Apache 2.0", home: "https://streamlit.io" },
  { pip: "openpyxl", name: "openpyxl", kind: "tool", line: "엑셀 파일을 읽고 써요", uses: ["출석부 자동으로 채우기", "여러 파일 하나로 모으기", "표 서식 넣기"], taste: 'from openpyxl import Workbook\n\nbook = Workbook()\nbook.active.append(["이름", "점수"])\nbook.save("scores.xlsx")', license: "MIT", home: "https://openpyxl.readthedocs.io" },
  { pip: "rich", name: "Rich", kind: "tool", line: "까만 실행 창을 색과 표로 예쁘게 꾸며요", uses: ["색 글자와 이모지", "표와 진행 막대", "읽기 쉬운 오류 화면"], taste: 'from rich import print\n\nprint("[bold green]성공![/bold green] :tada:")', license: "MIT", home: "https://github.com/Textualize/rich" },
  { pip: "pytest", name: "pytest", kind: "tool", line: "내 코드가 맞는지 자동으로 확인해요", uses: ["함수의 답 검사하기", "고친 뒤 망가진 곳 찾기", "함께 만드는 프로그램"], taste: "def add(a, b):\n    return a + b\n\ndef test_add():\n    assert add(2, 3) == 5", license: "MIT", home: "https://docs.pytest.org" },
];
