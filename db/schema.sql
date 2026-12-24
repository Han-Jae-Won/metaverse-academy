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
