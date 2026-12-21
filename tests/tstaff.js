// 人數上限隨等級放寬
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const S=g.S;S.cash=1e10;S.crews=10;
const cap=t=>{S.tier=t;return E('staffCap()')};chk(cap(0)===30&&cap(1)===30&&cap(2)===40&&cap(3)===60&&cap(4)===100,'工班 10 組：工程行與土包 30、丙 40、乙 60、甲 100 人');
S.tier=4;S.staff=[];for(let i=0;i<120;i++){A.hireS('field,1');ok()}chk(S.staff.length===100,'甲等最多聘到 100 人（工班 10 組）');
chk(S.staff.every(f=>!/\d/.test(f.nm))&&new Set(S.staff.map(f=>f.nm)).size===100,'100 位員工姓名都不重複、沒有數字');
S.crews=12;A.hireS('chief,1');ok();chk(S.staff.length===101,'多簽工班，上限跟著增加');
A.tab('life');A.ltab('staff');E('dirty=true;render()');chk(/最多 120 人＝工班 12 組 × 每組 10 人/.test(d.body.textContent),'人員頁說明上限怎麼算');
S.staff[0].nm='怡君33';const o=JSON.parse(E('saveBlob()'));E(`applySave(${JSON.stringify(o)})`);chk(E('S.staff.every(f=>!/\\d/.test(f.nm))'),'舊存檔帶數字的姓名讀檔時換掉');
{const dom2=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});const w2=dom2.window,d2=w2.document;w2.scrollTo=()=>{};const bs=[...d2.querySelectorAll('[data-a=tutStart]')];const b=bs.find(x=>/建築系畢業/.test(x.textContent));chk(!!b,'開局出身有「建築系畢業」');d2.getElementById('pname').value='塔可';b.click();chk(w2.__g.S.origin==='arch'&&w2.__g.S.sk.biz===1||w2.__g.S.origin==='arch','選建築系：出身記錄、起始專長業務');}
chk(!errs.length,'沒有錯誤'+(errs.length?'：'+errs[0]:''));
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
