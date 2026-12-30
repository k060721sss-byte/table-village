-- 탁자위의 마을: 탁자 자랑하기 · 다른 탁자 구경하기 (Supabase SQL Editor 에 통째로 붙여넣고 Run)
-- 로그인 없음. 처음 자랑할 때 기기에서 비밀값(token)을 만들고, 그 값을 아는 기기만 자기 탁자를 고칠 수 있다.
-- 서버 주소와 공개 키(anon key)는 js/config.js 에 넣는다. 비어 있으면 이 기능은 숨고, 링크 공유만 된다.

create table if not exists public.tables (
  id         text primary key default substr(md5(random()::text || clock_timestamp()::text), 1, 10),
  token_hash text not null,
  god        text not null check (char_length(god) between 1 and 12),     -- 신의 이름 (닉네임)
  name       text not null check (char_length(name) between 1 and 20),    -- 마을 이름
  level      int  not null check (level between 0 and 60),
  pop        int  not null check (pop between 0 and 2000),
  days       int  not null check (days between 0 and 100000),
  data       text not null check (char_length(data) < 300000),           -- 압축한 마을 (게임이 만든 것 그대로)
  thumb      text check (char_length(thumb) < 80000),                    -- 작은 미리보기 그림 (data URL)
  visits     int  not null default 0,
  likes      int  not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists tables_rank on public.tables (level desc, pop desc);
create index if not exists tables_recent on public.tables (updated_at desc);

alter table public.tables enable row level security;
-- 표를 직접 읽거나 쓰지 못하게 하고, 아래 view·함수로만 다룬다

-- 구경하기 목록 (data·token_hash 는 빼고)
create or replace view public.table_list as
  select id, god, name, level, pop, days, thumb, visits, likes, updated_at from public.tables;
-- Supabase는 새 표·뷰에 모든 권한을 저절로 주므로, 먼저 거두고 읽기만 준다 (안 그러면 누구나 목록을 지울 수 있다)
revoke all on public.table_list, public.tables from public, anon, authenticated;
grant select on public.table_list to anon;

-- 저장 (처음이면 새로 만들고, 다음부터는 같은 token 일 때만 고친다). 탁자 id 를 돌려준다
create or replace function public.save_table(p_id text, p_token text, p_god text, p_name text, p_level int, p_pop int, p_days int, p_data text, p_thumb text)
returns text language plpgsql security definer set search_path = public as $$
declare v_id text;
begin
  if char_length(p_token) < 16 then raise exception 'bad token'; end if;
  if p_id is not null and exists (select 1 from tables where id = p_id) then
    update tables set god = p_god, name = p_name, level = p_level, pop = p_pop, days = p_days, data = p_data, thumb = p_thumb, updated_at = now()
      where id = p_id and token_hash = md5(p_token) returning id into v_id;
    if v_id is null then raise exception 'not yours'; end if;
    return v_id;
  end if;
  insert into tables (token_hash, god, name, level, pop, days, data, thumb)
    values (md5(p_token), p_god, p_name, p_level, p_pop, p_days, p_data, p_thumb) returning id into v_id;
  return v_id;
end $$;
grant execute on function public.save_table(text, text, text, text, int, int, int, text, text) to anon;

-- 놀러 가기: 마을 내용을 주고 방문 수를 1 올린다
create or replace function public.visit_table(p_id text)
returns json language plpgsql security definer set search_path = public as $$
declare r tables;
begin
  update tables set visits = visits + 1 where id = p_id returning * into r;
  if r.id is null then return null; end if;
  return json_build_object('id', r.id, 'god', r.god, 'name', r.name, 'level', r.level, 'pop', r.pop, 'data', r.data, 'visits', r.visits, 'likes', r.likes);
end $$;
grant execute on function public.visit_table(text) to anon;

-- 좋아요 (선물)
create or replace function public.like_table(p_id text)
returns int language sql security definer set search_path = public as $$
  update tables set likes = likes + 1 where id = p_id returning likes;
$$;
grant execute on function public.like_table(text) to anon;

-- 이미 만든 서버에서 30단계 위도 받으려면 이 두 줄만 실행
alter table public.tables drop constraint if exists tables_level_check;
alter table public.tables add constraint tables_level_check check (level between 0 and 60);
