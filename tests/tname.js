// 公司名稱依等級、改名費用；增資額度隨估值；私募
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;const rn=n=>{E(`tab='life';ltab='biz';tipOpen='rn';dirty=true;render()`);const i=d.getElementById('rnIn');i.value=n;A.rename();ok()};
chk(S.firm==='塔可工程行','開局叫「塔可工程行」');
rn('築夢');chk(S.firm==='築夢工程行','工程行可以免費改名');
S.tier=1;E('render()');chk(S.firm==='築夢土木包工業','升土木包工業自動換名稱');
S.tier=2;E('render()');chk(S.firm==='築夢營造有限公司','丙等起叫營造有限公司');
S.cash=1e7;S.ap=5;const c0=S.cash,r0=S.rep;rn('大成');chk(S.firm==='大成營造有限公司'&&c0-S.cash===3e5&&S.rep===r0-2,'丙等改名要付 30 萬、信譽 −2');
S.ipo=1;E('render()');chk(S.firm==='大成營造股份有限公司','登錄興櫃後改為股份有限公司');
// 舊存檔
delete S.brand;S.firm='塔可工程行';S.ipo=0;E('render()');chk(S.firm==='塔可營造有限公司','舊存檔讀進來依目前等級換名稱');
// 增資額度
Object.assign(S,{tier:3,rep:85,capital:9.2e7,cash:6.6e7,own:1,ap:5});S.decl={net:9.2e7};E('genOffers()');const V=E('valuation()');
const vc2=S.offers.find(o=>o.k==='vc');chk(vc2&&vc2.amt>=V*.15-1e5,`投資公司出資隨估值放大（估值 ${Math.round(V/1e4)} 萬，出資 ${Math.round(vc2.amt/1e4)} 萬）`);
const own0=S.own,cap0=E('capitalNow()');A.privPl('0.2');ok();chk(E('capitalNow()')>cap0+V*.19&&S.own<own0&&S.own>.51,'私募 20%：資本額增加、持股下降');
const cap1=E('capitalNow()');S.ap=5;A.privPl('0.1');ok();chk(E('capitalNow()')===cap1,'180 天內不能再辦私募');
console.log('errs',errs.slice(0,3));process.exit(fail?1:0);
