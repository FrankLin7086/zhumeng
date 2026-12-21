// 第 4 批：十年後的福安街站、回到福安街、一生足跡
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const errs=[];
const HTML=fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8');
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
function game(route){const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(e.message));const dom=new JSDOM(HTML,{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
  const w=dom.window,d=w.document,g=w.__g,A=g.ACT;w.scrollTo=()=>{};const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b){b.click();return true}return false};
  const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};d.getElementById('pname').value='塔可';click('[data-a=tutStart]',0);click('[data-a=tutNext]');click('[data-a=tutPick]',route[0]==='A'?0:1);click('[data-a=tutPick]',route[1]==='1'?0:1);click('[data-a=tutNext]');click('[data-a=tutFinish]');ok();
  Object.assign(g.S,{cash:5e9,rep:90,cevNext:1e9,eraNext:1e9,resNext:1e9,bossSafe:true});return {w,d,g,A,S:g.S,E:x=>w.eval(x),ok}}
// 觸發條件
let G=game('B2');G.S.tier=3;G.g.advance(400);G.ok();chk(!G.S.fuSt&&!G.S.fuStDone,'乙等不會出現');
G.S.tier=4;G.S.t4At=null;G.g.advance(40);G.ok();chk(!G.S.fuSt,'剛升甲等還不會出現');G.g.advance(370);G.ok();chk(!!G.S.fuSt||G.S.fuStDone,'甲等滿一年出現「福安街站」');
G.S.fuSt={t:G.S.t,exp:G.S.t+15};G.S.fuStDone=0;const it=G.E('inboxItems()').find(x=>x.k==='fs');chk(it&&/img\/ch1_fuan_04/.test(it.body)&&/三十份蛋餅/.test(it.body),'待批示：會勘插圖，台詞記得第一章的選擇（B 路線）');
chk(/阿月姨會幫忙說服/.test(it.body)&&/85%/.test(it.body),'B 路線：授權小坤談成機會較高');
const c0=G.S.cash,r0=G.S.rep;G.A.fuSt('1');G.ok();chk(G.S.fu.fence==='path'&&c0-G.S.cash===12e5&&G.S.rep>r0&&G.S.fuStDone,'分兩段圍：多花 120 萬、信譽上升、記下結果');
G.g.advance(91);chk(G.S.modals.some(m=>/end_fuan/.test(m.body)),'三個月後：「通道留下來了」配十年後插圖');G.ok();
G.g.advance(400);G.ok();chk(!G.S.fuSt,'只出現一次');
// 甲等一升就有捷運工程：月底就出現；沒決定 15 天後交給小坤
G=game('A1');G.S.tier=4;G.S.jobs.push({id:999,ty:'pub_mrt',name:'捷運',price:5e8,prog:10,phase:'hold',until:1e9,deadline:1e9,pays:[],extra:0,spent:0,dur:500,cost:4e8,q:80,story:[]});G.g.advance(31);G.ok();
chk(!!G.S.fuSt,'有捷運工程：月結就出現');const it2=G.E('inboxItems()').find(x=>x.k==='fs');chk(/轉給了姊姊/.test(it2.body)&&/55%/.test(it2.body),'A 路線：台詞不同、談成機會較低');
G.g.advance(16);G.ok();chk(G.S.fuStDone&&G.S.fu.fence==='path'&&G.S.log.some(l=>/交給小坤去談/.test(l.m||l)),'15 天沒決定：交給小坤去談');
chk(G.S.jobs.find(p=>p.id===999).story.some(s=>/福安街段施工圍籬/.test(s)),'捷運工程的履歷記下這件事');
// 一生足跡與結局畫面
const S=G.S;S.t=Math.max(S.t,4000);S.cnt={cat:{school:3,hosp:1,house:5,pub:7},units:42,mgr:2};S.staff=[{id:1,k:'chief',e:2,y:5,t0:0,hired:0,nm:'阿凱'},{id:2,k:'field',e:0,y:1,t0:S.t-100,hired:S.t-100,nm:'小陳'}];S.t=Math.max(S.t,4000);
const st=G.E('footStats()');const v=k=>st.find(x=>x[0]===k)[1];chk(v('完成學校與圖書館')==='3 所'&&v('自建自售賣出')==='42 戶'&&v('培養的工地主任')==='2 人'&&v('陪伴超過十年的員工')==='1 人','一生足跡：學校、賣出戶數、培養的工地主任、十年以上員工');
S.ended=true;S.endType=['白手起家的營造集團'];S.phase='win';G.E('dirty=true;render()');chk(/你這一生留下的足跡/.test(G.d.body.textContent),'結局畫面有一生足跡');
S.phase='retire';S.retGain=8;G.E('dirty=true;render()');chk(/回到福安街/.test(G.d.body.textContent)&&/煩惱到晚上睡不著/.test(G.d.body.textContent)&&!!G.d.querySelector('img[src="img/end_fuan.webp"]'),'交棒：阿坤師帶你回到福安街（留了通道配通道插圖）');
// 舊存檔補計數
G=game('B2');const o=JSON.parse(G.E('saveBlob()'));o.S.arch=[{aid:1,n:'x',c:'school',price:1e7,q:80,tags:[],story:[]},{aid:2,n:'y',c:'school',price:1e7,q:80,tags:[],story:[]}];delete o.S.cnt;G.E(`applySave(${JSON.stringify(o)})`);G.ok();
chk(G.E('S.cnt&&S.cnt.cat.school')===2,'舊存檔用工程履歷補足足跡計數');
chk(!errs.length,'沒有錯誤'+(errs.length?'：'+errs[0]:''));
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
