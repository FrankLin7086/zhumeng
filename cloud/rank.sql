-- 築夢人生 排行榜：在 schema.sql 之後，貼到 Supabase → SQL Editor 執行一次。重複執行不會刪除資料。
-- 原則：成績由伺服器從玩家自己的雲端存檔算出，玩家不能直接送成績；只有自願參加的人會上榜。

create table if not exists public.rank_profiles (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  nick       text not null check (char_length(nick) between 2 and 12),
  joined     boolean not null default true,
  hidden     boolean not null default false,   -- 版主隱藏
  created_at timestamptz not null default now()
);
create unique index if not exists rank_nick on public.rank_profiles (lower(nick));
create table if not exists public.rank_scores (
  user_id uuid not null references public.rank_profiles(user_id) on delete cascade,
  board   text not null check (board in ('fast','rev','pl')),  -- 最快升甲等／年度營業額／年度獲利
  mode    text not null check (mode in ('real','easy')),
  tier    int  not null check (tier between 1 and 4),
  value   numeric not null,
  yr      int,
  firm    text,
  at      timestamptz not null default now(),
  primary key (user_id, board, mode, tier)
);
create index if not exists rank_order on public.rank_scores (board, mode, tier, value);
alter table public.rank_profiles enable row level security;
alter table public.rank_scores enable row level security;
revoke all on public.rank_profiles, public.rank_scores from public, anon, authenticated;

create schema if not exists game_private;
revoke all on schema game_private from public;

