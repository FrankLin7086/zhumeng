// v1.28.0 民間大案：報高價得標上限、業主挑剔、1 億以上民間案毛利 10～15%、折扣上限 5%
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;Object.assign(S,{tier:4,rep:99,capital:5e8,cash:5e9,crews:8});S.sk.biz=6;S.decl={net:1e11,t:S.t};S.eraNext=1e9;S.era=null;
const js=[];for(let i=0;i<400;i++){const j=E('genJob()');if(E(`TYPES['${j.ty}'].own`)==='pri')js.push(j)}
chk(js.length&&js.every(j=>E(`winProb(${JSON.stringify(j)},'high','none')`)<=45),'報高價：信譽再高，得標機會最多 45%');
chk(js.some(j=>E(`winProb(${JSON.stringify(j)},'mid','none')`)>80),'照行情：信譽高仍然好得標');
const big=js.filter(j=>j.price>=1e8);chk(big.length&&big.every(j=>j.m>=10&&j.m<=15),`1 億以上民間案行情毛利 10～15%（${big.length} 件）`);
chk(E('discCap(2e8)')===.05&&E('discCap(5e7)')===.08,'折扣上限：1 億以上 5%、以下 8%');
const sj=(()=>{for(let i=0;i<400;i++){const j=E('genJob()');if(E(`TYPES['${j.ty}'].own`)==='sub')return j}})();if(sj)chk(E(`winProb(${JSON.stringify(sj)},'high','none')`)<=35,'分包報高價最多 35%');
const j=big[0];j.tr=[];S.mkt=[j];A.sel(String(j.id));A.setMode('high');E('dirty=true;render()');A.tab('market');S.mopen=j.id;E('dirty=true;render()');chk(/業主會比較挑剔/.test(d.body.textContent),'報價畫面說明報高價的代價');
w.Math.random=()=>.001;A.send('go');w.Math.random=Math.random;ok();const p=S.jobs[S.jobs.length-1];chk(p&&p.tr.includes('picky'),'報高價得標：業主變挑剔（驗收多一項缺失）');
chk(!errs.length,'沒有錯誤'+(errs.length?'：'+errs[0]:''));
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
