// v1.32 重大危機：強颱、營建成本危機、業主跳票、分包商倒閉、重大職災門檻
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;Object.assign(S,{tier:2,rep:70,cash:5e8,crews:6,done:20,cevNext:1e9,eraNext:1e9,resNext:1e9,mktNext:1e9,mode:'real'});S.jobs=[];
const job=(ty,pr,own,o)=>{const p=Object.assign({id:S.nid++,name:'危機測試'+S.nid,ty,own,who:'測試業主',price:pr,cost0:pr*.85,cost:pr*.85,dur:300,prog:40,phase:'work',deadline:S.t+400,t0:S.t,spent:pr*.85*.4,extra:0,q:85,rec:100,pays:[],ev:[],used:[],tr:[],st:[],seg:null},o||{});S.jobs.push(p);return p};
const R=w.Math.random,fix=v=>{w.Math.random=()=>v},rel=()=>{w.Math.random=R};
// 強颱
const a=job('bldg_wall',4e6,'pri',{ins:true}),b=job('pri_apt',8e7,'pri'),c=job('pri_apt',8e7,'pri',{ins:true});
S.t=Math.floor(S.t/360)*360+6*30+5;S.tyCd=0;S.ty=null;fix(.001);E('crTick(1)');rel();chk(S.ty&&S.ty.ph==='warn','7 月強颱警報');
chk(E('inboxItems()').some(i=>i.k==='tyw'),'待批示出現颱風警報（🔴）');
A.tyPrep('none');S.t=S.ty.land;fix(.999);const e0=[a.extra,b.extra,c.extra];E('crTick(1)');rel();
chk(S.ty.ph==='rec'&&[a,b,c].every(p=>p.phase==='hold'&&p.holdWhy==='颱風災後復原'),'登陸：所有工地停工復原');
const db=b.extra-e0[1],dc=c.extra-e0[2];chk(db>=8e7*.01*1.2*.99&&db<=8e7*.04*1.2*1.01,`沒保險、沒防颱：損失合約 ${(db/8e7*100).toFixed(1)}%（1.2～4.8%）`);
chk(dc<db,`有保險損失較少（${(dc/8e7*100).toFixed(1)}%），但不是零：${dc>0}`);
chk(E('inboxItems()').some(i=>i.k==='tyr'),'災後復原待批示');
const d0=b.dur;fix(.001);A.tyRec('ext');rel();chk(b.dur>d0&&!S.ty,'申請天災展延：核准後工期延長');
// 防颱有用
S.jobs=[];const b2=job('pri_apt',8e7,'pri');S.ty={ph:'warn',land:S.t,prep:'all',n:'測試'};const x0=b2.extra;fix(.999);E('tyLand()');rel();const dAll=b2.extra-x0;
S.jobs=[];const b3=job('pri_apt',8e7,'pri');S.ty={ph:'warn',land:S.t,prep:'none',n:'測試'};fix(.999);E('tyLand()');rel();chk(dAll<b3.extra*.6,`全面防颱損失約四成（${W(dAll)} 對 ${W(b3.extra)}）`);
function W(x){return Math.round(x/1e4)+'萬'}
// 輕鬆模式減輕但不無感
S.mode='easy';S.jobs=[];const b4=job('pri_apt',8e7,'pri');S.ty={ph:'warn',land:S.t,prep:'none',n:'測試'};fix(.999);E('tyLand()');rel();chk(b4.extra>b3.extra*.5&&b4.extra<b3.extra*.7,`輕鬆模式損失約六成（${W(b4.extra)}）`);S.mode='real';S.ty=null;
// 營建成本危機
S.jobs=[];const p1=job('pri_apt',8e7,'pri'),p2=job('pub_lib',8e7,'pub');const k1=p1.cost,k2=p2.cost;S.era=null;S.eraNext=S.t;S.eraLast='x';S.done=20;
const ids=E('Object.keys(ERAS)');fix(.9999);E('eraTick()');rel();ok();
chk(S.era&&S.era.id==='crunch','營建成本危機');chk(p1.cost>k1*1.029&&p2.cost-k2<p1.cost-k1,`手上的工地剩餘成本上升（民間 +${W(p1.cost-k1)}，公共有物調較少 +${W(p2.cost-k2)}）`);
chk(E('discCap(5e7)')===.04,'成本折扣上限減半');
p1.seg=E("segPlan('pri_apt',8e7)");p1.node={i:0,exp:S.t+3,ck:'self',cr:'keep'};chk(!/找便宜的新工班/.test(E(`nodeBody(S.jobs[0])`)),'危機期間沒有便宜工班選項');p1.node=null;S.era=null;
// 業主跳票：停工催討
S.jobs=[];S.claims=[];S.recv=[];const o1=job('pri_apt',8e7,'pri',{prog:50,rp:3e6});o1.pays=[{at:30,pct:.3,fired:true},{at:100,pct:.7}];S.recv.push({id:S.nid++,pid:o1.id,label:'估驗',amt:1e7,due:S.t+10});
E('odStart(S.jobs[0],0)');chk(o1.od&&E('inboxItems()').some(i=>i.k==='od'+o1.id),'業主跳票：🔴 待批示');
const pl0=S.yrPL||0;A.odPick(o1.id+',stop');ok();chk(!S.jobs.includes(o1)&&S.recv.some(r=>r.pl&&/訴訟追回/.test(r.label))&&!S.recv.some(r=>r.pid===o1.id),'停工催討：工程結束、欠款轉成之後的訴訟追回款');
chk((S.yrPL||0)<pl0,'年度損益認列損失');
// 繼續賭
const o2=job('pri_apt',8e7,'pri',{prog:50});o2.pays=[{at:100,pct:1,delay:5}];E('odStart(S.jobs[0],0)');fix(.001);A.odPick(o2.id+',cont');rel();chk(o2.odG&&o2.odG.win&&o2.pays[0].delay>=95,'繼續施工：撐過去，款項晚 90 天');
const o3=job('pri_apt',8e7,'pri',{prog:50});o3.pays=[{at:100,pct:1,delay:5}];E('odStart(S.jobs[1],0)');fix(.999);A.odPick(o3.id+',cont');rel();o3.prog=o3.odG.at;E('crTick(1)');chk(o3.od&&o3.od.nc&&!/繼續施工/.test(E('odBody(S.jobs[1])')),'賭輸：業主正式倒閉，不能再選繼續');
// 以房抵債
const nw0=E('netWorth()');A.odPick(o3.id+',house');ok();chk(o3.houseV>0&&o3.pays.every(x=>x.pct===0||x.fired),'以房抵債：剩下的工程款歸零，完工時才拿到房子');S.inv=[{id:1,n:'測試抵債房屋',v:5e7,t:S.t}];chk(E('netWorth()')>nw0-1e7,'抵債房屋計入淨值（八成）');
fix(.01);E('invTick()');rel();chk(!S.inv.length||S.inv[0].v<8e7,'抵債房屋陸續賣出');
// 輕鬆模式：只延後
S.mode='easy';const o4=job('pri_apt',8e7,'pri');o4.pays=[{at:100,pct:1,delay:5}];E('odStart(S.jobs[S.jobs.length-1],0)');ok();chk(!o4.od&&o4.pays[0].delay===65,'輕鬆模式：業主只延後付款 60 天');S.mode='real';
// 分包商倒閉
S.jobs=[];const s1=job('pri_apt',8e7,'pri',{prog:0});s1.seg=E("segPlan('pri_apt',8e7)");fix(.001);E('segNode(S.jobs[0],0)');rel();chk(s1.node.sb&&/分包商倒閉/.test(E('nodeBody(S.jobs[0])')),'查驗點出現分包商倒閉');
const sc=s1.cost;A.segGo(s1.id);chk(s1.cost>sc&&s1.phase==='hold','緊急找人：成本增加、停工');
chk(!errs.length,'沒有錯誤'+(errs.length?'：'+errs[0]:''));
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
