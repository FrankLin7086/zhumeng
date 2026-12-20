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
// 募資收緊
Object.assign(S,{raiseT:undefined,raiseDue:null,raisePen:0,ap:5});S.plHist=[{t:0,pl:-1e6,cap:E('capitalNow()')}];
chk(Math.abs(E('ppRate()')-.7)<1e-9,'去年虧損：私募七折');
S.plHist=[{t:0,pl:E('capitalNow()')*.07,cap:E('capitalNow()')}];chk(Math.abs(E('ppRate()')-.9)<1e-9,'去年獲利達 6%：九折');
E('genOffers()');const o1=S.offers[0],cap2=E('capitalNow()');A.offer(String(o1.id));ok();chk(E('capitalNow()')>cap2&&S.raiseDue,'接受投資人增資並記下獲利承諾');
chk(S.offers.length===0,'增資後名單清空');E('S.offT=0;genOffers()');chk(S.offers.length===0,'一年內不會有投資人上門');
const cap3=E('capitalNow()');S.ap=5;A.privPl('0.1');ok();chk(E('capitalNow()')===cap3,'一年內也不能私募');
// 承諾沒做到
const rr0=S.rep;S.raiseDue={y:Math.floor(S.t/360)-1,cap:1e8,amt:2e7};S.plHist.push({t:S.t,pl:1e6,cap:1e8});E('raiseReview()');
chk(S.raisePen===1&&S.rep===rr0-3,'增資後獲利沒達 5%：信譽 −3、下次更貴');
chk(Math.abs(E('ppRate()')-.7)<1e-9,'懲罰一次：去年有賺八折再少一折＝七折');
console.log('errs',errs.slice(0,3));process.exit(fail?1:0);
