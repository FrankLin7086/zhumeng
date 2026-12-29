-- 築夢人生 雲端存檔：貼到 Supabase → SQL Editor 執行一次。重複執行不會刪除資料。
-- 原則：玩家只能「讀」自己的資料；寫入一律走 push_save()，刪除帳號走 delete_account()。

create table if not exists public.saves (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  rev        bigint not null default 1,
  data       text not null check (octet_length(data) <= 1048576),
  firm       text, tier int, gt numeric, cash numeric, done int, life int, ver text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.save_history (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  data       text not null,
  firm       text, tier int, gt numeric, cash numeric, ver text,
  saved_at   timestamptz not null,             -- 這份存檔原本上傳的時間
  created_at timestamptz not null default now() -- 移到備份的時間
);
create index if not exists save_history_user on public.save_history (user_id, id desc);

alter table public.saves enable row level security;
alter table public.save_history enable row level security;
drop policy if exists "read own save" on public.saves;
create policy "read own save" on public.saves for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "read own history" on public.save_history;
create policy "read own history" on public.save_history for select to authenticated using ((select auth.uid()) = user_id);

revoke all on public.saves, public.save_history from public, anon, authenticated;
grant select on public.saves, public.save_history to authenticated;

-- 上傳存檔。p_base＝這台裝置上次同步的版次；跟雲端不同就回報衝突、不覆蓋。p_force＝玩家已選擇覆蓋。
create or replace function public.push_save(p_base bigint, p_data text, p_info jsonb, p_force boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c public.saves%rowtype; r bigint;
begin
  if u is null then raise exception 'not signed in' using errcode = '42501'; end if;
  if p_data is null or octet_length(p_data) > 1048576 then raise exception 'bad save size' using errcode = '22023'; end if;
  insert into public.saves (user_id, rev, data, firm, tier, gt, cash, done, life, ver)
  values (u, 1, p_data, left(p_info->>'firm', 40), (p_info->>'tier')::int, (p_info->>'gt')::numeric,
          (p_info->>'cash')::numeric, (p_info->>'done')::int, (p_info->>'life')::int, left(p_info->>'ver', 20))
  on conflict (user_id) do nothing returning rev into r;
  if r is not null then return jsonb_build_object('ok', true, 'rev', r); end if;

  select * into c from public.saves where user_id = u for update;
  if not p_force and c.rev is distinct from p_base then
    return jsonb_build_object('ok', false, 'rev', c.rev);
  end if;
  -- 舊版備份：玩家選擇覆蓋、換了公司、或距離上次備份超過 20 小時，就留一份；最多 5 份
  if p_force or c.firm is distinct from left(p_info->>'firm', 40) or not exists (
       select 1 from public.save_history h where h.user_id = u and h.created_at > now() - interval '20 hours') then
    insert into public.save_history (user_id, data, firm, tier, gt, cash, ver, saved_at)
    values (u, c.data, c.firm, c.tier, c.gt, c.cash, c.ver, c.updated_at);
    delete from public.save_history h where h.user_id = u and h.id not in (
      select h2.id from public.save_history h2 where h2.user_id = u order by h2.id desc limit 5);
  end if;
  update public.saves set rev = c.rev + 1, data = p_data, firm = left(p_info->>'firm', 40),
    tier = (p_info->>'tier')::int, gt = (p_info->>'gt')::numeric, cash = (p_info->>'cash')::numeric,
    done = (p_info->>'done')::int, life = (p_info->>'life')::int, ver = left(p_info->>'ver', 20), updated_at = now()
  where user_id = u;
  return jsonb_build_object('ok', true, 'rev', c.rev + 1);
end $$;

-- 刪除帳號：連同雲端存檔與備份一起刪除
create or replace function public.delete_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.push_save(bigint, text, jsonb, boolean) from public, anon;
revoke all on function public.delete_account() from public, anon;
grant execute on function public.push_save(bigint, text, jsonb, boolean) to authenticated;
grant execute on function public.delete_account() to authenticated;

-- 人數統計：放在不對外的 admin_stats，只有後台看得到
create schema if not exists admin_stats;
revoke all on schema admin_stats from public;
create or replace view admin_stats.players as
select (select count(*) from auth.users) as "註冊人數",
       count(*) as "有雲端存檔",
       count(*) filter (where updated_at > now() - interval '1 day')  as "近1天活躍",
       count(*) filter (where updated_at > now() - interval '7 days') as "近7天活躍",
       count(*) filter (where updated_at > now() - interval '30 days') as "近30天活躍"
from public.saves;
create or replace view admin_stats.tiers as
select coalesce((array['工程行','土木包工業','丙等','乙等','甲等'])[tier + 1], '其他') as "等級", count(*) as "人數"
from public.saves group by tier order by tier;
