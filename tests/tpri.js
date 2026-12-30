// v1.28.0 民間大案：報高價得標上限、業主挑剔、1 億以上民間案毛利 10～15%、折扣上限 5%
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;Object.assign(S,{tier:4,rep:99,capital:5e8,cash:5e9,crews:8});S.sk.biz=6;S.decl={net:1e11,t:S.t};S.eraNext=1e9;S.era=null;
const js=[];for(let i=0;i<400;i++){const j=E('genJob()');if(E(`TYPES['${j.ty}'].own`)==='pri')js.push(j)}
const wp=(j,m)=>E(`winProb(${JSON.stringify(j)},'${m}','none')`),hs=js.map(j=>wp(j,'high'));
chk(hs.every(x=>x>=5&&x<=83)&&hs.some(x=>x>=65)&&hs.some(x=>x<=30),`報高價：機會每案不同（${Math.min(...hs)}～${Math.max(...hs)}%，平均 ${Math.round(hs.reduce((a,b)=>a+b)/hs.length)}%）`);
{const b={...js[0],rv:null,hv:0},q=a=>['low','mid','high'].map(m=>wp({...b,att:a},m));chk(q('trust')[2]===75&&q('price')[2]===25&&q('norm')[2]===50&&q('rush')[2]===65,'四種業主態度：報高價上限 75／25／50／65%');chk(q('trust')[0]<q('norm')[0]||q('norm')[0]===95,'看重口碑的業主不愛低價');
 const old={...b};delete old.att;delete old.hv;chk(wp(old,'high')===50,'舊存檔的案子當成貨比三家')}
chk(js.some(j=>E(`winProb(${JSON.stringify(j)},'mid','none')`)>80),'照行情：信譽高仍然好得標');
const big=js.filter(j=>j.price>=1e8);chk(big.length&&big.every(j=>j.m>=10&&j.m<=15),`1 億以上民間案行情毛利 10～15%（${big.length} 件）`);
chk(E('discCap(2e8)')===.05&&E('discCap(5e7)')===.08,'折扣上限：1 億以上 5%、以下 8%');
const sj=(()=>{for(let i=0;i<400;i++){const j=E('genJob()');if(E(`TYPES['${j.ty}'].own`)==='sub')return j}})();if(sj)chk(E(`winProb(${JSON.stringify(sj)},'high','none')`)<=73,'分包報高價上限再低 10%');
const j=big[0];j.tr=[];j.rv=null;j.att='trust';j.hv=0;j.seen={};S.done=9;S.mkt=[j];A.sel(String(j.id));A.setMode('high');E('dirty=true;render()');A.tab('market');S.mopen=j.id;E('dirty=true;render()');chk(/業主會比較挑剔/.test(d.body.textContent),'報價畫面說明報高價的代價');
chk(/得標機會 \d+～\d+%/.test(d.getElementById('main').textContent)&&!/看重口碑/.test(d.getElementById('main').textContent),'沒打聽：只顯示範圍，不洩漏態度');S.ap=9;E(`scout(${j.id},'client')`);chk(S.modals.some(m=>/看重口碑/.test(m.body)),'打聽後知道業主態度');ok();S.mopen=j.id;E('dirty=true;render()');chk(/得標機會 75%/.test(d.getElementById('main').textContent),'打聽後顯示確切機會');
{const run=(seq,act)=>{const k={...j,id:S.nid++,name:'還價測試'+S.nid};S.mkt=[k];const n=S.jobs.length;let i=0;w.Math.random=()=>seq[Math.min(i++,seq.length-1)];A.bid(k.id+',high,none');const m=S.modals.some(x=>x.title==='業主還價');if(act==='ok')A.ok();else A.cnt(act);w.Math.random=R0;ok();return{m,p:S.jobs.length>n?S.jobs[S.jobs.length-1]:null,k}};const R0=w.Math.random;
 const a=run([.99,.1,.99],'yes');chk(a.m&&a.p&&a.p.price<=k2(a.k)&&!a.p.tr.includes('picky'),'還價接受：接近行情價得標，業主不挑剔');function k2(k){return Math.round(k.price*1.02)}
 const b=run([.99,.1,.5,.1],'hold');chk(b.p&&b.p.price===Math.round(b.k.price*1.04)&&b.p.tr.includes('picky'),'堅持成功：照原報價');
 const c=run([.99,.1,.5,.9],'hold');chk(c.m&&!c.p,'堅持失敗：案子沒了');const e=run([.99,.1,.5],'ok');chk(e.m&&!e.p&&!S.cnt,'關掉視窗：不接');S.mkt=[j];S.sel=null;A.sel(String(j.id));A.setMode('high')}
w.Math.random=()=>.001;A.send('go');w.Math.random=Math.random;ok();const p=S.jobs[S.jobs.length-1];chk(p&&p.tr.includes('picky'),'報高價得標：業主變挑剔（驗收多一項缺失）');
chk(!errs.length,'沒有錯誤'+(errs.length?'：'+errs[0]:''));
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
