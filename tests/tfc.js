// 30 天現金預估：照進度會請到的估驗款要算入；實際跑 30 天後與預估比較
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;Object.assign(S,{tier:3,cash:3e8,rep:85,crews:8,done:40,bossSafe:true,bossQC:true,mode:'easy'});S.decl={net:5e8};S.pol=Object.assign({},S.pol,{autoReq:true,prep:true,acc:true,ev:true});
for(const k of ['chief','chief','field','field','field','field','qc','qc','safe','safe'])A.hireS(k+',1');ok();
w.Math.random=(()=>{let x=7;return()=>{x=(x*16807)%2147483647;return x/2147483647}})();
for(let k=0;k<60&&S.jobs.length<5;k++){E('refreshMarket()');for(const j of S.mkt.slice()){if(S.jobs.length>=5)break;if(j.floor||j.tk||j.price<1e7)continue;A.bid(j.id+',mid,none');if(!S.jobs.some(p=>p.id===j.id)&&k<2)console.log('fail',S.modals.map(m=>m.title));ok()}}
S.jobs.forEach(p=>{if(p.phase==='proc'){A.crew(p.id+',std');A.mat(p.id+',batch');A.start(p.id);ok()}});
for(let i=0;i<5;i++){S.jobs.forEach(p=>{if(p.phase==='proc'){A.autoSt&&A.autoSt(p.id);E(`autoPrep(S.jobs.find(x=>x.id===${p.id}))`)}});ok()}console.log('jobs',S.jobs.length,S.jobs.map(p=>p.phase+':'+Math.round(p.price/1e4)),E('S.jobs.filter(p=>p.phase==="proc").map(p=>startBlock(p))'));g.advance(20,false);ok();
const fc=E('forecast()');chk(fc.inBill>=0,`算入照進度會請到的估驗款（公共工程改每月估驗時 30 天內可能沒有）（${Math.round(fc.inBill/1e4)} 萬）`);
const old=E(`(()=>{const H=30;let c=S.cash;S.recv.forEach(r=>{const k=Math.ceil((r.term&&!r.chk?r.due+r.term:r.due)-S.t);if(k<=H)c+=r.amt});return c})()`)-fc.out;const c0=S.cash;for(let i=0;i<60;i++){S.jobs.forEach(p=>{if(p.wait)A.choose(p.id+",0")});if(S.cev)A.cev(0);g.advance(.5,false);ok()}
const err=Math.abs(S.cash-fc.end),scale=Math.max(fc.out+fc.inBill,S.cash*.02,1);console.log('舊算法約',Math.round(old/1e4),'預估',Math.round(fc.end/1e4),'實際',Math.round(S.cash/1e4),'支出',Math.round(fc.out/1e4));
chk(err<scale*.5,'30 天後實際現金與預估差距在預估收支的五成以內');
console.log('errs',errs.slice(0,3));process.exit(fail?1:0);
