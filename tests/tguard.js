// 存檔保護：iPhone Safari 提醒加入主畫面、定期提醒下載存檔
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S,R=()=>{A.tab('home');E('dirty=true;render()')},txt=()=>d.getElementById('main').textContent;
S.done=0;R();chk(!/加入主畫面|下載存檔了/.test(txt()),'還沒完成第一案：不打擾');
S.done=1;R();chk(!/加入主畫面/.test(txt()),'不是 iPhone：不提示加入主畫面');
Object.defineProperty(w.navigator,'userAgent',{get:()=>'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1'});
R();chk(/加入主畫面/.test(txt()),'iPhone Safari：提示加入主畫面');
A.a2hsOk();R();chk(!/加入主畫面/.test(txt()),'按「知道了」7 天內不再提示');
E('M.a2hsT=Date.now()-1');Object.defineProperty(w.navigator,'standalone',{get:()=>true});R();chk(!/加入主畫面/.test(txt()),'從主畫面開啟：不提示');
E('M.bkT=Date.now()-6*864e5');R();chk(/6 天沒有下載存檔/.test(txt()),'超過 5 天沒下載存檔：提醒');
A.bkLater();R();chk(!/沒有下載存檔/.test(txt()),'晚點再說：2 天內不提醒');
E('M.bkSnooze=0');w.URL.createObjectURL=()=>'blob:x';w.URL.revokeObjectURL=()=>{};try{A.saveFile()}catch(e){}ok();R();chk(!/沒有下載存檔/.test(txt())&&Date.now()-E('M.bkT')<5000,'下載存檔後重新計算');
chk(!errs.length,'沒有錯誤'+(errs.length?'：'+errs[0]:''));
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