-- 從存檔算成績；不合理的不收
create or replace function game_private.rank_refresh(u uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare s jsonb; m jsonb; f text; t numeric; t2 numeric; t3 numeric; t4 numeric;
  cap constant numeric[] := array[3e8, 2e9, 6e9, 5e10];  -- 各等級年度完工金額上限（防亂改）
begin
  if not exists (select 1 from public.rank_profiles where user_id = u and joined) then return; end if;
  select (data::jsonb)->'S', (data::jsonb)->'M' into s, m from public.saves where user_id = u;
  if s is null or coalesce(s->>'cheat', '') <> '' then return; end if;
  f := left(s->>'firm', 20); t := (s->>'t')::numeric;
  t2 := (s->>'t2')::numeric; t3 := (s->>'t3')::numeric; t4 := (s->>'t4')::numeric;
  -- 最快升甲等：只收第一段人生；丙→乙、乙→甲各須滿 3 年（1080 天）
  if (s->>'tier')::int = 4 and coalesce((m->>'life')::int, 1) = 1 and coalesce(jsonb_array_length(m->'perks'), 0) = 0
     and t4 <= t and t3 - t2 >= 1080 and t4 - t3 >= 1080 and t2 > 0 then
    insert into public.rank_scores as r (user_id, board, mode, tier, value, firm)
    values (u, 'fast', case when s->>'ezT' is null then 'real' else 'easy' end, 4, floor(t4), f)
    on conflict (user_id, board, mode, tier) do update set value = excluded.value, firm = excluded.firm, at = now()
    where excluded.value < r.value;
  end if;
  insert into public.rank_scores as r (user_id, board, mode, tier, value, yr, firm)
  select distinct on (b.board, x.mode, x.tier) u, b.board, x.mode, x.tier, b.v, x.y, f
  from (select (e->>'y')::int y, (e->>'tier')::int tier, (e->>'rev')::numeric rev, (e->>'pl')::numeric pl,
               case when (e->>'e')::int = 1 then 'easy' else 'real' end mode
        from jsonb_array_elements(coalesce(s->'rk', '[]'::jsonb)) e limit 500) x,
       lateral (values ('rev', x.rev), ('pl', x.pl)) b(board, v)
  where x.tier between 1 and 4 and x.y >= 1 and x.y * 360 <= t + 1 and b.v > 0
    and b.v <= cap[x.tier] * case b.board when 'pl' then 0.4 else 1 end
  order by b.board, x.mode, x.tier, b.v desc
  on conflict (user_id, board, mode, tier) do update set value = excluded.value, yr = excluded.yr, firm = excluded.firm, at = now()
  where excluded.value > r.value;
end $$;

-- 存檔上傳後自動更新成績；算不出來也不影響存檔
create or replace function game_private.rank_trg() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  begin perform game_private.rank_refresh(new.user_id); exception when others then null; end;
  return null;
end $$;
drop trigger if exists rank_after_save on public.saves;
create trigger rank_after_save after insert or update on public.saves for each row execute function game_private.rank_trg();

create or replace function public.rank_join(p_nick text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); n text := btrim(regexp_replace(coalesce(p_nick, ''), '\s+', ' ', 'g'));
begin
  if u is null then raise exception 'not signed in' using errcode = '42501'; end if;
  if char_length(n) not between 2 and 12 or n ~ '[<>&"''\\/@:.[:cntrl:]]' then return jsonb_build_object('ok', false, 'err', 'format'); end if;
  if n ~* '(管理|官方|築記|築夢|客服|電腦|版主|admin|鐵算盤|實在營造|大展)' then return jsonb_build_object('ok', false, 'err', 'reserved'); end if;
  begin
    insert into public.rank_profiles (user_id, nick) values (u, n)
    on conflict (user_id) do update set nick = excluded.nick, joined = true;
  exception when unique_violation then return jsonb_build_object('ok', false, 'err', 'taken'); end;
  begin perform game_private.rank_refresh(u); exception when others then null; end;
  return jsonb_build_object('ok', true);
end $$;

-- 退出：刪除成績與暱稱（被版主隱藏的只停用，避免重新加入繞過）
create or replace function public.rank_leave() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  delete from public.rank_scores where user_id = auth.uid();
  delete from public.rank_profiles where user_id = auth.uid() and not hidden;
  update public.rank_profiles set joined = false where user_id = auth.uid();
end $$;

create or replace function public.rank_board(p_board text, p_mode text, p_tier int) returns jsonb
language sql stable security definer set search_path = '' as $$
  with a as (
    select s.user_id = auth.uid() me, p.nick, s.firm, s.value v, s.yr,
      rank() over (order by case when p_board = 'fast' then s.value else -s.value end) r, s.at
    from public.rank_scores s join public.rank_profiles p using (user_id)
    where s.board = p_board and s.mode = p_mode and s.tier = p_tier and p.joined and not p.hidden)
  select jsonb_build_object(
    'me', (select jsonb_build_object('nick', nick, 'joined', joined, 'hidden', hidden) from public.rank_profiles where user_id = auth.uid()),
    'total', (select count(*) from a),
    'rows', coalesce((select jsonb_agg(jsonb_build_object('r', r, 'nick', nick, 'firm', firm, 'v', v, 'yr', yr, 'me', me) order by r, at)
                      from (select * from a order by r, at limit 50) q), '[]'::jsonb),
    'mine', (select jsonb_build_object('r', r, 'v', v) from a where me limit 1))
$$;

revoke all on function public.rank_join(text), public.rank_leave(), public.rank_board(text, text, int) from public, anon;
grant execute on function public.rank_join(text), public.rank_leave(), public.rank_board(text, text, int) to authenticated;
revoke all on all functions in schema game_private from public, anon, authenticated;

-- 版主用（SQL Editor）：
--   select * from admin_stats.ranks;                 看全部成績
--   select admin_stats.rank_hide('暱稱', true);      隱藏；改成 false 恢復
create or replace view admin_stats.ranks as
select p.nick as "暱稱", s.firm as "公司", s.board as "榜", s.mode as "模式", s.tier as "等級", s.value as "成績", s.yr as "年度", p.hidden as "已隱藏", s.at as "時間"
from public.rank_scores s join public.rank_profiles p using (user_id) order by s.board, s.mode, s.tier, s.value desc;
create or replace function admin_stats.rank_hide(p_nick text, p_hide boolean) returns int
language sql set search_path = '' as $$
  with x as (update public.rank_profiles set hidden = p_hide where lower(nick) = lower(p_nick) returning 1) select count(*)::int from x
$$;
revoke all on function admin_stats.rank_hide(text, boolean) from public, anon, authenticated;
