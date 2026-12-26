// v1.33 工法研發：研發流程、套用條件、進度與成本效果、預鑄學習期與維持費
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;Object.assign(S,{tier:2,rep:70,cash:5e8,crews:6,done:20,cevNext:1e9,eraNext:1e9,resNext:1e9,mktNext:1e9});S.jobs=[];
A.tab('life');S.ltab='biz';E('dirty=true;render()');chk(/工法研發/.test(d.body.textContent),'丙等起，公司 → 經營出現工法研發');
const c0=S.cash;A.rdGo('topdown');chk(!S.rd,'逆打要乙等，丙等不能研發');
A.rdGo('alum');chk(S.rd&&S.rd.k==='alum'&&c0-S.cash===1.8e6,'開始研發鋁模：先付三成 180 萬');
A.rdGo('early');chk(S.rd.k==='alum','一次只能研發一項');
const R=w.Math.random;w.Math.random=()=>.99;S.t=S.rd.end;E('rdTick()');w.Math.random=R;chk(S.rd&&S.rd.retry&&!E("mtOwn('alum')"),'試做失敗：延長、多花錢');ok();
S.t=S.rd.end;E('rdTick()');ok();chk(E("mtOwn('alum')")&&!S.rd,'第二輪一定成功：取得鋁模');
const job=(ty,pr)=>{const p={id:S.nid++,name:'工法測試'+S.nid,ty,own:'pri',price:pr,cost0:pr*.85,cost:pr*.85,dur:300,prog:0,phase:'work',deadline:S.t+400,t0:S.t,spent:0,extra:0,q:80,rec:80,pays:[],ev:[],used:[],tr:[],st:[]};S.jobs.push(p);return p};
const a=job('pri_apt',8e7),h=job('pri_house',1.4e7);const ka=a.cost,kh=h.cost;S.cev=null;g.advance(.5,false);ok();
chk(a.mts&&a.mts.includes('alum')&&a.cost<ka&&a.q>=82,'8,000 萬集合住宅（6 層以上）開工時採用鋁模：成本降、品質 +2');
chk(h.mts&&!h.mts.includes('alum')&&h.cost===kh,'透天 3～5 層不採用鋁模');
a.prog=a.seg.find(x=>/結構/.test(x.n)).end-.5;a.segI=a.seg.findIndex(x=>/結構/.test(x.n));chk(E(`mtSpd(S.jobs[0])`)>1.29,'結構段進度 +30%');
A.mtOff('alum');const b=job('pri_apt',8e7);g.advance(.5,false);ok();chk(b.mts&&!b.mts.includes('alum'),'停用後新工地不採用');A.mtOff('alum');
// 乙等：預鑄
S.tier=3;S.mt.precast={ok:1,n:0,t:S.t};S.jobs=[];const f1=job('pri_fac',2e8);const kf=f1.cost;g.advance(.5,false);ok();chk(f1.mts.includes('precast')&&f1.cost>kf,'預鑄前 3 件成本較高（學習期）');
S.mt.precast.n=3;const f2=job('pri_fac',2e8);const kf2=f2.cost;g.advance(.5,false);ok();chk(f2.cost<kf2,'第 4 件起成本較低');
let jj;do{jj=E('genJob()')}while(!/pri_fac|pri_fab/.test(jj.ty)&&S.tier>=3&&(jj.n=(jj.n||0)+1)<500);jj.ty='pri_fac';jj.rv=null;const wp1=E(`winProb(${JSON.stringify(jj)},'mid','none')`);S.mt.precast.off=1;const wp0=E(`winProb(${JSON.stringify(jj)},'mid','none')`);S.mt.precast.off=0;chk(wp1-wp0===8||wp1>=95,`廠房民間案得標 +8（${wp0}%→${wp1}%）`);
const cc=S.cash;E('rdTick()');chk(cc-S.cash===5e5,'預鑄廠每月維持費 50 萬');
chk(!errs.length,'沒有錯誤'+(errs.length?'：'+errs[0]:''));
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
