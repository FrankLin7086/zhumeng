// 自建自售：建設子公司、土地開發分析法、買地、合建、建照、開工、融資、銷售、交屋、完銷
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;Object.assign(S,{tier:2,rep:80,cash:3e8,crews:6,ap:9,done:20,won:true,capital:1.2e7,pe:true,bossSafe:true});S.decl={net:1e9,t:S.t};
const R=()=>{E('dirty=true;render()')};
A.tab('market');R();chk(!d.querySelector('[data-a=mtab]'),'丙等沒有自建案分頁');
S.tier=3;R();chk(!!d.querySelector('[data-a=mtab]'),'乙等出現「自建案」分頁');
A.mtab('dev');R();const cash0=S.cash;S.cash=1e7;R();chk(d.querySelector('[data-a=devSetup]').disabled,'現金不到 2,000 萬不能設立子公司');
S.cash=cash0;A.devSetup();ok();chk(S.devCo&&S.lands.length===2,'設立建設子公司，出現 2 筆土地案源');
// 土地開發分析法
let L=E('genLand()');L.k='buy';L.rg=1;L.ask=Math.round(L.St*.5);delete L.jv;S.lands=[L];
const v1=E(`landCalc(S.lands[0],.08).V`),v2=E(`landCalc(S.lands[0],.2).V`);chk(v1>v2,'利潤率 R 設越高，最高可出地價越低');
const c=E('landCalc(S.lands[0],.15)');chk(Math.abs(c.V-(c.S0/1.15/(1+c.i)-(c.C+c.M)))<1,'V＝S÷(1＋R)÷(1＋i)－(C＋M)');
A.lopen(String(L.id));R();chk(/最高可出地價/.test(d.body.textContent)&&/土地開發分析法/.test(d.body.textContent),'土地卡顯示最高可出地價與公式說明');
chk(E(`PROD.lux.c`)*E('jobLimit()')*.75/.92<=E('jobLimit()'),'最大的建案內部合約也在單案上限內');
// 買地
const nw0=E('netWorth()'),c1=S.cash,need=L.ask*.6+c.M*.3;A.landBuy(String(L.id));ok();const D=S.devs[0];
chk(D&&Math.abs(c1-S.cash-need)<2,'買地先付地價六成＋設計費');chk(Math.abs(D.loanL-L.ask*.4)<2,'土地融資撥四成');
chk(Math.abs(E('netWorth()')-nw0)<10,'買地前後淨值不變（現金換成存貨）');
// 建照（途中的建案事件依預設處理）
const solve=()=>{S.devs.forEach(x=>{if(x.ev)A.devEv(String(x.id))});if(S.res)A.resPick('a');const p=S.jobs.find(x=>x.wait);if(p)A.choose(p.id+',0');const a=S.jobs.find(x=>x.phase==='accept');if(a)A.accept(a.id+',all');if(S.cev)A.cev('0');ok()};
for(let i=0;i<500&&D.phase==='design';i++){solve();g.advance(1);ok()}chk(D.phase==='ready'&&D.salesOn,'建照核發、預售開賣');
chk(E('inboxItems()').some(x=>x.k==='dv'+D.id),'待批示出現「可以開工」');
const c2=S.cash;A.tab('market');A.mtab('dev');E('dirty=true;render()');const sb=[...d.querySelectorAll('[data-a=devStart]')].find(b=>!b.disabled);chk(sb&&sb.dataset.x==String(D.id),'自建案卡片的「開工」按鈕帶著建案編號');sb.click();ok();const J=S.jobs.find(p=>p.dev===D.id);
chk(J&&J.own==='dev'&&J.price<=E('jobLimit()'),'開工：自家營造承攬，內部合約在單案上限內');chk(Math.abs(S.cash-c2-L.ask*.1)<2,'動工後撥最後一成土地融資');
Object.assign(J,{phase:'work',crew:'std',mat:'batch'});
// 施工到交屋
let seenTrust=0,guard=0,nwPrev=E('netWorth()'),pl0=S.yrPL||0,jump=0;
while(S.devs.length&&guard++<4000){solve();S.jobs.filter(x=>x.phase==='proc').forEach(x=>Object.assign(x,{phase:'work',crew:'std',mat:'batch'}));
  const sold0=D.sold,dl=D.delivered;g.advance(1);ok();if(S.cash<5e7)S.cash+=1e8;
  if(guard===50)chk(D.loanB>0&&Math.abs(D.loanB-(J.spent+J.extra)*.6)<1e5,'營建融資依投入成本撥六成');
  if(!D.built&&D.col>0&&D.col>D.rel+1)seenTrust=1;}
chk(seenTrust,'預售：買方繳自備款，開發信託依工程進度撥出（施工中信託帳戶有留款）');
chk(!errs.length,'執行沒有錯誤'+(errs.length?'：'+errs[0]:''));
chk(D.phase==='done'&&S.devHist&&S.devHist.length===1,`完銷，記入建案紀錄（${guard} 天）`);
const h=S.devHist[0];chk(h&&h.rev>0&&Math.abs(D.rev-D.cogs-h.pl)<1,`損益＝銷售總額－總成本（營收 ${Math.round(h.rev/1e4)} 萬，損益 ${Math.round(h.pl/1e4)} 萬）`);
chk(D.loanL+D.loanB===0,'融資全部還清');
// 合建
L=E('genLand()');L.rg=0;L.k='jv';L.jv=[.3,.325,.35];delete L.ask;S.lands=[L];const rnd=w.Math.random;w.Math.random=()=>.05;A.landJV(L.id+',2');w.Math.random=rnd;ok();
const J2=S.devs.find(x=>x.k==='jv');chk(J2&&J2.share===.35&&J2.loanL===0,'合建：建商分 35%，不用買地、沒有土地融資');
// 18 個月未動工
L=E('genLand()');L.k='buy';L.ask=Math.round(L.St*.3);delete L.jv;S.lands=[L];S.tier=4;S.capital=1e8;A.landBuy(String(L.id));ok();const D3=S.devs.find(x=>x.k==='buy');const lo=D3.loanL;
g.advance(560);ok();chk(D3.recalls===1&&D3.loanL<lo&&D3.rate>.03,'買地 18 個月沒動工：收回一成本金、利率加碼');
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
