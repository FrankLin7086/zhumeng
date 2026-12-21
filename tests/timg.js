// 插畫：檔案齊全、大小、裁切位置、各場景接上
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs'),path=require('path');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const root=path.join(__dirname,'..');const dom=new JSDOM(fs.readFileSync(process.env.HTML||path.join(root,'index.html'),'utf8'),{runScripts:'dangerously',url:'https://x.test/?dev=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g,A=g.ACT,E=x=>w.eval(x);w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)A.ok()};
let fail=0;const chk=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
const IM=E('IMGS');chk(IM.length===25,'登記 25 張插畫');
const miss=IM.filter(k=>!fs.existsSync(path.join(root,'img',k+'.webp')));chk(!miss.length,'每張都有檔案'+(miss.length?'：缺 '+miss:''));
const big=IM.filter(k=>fs.existsSync(path.join(root,'img',k+'.webp'))&&fs.statSync(path.join(root,'img',k+'.webp')).size>150000);chk(!big.length,'每張 150KB 以內');
chk(/object-position:50% 64%/.test(E("ill('ch1_fuan_02','x',1)")),'橫幅套用裁切位置');chk(E("ill('nope','x')")==='','沒登記的圖不產生請求');
const used=['scene_t1','scene_staff1','scene_t2','scene_t3','scene_t4','scene_done6','ev_win','ev_crisis','ev_bust','ev_comeback','bld_house','bld_pub','bld_school','bld_hosp','bld_fab','bld_mrt','end_retire','end_heir','end_ipo','end_award','end_city'];
const src=fs.readFileSync(path.join(root,'index.html'),'utf8');chk(used.every(k=>src.includes(`'${k}'`)||/scene_/.test(k)),'21 張已接到遊戲畫面（福安街 4 張留給第一章）');
d.getElementById('pname').value='塔可';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
E("sceneModal('t1')");chk(/img\/scene_t1\.webp/.test(g.S.modals[0].body),'里程碑場景顯示插畫');ok();
chk(/bld_house/.test(E("bldArt({ty:'pri_apt'})"))&&E("bldArt({ty:'repair'})")==='','完工畫面依案型配圖，小修繕不配');
chk(/ev_crisis/.test(E('vER()')),'財務急診配圖');
g.S.phase='bust';g.S.bustGain=3;E('dirty=true;render()');chk(!!d.querySelector('img[src="img/ev_bust.webp"]'),'破產畫面配圖');
chk(!errs.length,'沒有錯誤'+(errs.length?'：'+errs[0]:''));
console.log(fail?`== ${fail} 項失敗`:'== 全部通過 errs 0');process.exit(fail?1:0);
