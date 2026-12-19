const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};const ok=()=>{while(g.S.modals.length)g.ACT.ok()};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
g.S.done=4;g.ACT.hireS('field,0');ok();console.log('staff',g.S.staff.length,'has proc',w.eval("has('proc')"));
let k=0;while(!g.S.jobs.length&&k++<60){const j=g.S.mkt[0];g.ACT.sel(j.id);g.ACT.setMode('high');g.ACT.send();ok();if(!g.S.jobs.length){g.S.mktNext=0;g.advance(.1,false)}}
const p=g.S.jobs[0];console.log('phase',p.phase,'crew',p.crew,'mat',p.mat,'permit',p.permit);
w.eval('autoRun()');console.log('after autoRun phase',p.phase,'crew',p.crew,'mat',p.mat,'permit',p.permit,'esc',p.esc,'block',JSON.stringify(w.eval('startBlock')(p)));
console.log('errs',errs);process.exit(0)
