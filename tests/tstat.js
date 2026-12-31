// 匿名統計：先說明才傳、里程碑只送一次、關閉會刪除、舊玩家標記、不該傳的情況不傳
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const errs=[];const HTML=fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8');
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};const zz=ms=>new Promise(r=>setTimeout(r,ms));
let calls=[],mode='ok';const U='https://franklin7086.github.io/zhumeng/';
function dev(url=U,store,nav={}){const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(e.message));
 const dom=new JSDOM(HTML,{runScripts:'dangerously',url,pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.scrollTo=()=>{};for(const k in nav)Object.defineProperty(w.navigator,k,{value:nav[k]});if(store)for(const k in store)w.localStorage.setItem(k,store[k]);
  w.fetch=(u,o)=>{if(!/stat_/.test(u))return Promise.reject(new Error('x'));if(mode==='down')return Promise.reject(new Error('down'));calls.push({u:u.split('/').pop(),b:JSON.parse(o.body),h:o.headers});return Promise.resolve({ok:mode==='ok',status:mode==='ok'?200:404,text:()=>Promise.resolve('true')})}}});
 const w=dom.window,d=w.document,g=w.__g;return {w,d,g,E:x=>w.eval(x),click(q,i=0){const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b},ok(){let n=0;while(g.S.modals.length&&n++<30)g.ACT.ok()},ping:()=>w.eval('stPing()'),dump(){const o={};for(let i=0;i<w.localStorage.length;i++){const k=w.localStorage.key(i);o[k]=w.localStorage.getItem(k)}return o}}}
const play=A=>{A.d.getElementById('pname').value='王小明';A.click('[data-a=tutStart]');for(let i=0;i<20&&A.g.S.phase==='tut';i++)if(!A.click('[data-a=tutPick]'))if(!A.click('[data-a=tutNext]'))A.click('[data-a=tutFinish]');A.ok()};
(async()=>{
 const A=dev(U+'?utm_source=Test&utm_content=pro%20<x>');chk(/匿名的遊玩進度/.test(A.d.getElementById('main').textContent),'第一個畫面就有說明');
 chk(calls.length===0,'載入當下還沒傳');await A.ping();chk(calls.length===1&&calls[0].b.p_evs.length===0&&calls[0].b.p_src==='test.prox','看過說明後送出開啟；來源代碼有清理');
 chk(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab]/.test(calls[0].b.p_pid)&&!calls[0].b.p_old,'隨機編號、新玩家');
 await A.ping();chk(calls.length===1,'同一天沒有新進度不重送');play(A);await A.ping();chk(calls[1].b.p_evs.join()==='start,tut','開張只送 start、tut');
 A.g.S.done=1;await A.ping();chk(calls[2].b.p_evs.join()==='job1','完成第一案');A.g.S.tier=2;await A.ping();chk(calls[3].b.p_evs.join()==='t1,t2','升級');
 const raw=JSON.stringify(calls.map(c=>c.b));chk(!/王小明|工程行/.test(raw)&&Object.keys(calls[0].b).sort().join()==='p_evs,p_old,p_pid,p_src,p_ver'&&!calls[0].h.Authorization,'沒有名字、公司名，也沒有帳號憑證');
 A.E('render()');chk(!/新增匿名遊玩統計/.test(A.d.getElementById('main').textContent),'新玩家不重複說明');
 A.E("st.day='2020-01-01'");await A.ping();chk(calls.length===5&&!calls[4].b.p_evs.length,'隔天再開：只記日期');
 mode='down';A.g.S.ended=true;await A.ping();mode='ok';await A.ping();chk(calls.pop().b.p_evs.join()==='end','斷線後補送');
 A.g.ACT.tab('life');A.g.ACT.ltab('set');A.E('render()');const id=A.E('st.id');chk(A.click('[data-a=statT]'),'設定有開關');await zz(120);let c=calls.pop();chk(c.u==='stat_forget'&&c.b.p_pid===id&&!A.E('st.id'),'關閉：刪除已送出的紀錄');
 const n=calls.length;A.g.S.tier=3;await A.ping();chk(calls.length===n,'關閉後不再傳');A.click('[data-a=statT]');await zz(120);c=calls.pop();chk(c.u==='stat_ping'&&c.b.p_pid!==id,'重新開啟：換新編號');
 const keep=A.dump();delete keep['zhumeng-stat-v1'];calls=[];
 const B=dev(U,keep);B.ok();B.E("tab='home';render()");chk(/新增匿名遊玩統計/.test(B.d.getElementById('main').textContent),'舊玩家在首頁看到說明');await B.ping();chk(calls[0].b.p_old===true,'舊玩家有標記，不混進新玩家統計');
 B.click('[data-a=statOk]');chk(!/新增匿名遊玩統計/.test(B.d.getElementById('main').textContent),'按知道了就收起');
 calls=[];for(const [u,nv,m] of [[U+'?dev=1',{},'開發模式'],['https://x.test/',{},'其他網址'],[U,{userAgent:'Electron'},'桌面版'],[U,{doNotTrack:'1'},'瀏覽器不要追蹤']]){const D=dev(u,null,nv);await D.ping();chk(!calls.length,m+'：不傳');D.w.close()}
 const F=dev();F.click('[data-a=statOff]');await zz(120);await F.ping();chk(!calls.length,'一開始就關閉：完全沒傳');
 mode='404';const G=dev();await G.ping();await G.ping();chk(calls.length===1&&G.g.S.phase==='tut','資料庫還沒設定：試一次就停，不影響遊戲');
 chk(!errs.length,'沒有錯誤 '+(errs[0]||''));console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0)})().catch(e=>{console.log('❌',e);process.exit(1)});
