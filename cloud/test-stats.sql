-- 本機測試用：在 cloud/test.sql 建好角色之後執行
\set ON_ERROR_STOP 1
\i cloud/stats.sql
\i cloud/stats.sql
\set a '''11111111-1111-4111-8111-111111111111'''
\set b '''22222222-2222-4222-8222-222222222222'''
\set c '''33333333-3333-4333-8333-333333333333'''
set role anon;
select chk(stat_ping(:a::uuid,array['start','tut','hack'],'Test.<x>',false,'1.37.0'),'未登入可送統計');
select chk(stat_ping(:a::uuid,array['start','job1'],'zzz',true,'9'),'重複送不出錯');
select stat_ping(:b::uuid,array[]::text[],'',false,'1');
select stat_ping(:c::uuid,array['start','t4'],'',true,'1');
select chk(not stat_ping(:a::uuid,array_fill('x'::text,array[21]),'',false,''),'過長的里程碑拒收');
do $$begin perform * from public.stat_players; raise exception 'no'; exception when insufficient_privilege then null; end$$;
do $$begin insert into public.stat_players values(gen_random_uuid(),now()); raise exception 'no'; exception when insufficient_privilege then null; end$$;
do $$begin perform * from admin_stats.funnel; raise exception 'no'; exception when insufficient_privilege then null; end$$;
reset role;
select chk((select src='test.x' and not old and ver='1.37.0' from stat_players where pid=:a),'來源清理、第一次的資料不被改寫');
select chk((select count(*)=3 from stat_events where pid=:a),'不認識的里程碑不收、不重複');
select chk((select "打開遊戲"=2 and "選了出身"=1 and "完成第一案"=1 and "甲等"=0 from admin_stats.funnel where "來源"='全部'),'漏斗不含舊玩家');
update stat_players set first_day=first_day-8 where pid in (:a,:b);
insert into stat_days select :a::uuid,first_day+x from stat_players,(values(0),(1),(7)) v(x) where pid=:a on conflict do nothing;
delete from stat_days where pid=:b;
select chk((select "滿1天的人"=2 and "隔天有回來"=1 and "滿7天的人"=2 and "第7天當天有開"=1 and "第7天或之後有開"=1 from admin_stats.retention where "來源"='全部'),'留存計算');
set role anon; select stat_forget(:a::uuid); reset role;
select chk((select count(*)=0 from stat_events where pid=:a) and (select count(*)=2 from stat_players),'關閉統計：只刪自己那一筆');
insert into stat_players select gen_random_uuid(),(now() at time zone 'Asia/Taipei')::date from generate_series(1,5000);
insert into stat_players values(gen_random_uuid(),current_date-400);
set role anon; select chk(not stat_ping('44444444-4444-4444-8444-444444444444',null,null,null,null),'一天超過 5,000 個新編號就停收'); reset role;
delete from stat_players where first_day=(now() at time zone 'Asia/Taipei')::date;
select stat_ping('44444444-4444-4444-8444-444444444444',null,null,null,null);
select chk(not exists(select 1 from stat_players where first_day<current_date-366),'超過一年自動刪除');
select '== 統計全部通過';
