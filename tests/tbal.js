// v1.17.0 平衡修正：自己帶點工上限、折扣上限、大案訂金與保固金、整建維護補助款、民間糾紛事件、勘查特性、上課進度
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;S.mode='real';S.done=10;S.tier=2;S.cash=5e8;S.rep=80;S.crews=8;S.ap=5;S.sk.bargain=10;S.cb=.03;S.decl=Object.assign({},S.decl||{},{net:5e8});
const R0=w.Math.random;
// 產生指定案型並得標
function mk(ty,price){ok();let j;for(let k=0;k<400;k++){j=E('genJob()');if(j.ty===ty)break}j.price=price;S.mkt.push(j);w.Math.random=()=>0;A.bid(j.id+',mid,none');w.Math.random=R0;if(!S.jobs.some(p=>p.id===j.id))console.log('bid fail',S.modals.map(m=>m.title),S.jobs.length,S.crews);ok();return S.jobs.find(p=>p.id===j.id)}
// 1+2 自己帶點工、折扣上限
let p=mk('pri_renov',2e7);chk(p&&p.cost0>0,'得標時記下基準成本');
A.crew(p.id+',self');chk(p.crew!=='self','2,000 萬的案子不能選自己帶點工');
p.crew='cheap';p.mat='bulk';p.phase='proc';A.haggle&&0;
E(`startWork(${p.id})`);ok();
A.haggle(p.id);ok();
chk(p.cost>=p.cost0*.92-1,`折扣合計不超過 8%（基準 ${Math.round(p.cost0)}，現在 ${Math.round(p.cost)}）`);
// 小案可以自己帶點工
let q=mk('pri_renov',2.5e6);q.phase='proc';A.crew(q.id+',self');chk(q.crew==='self','300 萬以下可以自己帶點工');
// 3 大案訂金、保固金
const big=[];for(let k=0;k<300;k++){const j=E('genJob()');if(TYPES_own(j)==='pri'&&j.price>=1e7&&j.pay.k==='pri')big.push(j)}
function TYPES_own(j){return E(`TYPES['${j.ty}'].own`)}
chk(big.length>5&&big.every(j=>(j.pay.d||0)<=.2&&j.pay.g===.05),`1,000 萬以上民間案訂金不超過 20%、有 5% 保固金（${big.length} 件）`);
const t=E(`payTerms({k:'pri',d:.2,g:.05,n:6})`);chk(Math.abs(t.reduce((a,x)=>a+x.pct,0)-1)<1e-9&&t.some(x=>x.label==='保固金'&&x.delay>=120),'付款加總 100%，保固金保固期滿才收');
// 4 補助款
chk(p.pays.filter(x=>x.gov).length===2&&Math.abs(p.pays.reduce((a,x)=>a+x.pct,0)-1)<1e-9,`整建維護案有兩期補助款，加總 100%（補助 ${Math.round(p.pays.filter(x=>x.gov).reduce((a,x)=>a+x.pct,0)*100)}%）`);
function mkSubs(){return 0}
chk(p.pays.filter(x=>x.gov).every(x=>x.delay>=45),'補助款至少晚 45 天');
// 5 糾紛事件
const cards=E('CARDS').map(c=>c.id);chk(cards.includes('hoa')&&cards.includes('tailcut'),'民間案新增住戶反對、管委會尾款事件');
p.wait='tailcut';const pen0=p.pen||0;A.choose(p.id+',0');ok();chk((p.pen||0)-pen0===Math.round(p.price*.03),'讓步會從尾款扣合約價 3%');
// 6 勘查
const j2=E('genJob()');j2.tr=[];S.mkt.push(j2);E(`scout(${j2.id},'site')`);chk(/誤差從/.test(S.modals.map(m=>m.body||'').join('')+d.body.innerHTML),'勘查沒發現問題也會顯示誤差縮小多少');ok();
// 8 上課
const sp0=S.sp;for(let i=0;i<4;i++){S.ap=5;A.study()}ok();chk(S.sp===sp0+1&&(S.studyN||0)===0,'上課 4 次換 1 點專長');
console.log('errs',errs.slice(0,3));if(!fail)console.log('通過 全部');process.exit(fail?1:0);
