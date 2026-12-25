// 贊助連結：網頁版「關於」連到支持者方案頁；網址留空或不是本站方案頁／綠界時不顯示；商店版（Electron／Capacitor）一律不顯示
const fs=require('fs'),path=require('path'),{JSDOM,ResourceLoader}=require('jsdom');
const src=fs.readFileSync(process.env.HTML||path.join(__dirname,'../index.html'),'utf8');
let fail=0;const ok=(c,m)=>{console.log((c?'ok  ':'❌ ')+m);if(!c)fail++};
function about(html,ua){const d=new JSDOM(html,{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,resources:ua?new ResourceLoader({userAgent:ua}):undefined});return d.window.eval('vAbout()')}
const cur="const DONATE_URL='./support.html';";ok(src.includes(cur),'DONATE_URL 設為支持者方案頁');
ok(about(src).includes('href="./support.html"')&&about(src).includes('支持者方案'),'網頁版關於頁連到支持者方案頁');
ok(!about(src.replace(cur,"const DONATE_URL='';")).includes('支持者方案'),'網址留空：不顯示');
ok(!about(src,'Mozilla/5.0 Electron/33.0.0').includes('支持者方案'),'桌面版（Steam）：不顯示');
ok(!about(src.replace(cur,"const DONATE_URL='https://evil.example/x';")).includes('支持者方案'),'不是本站或綠界網址：不顯示');
const sp=fs.readFileSync(path.join(__dirname,'../support.html'),'utf8'),links=sp.match(/https:\/\/p\.ecpay\.com\.tw\/[0-9A-Z]+/g)||[];
ok(links.length===3&&new Set(links).size===3&&!/審核中/.test(sp),'支持者方案頁三個方案各接一組綠界連結');
if(!fail)console.log("通過 6 項");process.exit(fail?1:0);
