// v1.32.1 延伸閱讀：網址空白不顯示；填了方格子網址才出現、帶來源標記、每局一次；商店版不顯示；不是 vocus.cc 不顯示
const {JSDOM,VirtualConsole,ResourceLoader}=require('jsdom');const fs=require('fs'),path=require('path');
const src=fs.readFileSync(process.env.HTML||path.join(__dirname,'..','index.html'),'utf8');
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
function boot(html,ua){const vc=new VirtualConsole(),errs=[];vc.on('jsdomError',e=>errs.push(e.message));const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc,resources:ua?new ResourceLoader({userAgent:ua}):undefined});const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};
  const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}let n=0;while(g.S.modals.length&&n++<30)g.ACT.ok();return {w,g,E:x=>w.eval(x),errs}}
const url="https://vocus.cc/article/abc123";
const set=(h,k,u)=>h.replace(new RegExp(`(${k}:\\{t:'[^']*',d:'[^']*',url:)''`),`$1'${u}'`);
let a=boot(src);a.E("readPush('adv')");chk(!a.g.S.modals.some(m=>m.title==='延伸閱讀'),'網址空白：不顯示');
const h=set(src,'adv',url);chk(h!==src,'測試用：填入網址');
let b=boot(h);b.E("readPush('adv')");const m=b.g.S.modals.find(m=>m.title==='延伸閱讀');chk(m&&m.body.includes(url+'?utm_source=game&utm_content=read_adv'),'填了網址：跳出延伸閱讀，帶來源標記');
b.g.S.modals=[];b.E("readPush('adv')");chk(!b.g.S.modals.length,'同一局只出現一次');
let c=boot(h,'Mozilla/5.0 Electron/33.0.0');c.E("readPush('adv')");chk(!c.g.S.modals.some(m=>m.title==='延伸閱讀'),'桌面版（Steam）：不顯示');
let e=boot(set(src,'adv','https://evil.example/x'));e.E("readPush('adv')");chk(!e.g.S.modals.some(m=>m.title==='延伸閱讀'),'不是 vocus.cc 網址：不顯示');
const hs=set(src,'small',url);let f=boot(hs);const c1=f.E("readCard('small')"),c2=f.E("readCard('small')");chk(c1&&c1===c2,'破產畫面的延伸閱讀在重新繪製時不會消失');
f.E("S.t+=1");chk(!f.E("readCard('small')"),'下一次破產不再出現');
chk([a,b,c,e,f].every(x=>!x.errs.length),'沒有錯誤');
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
