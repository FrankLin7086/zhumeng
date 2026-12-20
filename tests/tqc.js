// 職安管理員不能兼品管；舊存檔已開工的工程保留原安排
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;Object.assign(S,{tier:2,cash:5e8,rep:80,crews:8,done:10,bossSafe:true});S.decl={net:5e8};
A.hireS('safe,1');A.hireS('field,1');ok();const sf=S.staff.find(f=>f.k==='safe'),fd=S.staff.find(f=>f.k==='field');sf.cert=true;fd.cert=true;
const mk=(ph)=>{const p={id:S.nid++,ty:'pub_road',name:'測試'+ph,own:'pub',price:8e6,cost:6e6,cost0:6e6,dur:60,prog:0,spent:0,q:80,phase:ph,st:[sf.id,fd.id],pays:[],chain:[]};S.jobs.push(p);return p};
const p1=mk('proc');
chk(!E(`qcCands(S.jobs.find(p=>p.id===${p1.id}))`).some(f=>f.id===sf.id),'有品管證的職安管理員不在品管候選名單');
chk(E(`qcCands(S.jobs.find(p=>p.id===${p1.id}))`).some(f=>f.id===fd.id),'有品管證並派駐的現場工程師仍可擔任');
p1.qcBy=sf.id;chk(!E(`qcOk(S.jobs.find(p=>p.id===${p1.id}))`),'指定職安管理員當品管不符資格');
chk(!E(`canCourse(S.staff.find(f=>f.id===${sf.id}),'qc')`),'職安管理員不能再報名品管訓練');
// 舊存檔
S.jobs=[];S.staff.forEach(f=>{});const a=mk('proc'),b=mk('work');a.st=[sf.id];b.st=[];a.qcBy=sf.id;b.qcBy=sf.id;delete S.fixSafeQC;E('migrate()');
chk(a.qcBy==null&&b.qcGrand===1&&E(`qcOk(S.jobs.find(p=>p.id===${b.id}))`),'舊存檔：未開工的取消指定，已開工的保留到完工');
chk(S.modals.some(m=>/職安管理員不能兼品管/.test(m.title)),'讀檔時跳出規則調整說明');
console.log('errs',errs.slice(0,3));if(!fail)console.log('通過 全部');process.exit(fail?1:0);
