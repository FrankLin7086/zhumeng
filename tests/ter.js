const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}while(g.S.modals.length)g.ACT.ok();g.ACT.cheatTier();while(g.S.modals.length)g.ACT.ok();
g.S.cash=-300000;g.S.grace=g.S.t+5;g.ACT.tab('home');d.body.click();
const own0=g.S.own??1,cap0=w.eval('capitalNow()');g.ACT.er();console.log('modal',g.S.modals[0].title);
const need=+g.S.modals[0].body.match(/接受緊急增資 ([\d.]+) 萬/)[1]*1e4;g.ACT.erEq(need);
console.log('cash',g.S.cash,'own',own0,'->',(g.S.own).toFixed(3),'cap',cap0,'->',w.eval('capitalNow()'),'modals',g.S.modals.map(m=>m.title));
g.ACT.tab('life');d.querySelector('[data-a=tab][data-x=life]')?.click();d.body.click();console.log(d.getElementById('main').innerHTML.slice(0,200));console.log('ach card',/🏆 成就/.test(d.getElementById('main').innerHTML),'locked',(d.getElementById('main').innerHTML.match(/🔒/g)||[]).length);
console.log('errs',errs);process.exit(0)
