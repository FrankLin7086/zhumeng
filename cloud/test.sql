-- 本機測試用：模擬 Supabase 的 auth，不要在正式專案執行
\set ON_ERROR_STOP 1
create role anon; create role authenticated; create schema auth; grant usage on schema auth to anon,authenticated;
create table auth.users(id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('t.uid',true),'')::uuid$$;
grant usage on schema public to anon,authenticated;
insert into auth.users values('00000000-0000-0000-0000-00000000000a','a@x'),('00000000-0000-0000-0000-00000000000b','b@x');
\i cloud/schema.sql
\i cloud/schema.sql
create function public.chk(b boolean,m text) returns text language plpgsql as $$begin if b is not true then raise exception '失敗 %',m; end if; return '✅ '||m; end$$;

set role authenticated; set t.uid='00000000-0000-0000-0000-00000000000a';
select public.chk((push_save(0,'v1','{"firm":"甲","tier":0,"gt":3,"cash":5}')->>'ok')::bool,'第一次上傳');
select public.chk((push_save(1,'v2','{"firm":"甲","tier":1}')->>'rev')::int=2,'版次相同可覆蓋');
select public.chk(not (push_save(1,'bad','{"firm":"甲"}')->>'ok')::bool and (select data from saves)='v2','舊版次不能覆蓋');
select public.chk((select count(*) from save_history)=1,'第一次覆蓋留備份');
select push_save(2,'v3','{"firm":"甲"}');
select public.chk((select count(*) from save_history)=1,'20 小時內不重複備份');
do $$begin for i in 1..8 loop perform public.push_save(0,'f'||i,'{"firm":"甲"}',true); end loop; end$$;
select public.chk((select count(*) from save_history)=5 and (select data from save_history order by id desc limit 1)='f7','強制覆蓋有備份、最多 5 份');
do $$begin perform public.push_save(0,repeat('x',1048577),'{}',true); raise exception 'no'; exception when sqlstate '22023' then null; end$$;
do $$begin update public.saves set data='hack'; raise exception 'no'; exception when insufficient_privilege then null; end$$;
do $$begin perform * from admin_stats.players; raise exception 'no'; exception when insufficient_privilege then null; end$$;
set t.uid='00000000-0000-0000-0000-00000000000b';
select public.chk((select count(*) from saves)=0 and (select count(*) from save_history)=0,'看不到別人的存檔');
select push_save(0,'b1','{"firm":"乙"}');
set t.uid='00000000-0000-0000-0000-00000000000a'; select delete_account();
set role anon; set t.uid='';
do $$begin perform * from public.saves; raise exception 'no'; exception when insufficient_privilege then null; end$$;
do $$begin perform public.push_save(0,'x','{}'); raise exception 'no'; exception when insufficient_privilege then null; end$$;
do $$begin perform public.delete_account(); raise exception 'no'; exception when insufficient_privilege then null; end$$;
reset role;
select public.chk((select count(*) from auth.users)=1 and (select count(*) from saves)=1 and (select count(*) from save_history)=0,'刪除帳號只刪自己、連同備份');
select * from admin_stats.players; select * from admin_stats.tiers;
