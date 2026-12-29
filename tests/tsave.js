// 存檔檔案：下載內容、讀取確認、舊存檔碼相容、壞檔案
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='存檔測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
g.S.cash=1234567;g.S.t=400;const txt=E('saveBlob()');const j=JSON.parse(txt);
chk(j.app==='zhumeng'&&j.S.cash===1234567&&j.v,'存檔檔案內容含版本、公司資料');
// 換一台：改掉狀態後讀檔
g.S.cash=1;g.S.t=10;E("tab='co'");
const inp=d.getElementById('lf');chk(!!inp&&inp.parentNode===d.body,'檔案選擇器放在畫面外，不會被重畫刪掉');
function pick(content,name){const f=new w.File([content],name||'a.json',{type:'application/json'});Object.defineProperty(inp,'files',{value:[f],configurable:true});inp.dispatchEvent(new w.Event('change',{bubbles:true}))}
const wait=()=>new Promise(r=>setTimeout(r,50));
(async()=>{
 pick(txt);await wait();chk(E('pendLoad')&&/存檔測/.test(E('pendLoad.info'))&&g.S.cash===1,'選檔後先顯示摘要、還沒覆蓋');
 A.loadFile();chk(w.__g.S.cash===1234567&&w.__g.S.t===400,'確認後讀入存檔');
 const code=w.btoa(unescape(encodeURIComponent(JSON.stringify({M:w.__g.M,S:Object.assign({},w.__g.S,{cash:7})}))));
 pick(code,'old.txt');await wait();A.loadFile();chk(w.__g.S.cash===7,'也能讀舊的文字存檔碼檔案');
 pick('hello');await wait();chk(!E('pendLoad')&&/讀不出來|沒有遊戲進度/.test(E('ioMsg')),'壞檔案顯示錯誤、不覆蓋');
 pick('築夢人生存檔','文字.txt');await wait();chk(!E('pendLoad')&&/zhumeng-save/.test(E('ioMsg')),'選到分享附帶的文字檔：提示選對的檔案');
 pick('\uFEFF'+txt);await wait();chk(!!E('pendLoad'),'檔案開頭有 BOM 也能讀');A.loadCancel();
 pick(JSON.stringify({app:'other',M:{},S:{}}));await wait();chk(!E('pendLoad'),'別的遊戲的檔案不接受');
 pick(txt);await wait();A.loadCancel();chk(!E('pendLoad')&&w.__g.S.cash===7,'按取消不會讀入');
 console.log('errs',errs.slice(0,3));if(!fail)console.log('通過 全部');process.exit(fail?1:0)})();
