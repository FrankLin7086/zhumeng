// 介面回歸測試：透過畫面上的按鈕操作（不是直接呼叫函式），對應 ChatGPT 第三輪的驗收標準
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const HTML=fs.readFileSync(process.env.HTML||require('path').join(__dirname,'..','index.html'),'utf8');
const res=[];const ok=(name,cond,info='')=>res.push([cond?'✅':'❌',name,info]);
function boot(){const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
  const dom=new JSDOM(HTML,{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};{let a=(+process.env.SEED||1)*2654435761>>>0;w.Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};w.__rnd=w.Math.random}
  const click=(sel,i=0)=>{const b=[...d.querySelectorAll(sel)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
  const draw=()=>w.eval('dirty=true;render()');const close=()=>{let n=0;while(g.S.modals.length&&n++<40)g.ACT.ok();draw()};
  d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}
  draw();while(g.S.modals.length)g.ACT.ok();draw(); // 第一次進遊戲的模式詢問與開張說明先關掉
  return {w,d,g,click,draw,close,errs}}
// 1. 輕鬆與寫實模式下，三種私人報價都照選的價格送出，且不改變模式
for(const mode of ['easy','real'])for(const [i,bm] of [[0,'low'],[1,'mid'],[2,'high']]){const E=boot();const {g,d,click,draw,close,w}=E;draw();
  close();g.ACT.tab('life:set');draw();click('[data-a=modeAsk]');draw();const mb=click(`[data-a=gameMode][data-x=${mode}]`);close();if(!mb||g.S.mode!==mode){ok(`${mode} 切換模式按鈕`,false,g.S.mode);continue}g.ACT.tab('market');draw();
  const j=g.S.mkt.find(x=>!x.floor);if(!j){ok(`${mode} ${bm} 找到私人案`,false);continue}
  // 打開案子，進入報價
  g.S.mopen=j.id;draw();click(`[data-a=sel][data-x="${j.id}"]`);draw();
  const opts=[...d.querySelectorAll('[data-a=setMode]')];if(opts.length<3){ok(`${mode} 報價按鈕`,false,'找不到三個報價按鈕 '+opts.length);continue}
  const price=+(opts[i].textContent.match(/([\d.]+) 萬/)||[])[1]*1e4;opts[i].click();draw();
  w.Math.random=()=>0.001;click('[data-a=send]');w.Math.random=w.__rnd;
  if(g.S.modals.some(m=>m.title==='低於公司毛利目標')){click('[data-a=send][data-x=go]')}
  const p=g.S.jobs.find(x=>x.id===j.id);
  ok(`${mode} 模式・${bm} 報價：模式不變、價格相符`,g.S.mode===mode&&g.S.sel==null&&p&&Math.abs(p.price-price)<=5000,`模式 ${g.S.mode}，畫面 ${price}，成交 ${p&&p.price}`)}
// 2. 公共工程的應收款不會觸發「上包財務吃緊」；分包才會
{const {g,w}=boot();g.S.recv=[{id:900,pid:1,amt:310000,label:'公共估驗',sub:false,pub:true,due:g.S.t+20,term:0}];ok('公共工程不觸發上包財務吃緊',!w.eval("CEV.find(c=>c.id==='shaky').cond()"));
 g.S.recv.push({id:901,pid:2,amt:200000,label:'分包估驗',sub:true,due:g.S.t+20,term:0});ok('分包應收款會觸發',!!w.eval("CEV.find(c=>c.id==='shaky').cond()"))}
// 3. 折讓認列：施工中工程的應收款打九折，損失進入該工程成本；結案後的進入年度損益
{const {g,w,close}=boot();g.ACT.gameMode('real');close();w.Math.random=()=>0.001;g.ACT.bid(g.S.mkt.find(x=>!x.floor).id+',mid,none');w.Math.random=w.__rnd;close();const p=g.S.jobs[0];
 g.S.recv.push({id:902,pid:p.id,amt:300000,label:'估驗',sub:true,due:g.S.t+20,term:0});const e0=p.extra;const f=w.eval("CEV.find(c=>c.id==='shaky').ch[0].f");f();
 ok('施工中工程的折讓計入工程成本',p.extra-e0===30000,`工程成本增加 ${p.extra-e0}`);
 g.S.recv.push({id:903,pid:99999,amt:100000,label:'舊案估驗',sub:true,due:g.S.t+20,term:0});g.S.recv=g.S.recv.filter(r=>r.id===903);const y0=g.S.yrPL;f();ok('已結案工程的折讓計入年度損益',Math.round(y0-g.S.yrPL)===10000,`年度損益減少 ${Math.round(y0-g.S.yrPL)}`);
 const c0=g.S.cash,y1=g.S.yrPL;w.eval("expense(20000)");ok('公司費用同時扣現金與年度損益',c0-g.S.cash===20000&&Math.round(y1-g.S.yrPL)===20000)}
// 4. 只有銀行保證書時，公司畫面的借款為 0
{const {g,d,w,draw,close}=boot();for(let i=0;i<1;i++){g.ACT.cheatTier();close()}g.S.cash=5e6;g.S.loans=[];
 g.S.jobs.push({id:777,name:'測試公共',own:'pub',price:2e6,pbOn:'bank',pbAmt:163000,phase:'work',prog:10,cost:1.6e6,spent:0,extra:0,pen:0,dur:60,t0:g.S.t,deadline:g.S.t+60,st:[],used:[],pays:[],rec:30,q:80});
 g.ACT.tab('life');g.S.ltab='biz';draw();const t=d.getElementById('main').textContent;const m=t.match(/借款([\d.]+) 萬/);ok('只有保證書時借款顯示 0',m&&+m[1]===0&&/保證書占用額度16\.3 萬/.test(t),m?m[0]:'找不到借款欄')}
// 5. 開啟授權後，手動得標的公共工程會自動開工（時間不會卡住）
{const {g,w,close,draw}=boot();g.ACT.cheatTier();close();g.S.cash=5e6;g.ACT.hireS('field,1');close();g.S.bossSafe=true;g.S.pol=Object.assign({},g.S.pol,{prep:true});
 let j;for(let k=0;k<50&&!j;k++){w.eval('refreshMarket()');j=g.S.mkt.find(x=>x.floor&&!x.tk&&x.price<1.5e6&&!(x.tr||[]).includes('permit'))}
 if(!j)ok('自動開工',false,'沒有公共工程');else{w.Math.random=()=>0.99;g.ACT.pbid(j.id+',p85,go');w.Math.random=w.__rnd;close();const p=g.S.jobs.find(x=>x.id===j.id);
  g.S.spd=1;w.eval('autoPending()');ok('手動得標後自動開工',p&&p.phase==='work',`階段 ${p&&p.phase}${p&&p.esc?'，'+p.esc:''}`)}}
// 6. 驗收畫面：保固天數與工地分頁一致、信譽沒有長小數、上限依等級
{const {g,w,close,draw,d}=boot();g.ACT.cheatTier();close();g.S.cash=5e6;g.ACT.hireS('field,1');close();g.S.bossSafe=true;g.S.pol=Object.assign({},g.S.pol,{prep:true,ev:true,acc:true,claim:true});
 let j;for(let k=0;k<50&&!j;k++){w.eval('refreshMarket()');j=g.S.mkt.find(x=>x.floor&&!x.tk&&x.price<1.5e6&&!(x.tr||[]).includes('permit'))}
 w.Math.random=()=>0.99;g.ACT.pbid(j.id+',p85,go');w.Math.random=w.__rnd;close();const p=g.S.jobs.find(x=>x.id===j.id);w.eval('autoPending()');
 p.prog=99.9;let m=null;for(let k=0;k<200&&!m;k++){if(p.wait)g.ACT.choose(p.id+',0');if(g.S.cev)g.ACT.cev(0);if(p.phase==='accept')g.ACT.accept(p.id+',all');g.S.claims.slice().forEach(c=>g.ACT.claim(c.id));
  g.advance(.5,false);m=g.S.modals.find(x=>x.title==='驗收結案');if(!m)g.S.modals=g.S.modals.filter(x=>x.title!=='驗收結案')}
 const body=m?m.body:'';const wr=g.S.warr.find(x=>x.id===p.id);
 ok('驗收畫面保固天數與保固清單一致',m&&/保固期 180 天/.test(body)&&wr&&Math.round(wr.until-g.S.t)>=175,m?(body.match(/保固期 \d+ 天/)||[''])[0]+`／清單剩 ${wr&&Math.round(wr.until-g.S.t)} 天`:'沒有結案畫面');
 ok('驗收畫面沒有長小數',m&&!/\d\.\d{4,}/.test(body),(body.match(/\d\.\d{4,}/)||[''])[0]);
 close();g.ACT.tab('life');g.S.ltab='biz';draw();ok('信譽上限依等級顯示（土木包工業 76）',/信譽\d+ \/ 76/.test(d.getElementById('main').textContent))}
// 7. 不能投標的統包案，「加強服務建議書」停用且不扣行動力
{const {g,w,close,draw,d}=boot();for(let i=0;i<4;i++){g.ACT.cheatTier();close()}g.S.ap=9;let j;for(let k=0;k<300&&!j;k++){w.eval('refreshMarket()');j=g.S.mkt.find(x=>x.tk&&x.price*.95>w.eval('jobLimit()'))}
 if(!j)ok('統包超額測試',false,'沒有超額統包案');else{g.ACT.tab('market');g.S.mopen=j.id;draw();const b=d.querySelector(`[data-a=tkProp][data-x="${j.id}"]`);const ap0=g.S.ap;g.ACT.tkProp(j.id);ok('超額統包：建議書按鈕停用、不扣行動力',b&&b.disabled&&g.S.ap===ap0)}}
// 8. 甲等剛升級時，案源一定有接得了的案子；同批案名不重複
{const {g,w,close}=boot();for(let i=0;i<4;i++){g.ACT.cheatTier();close()}let bad=0,dup=0;for(let k=0;k<200;k++){w.eval('refreshMarket()');if(!g.S.mkt.some(x=>w.eval('jobFits')(x)))bad++;const ns=g.S.mkt.map(x=>x.name);if(new Set(ns).size<ns.length)dup++}
 ok('甲等案源每次都有接得了的案子（200 次刷新）',bad===0,`沒有可接的 ${bad} 次`);ok('同批案源名稱不重複',dup===0,`重複 ${dup} 次`)}
// 9. 授權：穩健方針下，現場人員不會自行換次一級材料
{const {g,w}=boot();g.S.pol=Object.assign({},g.S.pol,{mode:'safe',cap:3e5});const card=w.eval("CARDS.find(c=>c.id==='squeeze')");const p={id:1,price:2e6,own:'pri',q:80,rec:50,st:[],used:[]};
 const i=w.eval('autoPick')(p,card);ok('穩健方針不會自動換次一級材料',i==null||!/次一級/.test(card.ch[i].l),i==null?'留給老闆':card.ch[i].l)}
// 10. 舊存檔：公共工程被標成分包的應收款，讀檔後會修正
{const {g,w}=boot();g.S.jobs.push({id:555,own:'pub',name:'舊公共',phase:'work',st:[],used:[],pays:[]});g.S.recv=[{id:904,pid:555,amt:1e5,label:'x',sub:true,due:0,term:0}];w.eval('migrate()');ok('舊存檔的公共工程應收款不再標為分包',g.S.recv[0].sub===false)}
// ===== 第四輪（v1.16.0） =====
// 11. 只收到訂金，不能產生可轉增資的盈餘
{const {g,w,close}=boot();g.ACT.cheatTier();close();g.S.jobs=[];g.S.recv=[];g.S.claims=[];g.S.loans=[];g.S.warr=[];g.S.cash=1e6;g.S.capital=1e6;const r0=w.eval('retained()');
 g.S.jobs.push({id:801,name:'訂金測試',own:'pri',price:3e6,cost:2.5e6,spent:0,extra:0,pen:0,prog:0,phase:'work',dur:60,t0:g.S.t,deadline:g.S.t+70,st:[],used:[],ev:[],rec:30,q:80,pays:[{at:0,pct:.5,fired:true,label:'訂金',delay:0},{at:100,pct:.5,fired:false,last:true,label:'尾款',delay:5}]});g.S.cash+=1.5e6;
 const r1=w.eval('retained()');ok('只收訂金不增加可轉增資盈餘',r1<=r0+1,`收訂金前 ${r0}，收訂金後 ${r1}，預收款負債 ${w.eval('unearned()')}`);
 const c0=w.eval('capitalNow()');g.ACT.capRe();ok('只收訂金時按盈餘轉增資，資本額不變',w.eval('capitalNow()')===c0)}
// 12. 銀行收傘只提前超額部分；切換模式不改變評估結果
{const {g,w,close}=boot();g.ACT.gameMode('real');g.ACT.cheatTier();close();g.S.cash=5e6;const lim=w.eval('bankLimit()'),amt=Math.floor(lim*.7/1e4)*1e4;g.S.loans=[{id:9001,kind:'bank',amt,rate:.0035,due:g.S.t+300}];g.S.yrPL=-10000;g.S.modals=[];w.eval('bankReview()');
 const lim2=w.eval('bankLimit()'),over=Math.max(0,amt-lim2),called=g.S.loans.filter(l=>l.due<=g.S.t+30).reduce((a,l)=>a+l.amt,0),tot=g.S.loans.reduce((a,l)=>a+l.amt,0);
 ok('銀行收傘只提前超額部分',tot===amt&&called>=over&&called<=over+10000,`借 ${amt}，新額度 ${lim2}，超額 ${over}，提前到期 ${called}`);close();
 g.ACT.gameMode('easy');g.ACT.gameMode('real');close();ok('切換模式後額度維持收傘後的數字',w.eval('bankLimit()')===lim2)}
// 13. 低價搶標、統包不會蓋掉已排入的重大事件，且觸發點足夠
{const {g,w}=boot();g.ACT.gameMode('real');const mk=()=>({id:g.S.nid++,own:'pri',price:2e8,prog:0,ev:[{at:30,done:false}],chain:[]});
 const j=mk();g.S.jobs.push(j);w.Math.random=()=>0.01;g.S._low=1;w.eval('award(2e8)');w.Math.random=w.__rnd;
 ok('低價搶標保留業主資金與重大事故事件',j.chain.includes('ownerbust')&&j.chain.some(c=>/^big/.test(c))&&j.chain.includes('squeeze'),j.chain.join(','));
 ok('事件觸發點不少於排入的事件',j.ev.filter(e=>!e.done).length>=j.chain.length,`${j.ev.length} 個觸發點／${j.chain.length} 個事件`);
 const k=mk();k.chain=['bigacc'];w.eval('addChain')(k,'tkreview');ok('統包事件附加在既有事件之後',k.chain[0]==='bigacc'&&k.chain.includes('tkreview'))}
// 14. 預估墊款隨報價方式改變
{const E=boot();const {g,d,draw,close,click}=E;close();let j=g.S.mkt.find(x=>!x.floor);g.S.done=1;g.ACT.tab("market");g.S.mopen=j.id;draw();click(`[data-a=sel][data-x="${j.id}"]`);draw();
 const read=()=>{const m=d.getElementById('main').textContent.match(/大約要墊([\d.]+) 萬/);return m?+m[1]:null};const vals=[];for(const i of [0,1,2]){[...d.querySelectorAll('[data-a=setMode]')][i].click();draw();vals.push(read())}
 ok('三種報價的預估墊款會重算',vals[0]>=vals[1]&&vals[1]>=vals[2]&&(vals[0]>vals[2]||vals[0]===0),vals.join(' / '))}
// 15. 新手好案的票期顯示與實際付款一致
{const {g,d,draw,close,w}=boot();close();const j=g.S.mkt.find(x=>x.newbie&&w.eval(`TYPES['${x.ty}'].own`)==='sub');if(!j)ok('新手分包案票期',true,'這組種子沒有新手分包案，略過');else{j.who='照規矩營造';g.ACT.tab('market');g.S.mopen=j.id;draw();const t=d.getElementById('main').textContent;
 w.Math.random=()=>0.001;g.ACT.bid(j.id+',mid,none');w.Math.random=w.__rnd;const p=g.S.jobs.find(x=>x.id===j.id);ok('新手好案顯示付現且實際票期為 0',/新手好案優惠：原為 30 天票/.test(t)&&!/上包開 30 天期支票/.test(t)&&p&&p.term===0)}}
// 16. 民間借款手續費計入年度損益
{const {g,w}=boot();const y0=g.S.yrPL||0,c0=g.S.cash;w.eval("borrow('priv',300000)");ok('民間借款手續費計入年度損益',Math.round(y0-(g.S.yrPL||0))===9000&&g.S.cash-c0===291000)}
// 17. 缺失改善超過核決上限時交給老闆
{const {g,w}=boot();g.S.pol=Object.assign({},g.S.pol,{acc:true,cap:50000});const p={id:g.S.nid++,name:'大案',own:'pri',price:1e8,def:2,phase:'accept',rec:30,st:[],used:[],pays:[],ev:[],spent:0,extra:0};g.S.jobs.push(p);const c0=g.S.cash;w.eval('autoAcc')(p);
 ok('改善費超過核決上限不自動支出',p.phase==='accept'&&g.S.cash===c0&&/超過主管核決上限/.test(p.esc||''),p.esc);
 const q={...p,id:g.S.nid++,price:2e6};g.S.jobs.push(q);w.eval('autoAcc')(q);ok('上限內的缺失仍自動處理',q.phase!=='accept')}
// 18. 前期小鎮成長與第一案首頁
{const {g,w,d,draw,close}=boot();close();g.S.total=1.6e6;ok('累計完工 160 萬已是小聚落',w.eval('TOWN[townLv()][1]')==='小聚落');
 g.S.total=0;g.S.done=0;w.Math.random=()=>0.001;g.ACT.bid(g.S.mkt.find(x=>!x.floor).id+',mid,none');w.Math.random=w.__rnd;close();g.S.sp=1;g.ACT.tab('home');draw();const t=d.getElementById('main').textContent;
 ok('第一案開工後首頁先顯示工程進度與預估獲利',/工程進度/.test(t)&&/預估獲利/.test(t)&&t.indexOf('工程進度')<t.indexOf('專長點數'))}
// 19. 缺開工條件時時間照走；有職安管理員就不必老闆受訓（v1.16.1）
{const {g,w,close}=boot();g.ACT.cheatTier();close();g.S.bossSafe=false;g.S.staff=[];g.S.ap=0;g.S.cash=2e6;
 const p={id:g.S.nid++,name:'卡住測試',own:'pri',price:8e5,cost:6e5,spent:0,extra:0,pen:0,prog:0,phase:'proc',dur:30,t0:g.S.t,deadline:g.S.t+40,st:[],used:[],ev:[],pays:[],rec:30,q:80,crew:'std',mat:'batch',tr:[]};g.S.jobs=[p];
 ok('缺職安主管時不能開工，但時間不暫停',w.eval('startBlock')(p).length>0&&!w.eval('blocked()'));
 const t0=g.S.t;g.advance(5,false);close();ok('時間推進後行動力會回復',g.S.t>t0&&g.S.ap>=2,`行動力 ${g.S.ap}`);
 g.ACT.hireS('safe,0');close();ok('聘了職安管理員就能開工',!w.eval('startBlock')(p).some(x=>/職安業務主管/.test(x)))}
// 20. 承攬總額＝未完工工程造價扣除已估驗計價（認定辦法第 6 條；v1.16.2）
{const {g,w,close}=boot();g.ACT.cheatTier();close();g.S.award=[{t:g.S.t,amt:9e7}];
 g.S.jobs=[{id:1,price:4.1e7,pays:[{pct:.2,fired:true},{pct:.24,fired:true},{pct:.56,fired:false}]}];g.S.decl={net:3.2e6,t:g.S.t};
 const used=w.eval('yearUsed()'),lim=w.eval('capLimit()');ok('範例：契約 4,100 萬、已估驗 44% → 承攬總額 2,296 萬，上限 6,400 萬',Math.round(used)===22960000&&lim===64000000,`${used} / ${lim}`);
 ok('已完工或過去得標的金額不占額度',w.eval('canTake(4e7)')&&!w.eval('canTake(4.2e7)'))}
const fails=res.filter(r=>r[0]==='❌').length;res.forEach(r=>console.log(r.join(' ')));console.log(`通過 ${res.length-fails}/${res.length}`);process.exit(fails?1:0)
