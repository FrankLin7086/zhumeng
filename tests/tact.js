// 檢查：ACT 沒有重複的鍵、每個按鈕都有對應動作；報價方式與遊戲模式各自正常
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const html=fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8');
const a=html.indexOf('const ACT={'),b=html.indexOf('\n};',a);const vm=require('vm');
// 用 acorn 解析物件字面量找重複鍵
let dup=[];try{const acorn=require('acorn');const src=html.slice(a,b+3);const ast=acorn.parse(src,{ecmaVersion:2022});const props=ast.body[0].declarations[0].init.properties.map(p=>p.key.name||p.key.value);const seen={};props.forEach(k=>{seen[k]=(seen[k]||0)+1});dup=Object.keys(seen).filter(k=>seen[k]>1);console.log('ACT keys',props.length,'dup',dup)}catch(e){console.log('acorn',e.message)}
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)g.ACT.ok()};
const used=new Set([...html.matchAll(/btn\('([A-Za-z0-9_]+)'/g)].map(m=>m[1]));console.log('missing actions',[...used].filter(k=>!g.ACT[k]));
const click=(q,i=0)=>{const x=[...d.querySelectorAll(q)].filter(y=>!y.disabled)[i];if(x)x.click();return !!x};
d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}
w.eval('dirty=true;render()');console.log('ask mode',g.S.modals.map(m=>m.title));click('[data-a=gameMode]',0);console.log('mode',g.S.mode);ok();
const j=g.S.mkt.find(x=>!x.floor);g.ACT.tab('market');g.S.mopen=j.id;g.ACT.sel&&g.ACT.sel(j.id);w.eval('dirty=true;render()');
const bs=[...d.querySelectorAll('[data-a=setMode]')];console.log('quote buttons',bs.length);if(bs[0]){bs[0].click();console.log('sel.mode',g.S.sel&&g.S.sel.mode,'game mode still',g.S.mode)}
console.log('errs',errs.slice(0,3));process.exit(0)
