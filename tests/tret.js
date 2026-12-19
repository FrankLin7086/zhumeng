const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};const ok=()=>{while(g.S.modals.length)g.ACT.ok()};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
const origins=()=>[...d.querySelectorAll('[data-a=tutStart]')].length;
console.log('origins first life',origins());
d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
for(let i=0;i<4;i++){g.ACT.cheatTier();ok()}
Object.assign(g.S,{lmOk:true,rep:90,total:4e9,cash:3e8});g.S.capital=1e8;
console.log('goal5',JSON.stringify(w.eval('GOAL5()').map(x=>x[1])));
g.S.capx&&0;g.ACT.win5();console.log('phase',g.S.phase,'end',g.S.endType&&g.S.endType[0],'M.ends',JSON.stringify(w.eval('M.ends')));
w.eval('dirty=true;render()');console.log('has retire btn',!!d.querySelector('[data-a=retireAsk]'));g.ACT.retireAsk();g.ACT.retire();w.eval('dirty=true;render()');console.log('phase',g.S.phase,'gain',g.S.retGain,'pts',w.eval('M.pts'));
console.log('retire view',/結局收集 1 \/ 5/.test(d.getElementById('main').innerHTML));click('[data-a=perk]');g.ACT.again2();w.eval('dirty=true;render()');console.log('phase',g.S.phase,'origins second life',origins(),'life',w.eval('M.life'),'lives',JSON.stringify(w.eval('M.lives').map(l=>l.end)));
d.getElementById('pname').value='二代';const hb=[...d.querySelectorAll('[data-a=tutStart]')].find(b=>b.dataset.x==='heir');hb.click();for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
console.log('heir cash',g.S.cash,'rep',g.S.rep,'ohx',g.S.ohx,'phase',g.S.phase);
console.log('errs',errs);process.exit(0)
