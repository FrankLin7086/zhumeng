// 策略機器人：STRAT=cons|agg|eq  RUNS=n  DAYS=n  SEED offset via RUNS index
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const HTML=fs.readFileSync(process.env.HTML||(process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8').replace('S.hist.unshift({n:p.name,price:p.price,profit,q});','(window.__h=window.__h||[]).push({tk:p.tk||0,own:p.own,price:p.price,profit,q,tier:S.tier||0});S.hist.unshift({n:p.name,price:p.price,profit,q});');
if(!HTML.includes('window.__h='))throw new Error('hook');
const HTML2=HTML.replace('let amt=evAmt(p,card,ch,e);S.cash-=amt;','let amt=evAmt(p,card,ch,e);if((S.tier||0)>=4&&amt>(window.__mx||0)){window.__mx=amt;window.__mxr=amt/Math.max(1,S.cash)}S.cash-=amt;');if(HTML2===HTML)throw new Error('hook2');
const STRAT0=process.env.STRAT||'cons',STRAT={tk:'cons',tkx:'cons',ipo:'eq'}[STRAT0]||STRAT0,TKD={tk:'a',tkx:'c',ipo:'b'}[STRAT0],IPO=STRAT0==='ipo',IDLE=STRAT==='idle',NEW=STRAT==='newbie',BS=IDLE?'cons':NEW?'agg':null,RUNS=+process.env.RUNS||10,DAYS=+process.env.DAYS||5400;
function one(){
 const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
 const dom=new JSDOM(HTML2,{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
 const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};const E=x=>w.eval(x);
 const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
 const ok=()=>{let n=0;while(g.S.modals.length&&n++<50)g.ACT.ok()};
 d.getElementById('pname').value='機';click('[data-a=tutStart]',3);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
 g.S.mode=process.env.MODE||'real';g.S.modals=g.S.modals.filter(m=>m.title!=='選擇遊戲模式');
 if(IDLE)g.S.pol=Object.assign({},g.S.pol||{},{bid:true});
 const S=()=>g.S,A=g.ACT,tierAt={},log=[];let min4=null,manual=0,busts=0,day=0,maxTier=0,erUsed=0,minCash=1e18,tkBid=0,tkWon=0,endAt=null,endType=null;const ipoAt={};const dg={};const D=t=>dg[t]=dg[t]||{days:0,jobs:0,crews:0,idle:0,noFit:0,ohSum:0,bid:0,win:0,staff:0};const X=process.env;
 const SKORD=['est','bargain','fin','site','pr','biz','qc','safety','lead','net','law','doc'];
 const oh=()=>E('overhead()'),has=k=>S().staff.some(f=>f.k===k);
 const free=k=>S().staff.find(f=>(k?f.k===k:(f.k==='field'||f.k==='chief'))&&!S().jobs.some(q=>(q.st||[]).includes(f.id)));
 while(day<DAYS){
  {const q=S();(w.__tr=w.__tr||[]).push([day,Math.round(q.cash/1e4),q.jobs.length,q.crews,Math.round(E('overhead()')/1e4),Math.round(q.loans.reduce((a,l)=>a+l.amt,0)/1e4),Math.round((q.recv.reduce((a,r)=>a+r.amt,0)+q.claims.reduce((a,r)=>a+r.amt,0))/1e4),q.staff.length,q.pe?1:0,q.jobs.filter(p=>p.own==='pub').length,Math.round(q.jobs.reduce((a,p)=>a+(p.pbOn==='cash'?p.pbAmt:0)+(p.dg||0),0)/1e4),Math.round(q.jobs.reduce((a,p)=>a+p.price,0)/1e4),Math.round(q.rep),q.mkt.length,q.mkt.filter(j=>E(`canTake(${j.price})`)&&j.price<=E('jobLimit()')).length,Math.round(E('forecast()').min/1e4),(w.__bw||[0,0]).join('/')]);if(w.__tr.length>400)w.__tr.shift()}
  if(S().phase==='bust'){busts++;log.push('bust@'+day+':t'+(S().tier||0));break}
  if(S().ended&&endAt==null){endAt=day;endType=S().endType&&S().endType[0]}
  if(S().phase==='win'){A.cont();ok()}
  ok();const s=S(),t=s.tier||0;maxTier=Math.max(maxTier,t);if(tierAt[t]==null)tierAt[t]=day;
  {const d=D(t);d.days++;d.jobs+=s.jobs.length;d.crews+=s.crews;if(!s.jobs.length)d.idle++;d.ohSum+=oh()/30;d.staff+=s.staff.length}
  if(s.cash<minCash&&day>10)minCash=s.cash;if(t>=4&&(min4==null||s.cash/1e4<min4))min4=Math.round(s.cash/1e4);
  // 專長
  for(let i=0;i<6&&s.sp;i++){const k=SKORD.find(k=>E(`skOpen('${k}')`)&&E(`lv0('${k}')`)<E('skCap()')&&s.sp>=E(`skCost(lv0('${k}'))`));if(!k)break;A.skill(k)}
  // 法定人員
  if(t>=1){if(!s.bossSafe)A.bossSafe();if(!s.bossQC)A.bossQC()}
  // 工地
  for(const p of s.jobs){
   if(p.phase==='proc')manual++;
   if(p.phase==='proc'){A.crew(p.id+',std');A.mat(p.id+',batch');if(p.own==='pub'){const bl=E('bankLimit()')-E('bankUsed()');A.pbond(p.id+','+(bl>(p.pbAmt||p.price*.1)?'bank':'cash'))}if(p.permit)A.permit(p.id+',applied');if(p.price>=5e6&&!p.ins)A.ins(p.id);
    let f=(p.price>=5e7?free('chief'):null)||free();if(f&&!(p.st||[]).length)A.assign(p.id+','+f.id);
    if(p.price>=5e7&&!(p.st||[]).some(id=>(s.staff.find(f=>f.id===id)||{}).k==='chief')){let c=free('chief');if(!c&&s.cash>1e6){A.hireS('chief,1');ok();c=free('chief')}if(c)A.assign(p.id+','+c.id)}
    if(p.own==='pub'&&p.price>=2e8&&!E(`qc2Ok(S.jobs.find(x=>x.id===${p.id}))`)){const fq=()=>s.staff.find(f=>f.k==='qc'&&!s.jobs.some(q=>(q.st||[]).includes(f.id)||q.qcBy===f.id));let c=fq();if(!c&&s.cash>2e6){A.hireS('qc,0');ok();c=fq()}if(c)A.assign(p.id+','+c.id)}
    if(p.own==='pub'&&!E(`qcOk(S.jobs.find(x=>x.id===${p.id}))`)){const c=E(`qcCands(S.jobs.find(x=>x.id===${p.id}))`)[0];if(c)A.setQC(p.id+','+c.id);else if(s.cash>2e6)A.hireS('qc,0')}
    A.start(p.id);ok();
    if(p.phase==='proc'){const b=E(`startBlock(S.jobs.find(x=>x.id===${p.id}))`);if(b.some(x=>/職安管理員|職安人員/.test(x))&&s.cash>5e5)A.hireS('safe,0');if(b.some(x=>/專職品管/.test(x))&&s.cash>2e6){A.hireS('qc,0');ok();const c=E(`qcCands(S.jobs.find(x=>x.id===${p.id}))`)[0];if(c)A.setQC(p.id+','+c.id)}if(b.some(x=>/工地主任/.test(x))&&s.cash>1e6)A.hireS('chief,1');ok();A.start(p.id);ok()}}
   if((p.phase||'work')==='work'&&E(`behind(S.jobs.find(x=>x.id===${p.id}))`)&&!p.rush)A.rush(p.id+',ot');if(p.rush&&!E(`behind(S.jobs.find(x=>x.id===${p.id}))`))A.rush(p.id+',');
   if(p.phase==='accept')manual++;
   if(p.phase==='accept')A.accept(p.id+','+(E(`acceptCost(S.jobs.find(x=>x.id===${p.id}),'all').cost`)>p.price*.03?'key':'all'));
   if(p.wait)manual++;
   if(p.wait&&(NEW||X.RANDEV)){A.choose(p.id+','+Math.floor(Math.random()*2))}
   if(p.wait){const i=E(`(p=>autoPick(p,CARDS.find(c=>c.id===p.wait)))(S.jobs.find(x=>x.id===${p.id}))`);A.choose(p.id+','+(i==null?0:i))}
   const needAp=t>=1&&(!s.bossSafe||(!s.bossQC&&!has('qc')));if(!needAp){if(!p.wait&&s.ap>=1&&Math.random()<.4)A.patrol(p.id);if(!p.barg&&s.ap>=1)A.haggle(p.id)}
  }
  ok();if(s.cev){manual++;A.cev(NEW&&Math.random()<.5?0:0)}ok();
  s.claims.slice().forEach(c=>A.claim(c.id));
  // 工班與人員
  const capBuf=X.CAPBUF?+X.CAPBUF:(STRAT==='agg'||NEW)?2:STRAT==='eq'?4:6;
  if(s.crews<E('crewCap()')&&s.jobs.length>=s.crews&&s.cash>oh()*capBuf&&(t<1||E('yearUsed()')<E('capLimit()')*.7))A.hire();
  if(IDLE&&t===0&&!s.staff.length&&s.done>=6&&s.cash>oh()*6)A.hireS('field,0');
  if(t>=1&&s.cash>oh()*8&&s.staff.filter(f=>f.k==='field'||f.k==='chief').length<s.jobs.filter(p=>p.price>=3e6).length)A.hireS('field,0');
  if(t===1&&!s.pe&&s.cash>(X.PEAT?+X.PEAT:(STRAT==='agg'||NEW)?1.5e6:2.5e6))A.hirePE();
  if(t>=3&&!has('chief')&&s.cash>4e6)A.hireS('chief,1');
  ok();
  // 接案
  let guard=0;while(s.jobs.length<s.crews&&s.mkt.length&&guard++<8){
   const fc=E('forecast()');const buf=X.BUF?oh()*+X.BUF:(STRAT==='agg'||NEW)?-oh()*2:STRAT==='eq'?oh()*1:oh()*2;
   const needOf=j=>{const adv=j.pay&&(j.pay.a||j.pay.d)||0;return j.price*.55*(1-adv)+(j.bond||0)+(j.floor?j.price*.1:0)};
   const cands=s.mkt.filter(j=>E(`canTake(${j.price})`)&&j.price<=E('jobLimit()')).sort((a,b)=>b.price-a.price);
   let j=cands.find(j=>fc.min-needOf(j)>=buf);
   if(!j&&STRAT==='eq'&&t>=1){E('if(!S.offers||S.t>=(S.offT||0))genOffers()');const o=(s.offers||[]).find(o=>(s.own??1)*(1-E('offerShare')(o))>=.55);if(o){A.offer(o.id);ok();continue}}
   if(!j&&!s.jobs.length)j=cands[cands.length-1];
   if(!j){if(cands.length)D(t).noFit++;break}
   D(t).bid++;(w.__bw=w.__bw||[0,0])[0]++;
   const n0=s.jobs.length;
   if(j.tk){if(TKD){if(TKD!=='c')while(s.ap>=2&&(j.prop||0)<2)A.tkProp(j.id);tkBid++;A.tkBid(j.id+','+TKD);ok();if(s.jobs.length>n0)tkWon++}if(s.mkt.includes(j))A.pass(j.id);continue}
   if(j.floor)A.pbid(j.id+','+(X.PUB||((STRAT==='agg'||NEW)?'p85':'p90')));else A.bid(j.id+','+(X.PRI||(NEW?['low','mid','high'][Math.floor(Math.random()*3)]:(STRAT==='agg'?'low':'mid')))+',none');ok();if(s.jobs.length>n0){D(t).win++;w.__bw[1]++}
   if(s.jobs.length===n0&&s.mkt.includes(j))A.pass&&A.pass(j.id);
  }
  // 增資（eq）：承攬額度用掉六成就接受
  if(STRAT==='eq'&&t>=1&&E('yearUsed()')>E('capLimit()')*.6){E('if(!S.offers||S.t>=(S.offT||0))genOffers()');const o=(s.offers||[]).find(o=>(s.own??1)*(1-E('offerShare')(o))>=.55);if(o){A.offer(o.id);ok()}}
  // 現金
  if(s.cash<oh()){const bl=E('bankLimit()')-E('bankUsed()');if(bl>1e5)A.borrow('bank,'+Math.min(bl,Math.max(1e5,Math.round(oh()*3/1e5)*1e5)));}
  if(s.cash<0){s.recv.filter(r=>r.chk).forEach(r=>A.disc(r.id));if(s.cash<0&&t>=1&&s.grace!=null){const need=E('(()=>{const fc=forecast();return Math.max(100000,Math.ceil((-Math.min(fc.min,S.cash))/100000)*100000+100000)})()');const o0=s.own??1;A.erEq(need);ok();if((s.own??1)<o0)erUsed++}if(s.cash<0)A.borrow('priv,'+Math.min(800000,Math.ceil(-s.cash/1e5+1)*1e5))}
  // 升級
  const upg=()=>{s.loans.filter(l=>l.kind==='priv'&&s.cash>l.amt*1.5).forEach(l=>A.repay(l.id));A.capRe&&A.capRe();ok();A.win();A.win2&&A.win2();A.win3&&A.win3();A.win4&&A.win4();A.win5&&A.win5();ok()};
  if(day%15===0)upg();
  if(IPO&&day%15===0&&t>=3){const st=s.ipo||0;if(st===0&&E('capitalNow()')<5e7&&E('netWorth()')-E('capitalNow()')>1e6){A.capRe&&A.capRe();ok()}if(st===2&&E('capitalNow()')<6e8){A.capRe&&A.capRe();ok()}A.ipoGo();ok();if((s.ipo||0)>st)ipoAt[s.ipo]=day}
  if(process.env.DBG&&(IDLE||day%25===0)&&t>=+(process.env.DBGT||0))console.log(day,"t",t,"oh",Math.round(oh()/1e4),"staff",s.staff.map(f=>f.k[0]).join(""),"loans",Math.round(s.loans.reduce((a,l)=>a+l.amt,0)/1e4),"cap",Math.round(E("capLimit()")/1e4),"used",Math.round(E("yearUsed()")/1e4),"recv",Math.round(s.recv.reduce((a,r)=>a+r.amt,0)/1e4),"cash",Math.round(s.cash/1e4),"own",(s.own??1).toFixed(2),"capital",Math.round(E("capitalNow()")/1e4),"ev",(s.evals||[]).map(e=>e.g).join(""),"c5",Math.round((s.comp||[]).filter(c=>s.t-c.t<1800).reduce((a,c)=>a+c.price,0)/1e4),"jobs",s.jobs.map(p=>p.phase+(p.wait?"W":"")+Math.round(p.prog)).join(" "),"mkt",s.mkt.length,"crews",s.crews,"phase",s.phase,"modals",s.modals.length,"fcmin",Math.round(E("forecast()").min/1e4),"rep",s.rep.toFixed(1),"purse",Math.round((s.purse||0)/1e4),"done",s.done,"yr",Math.round((s.yrPL||0)/1e4));
  if(process.env.DBG&&day%100===0)for(const p of s.jobs.filter(p=>p.phase==="proc").slice(0,1))console.log("  BLOCK",p.own,p.price,JSON.stringify(E(`startBlock(S.jobs.find(x=>x.id===${p.id}))`)),"crew",p.crew,"mat",p.mat,"pb",p.pb,p.pbOn);
  if(process.env.DBG2&&day%360===359&&t>=2)console.log("EV",JSON.stringify(E("(()=>{const yr=(S.comp||[]).filter(c=>S.t-c.t<360);return {n:yr.length,val:Math.round(yr.reduce((a,c)=>a+c.price,0)/1e4),aq:Math.round(yr.reduce((a,c)=>a+c.q,0)/Math.max(1,yr.length)),lates:yr.filter(c=>c.late>10).length,acc:(S.accLog||[]).filter(t=>S.t-t<360).length}})()")));
  if(IDLE){g.advance(29,true);g.advance(1,false);day+=30}else{g.advance(1,false);day++}
  if(!isFinite(s.cash))throw new Error('NaN');
 }
 const s=S();
 const H=w.__h||[],agg=f=>{const x=H.filter(f);return {n:x.length,rev:Math.round(x.reduce((a,c)=>a+c.price,0)/1e4),pf:Math.round(x.reduce((a,c)=>a+c.profit,0)/1e4),q:x.length?Math.round(x.reduce((a,c)=>a+c.q,0)/x.length):0}};
 const byT=t=>agg(c=>c.tier===t);
 const tr=busts?(w.__tr||[]).filter((x,i,arr)=>i%30===arr.length%30||i>arr.length-3):null;const lastLoss=busts?(w.__h||[]).slice(-12).map(c=>[c.own,Math.round(c.price/1e4),Math.round(c.profit/1e4)]):null;
 return {tr,lastLoss,log:(s.log||[]).slice(0,14).map(l=>l.m),dg,h:[0,1,2].map(byT),bustT:busts?(s.tier||0):null,bustDay:busts?day:null,endCash:Math.round(s.cash/1e4),strat:STRAT0,stuck:s.jobs.filter(p=>p.phase==='proc'&&s.t-p.t0>60).length,tkBid,tkWon,tk:agg(c=>c.tk),pubBig:agg(c=>!c.tk&&c.own==='pub'&&c.tier>=4),pri4:agg(c=>c.own!=='pub'&&c.tier>=4),t4all:agg(c=>c.tier>=4),maxEv:Math.round((w.__mx||0)/1e4),maxEvCash:+((w.__mxr||0)*100).toFixed(0),lossY:(s.plHist||[]).filter(h=>h.cap>=1e8&&h.pl<0).length,min4,ipo:s.ipo||0,ipoRec:s.ipoRec||null,lmQ:s.lmQ==null?null:Math.round(s.lmQ),q4:(H.filter(c=>c.tier>=4&&c.price>=1e8).reduce((a,c)=>a+c.q,0)/Math.max(1,H.filter(c=>c.tier>=4&&c.price>=1e8).length))|0,net5:(()=>{const y=(s.plHist||[]).slice(-5);return y.length?+(y.reduce((a,h)=>a+h.pl,0)/1e4/y.length).toFixed(0):0})(),ipoAt,endAt,endType,pl:(s.plHist||[]).slice(-6).map(h=>+(h.pl/h.cap*100).toFixed(1)),manual30:+(manual/Math.max(1,day/30)).toFixed(1),end:s.phase+s.tier,busts,days:day,tierAt,maxTier,erUsed,own:+(s.own??1).toFixed(2),cash:Math.round(s.cash/1e4),cap:Math.round(E('capitalNow()')/1e4),done:s.done,rep:Math.round(s.rep),minCash:Math.round(minCash/1e4),log:log.join(','),errs:errs.slice(0,2)};
}
const out=[];for(let i=0;i<RUNS;i++){const r=one();out.push(r);console.log(JSON.stringify(r))}
process.exit(0);
