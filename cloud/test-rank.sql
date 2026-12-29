-- 本機測試：先跑過 test.sql 的環境（auth、schema.sql），再跑這支
\set ON_ERROR_STOP 1
\i cloud/rank.sql
\i cloud/rank.sql
delete from auth.users;
insert into auth.users select ('00000000-0000-0000-0000-00000000000'||x)::uuid, x||'@x' from unnest(array['a','b','c']) x;
create or replace function public.mk(p_t numeric,p_t4 numeric,p_rk text,p_ex text default '',p_m text default '{"life":1,"perks":[]}') returns text language sql as $$
 select '{"M":'||p_m||',"S":{"firm":"測試營造","t":'||p_t||',"tier":4,"t2":400,"t3":1500,"t4":'||p_t4||',"rk":'||p_rk||p_ex||'}}' $$;
set role authenticated; set t.uid='00000000-0000-0000-0000-00000000000a';
select push_save(0,mk(4000,2700,'[{"y":9,"tier":4,"rev":600000000,"pl":50000000,"e":0},{"y":10,"tier":4,"rev":500000000,"pl":60000000,"e":0},{"y":3,"tier":2,"rev":40000000,"pl":-5,"e":1}]'),'{}');
select chk((rank_board('rev','real',4)->>'total')::int=0,'沒參加不會上榜');
select chk(rank_join('a')->>'err'='format' and rank_join('a@b.c')->>'err'='format' and rank_join('築記官方')->>'err'='reserved','暱稱檢查');
select chk((rank_join('阿豪')->>'ok')::bool,'參加');
select chk((rank_board('rev','real',4)->'rows'->0->>'v')::numeric=6e8 and (rank_board('pl','real',4)->'rows'->0->>'v')::numeric=6e7,'取各年度最好的成績');
select chk((rank_board('fast','real',4)->'mine'->>'v')::int=2700,'最快升甲等');
select chk((rank_board('rev','easy',2)->>'total')::int=1 and (rank_board('pl','easy',2)->>'total')::int=0,'輕鬆模式分開、虧損不上榜');
select push_save(0,mk(100,2700,'[]','','{"life":2,"perks":[]}'),'{}',true);
select chk((rank_board('rev','real',4)->'rows'->0->>'v')::numeric=6e8,'開新人生，舊紀錄保留');
set t.uid='00000000-0000-0000-0000-00000000000b';
select chk(rank_join('阿豪')->>'err'='taken','暱稱不能重複');
select rank_join('小明');
select push_save(0,mk(4000,2570,'[{"y":9,"tier":4,"rev":9e11,"pl":1,"e":0},{"y":99,"tier":4,"rev":7e8,"pl":1,"e":0}]'),'{}');
select chk((rank_board('rev','real',4)->>'total')::int=1,'超過上限、未來年度的成績不收');
select chk((rank_board('fast','real',4)->>'total')::int=1,'升甲等快過法定年限不收');
select push_save(0,mk(4000,2650,'[{"y":9,"tier":4,"rev":700000000,"pl":1,"e":0}]',',"cheat":1'),'{}',true);
select chk((rank_board('fast','real',4)->>'total')::int=1,'用過測試功能不收');
select push_save(0,mk(4000,2650,'[{"y":9,"tier":4,"rev":700000000,"pl":1,"e":0}]'),'{}',true);
select chk((rank_board('fast','real',4)->'rows'->0->>'nick')='小明' and (rank_board('rev','real',4)->'rows'->0->>'nick')='小明','快的、多的排前面');
select chk((push_save(0,'{"壞":','{}',true)->>'ok')::bool,'存檔內容壞掉也不影響上傳');
do $$begin perform * from public.rank_scores; raise exception 'no'; exception when insufficient_privilege then null; end$$;
do $$begin insert into public.rank_scores values(auth.uid(),'rev','real',4,9); raise exception 'no'; exception when insufficient_privilege then null; end$$;
do $$begin perform game_private.rank_refresh(auth.uid()); raise exception 'no'; exception when insufficient_privilege then null; end$$;
do $$begin perform admin_stats.rank_hide('小明',true); raise exception 'no'; exception when insufficient_privilege then null; end$$;
reset role; select chk(admin_stats.rank_hide('小明',true)=1,'版主隱藏');
set role authenticated;
select chk((rank_board('rev','real',4)->>'total')::int=1 and (rank_board('rev','real',4)->'me'->>'hidden')::bool,'隱藏後不在榜上');
select rank_leave(); select rank_join('小明二');
select chk((rank_board('rev','real',4)->'me'->>'hidden')::bool,'退出再加入仍隱藏');
set t.uid='00000000-0000-0000-0000-00000000000a'; select rank_leave();
select chk(rank_board('rev','real',4)->>'me' is null and (rank_board('rev','real',4)->>'total')::int=0,'退出後成績與暱稱刪除');
set role anon; set t.uid='';
do $$begin perform public.rank_board('rev','real',4); raise exception 'no'; exception when insufficient_privilege then null; end$$;
reset role; delete from auth.users; select chk((select count(*) from public.rank_profiles)=0,'刪除帳號一併刪除');
