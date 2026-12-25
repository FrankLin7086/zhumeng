// 跨工地資源衝突（吊車撞期）與自建案事件
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;Object.assign(S,{tier:3,rep:80,cash:5e8,crews:8,ap:9,done:20,won:true,capital:1.2e7,pe:true,bossSafe:true,cevNext:1e9,eraNext:1e9});S.decl={net:1e10,t:S.t};
const rnd=w.Math.random;const mk=(ty,prog)=>{const j=E('genJob()');j.ty=ty;j.name=ty+S.nid;j.price=5e7;j.dur=200;j.tr=[];j.pay={k:'pri',d:0,n:4};delete j.floor;S.mkt=[j];w.Math.random=()=>.001;A.bid(j.id+',mid,none');w.Math.random=rnd;ok();const p=S.jobs[S.jobs.length-1];Object.assign(p,{phase:'work',crew:'std',mat:'batch',prog,ev:[],seg:null});return p};
const force=()=>{S.resNext=0;w.Math.random=()=>.001;g.advance(.2);w.Math.random=rnd;ok()};
// 條件
const r1=mk('repair',30);force();chk(!S.res,'只有一個工地、案型不需要吊車：不會撞期');
const p1=mk('pri_apt',30);force();chk(!S.res,'只有一個需要吊車的工地：不會撞期');
const p2=mk('pri_fac',45);force();chk(S.res&&[p1.id,p2.id].includes(S.res.a)&&[p1.id,p2.id].includes(S.res.b),'兩個在結構階段的工地：吊車撞期');
chk(E('inboxItems()').some(x=>x.k==='rs'),'沒派駐人員：留給老闆決定，出現在待批示');
E("tab='home';dirty=true;render()");chk(/吊車公司剛剛打來/.test(d.body.textContent)||E('inboxItems()').find(x=>x.k==='rs').body.includes('吊車公司'),'事件畫面有兩案比較與選項');
// 選先給 a
let a=S.jobs.find(x=>x.id===S.res.a),b=S.jobs.find(x=>x.id===S.res.b);const db=S.res.db,c0=S.cash,eb=b.extra,dl=b.deadline,fee=E('resDelay(S.jobs.find(x=>x.id===S.res.b),S.res.db)').fee;
A.resPick('a');ok();chk(b.phase==='hold'&&Math.abs(c0-S.cash-fee)<1&&Math.abs(b.extra-eb-fee)<1,`先給「a」：b 停工 ${db} 天、付改期費 ${fee}`);
chk(b.deadline===dl,'停工不會展延期限（延誤會變成逾期風險）');
const pb=b.prog;g.advance(db+.5);ok();chk(b.phase==='work'&&b.prog>pb,'時間到 b 復工');
chk(!S.res&&S.resNext>S.t,'有冷卻時間');S.resNext=0;w.Math.random=()=>.001;g.advance(.2);w.Math.random=rnd;ok();chk(!S.res,'同一組工地 60 天內不會再撞');
// 加調
p1.resT=p2.resT=-1e9;force();const c1=S.cash,ea=a.extra+b.extra,rent=E('resOpts(S.res)').o[2].cash;A.resPick('rent');ok();chk(Math.abs(c1-S.cash-rent)<1&&Math.abs(a.extra+b.extra-ea-rent)<1&&a.phase==='work'&&b.phase==='work',`緊急加調一台：付 ${rent}，兩邊照進度`);
// 逾期沒決定
p1.resT=p2.resT=-1e9;force();g.advance(3.5);ok();chk(!S.res&&S.log.some(l=>/阿坤師先照最省的做/.test(l.m||l)),'3 天沒決定：阿坤師照影響最小的做');
// 主管自動處理
p1.resT=p2.resT=-1e9;['field,1','field,1'].forEach(x=>{A.hireS(x);ok()});const st=S.staff.filter(f=>f.k==='field');p1.st=[st[0].id];p2.st=[st[1].id];S.pol=Object.assign({},S.pol,{cap:5e6,ev:true});
g.advance(7);ok();p1.resT=p2.resT=-1e9;force();chk(!S.res&&S.log.some(l=>/工務主管處理吊車撞期/.test(l.m||l)),'兩個工地都有派駐、在核決上限內：工務主管自動處理');
// 離線
p1.resT=p2.resT=-1e9;S.pol.cap=1;S.resNext=0;w.Math.random=()=>.001;g.advance(.2,true);w.Math.random=rnd;g.advance(4,true);ok();chk(!S.res,'離線時也會處理，不卡住');
chk(!errs.length,'吊車：執行沒有錯誤'+(errs.length?'：'+errs[0]:''));
// 自建案事件：每個事件的每個選項都能執行，且淨值變動合理
S.jobs=[];S.res=null;S.resNext=1e9;A.tab('market');A.mtab('dev');S.cash=5e8;S.ap=9;A.devSetup();ok();
const DEV=E('DEVEV');let bad=0,n=0;
for(const e of DEV)for(let i=0;i<e.ch.length;i++){let L=E('genLand()');L.k=e.k==='jv'?'jv':'buy';if(L.k==='jv'){L.rg=0;L.jv=[.3,.32,.35];delete L.ask}else{L.ask=Math.round(L.St*.4);delete L.jv}S.lands=[L];S.devs=[];S.cash=5e8;S.ap=9;
  if(L.k==='buy')A.landBuy(String(L.id));else{w.Math.random=()=>.01;A.landJV(L.id+',0');w.Math.random=rnd}ok();const D=S.devs[0];
  Object.assign(D,{phase:e.ph[0],salesOn:true,sold:4,sv:4*E('unitP(S.devs[0])'),col:1e6,rel:5e5,guar:'peer',q:80,delivered:['stock'].includes(e.ph[0])});if(e.id==='cool')S.era={id:'cool',until:S.t+300};
  E(`devEvSet(S.devs[0],DEVEV.find(x=>x.id==='${e.id}'))`);const nw=E('netWorth()');try{A.devEv(D.id+','+i);ok();n++}catch(x){bad++;console.log(e.id,i,x.message)}if(!isFinite(E('netWorth()'))||!isFinite(S.cash))bad++;S.era=null}
