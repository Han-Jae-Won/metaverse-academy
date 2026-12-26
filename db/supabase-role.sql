-- idea-miner Supabase에 함께 둘 때 한 번 실행해요 (schema.sql 다음).
-- 학원 서버는 이 계정으로만 접속해서 academy 스키마 밖의 표는 읽지도 쓰지도 못해요.
-- 비밀번호는 저장소에 넣지 말고 따로 정해요: alter role academy_app password '...';
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'academy_app') then
    create role academy_app login noinherit connection limit 20;
  end if;
end $$;
-- 학원 쪽 문제로 idea-miner가 느려지지 않게 오래 걸리는 작업은 끊어요.
alter role academy_app set statement_timeout = '5s';

grant usage on schema academy to academy_app;
grant select, insert, update, delete on all tables in schema academy to academy_app;

drop policy if exists academy_app_all on academy.accounts;
drop policy if exists academy_app_all on academy.sessions;
drop policy if exists academy_app_all on academy.attempts;
drop policy if exists academy_app_all on academy.daily_xp;
drop policy if exists academy_app_all on academy.certificates;
drop policy if exists academy_app_all on academy.guestbook;
drop policy if exists academy_app_all on academy.reports;
create policy academy_app_all on academy.accounts to academy_app using (true) with check (true);
create policy academy_app_all on academy.sessions to academy_app using (true) with check (true);
create policy academy_app_all on academy.attempts to academy_app using (true) with check (true);
create policy academy_app_all on academy.daily_xp to academy_app using (true) with check (true);
create policy academy_app_all on academy.certificates to academy_app using (true) with check (true);
create policy academy_app_all on academy.guestbook to academy_app using (true) with check (true);
create policy academy_app_all on academy.reports to academy_app using (true) with check (true);
