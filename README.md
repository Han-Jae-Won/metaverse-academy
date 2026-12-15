# 🏫 메타버스 학원

3D 캠퍼스를 걸어 다니며 **영어**와 **파이썬**을 배우고, 미니게임으로 쉬어 가는 웹 메타버스 학원 프로토타입입니다.
기획 내용은 [docs/PLAN.md](docs/PLAN.md)에 있습니다.

## 할 수 있는 것
- **3D 캠퍼스**: WASD/방향키·Shift 달리기·바닥 클릭으로 이동, 건물 앞에서 `E`로 입장, 숫자 1~4 동작
- **영어관 / 파이썬관**: 과정별 5강, 강의마다 퀴즈 3문항(2문항 이상 통과 시 완료), 영어 예문 발음 듣기
- **파이썬 실습**: 브라우저 안에서 바로 실행(Pyodide, 사이트에 같이 실림), 실습 과제 자동 채점
- **수료증 홀**: 진도 100% 후 기말 시험(10문항, 70점 이상) → 이름·점수·발급번호가 들어간 수료증 PNG 발급
- **게임존**: 영어 단어 풍선 터뜨리기, 파이썬 버그 잡기 (점수 10점당 코인 1개)
- **상점**: 코인으로 모자(야구모자·털모자·산타모자·학사모·왕관)와 캐릭터 색 구입
- **여러 사람 접속**: 같은 캠퍼스의 다른 학생이 실시간으로 보이고, 채팅(Enter)·말풍선·동작이 공유돼요. 접속자 수 표시
- 진도·코인·아이템은 브라우저 `localStorage`에 저장 (회원가입 없음)

## 실행
```bash
npm install      # Pyodide 런타임을 public/pyodide 로 복사합니다
npm run dev      # http://localhost:3000
```

## 구조
| 경로 | 내용 |
|---|---|
| `app/` | 입장 화면(`/`), 캠퍼스(`/campus`) |
| `components/scene/` | 3D 월드, 플레이어, 아바타, NPC, 건물 배치(`layout.ts`) |
| `components/ui/` | HUD, 강의·퀴즈·수료증·게임·상점 창 |
| `lib/courses/` | 영어·파이썬 강의 내용과 시험 문제 (여기만 고치면 강의가 바뀝니다) |
| `lib/games.ts` | 미니게임 단어와 버그 퍼즐 |
| `lib/store.ts` | 진도·코인·수료증 상태 (Zustand + localStorage) |

## 멀티플레이 설정
Supabase Realtime(Presence + Broadcast)을 씁니다. DB 테이블은 쓰지 않아요.
```
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable key>
```
두 값이 없으면 같은 브라우저의 탭끼리만 연결되는 로컬 모드로 동작해요(개발용).

## 배포
Vercel에서 이 저장소를 Import 하면 별도 설정 없이 배포됩니다.

## 다음 단계 후보
채널 나누기(접속자 많을 때), 학원 전용 Supabase 프로젝트로 분리, 계정과 서버 저장(Supabase), 강사용 강의 편집 화면, 영어 발음 연습.
