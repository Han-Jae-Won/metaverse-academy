-- 학습 기록 저장용 테이블. 다른 앱과 섞이지 않게 academy 스키마 안에만 만듭니다.
-- 여러 번 실행해도 안전해요.  실행: psql "$DATABASE_URL" -f db/schema.sql
create schema if not exists academy;

-- 이메일·전화번호·실명은 저장하지 않아요. 로그인 코드는 해시만 남겨요.
create table if not exists academy.accounts (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  save jsonb not null default '{}'::jsonb,
  rev integer not null default 0,
  last_push text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists academy.sessions (
  token_hash text primary key,
  account_id uuid not null references academy.accounts(id) on delete cascade,
  expires_at timestamptz not null
);
create index if not exists sessions_account on academy.sessions(account_id);

-- 코드 마구 찍어 보기를 막는 횟수 기록. IP 대신 되돌릴 수 없는 해시만 잠깐 보관해요.
create table if not exists academy.attempts (
  key text primary key,
  count integer not null,
  resets_at timestamptz not null
);

-- Supabase에 두더라도 브라우저 공개 키로는 읽을 수 없게 막아요 (서버만 접근).
alter table academy.accounts enable row level security;
alter table academy.sessions enable row level security;
alter table academy.attempts enable row level security;

-- 순위표: 하루에 번 경험치. 이름은 본인이 참여를 켰을 때만 보여요.
alter table academy.accounts add column if not exists ranked boolean not null default false;
create table if not exists academy.daily_xp (
  account_id uuid not null references academy.accounts(id) on delete cascade,
  day date not null,
  xp integer not null,
  primary key (account_id, day)
);
create index if not exists daily_xp_day on academy.daily_xp(day);
alter table academy.daily_xp enable row level security;

-- 친구 초대: invite_code는 초대 링크에 들어가는 공개 값이라 로그인에는 쓸 수 없어요.
alter table academy.accounts add column if not exists invite_code text not null unique
  default substr(replace(gen_random_uuid()::text, '-', ''), 1, 12);
alter table academy.accounts add column if not exists invited_by uuid references academy.accounts(id) on delete set null;
alter table academy.accounts add column if not exists invite_counted boolean not null default false;
alter table academy.accounts add column if not exists friends integer not null default 0;

-- 수료증 진위 확인
create table if not exists academy.certificates (
  serial text primary key,
  account_id uuid not null references academy.accounts(id) on delete cascade,
  course_id text not null,
  score integer not null,
  issued_at timestamptz not null
);
create index if not exists certificates_account on academy.certificates(account_id);
alter table academy.certificates enable row level security;

-- 광장 방명록: 글 하나가 한 줄이라 동시에 쓰거나 좋아요를 눌러도 서로 덮어쓰지 않아요.
create table if not exists academy.guestbook (
  id text primary key,
  name text not null,
  hall text not null,
  text text not null,
  likes integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists guestbook_newest on academy.guestbook(created_at desc);
alter table academy.guestbook enable row level security;

-- 채팅 신고: 신고한 사람은 남기지 않고, 90일이 지나면 지워요.
create table if not exists academy.reports (
  id uuid primary key default gen_random_uuid(),
  reason text not null,
  hall text not null,
  name text not null,
  text text not null,
  recent text[] not null default '{}',
  created_at timestamptz not null default now()
);
alter table academy.reports enable row level security;
