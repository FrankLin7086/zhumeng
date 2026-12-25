// 丙等起工班款月結：施工不扣現金、20 日估驗、次月 26 日付款、10% 保留款、拖款的代價
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;S.cevNext=S.eraNext=S.resNext=S.mktNext=1e9;S.done=5;S.pol=Object.assign({},S.pol||{},{bid:false});
const job=()=>{const p={id:S.nid++,name:'月結測試'+S.nid,ty:'wall_p',own:'pri',price:1.2e7,cost0:1e7,cost:1e7,dur:200,prog:1,phase:'work',deadline:S.t+400,t0:S.t,spent:0,extra:0,q:85,rec:80,pays:[],ev:[],used:[],tr:[],st:[]};S.jobs.push(p);return p};
const run=n=>{for(let i=0;i<n*2;i++){S.cev=null;S.jobs.forEach(p=>p.wait=null);g.advance(.5,false);ok()}};
// 工程行：做多少付多少
S.tier=0;S.cash=5e7;const a=job();const oh=E('overhead()');const c0=S.cash;run(5);chk(c0-S.cash>a.spent*.9,'工程行：施工成本當天從現金扣');S.jobs=[];
// 丙等：月結
S.tier=2;S.t=Math.floor(S.t/30)*30+30+1;S.month=Math.floor(S.t/30);S.payCut=null;S.cash=5e7;const b=job();const c1=S.cash;run(10);
chk(b.spent>0&&c1-S.cash<b.spent*.3,`丙等：施工 ${Math.round(b.spent)} 元，現金只少 ${Math.round(c1-S.cash)}（管銷）`);
chk(E('payOwed()')>=b.spent-1,'應付款計入：'+Math.round(E('payOwed()')));
run(15);const bill=(S.pay||[]).find(x=>x.pid===b.id);chk(bill&&Math.abs(bill.due-(S.payCut-30+36))<1,'20 日估驗後產生帳單，36 天後到期');
chk(bill&&b.retH>0&&Math.abs(b.retH/(bill.amt+b.retH)-.1)<.01,'扣 10% 保留款');
chk(S.modals.length===0,'第一次月結說明已關閉');
const amt=bill.amt,cBefore=S.cash;S.t=bill.due-.1;run(1);chk(!S.pay.includes(bill),'到期且現金夠：小美自動付清');
// 現金不夠：進待批示
S.t=Math.floor(S.t/30)*30+20;run(30);const b2=S.pay.find(x=>x.pid===b.id);S.cash=0;S.t=b2.due-.1;run(1);chk(b2.ask,'現金不夠：等你決定');
const items=E('inboxItems()');chk(items.some(i=>i.k==='py'+b2.id),'待批示出現工班款');
const q0=b.q,a0=b2.amt;A.payB(b2.id+',late');chk(b.q===q0-2&&b2.amt>a0&&b.slowU>S.t&&!b2.ask,'延後一個月：品質 −2、多付 1%、進度變慢');
A.payB(b2.id+',half');chk(b2.late===2,'可以再先付一半');A.payB(b2.id+',late');chk(!S.pay.includes(b2),'拖兩次後只能全額付清');
// 結案時保留款
const ret=b.retH;b.prog=100;E('payFlush')(b);chk(S.pay.some(x=>x.ret&&x.pid===b.id&&Math.abs(x.amt-ret)<2),'結案後保留款排入 30 天後付款');
A.tab('fin');E('dirty=true;render()');chk(/應付工班款/.test(d.body.textContent),'財務分頁顯示應付工班款');
chk(!errs.length,'沒有錯誤'+(errs.length?'：'+errs[0]:''));
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
