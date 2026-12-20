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
const p1=mk('proc'),q=x=>E(`(p=>${x})(S.jobs.find(p=>p.id===${p1.id}))`);
chk(q('qcCands(p)').some(f=>f.id===sf.id),'有品管證並派駐的職安管理員可以被指定為品管');
chk(E(`safeN()`)===1,'沒當品管時算 1 位職安');
A.setQC(p1.id+','+sf.id);chk(p1.qcBy===sf.id&&q('qcOk(p)'),'指定成功、資格符合');
chk(E(`safeN()`)===0&&!E('hasSafe()'),'當了品管就不再算公司職安');
chk(!q('onSite(p).some(isSafe)'),'那個工地也沒有職安派駐的減損效果');
A.setQC(p1.id+','+fd.id);chk(E(`safeN()`)===1,'改由工程師當品管後，恢復算職安');
sf.cert=false;chk(E(`canCourse(S.staff.find(f=>f.id===${sf.id}),'qc')`),'職安管理員可以報名品管訓練');sf.cert=true;
A.setQC(p1.id+','+sf.id);delete S.fixSafeQC2;p1.qcGrand=1;E('migrate()');chk(!p1.qcGrand&&S.modals.some(m=>/一個人一種職務/.test(m.title)),'讀檔時跳出規則說明');
// 門檻：2,000～5,000 萬不跨案，5,000 萬以上專職
ok();S.jobs=[];A.hireS('qc,1');ok();const qp=S.staff.find(f=>f.k==='qc');
const m1=mk('proc');m1.price=3e7;m1.st=[fd.id];const m2=mk('proc');m2.price=3e6;m2.st=[];
const Q=(id,x)=>E(`(p=>${x})(S.jobs.find(p=>p.id===${id}))`);
A.setQC(m1.id+','+fd.id);chk(m1.qcBy===fd.id&&Q(m1.id,'qcOk(p)'),'3,000 萬：有品管證並派駐的工程師可以當品管');
S.bossQC=true;A.setQC(m1.id+',-1');chk(m1.qcBy===fd.id,'3,000 萬：老闆不能兼');
m1.qcBy=qp.id;m2.qcBy=qp.id;chk(!Q(m1.id,'qcOk(p)'),'3,000 萬：品管人員同時兼別的工程就不符合');m2.qcBy=null;chk(Q(m1.id,'qcOk(p)'),'3,000 萬：品管人員只做這一案就符合');
m1.price=6e7;m1.qcBy=fd.id;chk(!Q(m1.id,'qcOk(p)'),'6,000 萬：工程師兼任不符合，要專職品管人員');m1.qcBy=qp.id;chk(Q(m1.id,'qcOk(p)'),'6,000 萬：專職品管人員符合');
// 公共工程不能走一般報價（要繳履約保證金）
{let j;for(let k=0;k<400;k++){j=E('genJob()');if(E(`TYPES['${j.ty}'].own`)==='pub')break}S.mkt.push(j);const n=S.jobs.length;A.bid(j.id+',mid,none');ok();chk(S.jobs.length===n,'公共工程不能用一般報價得標')}
console.log('errs',errs.slice(0,3));if(!fail)console.log('通過 全部');process.exit(fail?1:0);
