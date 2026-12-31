-- 築夢人生 匿名遊玩統計：貼到 Supabase → SQL Editor 執行一次。重複執行不會刪除資料。
-- 原則：只收隨機編號、里程碑、有開遊戲的日期、來源代碼、版本；沒有姓名、Email、存檔。
-- 玩家端完全不能讀取，只能呼叫 stat_ping（寫入）與 stat_forget（刪除自己那一筆）。
create table if not exists public.stat_players (
  pid uuid primary key, first_day date not null, old boolean not null default false, src text, ver text);
create table if not exists public.stat_events (
  pid uuid not null references public.stat_players(pid) on delete cascade, ev text not null, day date not null, primary key (pid, ev));
create table if not exists public.stat_days (
  pid uuid not null references public.stat_players(pid) on delete cascade, day date not null, primary key (pid, day));
create index if not exists stat_players_day on public.stat_players (first_day);
alter table public.stat_players enable row level security;
alter table public.stat_events enable row level security;
alter table public.stat_days enable row level security;
revoke all on public.stat_players, public.stat_events, public.stat_days from public, anon, authenticated;

create or replace function public.stat_ping(p_pid uuid, p_evs text[], p_src text, p_old boolean, p_ver text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'Asia/Taipei')::date;
begin
  if p_pid is null or coalesce(array_length(p_evs, 1), 0) > 20 then return false; end if;
  if not exists (select 1 from public.stat_players where pid = p_pid) then
    -- 防灌水：一天最多 5,000 個新編號
    if (select count(*) from public.stat_players where first_day = d) >= 5000 then return false; end if;
    delete from public.stat_players where first_day < d - 365;  -- 超過一年自動刪除
    insert into public.stat_players values (p_pid, d, coalesce(p_old, false),
      nullif(left(regexp_replace(lower(coalesce(p_src, '')), '[^a-z0-9_.-]', '', 'g'), 40), ''),
      left(regexp_replace(coalesce(p_ver, ''), '[^0-9.]', '', 'g'), 12)) on conflict do nothing;
  end if;
  insert into public.stat_days values (p_pid, d) on conflict do nothing;
  insert into public.stat_events select p_pid, e, d from unnest(p_evs) e
    where e in ('start','tut','job1','t1','t2','t3','t4','end','bust') on conflict do nothing;
  return true;
end $$;
create or replace function public.stat_forget(p_pid uuid) returns void
language sql security definer set search_path = '' as $$ delete from public.stat_players where pid = p_pid $$;
revoke all on function public.stat_ping(uuid, text[], text, boolean, text) from public;
revoke all on function public.stat_forget(uuid) from public;
grant execute on function public.stat_ping(uuid, text[], text, boolean, text) to anon, authenticated;
grant execute on function public.stat_forget(uuid) to anon, authenticated;

-- 以下只有後台看得到
create schema if not exists admin_stats;
revoke all on schema admin_stats from public;
create or replace view admin_stats.funnel as
with p as (select *, coalesce(src, '（直接開啟）') s from public.stat_players where not old),
     e as (select p.s, p.pid, array_agg(v.ev) filter (where v.ev is not null) evs from p left join public.stat_events v using (pid) group by 1, 2)
select case when grouping(s) = 1 then '全部' else s end as "來源", count(*) as "打開遊戲",
  count(*) filter (where 'start' = any(evs)) as "選了出身", count(*) filter (where 'tut' = any(evs)) as "開張",
  count(*) filter (where 'job1' = any(evs)) as "完成第一案", count(*) filter (where 't1' = any(evs)) as "土木包工業",
  count(*) filter (where 't2' = any(evs)) as "丙等", count(*) filter (where 't3' = any(evs)) as "乙等",
  count(*) filter (where 't4' = any(evs)) as "甲等", count(*) filter (where 'end' = any(evs)) as "結局",
  count(*) filter (where 'bust' = any(evs)) as "破產過"
from e group by rollup (s) order by grouping(s) desc, 2 desc;
create or replace view admin_stats.retention as
with t as (select (now() at time zone 'Asia/Taipei')::date d),
     p as (select x.pid, x.first_day f, coalesce(x.src, '（直接開啟）') s, t.d,
       exists (select 1 from public.stat_days y where y.pid = x.pid and y.day = x.first_day + 1) r1,
       exists (select 1 from public.stat_days y where y.pid = x.pid and y.day = x.first_day + 7) r7,
       exists (select 1 from public.stat_days y where y.pid = x.pid and y.day >= x.first_day + 7) r7p
     from public.stat_players x, t where not x.old)
select case when grouping(s) = 1 then '全部' else s end as "來源",
  count(*) filter (where d > f + 1) as "滿1天的人", count(*) filter (where d > f + 1 and r1) as "隔天有回來",
  count(*) filter (where d > f + 7) as "滿7天的人", count(*) filter (where d > f + 7 and r7) as "第7天當天有開",
  count(*) filter (where d > f + 7 and r7p) as "第7天或之後有開"
from p group by rollup (s) order by grouping(s) desc, 2 desc;
create or replace view admin_stats.daily as
select y.day as "日期", count(*) as "開遊戲人數", count(*) filter (where x.first_day = y.day and not x.old) as "新玩家"
from public.stat_days y join public.stat_players x using (pid) group by 1 order by 1 desc;
revoke all on all tables in schema admin_stats from public, anon, authenticated;
