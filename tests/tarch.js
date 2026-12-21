// 工程履歷與完工收藏
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const HTML=fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8');
const mk=()=>new JSDOM(HTML,{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
let dom=mk(),w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;Object.assign(S,{tier:3,rep:80,cash:5e8,crews:8,ap:9,capital:1.2e7,pe:true,bossSafe:true,cevNext:1e9,eraNext:1e9,resNext:1e9});S.decl={net:1e10,t:S.t};
const rnd=w.Math.random;const mk1=(ty,price)=>{const j=E('genJob()');j.ty=ty;j.name=ty+'工程'+S.nid;j.price=price;j.dur=20;j.tr=[];j.pay={k:'pri',d:0,n:1};delete j.floor;S.mkt=[j];w.Math.random=()=>.001;A.bid(j.id+',mid,none');w.Math.random=rnd;ok();const p=S.jobs[S.jobs.length-1];Object.assign(p,{phase:'work',crew:'std',mat:'batch'});return p};
const finish=p=>{for(let i=0;i<400&&S.jobs.includes(p);i++){if(p.wait)A.choose(p.id+',0');if(p.phase==='accept')A.accept(p.id+',all');if(S.cev)A.cev('0');g.advance(1);ok()}};
const p1=mk1('pri_apt',4e7);p1.ev=[{at:5,done:false}];finish(p1);
const a1=S.arch&&S.arch[0];chk(a1&&a1.n===p1.name&&a1.c==='house'&&a1.price===4e7,'完工自動建立工程履歷（案名、類別、金額）');
chk(a1&&(a1.tags.includes('公司的第一件工程')||a1.tags.includes('開張後的第一件工程'))&&a1.tags.includes('第一件住宅工程'),'記下「第一次」：'+(a1&&a1.tags.join('、')));
chk(a1&&a1.story.length>=1,'施工期間發生的事有記下：'+(a1&&a1.story[0]));chk(a1&&a1.t!=null&&a1.days>0&&a1.pf!=null,'有完工日期、施工天數、毛利');
const p2=mk1('pri_fac',8e7);p2.ev=[];finish(p2);const a2=S.arch[0];chk(a2.c==='fab'&&a2.tags.includes('第一件廠房與商辦工程')&&!a2.tags.includes('公司的第一件工程'),'第二件：廠房類別、第一件廠房');
A.tab('home');E('dirty=true;render()');const gb=d.querySelector('svg g[data-a="arch1"]');chk(!!gb,'小鎮上的完工建築可以點');
gb.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));chk(S.modals[0]&&S.modals[0].arch&&/工程金額/.test(S.modals[0].body),'點建築打開工程履歷');
A.archList();chk(/住宅/.test(S.modals[0].body)&&/廠房與商辦/.test(S.modals[0].body)&&S.modals.filter(m=>m.arch).length===1,'收藏頁：各類別件數，只開一個視窗');
chk(/img\/bld_fab\.webp/.test(E(`vArch1(S.arch[0])`)),'履歷附代表性工程插畫');ok();
// 交棒或破產留下代表作
E("archLegacy('破產')");chk((g.M.legacy||[]).length>=1&&g.M.legacy[0].firm,'破產時代表作留給下一段人生');
A.archList();chk(/前幾段人生留下的作品/.test(S.modals[0].body),'收藏頁顯示前幾段人生的作品');ok();
A.arch1('L'+g.M.legacy[0].aid);chk(/第 \d+ 段人生/.test(S.modals[0].body),'前人生作品可以打開');ok();
// 舊存檔補建
const o=JSON.parse(E('saveBlob()'));delete o.S.arch;o.S.hist.forEach(h=>delete h.aid);E(`applySave(${JSON.stringify(o)})`);ok();
chk(g.S.arch&&g.S.arch.length===o.S.hist.length&&g.S.arch.every(a=>a.old)&&g.S.hist[0].aid!=null,'舊存檔用完工紀錄補建履歷');
chk(!errs.length,'沒有錯誤'+(errs.length?'：'+errs[0]:''));
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
