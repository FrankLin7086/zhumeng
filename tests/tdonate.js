// 贊助連結：網址留空不顯示；設了綠界網址才在網頁版的「關於」顯示；商店版（Electron／Capacitor）一律不顯示
const fs=require('fs'),path=require('path'),{JSDOM,ResourceLoader}=require('jsdom');
const src=fs.readFileSync(process.env.HTML||path.join(__dirname,'../index.html'),'utf8');
let fail=0;const ok=(c,m)=>{console.log((c?'ok  ':'❌ ')+m);if(!c)fail++};
function about(html,ua){const d=new JSDOM(html,{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,resources:ua?new ResourceLoader({userAgent:ua}):undefined});return d.window.eval('vAbout()')}
const U='https://p.ecpay.com.tw/ABC1234';
ok(!about(src).includes('贊助開發者'),'網址留空：不顯示');
const set=src.replace("const DONATE_URL='';",`const DONATE_URL='${U}';`);ok(set!==src,'找得到 DONATE_URL 設定');
ok(about(set).includes(`href="${U}"`),'設了綠界網址：關於頁顯示連結');
ok(!about(set,'Mozilla/5.0 Electron/33.0.0').includes('贊助開發者'),'桌面版（Steam）：不顯示');
ok(!about(src.replace("const DONATE_URL='';","const DONATE_URL='https://evil.example/x';")).includes('贊助開發者'),'不是綠界網址：不顯示');
if(!fail)console.log("通過 5 項");process.exit(fail?1:0);
