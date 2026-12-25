// v1.30 分階段施工：段數依規模、時間依樓層、查驗點、私人完成面付款、公共工程每月估驗
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;S.cevNext=S.eraNext=S.resNext=S.mktNext=1e9;S.done=5;
const sp=(ty,pr)=>E(`segPlan(${JSON.stringify(ty)},${pr})`);
chk(sp('bldg_wall',2.5e6)===null,'300 萬以下不分段');
const a=sp('bldg_wall',4e6);chk(a&&a.length===3,'300 萬～1,000 萬分 3 段：'+(a||[]).map(x=>x.n).join('／'));
const h=sp('pri_house',2e7);chk(h.length>=4&&h.length<=6,`2,000 萬透天 ${h.length} 段：`+h.map(x=>x.n+'@'+x.end).join('／'));
const ap=sp('pri_apt',8e7);chk(ap.length>=6&&ap.length<=10&&ap.some(x=>/地下/.test(x.n)),`8,000 萬集合住宅 ${ap.length} 段（含地下室）`);
const of=sp('pri_office',7e8);chk(of.length>=10&&of.length<=14&&of.some(x=>/A區/.test(x.n))&&of.some(x=>/B區/.test(x.n)),`7 億商辦 ${of.length} 段、分區施工`);
chk([a,h,ap,of].every(L=>L[L.length-1].end===100&&L.every((x,i)=>!i||x.end>L[i-1].end)),'各段終點遞增、最後是 100%');
// 樓層時間：透天 4 層 1 段結構約占四成上下
const hs=E(`(()=>{const L=segPlan('pri_house',1.4e7);return L})()`);console.log('   1,400 萬透天：'+hs.map(x=>x.n+'@'+x.end).join('／'));
// 查驗點
S.tier=2;S.cash=1e8;const job=(ty,pr,own)=>{const p={id:S.nid++,name:'分段測試'+S.nid,ty,own,price:pr,cost0:pr*.85,cost:pr*.85,dur:200,prog:0,phase:'work',deadline:S.t+400,t0:S.t,spent:0,extra:0,q:85,rec:80,pays:[],ev:[],used:[],tr:[],st:[]};S.jobs.push(p);return p};
const run=n=>{for(let i=0;i<n*2;i++){S.cev=null;S.jobs.forEach(p=>p.wait=null);g.advance(.5,false);ok()}};
const p=job('pri_house',2e7,'pri');run(1);chk(p.seg&&p.seg.length>=4,'新開工的工程自動分段');
for(let i=0;i<200&&!p.node;i++){S.cev=null;g.advance(.5,false);ok()}chk(p.node&&Math.abs(p.prog-p.seg[0].end)<.6,`做到第一段終點（${p.seg[0].end}%）出現查驗點`);
chk(E('inboxItems()').some(i=>i.k==='nd'+p.id),'待批示出現查驗點');
A.tab('work');S.open=p.id;E('dirty=true;render()');chk(/第 [12]／\d+ 段/.test(d.body.textContent),'工地卡顯示目前階段');
const q0=p.q;A.nodeSet(p.id+',ck,self');A.nodeSet(p.id+',cr,cheap');const c0=p.cost;A.segGo(p.id);
chk(!p.node&&p.phase==='hold'&&p.cost<c0&&p.q<q0,'自主檢查停 2 天、便宜工班省成本、品質降');
// 預設處理：3 天沒決定
for(let i=0;i<300&&!p.node;i++){S.cev=null;p.wait=null;g.advance(.5,false);ok()}const n2=p.node;chk(n2,'第二個查驗點');const t0=S.t;run(4);chk(!p.node,'3 天沒決定照預設處理');
// 直接報驗被退
const p2=job('pri_house',2e7,'pri');p2.seg=E("segPlan('pri_house',2e7)");p2.prog=p2.seg[0].end;p2.segI=1;p2.q=40;p2.rec=0;p2.node={i:0,exp:S.t+3,ck:'direct',cr:'keep'};const R=w.Math.random;w.Math.random=()=>.99;A.segGo(p2.id);w.Math.random=R;chk(p2.phase==='hold'&&/補正/.test(p2.holdWhy),'直接報驗被退：補正停工');
// 方針：有派駐人員時自動處理
S.jobs=[];
// 私人完成面付款
const pt=E(`payTerms({k:'pri',d:.1,g:.05,n:5,st:[10,30,60,80,100],sl:['基礎','結構體','外牆','內裝','交屋']})`);
chk(pt.filter(x=>/完成款/.test(x.label)).length===4&&Math.abs(pt.reduce((s,x)=>s+x.pct,0)-1)<1e-9,'私人案依完成面請款，合計 100%：'+pt.map(x=>x.label).join('、'));
const st=E(`payTerms({k:'sub',a:0,r:.1,n:3,st:[30,70,100],sl:['1F 結構','2F 結構','3F 結構']})`);chk(st.filter(x=>/估驗款/.test(x.label)).length===3&&Math.abs(st.reduce((s,x)=>s+x.pct,0)-1)<1e-9,'分包每完成一段估驗，合計 100%');
// 公共工程每月估驗
let mk=null;for(let k=0;k<200&&!mk;k++){const j=E('genJob()');if(j.pay.k==='pub'&&j.price>=3e6&&!j.tk)mk=j}chk(mk&&mk.pay.mo===1,'300 萬以上公共工程標示每月估驗');
chk(/每月 20 日/.test(E(`payText(${JSON.stringify(mk.pay)},'')`)),'付款說明寫明每月估驗');
const pb=job('pub_road',5e6,'pub');pb.mo=1;pb.pays=E(`payTerms({k:'pub',a:0,mo:1})`).map(x=>({...x,fired:false}));pb.seg=null;S.claims=[];
S.t=Math.floor(S.t/30)*30+1;S.pubCut=null;run(25);const cl=[...S.claims,...S.recv].filter(c=>c.pid===pb.id);chk(cl.length===1&&/月估驗款/.test(cl[0].label),'每月 20 日依進度產生估驗請款：'+(cl[0]&&cl[0].label));
const fin=pb.pays.find(x=>x.mo);chk(Math.abs(fin.pct+cl[0].amt/pb.price-.95)<.002,'完工結算款扣掉已估驗的部分');
chk(!errs.length,'沒有錯誤'+(errs.length?'：'+errs[0]:''));
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
