// 雲端存檔：用假的伺服器測登入、同步、衝突、備份、斷線、登入過期、刪除帳號
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const errs=[];
const HTML=fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8');
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv={row:null,hist:[],down:false,tok:1,revoked:false,calls:[]};
function fake(url,o){const p=url.replace('https://melmfhgdgagmxhefvvpj.supabase.co','');srv.calls.push(p);const R=(s,b)=>Promise.resolve({ok:s<300,status:s,text:()=>Promise.resolve(b===undefined?'':JSON.stringify(b))});
  if(srv.down||!p.startsWith('/'))return Promise.reject(new Error('down'));const b=o.body?JSON.parse(o.body):{};
  const T=()=>({access_token:'a'+(++srv.tok),refresh_token:'r'+srv.tok,expires_in:3600,user:{id:'u1',email:'a@x.tw'}});
  if(p.startsWith('/auth/v1/otp'))return R(200,{});
  if(p.startsWith('/auth/v1/verify'))return b.token==='123456'?R(200,T()):R(403,{});
  if(p.startsWith('/auth/v1/token'))return srv.revoked?R(400,{}):R(200,T());
  if(p.startsWith('/auth/v1/logout'))return R(204);
  if(srv.revoked||o.headers.Authorization!=='Bearer a'+srv.tok)return R(401,{});
  if(p.startsWith('/rest/v1/saves'))return R(200,srv.row?[srv.row]:[]);
  if(p.startsWith('/rest/v1/save_history')){const m=/id=eq\.(\d+)/.exec(p);return R(200,m?srv.hist.filter(h=>h.id==m[1]):srv.hist)}
  if(p.endsWith('/push_save')){if(srv.row&&!b.p_force&&srv.row.rev!==b.p_base)return R(200,{ok:false,rev:srv.row.rev});if(srv.row&&b.p_force)srv.hist.unshift({...srv.row,id:srv.hist.length+1,saved_at:srv.row.updated_at});
    srv.row={rev:(srv.row?srv.row.rev:0)+1,data:b.p_data,...b.p_info,updated_at:new Date().toISOString()};return R(200,{ok:true,rev:srv.row.rev})}
  if(p.endsWith('/delete_account')){srv.row=null;srv.hist=[];return R(204)}
  return R(404,{})}
function dev(q='?cloud=1'){const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(e.message));
  const dom=new JSDOM(HTML,{runScripts:'dangerously',url:'https://x.test/'+q,pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.fetch=fake;w.scrollTo=()=>{}}});
  const w=dom.window,d=w.document,E=x=>w.eval(x);const o={w,d,E,g:w.__g,txt:()=>d.getElementById('main').textContent,ov:()=>d.getElementById('cloudov'),
    click(sel,i=0){const b=[...d.querySelectorAll(sel)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b},
    ok(){let n=0;while(w.__g.S.modals.length&&n++<30)w.__g.ACT.ok()},
    type(id,v){const e=d.getElementById(id);e.value=v;e.dispatchEvent(new w.Event('input',{bubbles:true}))},
    play(n){d.getElementById('pname').value=n;o.click('[data-a=tutStart]',1);for(let i=0;i<20&&w.__g.S.phase==='tut';i++){if(!o.click('[data-a=tutPick]'))if(!o.click('[data-a=tutNext]'))o.click('[data-a=tutFinish]')}o.ok();E('render()')},
    set(){o.click('[data-a=tab][data-x=life]');o.click('[data-a=ltab][data-x=set]')},
    async login(){o.type('clMail','a@x.tw');o.click('[data-a=clSend]');await sleep(30);o.type('clCode','123456');o.click('[data-a=clVerify]');await sleep(80)},
    act(){o.w.document.querySelector('#tabs [data-x=life]').click();o.click('[data-a=ltab][data-x=pol]');const b=[...d.querySelectorAll('#main [data-a]')].find(b=>!/^(tab|ltab)$/.test(b.dataset.a)&&!b.disabled);b.click()},
    async sync(){await E('cloudSync()');await sleep(20)}};return o}
