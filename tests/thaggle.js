// 議價：有效果時顯示省多少；已到折扣上限時按鈕停用並說明
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;S.ap=9;S.done=5;
const job=(c0,c)=>{const p={id:S.nid++,name:'測試工地'+S.nid,ty:'wall_p',own:'pri',price:1e7,cost0:c0,cost:c,dur:100,prog:10,phase:'work',deadline:S.t+200,t0:S.t,spent:0,extra:0,q:80,rec:50,pays:[],ev:[],used:[],tr:[],st:[]};S.jobs.push(p);return p};
const a=job(8e6,8e6);A.tab('work');S.open=a.id;E('dirty=true;render()');const b=d.querySelector(`[data-a=haggle][data-x="${a.id}"]`);chk(b&&!b.disabled,'還有折扣空間：可以議價');
w.Math.random=()=>.5;A.haggle(String(a.id));chk(a.cost<8e6&&S.modals.some(m=>/總成本少了/.test(m.body)),`議價後成本少 ${Math.round(8e6-a.cost)}，並跳出結果`);ok();
const c=job(8e6,8e6*.92);S.open=c.id;E('dirty=true;render()');const b2=d.querySelector(`[data-a=haggle][data-x="${c.id}"]`);chk(b2&&b2.disabled&&/折扣已到上限/.test(b2.textContent),'折扣已到上限：按鈕停用並寫明');const ap=S.ap;A.haggle(String(c.id));chk(S.ap===ap,'到上限時不扣行動力');
const e=job(8e6,8e6*.925);A.haggle(String(e.id));chk(S.modals.some(m=>/已到上限/.test(m.body)),'只剩一點空間：省到上限並說明');ok();
{const n=job(8e6,8e6);S.ap=9;w.Math.random=()=>.99;A.haggle(String(n.id));chk(n.cost===8e6&&n.barg&&S.modals.some(m=>/沒談成/.test(m.title)),'運氣差：沒談成，成本不變');ok();const m2=job(8e6,8e6);w.Math.random=()=>.01;A.haggle(String(m2.id));chk(8e6-m2.cost>(8e6-a.cost)*1.7,'運氣好：折扣 1.8 倍');ok()}
chk(!errs.length,'沒有錯誤'+(errs.length?'：'+errs[0]:''));
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