chk(!bad&&n>=25,`自建案事件 ${DEV.length} 張、${n} 個選項都能執行`);
// 預設處理
let L=E('genLand()');L.k='buy';L.ask=Math.round(L.St*.4);delete L.jv;S.lands=[L];S.devs=[];A.landBuy(String(L.id));ok();const D=S.devs[0];E("devEvSet(S.devs[0],DEVEV[0])");chk(E('inboxItems()').some(x=>x.k==='de'+D.id),'建案事件出現在待批示');
const pt=D.permitT;g.advance(10.5);ok();chk(!D.ev&&D.permitT>pt,'10 天沒決定，小美照預設處理（建照延後）');
// 解約的帳
S.devs=[];L=E('genLand()');L.k='buy';L.ask=Math.round(L.St*.4);delete L.jv;S.lands=[L];A.landBuy(String(L.id));ok();const D2=S.devs[0];Object.assign(D2,{phase:'build',salesOn:true,sold:2,sv:2e7,col:4e6,rel:2e6,guar:'trust'});
const nw0=E('netWorth()'),pl0=S.yrPL||0;E("devEvSet(S.devs[0],DEVEV.find(x=>x.id==='cancel'))");A.devEv(D2.id+',0');ok();const keep=Math.min(2e6,1e7*.15);
chk(D2.sold===1&&Math.abs(E('netWorth()')-nw0-keep)<2&&Math.abs((S.yrPL||0)-pl0-keep)<2,'買方解約：沒收的部分認列收入，其餘退還，淨值只增加沒收的金額');
// 舊存檔相容
const blob=E('saveBlob()'),o=JSON.parse(blob);delete o.S.res;delete o.S.resNext;delete o.S.devs;delete o.S.devCo;E(`applySave(${JSON.stringify(o)})`);ok();g.advance(2);ok();chk(!errs.length,'舊存檔（沒有新欄位）可以讀取並繼續'+(errs.length?'：'+errs[0]:''));
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
