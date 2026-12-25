// v1.31 對手與年度目標
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;Object.assign(S,{tier:2,rep:70,cash:1e8,crews:6,done:20,won:true,cevNext:1e9,eraNext:1e9,resNext:1e9,mktNext:1e9});S.decl={net:1e10,t:S.t};
// 案源標示
let n=0,tot=300;for(let i=0;i<tot;i++){if(E('genJob()').rv)n++}chk(n>tot*.25&&n<tot*.45,`約三成五的案源有對手在搶（${n}/${tot}）`);
// 得標機會
let j;do{j=E('genJob()')}while(j.pay.k==='pub'||j.tk);j.rv=null;const p0=E(`winProb(${JSON.stringify(j)},'mid','none')`);j.rv='ts';const p1=E(`winProb(${JSON.stringify(j)},'mid','none')`);chk(p0-p1===10||p1===5,`鐵算盤也在搶：照行情得標機會 ${p0}% → ${p1}%`);
// 沒得標記到對手頭上
S.mkt=[j];const R=w.Math.random;w.Math.random=()=>.999;A.bid(j.id+',mid,none');w.Math.random=R;chk(S.rv.ts.lost===1&&S.rv.ts.won===j.price&&S.modals.some(m=>/鐵算盤/.test(m.body)),'沒得標：案子算進鐵算盤的業績，畫面寫明');ok();
// 公共工程：對手出價
let pj;do{pj=E('genJob()')}while(pj.pay.k!=='pub'||pj.tk);pj.rv='ts';const o1=E(`pubOdds(${JSON.stringify(pj)},.88)`);pj.rv=null;const o0=E(`pubOdds(${JSON.stringify(pj)},.88)`);chk(o1<o0,`公共工程有低價對手時得標機會較低（88%：${o0}% → ${o1}%）`);
// 年度目標：月結時產生
S.goals=null;S.rv=null;S.t=Math.floor(S.t/360)*360+95;S.month=Math.floor(S.t/30)-1;E('monthClose()');ok();chk(S.goals&&S.goals.L.length===3&&S.goals.L[0].k==='rev'&&S.rv&&S.rv.dz,'年中第一次月結產生年度目標（含完工金額）與對手年度計畫');
chk(S.goals.L[0].x>0&&S.goals.L[0].x<3e7,'年中才開始，完工目標依剩餘月份打折：'+S.goals.L[0].x);
A.tab('life');S.ltab='biz';E('dirty=true;render()');chk(/今年目標/.test(d.body.textContent)&&/同業動態/.test(d.body.textContent),'公司 → 經營顯示今年目標與同業動態');
A.tab('home');E('dirty=true;render()');chk(/今年目標 \d／3/.test(d.body.textContent),'首頁顯示今年目標進度');
// 全部達成 → 年度結算
S.goals={y:0,L:[{k:'rev',x:1e6},{k:'q'},{k:'safe'}]};S.accLog=[];const y0=Math.floor(S.t/360)*360;S.comp=[{t:y0+100,price:5e6,q:90,late:0,pf:6e5},{t:y0+200,price:5e6,q:88,late:0,pf:6e5}];
const rep0=S.rep,sp0=S.sp||0;S.t=y0+360+1;S.month=Math.floor(S.t/30)-1;E('monthClose()');
const md=S.modals.find(m=>/年度結算/.test(m.title));chk(md&&/全部達成|年度經營績優/.test(md.body),'年初跳出年度結算：去年目標全部達成');chk(S.sp===sp0+1&&S.rep>rep0,`專長點數 +1、信譽增加（${rep0.toFixed(1)}→${S.rep.toFixed(1)}）`);
chk(/同業排名/.test(md.body)&&S.rvRank>=1,'同業排名第 '+S.rvRank+' 名');ok();chk(S.goals.y===Math.floor(S.t/360),'新的一年重新訂目標');
// 挖角
E("(()=>{['chief,1','field,1','qc,1'].forEach(x=>{window.__g.ACT.hireS(x)})})()");ok();const nS=S.staff.length;S.cev='poach';S.cevData=null;const it=E('inboxItems()').find(i=>i.k==='cev');chk(it&&/挖角/.test(it.t),'挖角事件：'+(it&&it.t));
const f=E('sById(S.cevData.f)');const s0=E('salary')(f);A.cev(0);ok();chk(f.rs>1.14&&E('salary')(f)>s0&&S.staff.length===nS,'加薪 15% 留人');
S.cev='poach';S.cevData=null;E('inboxItems()');A.cev(2);ok();chk(S.staff.length===nS-1,'祝福他：員工離職');
// 對手周轉不靈
S.cev='rvdist';S.cevData=null;S.ap=5;const m0=S.mkt.length;E('inboxItems()');A.cev(0);ok();chk(S.mkt.length>m0&&S.mkt.some(x=>x.rvFrom),'對手周轉不靈：拜訪業主帶回案子');
chk(!errs.length,'沒有錯誤'+(errs.length?'：'+errs[0]:''));
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
