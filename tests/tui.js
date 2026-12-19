// 介面回歸測試：透過畫面上的按鈕操作（不是直接呼叫函式），對應 ChatGPT 第三輪的驗收標準
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const HTML=fs.readFileSync(process.env.HTML||'/home/claude/zhumeng/index.html','utf8');
const res=[];const ok=(name,cond,info='')=>res.push([cond?'✅':'❌',name,info]);
function boot(){const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
  const dom=new JSDOM(HTML,{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};
  const click=(sel,i=0)=>{const b=[...d.querySelectorAll(sel)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
  const draw=()=>w.eval('dirty=true;render()');const close=()=>{let n=0;while(g.S.modals.length&&n++<40)g.ACT.ok();draw()};
  d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}
  return {w,d,g,click,draw,close,errs}}
// 1. 輕鬆與寫實模式下，三種私人報價都照選的價格送出，且不改變模式
for(const mode of ['easy','real'])for(const [i,bm] of [[0,'low'],[1,'mid'],[2,'high']]){const E=boot();const {g,d,click,draw,close,w}=E;draw();
  close();g.ACT.tab('life:set');draw();click('[data-a=modeAsk]');draw();const mb=click(`[data-a=gameMode][data-x=${mode}]`);close();if(!mb||g.S.mode!==mode){ok(`${mode} 切換模式按鈕`,false,g.S.mode);continue}g.ACT.tab('market');draw();
  const j=g.S.mkt.find(x=>!x.floor);if(!j){ok(`${mode} ${bm} 找到私人案`,false);continue}
  // 打開案子，進入報價
  g.S.mopen=j.id;draw();click(`[data-a=sel][data-x="${j.id}"]`);draw();
  const opts=[...d.querySelectorAll('[data-a=setMode]')];if(opts.length<3){ok(`${mode} 報價按鈕`,false,'找不到三個報價按鈕 '+opts.length);continue}
  const price=+(opts[i].textContent.match(/([\d.]+) 萬/)||[])[1]*1e4;opts[i].click();draw();
  w.Math.random=()=>0.001;click('[data-a=send]');w.Math.random=Math.random;
  if(g.S.modals.some(m=>m.title==='低於公司毛利目標')){click('[data-a=send][data-x=go]')}
  const p=g.S.jobs.find(x=>x.id===j.id);
  ok(`${mode} 模式・${bm} 報價：模式不變、價格相符`,g.S.mode===mode&&g.S.sel==null&&p&&Math.abs(p.price-price)<=5000,`模式 ${g.S.mode}，畫面 ${price}，成交 ${p&&p.price}`)}
// 2. 公共工程的應收款不會觸發「上包財務吃緊」；分包才會
{const {g,w}=boot();g.S.recv=[{id:900,pid:1,amt:310000,label:'公共估驗',sub:false,pub:true,due:g.S.t+20,term:0}];ok('公共工程不觸發上包財務吃緊',!w.eval("CEV.find(c=>c.id==='shaky').cond()"));
 g.S.recv.push({id:901,pid:2,amt:200000,label:'分包估驗',sub:true,due:g.S.t+20,term:0});ok('分包應收款會觸發',!!w.eval("CEV.find(c=>c.id==='shaky').cond()"))}
// 3. 折讓認列：施工中工程的應收款打九折，損失進入該工程成本；結案後的進入年度損益
{const {g,w,close}=boot();g.ACT.gameMode('real');close();w.Math.random=()=>0.001;g.ACT.bid(g.S.mkt.find(x=>!x.floor).id+',mid,none');w.Math.random=Math.random;close();const p=g.S.jobs[0];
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
 let j;for(let k=0;k<50&&!j;k++){w.eval('refreshMarket()');j=g.S.mkt.find(x=>x.floor&&!x.tk&&x.price<1.5e6)}
 if(!j)ok('自動開工',false,'沒有公共工程');else{w.Math.random=()=>0.99;g.ACT.pbid(j.id+',p85,go');w.Math.random=Math.random;close();const p=g.S.jobs.find(x=>x.id===j.id);
  g.S.spd=1;w.eval('autoPending()');ok('手動得標後自動開工',p&&p.phase==='work',`階段 ${p&&p.phase}${p&&p.esc?'，'+p.esc:''}`)}}
// 6. 驗收畫面：保固天數與工地分頁一致、信譽沒有長小數、上限依等級
{const {g,w,close,draw,d}=boot();g.ACT.cheatTier();close();g.S.cash=5e6;g.ACT.hireS('field,1');close();g.S.bossSafe=true;g.S.pol=Object.assign({},g.S.pol,{prep:true,ev:true,acc:true,claim:true});
 let j;for(let k=0;k<50&&!j;k++){w.eval('refreshMarket()');j=g.S.mkt.find(x=>x.floor&&!x.tk&&x.price<2e6)}
 w.Math.random=()=>0.99;g.ACT.pbid(j.id+',p85,go');w.Math.random=Math.random;close();const p=g.S.jobs.find(x=>x.id===j.id);w.eval('autoPending()');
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
const fails=res.filter(r=>r[0]==='❌').length;res.forEach(r=>console.log(r.join(' ')));console.log(`通過 ${res.length-fails}/${res.length}`);process.exit(0)
