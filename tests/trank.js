// 排行榜：年度紀錄、舊存檔補紀錄、看榜、參加、改名、退出
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const errs=[];const HTML=fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8');
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let me=null,pushed=0,last=null;const L=[];
function fake(u,o){const p=u.split('.co')[1],b=o.body?JSON.parse(o.body):{};L.push(p);const R=(s,x)=>Promise.resolve({ok:s<300,status:s,text:()=>Promise.resolve(x===undefined?'':JSON.stringify(x))});
 if(p.endsWith('/push_save')){pushed++;return R(200,{ok:true,rev:pushed})}if(p.startsWith('/rest/v1/saves'))return R(200,[]);
 if(p.endsWith('/rank_join')){if(b.p_nick==='小明')return R(200,{ok:false,err:'taken'});me={nick:b.p_nick,joined:true,hidden:false};return R(200,{ok:true})}
 if(p.endsWith('/rank_leave')){me=null;return R(204)}
 if(p.endsWith('/rank_board')){last=b;const rows=b.p_tier===4&&b.p_mode==='real'?[{r:1,nick:'<b>壞人</b>',firm:'甲營造',v:b.p_board==='fast'?2650:1.2e9,yr:9,me:false}]:[];if(me&&rows.length)rows.push({r:2,nick:me.nick,firm:'我的營造',v:b.p_board==='fast'?2700:9e8,yr:8,me:true});return R(200,{me,total:rows.length,rows,mine:me&&rows.length?{r:2,v:9e8}:null})}
 return R(404,{})}
(async()=>{const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(e.message));
 const dom=new JSDOM(HTML,{runScripts:'dangerously',url:'https://x.test/?cloud=1',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.fetch=fake;w.scrollTo=()=>{}}});
 const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x),txt=()=>d.getElementById('main').textContent,ok=()=>{let n=0;while(g.S.modals.length&&n++<40)A.ok()};
 const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
 d.getElementById('pname').value='排行';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
 // 年度紀錄
 const S=()=>g.S;E("S.mode='real';S.ezT=null;S.tier=2;S.rk=[];S.t=1080.5;S.comp=[{t:719,price:9},{t:720,price:100},{t:1079,price:50},{t:1080.2,price:7}];rkYear(33.4)");
 chk(JSON.stringify(S().rk)==='[{"y":3,"tier":2,"rev":150,"pl":33,"e":0}]','年度營業額只算當年完工');
 E("S.ezT=800;rkYear(1)");chk(S().rk[1].e===1,'當年用過輕鬆模式就歸輕鬆');E("S.ezT=700;rkYear(1)");chk(S().rk[2].e===0,'去年用過不影響今年');
 E("S.rk=undefined;S.ezT=undefined;S.mode='real';S.t=3000;S.tier=4;S.t2=400;S.t3=1500;S.t4=2700;S.plHist=[{t:720.1,pl:5},{t:1800.1,pl:6},{t:2880.1,pl:7}];S.comp=[{t:1500,price:10},{t:2600,price:20}];rkFill()");
 chk(S().rk.map(x=>x.tier).join()==='2,3,4'&&S().rk[0].rev===undefined&&S().rk[1].rev===10&&S().rk[2].rev===20,'舊存檔依升級日期補紀錄，超過 5 年的營業額不猜');
 E("S.tier=1");A.gameMode('easy');chk(S().ezT===3000,'切到輕鬆會記下時間');A.gameMode('real');ok();E('S.tier=4');
 // 畫面
 A.tab('life');A.ltab('ach');E('render()');chk(/登入雲端存檔後就能看榜/.test(txt()),'沒登入：請玩家先登入');
 E("C={at:'a',rt:'r',exp:Date.now()+3.6e6,uid:'u1',mail:'a@x',rev:0,act:0};cSave();render()");
 click('[data-a=clRkOpen]');await sleep(30);chk(last.p_tier===4&&last.p_board==='rev'&&/甲營造/.test(txt()),'預設看自己等級的營業額榜');
 chk(!d.querySelector('#main b b')&&/<b>壞人/.test(txt()),'暱稱不會被當成程式碼');chk((txt().match(/目標 *[\d.]+ [萬億]/g)||[]).length>=10&&/不是玩家/.test(txt()),'十個目標，標明不是玩家');chk(E('Object.values(RKGV).flat().filter(Array.isArray).every(a=>a.length===10&&a.every((v,i)=>!i||v>a[i-1]))&&RKGV.fast.length===10&&RKGV.fast.every((v,i)=>(!i||v<RKGV.fast[i-1])&&v>2160)'),'目標由易到難、不低於法定年限');E('S.rk.push({y:7,tier:4,rev:1.0e9,pl:5e7,e:0});render()');chk(/目標達成 4／10/.test(txt())&&/還差 2.00 億/.test(txt())&&/還沒參加/.test(txt()),'沒參加也能跟目標比，並顯示還差多少');
 click('[data-a=clRkJoin]');chk(/2 到 12 個字。/.test(txt()),'沒填暱稱會提醒');
 const ty=v=>{const e=d.getElementById('rkNick');e.value=v;e.dispatchEvent(new w.Event('input',{bubbles:true}))};
 ty('小明');click('[data-a=clRkJoin]');await sleep(40);chk(/有人用了/.test(txt())&&d.getElementById('rkNick').value==='小明','暱稱重複');
 ty('阿豪');const p0=pushed;click('[data-a=clRkJoin]');await sleep(60);chk(pushed===p0+1&&/阿豪（你）/.test(txt())&&/你是第 2 名/.test(txt()),'參加前先上傳存檔，參加後看到名次');
 click('[data-a=clRkB][data-x=fast]');await sleep(30);chk(last.p_board==='fast'&&/7 年 4 個月/.test(txt()),'最快升甲等顯示年月');
 click('[data-a=clRkB][data-x=pl]');await sleep(20);click('[data-a=clRkT][data-x="1"]');await sleep(30);chk(last.p_tier===1&&/還沒有玩家上榜/.test(txt()),'空榜有說明');
 click('[data-a=clRkLeave]');chk(!!me,'退出要按兩次');click('[data-a=clRkLeave]');await sleep(40);chk(!me&&/取一個暱稱參加/.test(txt()),'退出後刪除');
 chk(E('C.act')===0,'看榜不算遊戲操作');chk(!errs.length,'沒有錯誤'+(errs[0]||''));console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0)})().catch(e=>{console.log('❌',e);process.exit(1)});
