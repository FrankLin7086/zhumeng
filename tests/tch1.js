// 第一章「福安街」：四條路線的結算、尾款、履歷、人情、跳過、不重複入帳
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const errs=[];
const HTML=fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8');
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
function game(){const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(e.message));const dom=new JSDOM(HTML,{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
  const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b){b.click();return true}return false};
  return {w,d,g,A:g.ACT,E:x=>w.eval(x),click,ok:()=>{let n=0;while(g.S.modals.length&&n++<30)g.ACT.ok()}}}
const OUT={A1:[4,16,2],A2:[2,16,1],B1:[9,8,2],B2:[8,8,1]};
for(const [key,[cash,due,nArch]] of Object.entries(OUT)){const G=game(),{d,g,A,E,click}=G;let taps=0;const t=(q,i)=>{if(click(q,i))taps++};
  d.getElementById('pname').value='塔可';t('[data-a=tutStart]',0);t('[data-a=tutNext]');
  chk(/禮拜一六點/.test(d.body.textContent)&&!!d.querySelector('img[src="img/ch1_fuan_01.webp"]'),`${key}：第一幕有插圖與兩個選項`);
  t('[data-a=tutPick]',key[0]==='A'?0:1);chk(!!d.querySelector(`img[src="img/${key[0]==='A'?'ch1_fuan_02a':'ch1_fuan_02'}.webp"]`),`${key}：第二幕插圖依路線`);
  t('[data-a=tutPick]',key[1]==='1'?0:1);chk(new RegExp(`週五現金`).test(d.body.textContent)&&!!d.querySelector(`img[src="img/${key[0]==='A'?'ch1_fuan_03':'ch1_fuan_03b'}.webp"]`),`${key}：第三幕對帳單`);
  t('[data-a=tutNext]');const c0=g.S.tadj.cash;E('fuSettle("A1")');chk(g.S.tadj.cash===c0,`${key}：重複結算不會再入帳`);
  t('[data-a=tutFinish]');G.ok();const S=g.S;
  chk(S.phase==='play'&&S.cash===(28+cash)*1e4,`${key}：開張現金 ${S.cash/1e4} 萬（應為 ${28+cash}）`);
  const r=S.recv.find(x=>/阿月早餐店/.test(x.label));chk(r&&r.amt===due*1e4&&r.due===7,`${key}：阿月姨尾款 ${due} 萬成為 7 天後的應收款`);
  chk(S.arch.length===nArch&&S.arch.some(a=>a.tags.includes('創業第一案'))&&S.done===0,`${key}：工程履歷 ${nArch} 件、創業第一案、完成件數仍是 0`);
  chk(S.rongFavor===(key[1]==='2'?1:0)&&S.ayueRef===(key[0]==='B'?1:0),`${key}：人情（阿榮 ${S.rongFavor}、阿月姨 ${S.ayueRef}）`);
  chk(taps<=6,`${key}：取名到開張共 ${taps} 次點擊`);
  A.tab('home');E('dirty=true;render()');chk(!!d.querySelector('svg g[data-a="arch1"]'),`${key}：小鎮上看得到開張前的作品`);
  const c1=S.cash;g.advance(8);G.ok();chk(!S.recv.some(x=>/阿月早餐店/.test(x.label)),`${key}：7 天後尾款入帳`);
  if(key==='B2'){E("S.arch.length");const x=E('S.arch.length');A.archList();chk(/開張前/.test(S.modals[0].body),'履歷清單標示「開張前」');G.ok();
    S.done=1;S.mkt=S.mkt||[];E('fuReferral()');chk(S.mkt.some(j=>/阿月姨介紹/.test(j.name))&&S.ayueRef===2,'保住阿月姨訂單：開張後完成第一件，她介紹一件案子');E('fuReferral()');chk(S.mkt.filter(j=>/阿月姨介紹/.test(j.name)).length===1,'介紹只有一次');
    S.tier=2;S.jobs=[];S.res={k:'crane',a:1,b:2,t:0,exp:3,da:2,db:3};S.jobs.push({id:1,name:'甲',price:3e7,ty:'pri_apt',prog:30,phase:'work',deadline:300,pays:[],extra:0,spent:0,dur:200,cost:2e7,q:80,st:[]},{id:2,name:'乙',price:3e7,ty:'pri_fac',prog:40,phase:'work',deadline:300,pays:[],extra:0,spent:0,dur:200,cost:2e7,q:80,st:[]});
    chk(E('resOpts(S.res)').o.some(o=>o.k==='rong'),'吊車撞期多一個「打給阿榮」');const c2=S.cash;A.resPick('rong');G.ok();chk(S.cash===c2&&S.rongFavor===0&&S.jobs.every(p=>p.phase==='work'),'阿榮留班：不花錢、兩案照進度、人情用掉');}
}
// 第二段人生：跳過
{const G=game(),{d,g,A,E,click}=G;E('M.fuSeen=1;dirty=true;render()');chk(!!d.querySelector('[data-a=fuSkip]'),'走過福安街後，取名頁可以選跳過');
 A.fuSkip();d.getElementById('pname').value='塔可';click('[data-a=tutStart]',0);chk(g.S.tut===2,'跳過直接到開張');click('[data-a=tutFinish]');G.ok();
 chk(g.S.cash===36e4&&g.S.fu.k==='B2'&&g.S.recv.some(x=>x.amt===8e4),'跳過用 B2：現金 36 萬、尾款 8 萬');}
chk(!errs.length,'沒有錯誤'+(errs.length?'：'+errs[0]:''));
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
