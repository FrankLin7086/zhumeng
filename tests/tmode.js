const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?paywall=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};const titles=()=>g.S.modals.map(m=>m.title);const ok=()=>{const t=titles();let n=0;while(g.S.modals.length&&n++<30)g.ACT.ok();return t};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}
w.eval('dirty=true;render()');console.log('mode default',g.S.mode,titles());g.ACT.gameMode('easy');console.log('after',g.S.mode,titles());ok();
// rescue
g.S.mode='easy';g.S.jobs=[];g.S.recv=[];g.S.cash=-50000;g.S.grace=g.S.t-1;g.S.pol=Object.assign({},g.S.pol||{},{loan:false});g.advance(.5,false);console.log('rescue',g.S.phase,g.S.rescues,Math.round(g.S.cash),ok());
g.S.mode='real';g.S.cash=-5000000;g.S.grace=g.S.t-1;g.advance(.5,false);console.log('real bust',g.S.phase);
console.log('errs',errs.slice(0,3));process.exit(0)