(async()=>{
 const z=dev('');chk(!/雲端存檔/.test(z.txt()),'沒開測試開關：看不到雲端存檔');z.play('丙');z.set();for(let i=0;i<4;i++)z.click('[data-a=clUnlock]');chk(!z.E('cloudOn()')&&/再點 1 次/.test(z.txt())&&z.d.querySelector('[data-a=clUnlock]').tagName==='BUTTON','版本是真的按鈕，點 4 次提示再點 1 次');z.click('[data-a=clUnlock]');chk(/雲端存檔/.test(z.txt()),'連點版本 5 次打開雲端存檔');z.w.close();
 const A=dev();chk(/雲端存檔/.test(A.txt()),'第一章畫面就能登入');A.play('甲');const n0=srv.calls.length;await A.sync();chk(srv.calls.length===n0,'沒登入不連線');
 A.g.S.done=0;A.E("tab='home';render()");chk(!/登入保存進度/.test(A.txt()),'第一案前不打擾');A.g.S.done=1;A.E('render()');chk(/登入保存進度/.test(A.txt()),'第一案後提醒登入');
 A.click('[data-a=clNo]');chk(!/登入保存進度/.test(A.txt()),'先不用：不再提醒');
 A.set();A.type('clMail','abc');A.click('[data-a=clSend]');chk(/正確的 Email/.test(A.txt()),'Email 格式檢查');
 A.type('clMail','a@x.tw');A.click('[data-a=clSend]');await sleep(30);A.type('clCode','999999');A.click('[data-a=clVerify]');await sleep(30);chk(/不對或已過期/.test(A.txt())&&!A.E('cIn()'),'驗證碼錯誤');
 A.g.S.cash=7777777;A.type('clCode','123456');A.click('[data-a=clVerify]');await sleep(80);chk(A.E('cIn()')&&srv.row&&srv.row.cash===7777777&&srv.row.rev===1,'登入後自動上傳');
 await A.sync();chk(srv.row.rev===1,'沒有新操作不重複上傳');A.act();await A.sync();chk(srv.row.rev===2,'有操作才上傳');
 const B=dev();await B.login();chk(B.g.S.phase==='play'&&Math.abs(B.g.S.cash-7777777)<2e6&&!B.ov(),'新裝置登入直接接續進度');
 B.ok();B.g.S.cash=8888888;B.act();await B.sync();chk(srv.row.cash===8888888,'B 上傳');
 await A.sync();chk(A.g.S.cash===8888888&&!A.ov(),'A 沒有新操作：自動換成雲端進度');A.ok();
 B.g.S.cash=1000001;B.act();await B.sync();A.g.S.cash=2000002;A.act();await A.sync();chk(!!A.ov()&&/1000001|100/.test(A.ov().textContent)&&srv.row.cash===1000001,'兩邊都有新操作：跳出選擇、不覆蓋');
 A.click('#cloudov [data-x=local]');await sleep(50);chk(!A.ov()&&srv.row.cash===2000002&&srv.hist[0].cash===1000001,'選這台：覆蓋雲端並留備份');
 B.g.S.cash=3000003;B.act();await B.sync();B.click('#cloudov [data-x=cloud]');await sleep(50);chk(!B.ov()&&B.g.S.cash===2000002&&JSON.parse(B.w.localStorage.getItem('zhumeng-save-bak')).S.cash===3000003,'選雲端：這台的進度先備份');
 B.ok();B.set();B.click('[data-a=clHist]');await sleep(40);B.click('[data-a=clBak]');await sleep(60);chk(B.g.S.cash===3000003&&srv.row.cash===3000003,'可以找回這台被取代的進度');
 B.ok();B.set();B.click('[data-a=clHist]');await sleep(40);B.click('[data-a=clOld]',1);await sleep(80);chk(B.g.S.cash===1000001&&srv.row.cash===1000001,'可以找回雲端舊版本');
 B.ok();srv.down=true;B.g.S.cash=4000004;B.act();await B.sync();chk(B.g.S.cash===4000004&&/連不上/.test(B.E('cErr')),'斷線：照常玩');srv.down=false;await B.sync();chk(srv.row.cash===4000004&&!B.E('cErr'),'恢復連線後補傳');
 B.E('C.exp=0;cSave()');B.act();const r0=srv.row.rev;await B.sync();chk(srv.row.rev===r0+1,'登入憑證到期自動更新');
 srv.revoked=true;B.E('C.exp=0;cSave()');B.g.S.cash=5000005;B.act();await B.sync();B.E("tab='home';render()");chk(!B.E('cIn()')&&/登入過期/.test(B.txt())&&B.g.S.cash===5000005,'登入失效：提醒重登、進度保留');
 srv.revoked=false;B.act();B.set();await B.login();chk(srv.row.cash===5000005&&!B.ov(),'重新登入後補傳、不誤報衝突');
 const newer=JSON.parse(srv.row.data);newer.v='99.0.0';srv.row={...srv.row,rev:srv.row.rev+1,data:JSON.stringify(newer)};const c0=B.g.S.cash;await B.sync();chk(B.g.S.cash===c0&&/較新的版本/.test(B.E('cErr')),'雲端版本較新：不套用、提示更新');
 newer.v='1.0.0';srv.row={...srv.row,data:JSON.stringify(newer)};await B.sync();B.ok();
 B.set();B.click('[data-a=clOut]');chk(!B.E('cIn()')&&B.g.S.phase==='play'&&/已登出/.test(B.txt()),'登出：進度還在');await B.login();chk(!B.ov(),'同帳號再登入不誤報衝突');
 B.set();B.click('[data-a=clDel]');chk(!!srv.row&&/無法復原/.test(B.txt()),'刪除帳號要按兩次');B.click('[data-a=clDel]');await sleep(60);chk(!srv.row&&!B.E('C')&&B.g.S.phase==='play','刪除帳號：雲端清空、這台進度保留');
 chk(!errs.length,'沒有錯誤'+(errs[0]||''));console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0)})().catch(e=>{console.log('❌',e);process.exit(1)});
