// 贊助連結：網頁版「關於」連到支持者方案頁；網址留空或不是本站方案頁／方格子時不顯示；商店版（Electron／Capacitor）一律不顯示
const fs=require('fs'),path=require('path'),{JSDOM,ResourceLoader}=require('jsdom');
const src=fs.readFileSync(process.env.HTML||path.join(__dirname,'../index.html'),'utf8');
let fail=0;const ok=(c,m)=>{console.log((c?'ok  ':'❌ ')+m);if(!c)fail++};
function about(html,ua){const d=new JSDOM(html,{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,resources:ua?new ResourceLoader({userAgent:ua}):undefined});return d.window.eval('vAbout()')}
const cur="const DONATE_URL='./support.html';";ok(src.includes(cur),'DONATE_URL 設為支持者方案頁');
ok(about(src).includes('href="./support.html"')&&about(src).includes('住宅實驗室支持開發者'),'網頁版關於頁連到支持者方案頁');
ok(!about(src.replace(cur,"const DONATE_URL='';")).includes('支持開發者'),'網址留空：不顯示');
ok(!about(src,'Mozilla/5.0 Electron/33.0.0').includes('支持開發者'),'桌面版（Steam）：不顯示');
ok(!about(src.replace(cur,"const DONATE_URL='https://evil.example/x';")).includes('支持開發者'),'不是本站或方格子網址：不顯示');
const sp=fs.readFileSync(path.join(__dirname,'../support.html'),'utf8'),links=sp.match(/href="https:\/\/vocus\.cc\/pay\/donate\/[^"]+"/g)||[];
ok(links.length===3&&!/ecpay|付款功能審核中|btn off/.test(sp),'支持者方案頁三個按鈕都連到方格子贊助頁，不再有綠界連結');
if(!fail)console.log("通過 6 項");process.exit(fail?1:0);
